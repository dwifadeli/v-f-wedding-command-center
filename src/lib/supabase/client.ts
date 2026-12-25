import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv, isMockMode } from "@/config/env";

// ---------------------------------------------------------------------------
// Database types placeholder
// Supabase gen types writes to this file. Until then, use minimal types.
// ---------------------------------------------------------------------------

export interface Database {
  public: {
    Tables: {
      [key: string]: any;
    };
    Views: {
      [key: string]: any;
    };
    Functions: {
      [key: string]: any;
    };
    Enums: {
      [key: string]: any;
    };
    CompositeTypes: {
      [key: string]: any;
    };
  };
}

// ---------------------------------------------------------------------------
// Mock client for development without real Supabase credentials
// Clearly labeled mock data — never production authentication.
// ---------------------------------------------------------------------------

interface MockAuthUser {
  id: string;
  email: string;
  user_metadata: Record<string, any>;
  app_metadata: Record<string, any>;
  aud: string;
  role: string;
  created_at: string;
  updated_at: string;
}

interface MockSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number | null;
  user: MockAuthUser | null;
  token_type: string;
}

class MockSupabaseAuth {
  private session: MockSession | null = null;
  private listeners: Array<(session: MockSession | null) => void> = [];
  private users: Map<string, MockAuthUser> = new Map();

  async signUp(params: { email: string; password: string }) {
    const id = crypto.randomUUID();
    const user: MockAuthUser = {
      id,
      email: params.email,
      user_metadata: {},
      app_metadata: { role: "VIEWER" },
      aud: "authenticated",
      role: "authenticated",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.users.set(id, user);
    const session: MockSession = {
      access_token: "mock-access-token",
      refresh_token: "mock-refresh-token",
      expires_in: 3600,
      expires_at: Date.now() + 3600 * 1000,
      user,
      token_type: "bearer",
    };
    this.session = session;
    this.notify();
    return { data: { user, session }, error: null };
  }

  async signInWithPassword(params: { email: string; password: string }) {
    const user = Array.from(this.users.values()).find((u) => u.email === params.email);
    if (!user) {
      return { data: { user: null, session: null }, error: { message: "Invalid login credentials" } };
    }
    const session: MockSession = {
      access_token: "mock-access-token",
      refresh_token: "mock-refresh-token",
      expires_in: 3600,
      expires_at: Date.now() + 3600 * 1000,
      user,
      token_type: "bearer",
    };
    this.session = session;
    this.notify();
    return { data: { user, session }, error: null };
  }

  async signOut() {
    this.session = null;
    this.notify();
    return { error: null };
  }

  async getSession() {
    return { data: { session: this.session }, error: null };
  }

  async getUser() {
    return { data: { user: this.session?.user ?? null }, error: null };
  }

  async resetPasswordForEmail(email: string) {
    const user = Array.from(this.users.values()).find((u) => u.email === email);
    if (!user) {
      return { error: { message: "Email not found" } };
    }
    return { data: {}, error: null };
  }

  onAuthStateChange(callback: (session: MockSession | null) => void) {
    this.listeners.push(callback);
    callback(this.session);
    return {
      data: { subscription: { unsubscribe: () => { this.listeners = this.listeners.filter((l) => l !== callback); } } },
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.session));
  }
}

class MockSupabaseQueryBuilder {
  private data: any[] = [];
  private filters: Array<{ column: string; operator: string; value: any }> = [];
  private orderBy: { column: string; ascending: boolean } | null = null;
  private limitCount: number | null = null;
  private offsetCount: number | null = null;
  private singleMode = false;

  constructor(initialData: any[] = []) {
    this.data = [...initialData];
  }

  select(_columns = "*") {
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: "eq", value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ column, operator: "neq", value });
    return this;
  }

  ilike(column: string, value: string) {
    this.filters.push({ column, operator: "ilike", value });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = { column, ascending: options?.ascending ?? true };
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  offset(count: number) {
    this.offsetCount = count;
    return this;
  }

  single() {
    this.singleMode = true;
    return this;
  }

  private applyFilters(rows: any[]) {
    return rows.filter((row) =>
      this.filters.every((f) => {
        const val = row[f.column];
        switch (f.operator) {
          case "eq": return val === f.value;
          case "neq": return val !== f.value;
          case "ilike": return String(val ?? "").toLowerCase().includes(String(f.value).toLowerCase());
          default: return true;
        }
      })
    );
  }

  async execute() {
    let rows = this.applyFilters(this.data);
    if (this.orderBy) {
      rows = rows.sort((a, b) => {
        const av = a[this.orderBy!.column];
        const bv = b[this.orderBy!.column];
        if (av < bv) return this.orderBy!.ascending ? -1 : 1;
        if (av > bv) return this.orderBy!.ascending ? 1 : -1;
        return 0;
      });
    }
    if (this.offsetCount != null) rows = rows.slice(this.offsetCount);
    if (this.limitCount != null) rows = rows.slice(0, this.limitCount);

    if (this.singleMode) {
      return { data: rows.length ? rows[0] : null, error: null, count: 1 };
    }
    return { data: rows, error: null, count: rows.length };
  }

  async insert(record: any) {
    const newRecord = { ...record, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    this.data.push(newRecord);
    return { data: newRecord, error: null };
  }

  async update(record: any) {
    const updated = this.data.map((row) => {
      const match = this.filters.every((f) => row[f.column] === f.value);
      if (match) {
        return { ...row, ...record, updated_at: new Date().toISOString() };
      }
      return row;
    });
    this.data = updated;
    const target = updated.find((row) =>
      this.filters.every((f) => row[f.column] === f.value)
    );
    return { data: target ? [target] : [], error: null };
  }

  async delete() {
    const before = this.data.length;
    this.data = this.data.filter((row) =>
      !this.filters.every((f) => row[f.column] === f.value)
    );
    return { data: [], error: null, count: before - this.data.length };
  }

  async upsert(record: any) {
    const existing = this.data.find((row) => row.id === record.id);
    if (existing) {
      Object.assign(existing, { ...record, updated_at: new Date().toISOString() });
      return { data: existing, error: null };
    }
    const newRecord = { ...record, id: record.id || crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    this.data.push(newRecord);
    return { data: newRecord, error: null };
  }
}

class MockSupabaseStorage {
  private buckets: Map<string, any[]> = new Map();

  async upload(path: string, file: File, options?: any) {
    const bucketName = options?.bucket ?? "attachments";
    if (!this.buckets.has(bucketName)) this.buckets.set(bucketName, []);
    const bucket = this.buckets.get(bucketName)!;
    const id = crypto.randomUUID();
    const record = {
      id,
      name: path.split("/").pop() ?? path,
      bucket_id: bucketName,
      path,
      size: file.size,
      mime_type: file.type,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    bucket.push(record);
    return { data: { path, id }, error: null };
  }

  async createSignedUrl(path: string, expiresIn: number) {
    return { data: { signedUrl: `/mock/storage/signed/${path}?expires=${expiresIn}` }, error: null };
  }

  async download(_path: string) {
    return { data: new Blob([]), error: null };
  }

  async remove(paths: string[]) {
    return { data: paths, error: null };
  }

  from(bucketName: string) {
    return {
      upload: (path: string, file: File, options?: any) => this.upload(path, file, options),
      createSignedUrl: (path: string, expiresIn: number) => this.createSignedUrl(path, expiresIn),
      download: (path: string) => this.download(path),
      remove: (paths: string[]) => this.remove(paths),
      list: async () => ({ data: this.buckets.get(bucketName) ?? [], error: null }),
    };
  }
}

interface MockSupabaseRealtimeChannel {
  on: (event: string, callback: (payload: any) => void) => MockSupabaseRealtimeChannel;
  subscribe: () => MockSupabaseRealtimeChannel;
  unsubscribe: () => void;
}

class MockSupabaseRealtime {
  channel(name: string): MockSupabaseRealtimeChannel {
    return {
      on: () => this.channel(name),
      subscribe: () => this.channel(name),
      unsubscribe: () => {},
    };
  }
}

class MockSupabaseClient {
  auth = new MockSupabaseAuth();
  storage = new MockSupabaseStorage();
  realtime = new MockSupabaseRealtime();

  private tables: Map<string, any[]> = new Map();

  from(table: string): MockSupabaseQueryBuilder {
    if (!this.tables.has(table)) {
      this.tables.set(table, []);
    }
    return new MockSupabaseQueryBuilder(this.tables.get(table));
  }

  rpc(_functionName: string, _params?: any) {
    return Promise.resolve({ data: null, error: null });
  }
}

// ---------------------------------------------------------------------------
// Real Supabase client factory
// ---------------------------------------------------------------------------

let realClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (isMockMode()) {
    return new MockSupabaseClient() as unknown as SupabaseClient<Database>;
  }

  const env = getEnv();
  if (!env.supabaseUrl || !env.supabasePublishableKey) {
    throw new Error(
      "Supabase client requested but no public credentials are configured. " +
      "Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, or run in mock mode."
    );
  }

  if (!realClient) {
    realClient = createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      global: {
        headers: {
          "X-Client-Info": "v-f-wedding-command-center",
        },
      },
    });
  }

  return realClient;
}

export function getSupabaseClientWithToken(accessToken: string): SupabaseClient<Database> {
  if (isMockMode()) {
    return new MockSupabaseClient() as unknown as SupabaseClient<Database>;
  }
  const env = getEnv();
  return createClient<Database>(env.supabaseUrl!, env.supabasePublishableKey!, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Client-Info": "v-f-wedding-command-center",
      },
    },
  }) as unknown as SupabaseClient<Database>;
}

export const supabase = getSupabaseClient();
