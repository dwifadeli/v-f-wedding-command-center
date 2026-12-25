-- ============================================================================
# Migration 003: Audit logging triggers
# V + F | Wedding Command Center
# ============================================================================

-- Function to record activity history on mutations
-- This is database-side so clients cannot falsify audit history.
create or replace function public.record_activity_history()
returns trigger as $$
declare
  changed_cols jsonb;
  old_record jsonb;
  new_record jsonb;
begin
  -- Skip if no workspace_id context (set via app or default)
  if tg_op = 'DELETE' then
    old_record = to_jsonb(old);
    new_record = null;
  elsif tg_op = 'INSERT' then
    old_record = null;
    new_record = to_jsonb(new);
  elsif tg_op = 'UPDATE' then
    old_record = to_jsonb(old);
    new_record = to_jsonb(new);
    -- Compute changed fields
    select jsonb_object_agg(key, old_record->key)
    into changed_cols
    from jsonb_each(new_record)
    where old_record->key is distinct from new_record->key;
  else
    changed_cols = '{}';
  end if;

  insert into public.activity_history (
    workspace_id,
    entity_type,
    entity_id,
    action,
    actor_user_id,
    changed_fields,
    created_by
  ) values (
    coalesce(
      (case
        when tg_op = 'DELETE' then old.workspace_id
        when tg_op = 'INSERT' then new.workspace_id
        when tg_op = 'UPDATE' then new.workspace_id
      end),
      (select workspace_id from public.workspace_members wm where wm.user_id = auth.uid() limit 1)
    ),
    tg_relname || ':' || coalesce(new.id, old.id),
    case tg_op
      when 'INSERT' then 'CREATE'
      when 'UPDATE' then 'UPDATE'
      when 'DELETE' then 'DELETE'
    end,
    auth.uid(),
    coalesce(changed_cols, '{}'),
    auth.uid()
  );

  return null;
end;
$$ language plpgsql security definer;

-- Attach audit triggers to all user-accessible tables
do $$
declare tbl record;
begin
  for tbl in (
    select table_name from information_schema.tables
    where table_schema = 'public'
      and table_type = 'BASE TABLE'
      and table_name not in ('activity_history', 'notifications', 'app_settings', 'profiles')
  ) loop
    execute format(
      'create trigger audit_%I ' ||
      'after insert or update or delete on public.%I ' ||
      'for each row execute function public.record_activity_history();',
      tbl.table_name, tbl.table_name
    );
  end loop;
end $$;

-- ============================================================================
-- Soft delete restore trigger
-- ============================================================================

create or replace function public.restore_soft_deleted()
returns trigger as $$
begin
  if old.deleted_at is not null and new.deleted_at is null then
    insert into public.activity_history (
      workspace_id,
      entity_type,
      entity_id,
      action,
      actor_user_id,
      changed_fields,
      created_by
    ) values (
      old.workspace_id,
      tg_relname,
      tg_relname || ':' || old.id,
      'RESTORE',
      auth.uid(),
      '{"deleted_at": null}',
      auth.uid()
    );
  end if;
  return new;
end;
$$ language plpgsql security definer;

do $$
declare tbl record;
begin
  for tbl in (
    select table_name from information_schema.columns
    where table_schema = 'public'
      and column_name = 'deleted_at'
  ) loop
    execute format(
      'create trigger restore_%I ' ||
      'after update on public.%I ' ||
      'for each row when (old.deleted_at is not null and new.deleted_at is null) ' ||
      'execute function public.restore_soft_deleted();',
      tbl.table_name, tbl.table_name
    );
  end loop;
end $$;

-- ============================================================================
-- End of migration 003
-- ============================================================================
