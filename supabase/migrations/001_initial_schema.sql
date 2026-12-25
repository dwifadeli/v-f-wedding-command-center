-- ============================================================================
# Migration 001: Initial schema — core tables
# V + F | Wedding Command Center
# ============================================================================

-- Enable extensions
create extension if not exists "pgcrypto";

-- -------------------------------------------------------
-- 1. profiles — extends Supabase auth.users
-- -------------------------------------------------------
create table public.profiles (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,
  timezone text default 'Asia/Jakarta',
  language text default 'id',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  unique(user_id)
);

-- -------------------------------------------------------
-- 2. workspaces — wedding preparation workspaces
-- -------------------------------------------------------
create table public.workspaces (
  id uuid not null default gen_random_uuid() primary key,
  name text not null,
  slug text not null unique,
  description text,
  wedding_date date,
  partner_one text default 'Fadeli',
  partner_two text default 'Vivi',
  currency text default 'IDR',
  settings jsonb not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 3. workspace_members — user memberships with roles
-- -------------------------------------------------------
create table public.workspace_members (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'VIEWER' check (role in ('OWNER', 'EDITOR', 'VIEWER')),
  invited_by uuid references auth.users(id),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  unique(workspace_id, user_id)
);

-- -------------------------------------------------------
-- 4. workspace_settings — per-workspace configuration
-- -------------------------------------------------------
create table public.workspace_settings (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade unique,
  theme text default 'wedding',
  notification_preferences jsonb not null default '{}',
  budget_limit integer,
  rsvp_deadline date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

-- -------------------------------------------------------
-- 5. timeline_tasks — wedding preparation timeline
-- -------------------------------------------------------
create table public.timeline_tasks (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  description text,
  due_date date,
  category text,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  assigned_to uuid references auth.users(id),
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 6. checklist_items — wedding checklists
-- -------------------------------------------------------
create table public.checklist_items (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  category text,
  is_completed boolean not null default false,
  order_index integer not null default 0,
  due_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 7. budget_categories — budget categories
-- -------------------------------------------------------
create table public.budget_categories (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  allocated_amount integer not null default 0, -- in IDR (integer, no floats)
  spent_amount integer not null default 0, -- in IDR
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 8. budget_transactions — budget transactions
-- -------------------------------------------------------
create table public.budget_transactions (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  category_id uuid references public.budget_categories(id) on delete set null,
  title text not null,
  description text,
  amount integer not null, -- in IDR (integer, no floats)
  type text not null check (type in ('expense', 'income')),
  date date not null default current_date,
  vendor_id uuid references public.vendors(id) on delete set null,
  payment_method text,
  receipt_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 9. payments — payment records
-- -------------------------------------------------------
create table public.payments (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  title text not null,
  description text,
  amount integer not null, -- in IDR
  status text not null default 'pending' check (status in ('pending', 'paid', 'partial', 'failed', 'refunded')),
  due_date date,
  paid_date date,
  payment_method text,
  reference text,
  receipt_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 10. vendors — wedding vendors
-- -------------------------------------------------------
create table public.vendors (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  category text,
  contact_person text,
  email text,
  phone text,
  address text,
  website text,
  notes text,
  rating integer check (rating >= 0 and rating <= 5),
  status text not null default 'prospect' check (status in ('prospect', 'contacted', 'hired', 'completed', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 11. vendor_contacts — vendor contact records
-- -------------------------------------------------------
create table public.vendor_contacts (
  id uuid not null default gen_random_uuid() primary key,
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  name text not null,
  role text,
  email text,
  phone text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 12. guests — guest list
-- -------------------------------------------------------
create table public.guests (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  address text,
  plus_one boolean not null default false,
  dietary_requirements text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 13. invitations — invitations
-- -------------------------------------------------------
create table public.invitations (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  token text not null unique,
  status text not null default 'sent' check (status in ('sent', 'viewed', 'rsvp_sent', 'declined')),
  sent_at timestamptz,
  viewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 14. rsvps — RSVP records
-- -------------------------------------------------------
create table public.rsvps (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  invitation_id uuid references public.invitations(id) on delete set null,
  guest_id uuid references public.guests(id) on delete set null,
  attending boolean not null,
  plus_one boolean not null default false,
  dietary_requirements text,
  message text,
  responded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

-- -------------------------------------------------------
-- 15. documents — administrative documents
-- -------------------------------------------------------
create table public.documents (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  description text,
  category text,
  file_path text,
  file_size integer,
  mime_type text,
  is_private boolean not null default true,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 16. seserahan_items — seserahan items
-- -------------------------------------------------------
create table public.seserahan_items (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  quantity integer not null default 1,
  estimated_cost integer, -- in IDR
  actual_cost integer, -- in IDR
  status text not null default 'planned' check (status in ('planned', 'purchased', 'wrapped', 'delivered')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 17. hantaran_items — hantaran items
-- -------------------------------------------------------
create table public.hantaran_items (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  quantity integer not null default 1,
  estimated_cost integer, -- in IDR
  actual_cost integer, -- in IDR
  status text not null default 'planned' check (status in ('planned', 'purchased', 'delivered')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 18. catering_estimates — catering estimates
-- -------------------------------------------------------
create table public.catering_estimates (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  guest_count integer not null,
  menu_type text,
  price_per_person integer, -- in IDR
  total_estimate integer, -- in IDR
  notes text,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 19. moodboard_collections — moodboard collections
-- -------------------------------------------------------
create table public.moodboard_collections (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  cover_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 20. attachments — generic file attachments (polymorphic)
-- -------------------------------------------------------
create table public.attachments (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  file_path text not null,
  file_name text not null,
  file_size integer not null,
  mime_type text not null,
  storage_bucket text not null,
  signed_url text,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 21. vendor_questions — questions for vendors
-- -------------------------------------------------------
create table public.vendor_questions (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  question text not null,
  answer text,
  status text not null default 'pending' check (status in ('pending', 'answered', 'closed')),
  asked_by uuid references auth.users(id),
  answered_by uuid references auth.users(id),
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 22. wo_meeting_notes — Wedding Organizer meeting notes
-- -------------------------------------------------------
create table public.wo_meeting_notes (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  content text,
  meeting_date timestamptz,
  attendees text[],
  action_items text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  deleted_at timestamptz
);

-- -------------------------------------------------------
-- 23. activity_history — centralized audit log
-- -------------------------------------------------------
create table public.activity_history (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  action text not null check (action in ('CREATE', 'UPDATE', 'DELETE', 'RESTORE', 'UPLOAD', 'REMOVE_ATTACHMENT')),
  actor_user_id uuid references auth.users(id),
  changed_fields jsonb not null default '{}',
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

-- -------------------------------------------------------
-- 24. notifications — in-app notifications
-- -------------------------------------------------------
create table public.notifications (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text,
  type text not null default 'info',
  is_read boolean not null default false,
  link text,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

-- -------------------------------------------------------
-- 25. app_settings — application settings
-- -------------------------------------------------------
create table public.app_settings (
  id uuid not null default gen_random_uuid() primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade unique,
  key text not null,
  value jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

-- ============================================================================
-- Indexes for workspace isolation and query performance
-- ============================================================================

create index idx_profiles_user_id on public.profiles(user_id);
create index idx_workspaces_created_by on public.workspaces(created_by);
create index idx_workspaces_slug on public.workspaces(slug);

create index idx_workspace_members_workspace_id on public.workspace_members(workspace_id);
create index idx_workspace_members_user_id on public.workspace_members(user_id);
create index idx_workspace_members_role on public.workspace_members(role);

create index idx_workspace_settings_workspace_id on public.workspace_settings(workspace_id);

create index idx_timeline_tasks_workspace_id on public.timeline_tasks(workspace_id);
create index idx_timeline_tasks_status on public.timeline_tasks(status);
create index idx_timeline_tasks_assigned_to on public.timeline_tasks(assigned_to);

create index idx_checklist_items_workspace_id on public.checklist_items(workspace_id);
create index idx_checklist_items_completed on public.checklist_items(is_completed);

create index idx_budget_categories_workspace_id on public.budget_categories(workspace_id);
create index idx_budget_transactions_workspace_id on public.budget_transactions(workspace_id);
create index idx_budget_transactions_category on public.budget_transactions(category_id);
create index idx_budget_transactions_date on public.budget_transactions(date);

create index idx_payments_workspace_id on public.payments(workspace_id);
create index idx_payments_vendor on public.payments(vendor_id);
create index idx_payments_status on public.payments(status);

create index idx_vendors_workspace_id on public.vendors(workspace_id);
create index idx_vendor_contacts_vendor on public.vendor_contacts(vendor_id);

create index idx_guests_workspace_id on public.guests(workspace_id);
create index idx_invitations_workspace_id on public.invitations(workspace_id);
create index idx_invitations_token on public.invitations(token);
create index idx_rsvps_workspace_id on public.rsvps(workspace_id);
create index idx_rsvps_guest on public.rsvps(guest_id);

create index idx_documents_workspace_id on public.documents(workspace_id);
create index idx_attachments_workspace_id on public.attachments(workspace_id);
create index idx_attachments_entity on public.attachments(entity_type, entity_id);

create index idx_seserahan_items_workspace on public.seserahan_items(workspace_id);
create index idx_hantaran_items_workspace on public.hantaran_items(workspace_id);

create index idx_catering_estimates_workspace on public.catering_estimates(workspace_id);
create index idx_catering_estimates_vendor on public.catering_estimates(vendor_id);

create index idx_moodboard_collections_workspace on public.moodboard_collections(workspace_id);

create index idx_vendor_questions_workspace on public.vendor_questions(workspace_id);
create index idx_vendor_questions_vendor on public.vendor_questions(vendor_id);

create index idx_wo_meeting_notes_workspace on public.wo_meeting_notes(workspace_id);

create index idx_activity_history_workspace on public.activity_history(workspace_id);
create index idx_activity_history_entity on public.activity_history(entity_type, entity_id);
create index idx_activity_history_actor on public.activity_history(actor_user_id);
create index idx_activity_history_created_at on public.activity_history(created_at);

create index idx_notifications_workspace on public.notifications(workspace_id);
create index idx_notifications_user on public.notifications(user_id);
create index idx_notifications_read on public.notifications(is_read);

-- ============================================================================
-- Updated-at trigger function (reusable)
-- ============================================================================

create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply updated_at trigger to all tables with updated_at column
do $$
declare tbl record;
begin
  for tbl in (
    select table_name from information_schema.tables
    where table_schema = 'public'
      and table_type = 'BASE TABLE'
      and table_name not in ('activity_history')
  ) loop
    execute format(
      'create trigger update_%I_updated_at before update on public.%I ' ||
      'for each row execute function public.update_updated_at_column();',
      tbl.table_name, tbl.table_name
    );
  end loop;
end $$;

-- ============================================================================
-- Enable RLS on all application tables
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.timeline_tasks enable row level security;
alter table public.checklist_items enable row level security;
alter table public.budget_categories enable row level security;
alter table public.budget_transactions enable row level security;
alter table public.payments enable row level security;
alter table public.vendors enable row level security;
alter table public.vendor_contacts enable row level security;
alter table public.guests enable row level security;
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
alter table public.documents enable row level security;
alter table public.seserahan_items enable row level security;
alter table public.hantaran_items enable row level security;
alter table public.catering_estimates enable row level security;
alter table public.moodboard_collections enable row level security;
alter table public.attachments enable row level security;
alter table public.vendor_questions enable row level security;
alter table public.wo_meeting_notes enable row level security;
alter table public.activity_history enable row level security;
alter table public.notifications enable row level security;
alter table public.app_settings enable row level security;

-- ============================================================================
-- RLS Policies — Workspace membership based
-- ============================================================================

-- Profiles: users can read their own profile, admins can read all in workspace
create policy "users can view own profile"
  on public.profiles for select
  using (auth.uid() = user_id);

create policy "users can update own profile"
  on public.workspaces for update
  using (auth.uid() = user_id);

-- Workspaces: members can view workspaces they belong to
create policy "workspace members can view workspace"
  on public.workspaces for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspaces.id
        and wm.user_id = auth.uid()
    )
  );

create policy "workspace owners can insert workspace"
  on public.workspaces for insert
  with check (auth.uid() = created_by);

create policy "workspace owners can update workspace"
  on public.workspaces for update
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspaces.id
        and wm.user_id = auth.uid()
        and wm.role = 'OWNER'
    )
  );

-- Workspace members
create policy "members can view workspace members"
  on public.workspace_members for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspace_members.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners can manage workspace members"
  on public.workspace_members for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspace_members.workspace_id
        and wm.user_id = auth.uid()
        and wm.role = 'OWNER'
    )
  );

-- Generic pattern for all workspace-scoped tables:
-- SELECT: any workspace member
-- INSERT/UPDATE/DELETE: OWNER or EDITOR
-- We apply this via a helper pattern below for each table.

-- Timeline tasks
create policy "members can view timeline tasks"
  on public.timeline_tasks for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = timeline_tasks.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage timeline tasks"
  on public.timeline_tasks for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = timeline_tasks.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Checklist items
create policy "members can view checklist items"
  on public.checklist_items for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = checklist_items.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage checklist items"
  on public.checklist_items for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = checklist_items.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Budget categories
create policy "members can view budget categories"
  on public.budget_categories for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = budget_categories.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage budget categories"
  on public.budget_categories for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = budget_categories.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Budget transactions
create policy "members can view budget transactions"
  on public.budget_transactions for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = budget_transactions.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage budget transactions"
  on public.budget_transactions for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = budget_transactions.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Payments
create policy "members can view payments"
  on public.payments for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = payments.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage payments"
  on public.payments for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = payments.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Vendors
create policy "members can view vendors"
  on public.vendors for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = vendors.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage vendors"
  on public.vendors for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = vendors.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Vendor contacts
create policy "members can view vendor contacts"
  on public.vendor_contacts for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = (
        select workspace_id from public.vendors where id = vendor_contacts.vendor_id
      )
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage vendor contacts"
  on public.vendor_contacts for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = (
        select workspace_id from public.vendors where id = vendor_contacts.vendor_id
      )
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Guests
create policy "members can view guests"
  on public.guests for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = guests.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage guests"
  on public.guests for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = guests.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Invitations
create policy "members can view invitations"
  on public.invitations for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = invitations.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage invitations"
  on public.invitations for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = invitations.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- RSVPs
create policy "members can view rsvps"
  on public.rsvps for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = rsvps.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage rsvps"
  on public.rsvps for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = rsvps.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Documents
create policy "members can view documents"
  on public.documents for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = documents.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage documents"
  on public.documents for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = documents.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Seserahan items
create policy "members can view seserahan items"
  on public.seserahan_items for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = seserahan_items.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage seserahan items"
  on public.seserahan_items for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = seserahan_items.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Hantaran items
create policy "members can view hantaran items"
  on public.hantaran_items for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = hantaran_items.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage hantaran items"
  on public.hantaran_items for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = hantaran_items.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Catering estimates
create policy "members can view catering estimates"
  on public.catering_estimates for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = catering_estimates.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage catering estimates"
  on public.catering_estimates for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = catering_estimates.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Moodboard collections
create policy "members can view moodboard collections"
  on public.moodboard_collections for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = moodboard_collections.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage moodboard collections"
  on public.moodboard_collections for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = moodboard_collections.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Attachments
create policy "members can view attachments"
  on public.attachments for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = attachments.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage attachments"
  on public.attachments for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = attachments.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Vendor questions
create policy "members can view vendor questions"
  on public.vendor_questions for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = vendor_questions.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage vendor questions"
  on public.vendor_questions for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = vendor_questions.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- WO meeting notes
create policy "members can view wo meeting notes"
  on public.wo_meeting_notes for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = wo_meeting_notes.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage wo meeting notes"
  on public.wo_meeting_notes for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = wo_meeting_notes.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- Activity history: members can view, only system/triggers insert
create policy "members can view activity history"
  on public.activity_history for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = activity_history.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "service role can insert activity history"
  on public.activity_history for insert
  with check (true);

-- Notifications: users view their own
create policy "users can view own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "users can update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id);

create policy "service role can insert notifications"
  on public.notifications for insert
  with check (true);

-- App settings: members view, owners/editors manage
create policy "members can view app settings"
  on public.app_settings for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = app_settings.workspace_id
        and wm.user_id = auth.uid()
    )
  );

create policy "owners and editors can manage app settings"
  on public.app_settings for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = app_settings.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('OWNER', 'EDITOR')
    )
  );

-- ============================================================================
-- End of migration 001
-- ============================================================================
