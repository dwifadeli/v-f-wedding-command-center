// ---------------------------------------------------------------------------
// Role-based access control
// V + F | Wedding Command Center
// ---------------------------------------------------------------------------

export type Role = "OWNER" | "EDITOR" | "VIEWER";

export const ROLES: Role[] = ["OWNER", "EDITOR", "VIEWER"];

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};

// Role hierarchy: higher index = more permissions
export const ROLE_RANK: Record<Role, number> = {
  VIEWER: 0,
  EDITOR: 1,
  OWNER: 2,
};

export interface Permission {
  action: string;
  resource: string;
}

// Role-based permission map. Additional roles can be introduced later
// by extending this map and the Role type.

const VIEWER_PERMISSIONS: Permission[] = [
  { action: "read", resource: "workspaces" },
  { action: "read", resource: "timeline_tasks" },
  { action: "read", resource: "checklist_items" },
  { action: "read", resource: "budget_categories" },
  { action: "read", resource: "budget_transactions" },
  { action: "read", resource: "payments" },
  { action: "read", resource: "vendors" },
  { action: "read", resource: "guests" },
  { action: "read", resource: "invitations" },
  { action: "read", resource: "rsvps" },
  { action: "read", resource: "documents" },
  { action: "read", resource: "attachments" },
  { action: "read", resource: "activity_history" },
  { action: "read", resource: "notifications" },
];

const EDITOR_PERMISSIONS: Permission[] = [
  ...VIEWER_PERMISSIONS,
  { action: "create", resource: "timeline_tasks" },
  { action: "update", resource: "timeline_tasks" },
  { action: "delete", resource: "timeline_tasks" },
  { action: "create", resource: "checklist_items" },
  { action: "update", resource: "checklist_items" },
  { action: "delete", resource: "checklist_items" },
  { action: "create", resource: "budget_categories" },
  { action: "update", resource: "budget_categories" },
  { action: "delete", resource: "budget_categories" },
  { action: "create", resource: "budget_transactions" },
  { action: "update", resource: "budget_transactions" },
  { action: "delete", resource: "budget_transactions" },
  { action: "create", resource: "payments" },
  { action: "update", resource: "payments" },
  { action: "delete", resource: "payments" },
  { action: "create", resource: "vendors" },
  { action: "update", resource: "vendors" },
  { action: "delete", resource: "vendors" },
  { action: "create", resource: "guests" },
  { action: "update", resource: "guests" },
  { action: "delete", resource: "guests" },
  { action: "create", resource: "invitations" },
  { action: "update", resource: "invitations" },
  { action: "delete", resource: "invitations" },
  { action: "create", resource: "rsvps" },
  { action: "update", resource: "rsvps" },
  { action: "delete", resource: "rsvps" },
  { action: "create", resource: "documents" },
  { action: "update", resource: "documents" },
  { action: "delete", resource: "documents" },
  { action: "create", resource: "attachments" },
  { action: "delete", resource: "attachments" },
  { action: "create", resource: "vendor_questions" },
  { action: "update", resource: "vendor_questions" },
  { action: "create", resource: "wo_meeting_notes" },
  { action: "update", resource: "wo_meeting_notes" },
  { action: "delete", resource: "wo_meeting_notes" },
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  VIEWER: VIEWER_PERMISSIONS,
  EDITOR: EDITOR_PERMISSIONS,
  OWNER: [
    ...EDITOR_PERMISSIONS,
    { action: "manage", resource: "workspace_members" },
    { action: "update", resource: "workspaces" },
    { action: "delete", resource: "workspaces" },
    { action: "create", resource: "seserahan_items" },
    { action: "update", resource: "seserahan_items" },
    { action: "delete", resource: "seserahan_items" },
    { action: "create", resource: "hantaran_items" },
    { action: "update", resource: "hantaran_items" },
    { action: "delete", resource: "hantaran_items" },
    { action: "create", resource: "catering_estimates" },
    { action: "update", resource: "catering_estimates" },
    { action: "delete", resource: "catering_estimates" },
    { action: "create", resource: "moodboard_collections" },
    { action: "update", resource: "moodboard_collections" },
    { action: "delete", resource: "moodboard_collections" },
    { action: "manage", resource: "app_settings" },
  ],
};

// ---------------------------------------------------------------------------
// Permission helpers
// ---------------------------------------------------------------------------

export function hasRole(userRole: Role | undefined, requiredRole: Role): boolean {
  if (!userRole) return false;
  return ROLE_RANK[userRole] >= ROLE_RANK[requiredRole];
}

export function hasPermission(userRole: Role | undefined, action: string, resource: string): boolean {
  if (!userRole) return false;
  const permissions = ROLE_PERMISSIONS[userRole];
  return permissions.some((p) => p.action === action && p.resource === resource);
}

export function canManageWorkspace(userRole: Role | undefined): boolean {
  return hasRole(userRole, "OWNER");
}

export function canEditOperationalData(userRole: Role | undefined): boolean {
  return hasRole(userRole, "EDITOR");
}

export function canReadOnly(userRole: Role | undefined): boolean {
  return hasRole(userRole, "VIEWER");
}

// ---------------------------------------------------------------------------
// Workspace membership context
// ---------------------------------------------------------------------------

export interface WorkspaceMembership {
  workspaceId: string;
  userId: string;
  role: Role;
}

export interface AuthContextType {
  user: AuthUser | null;
  session: AuthSession | null;
  loading: boolean;
  isAuthenticated: boolean;
  isMock: boolean;
  membership: WorkspaceMembership | null;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  refreshSession: () => Promise<void>;
}

export interface AuthUser {
  id: string;
  email: string | null;
  user_metadata: Record<string, any>;
  app_metadata: Record<string, any>;
  role: string;
  created_at?: string;
  updated_at?: string;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number | null;
  user: AuthUser | null;
}

// ---------------------------------------------------------------------------
// Mock auth state (clearly labeled — never production authentication)
// ---------------------------------------------------------------------------

export const MOCK_USER: AuthUser = {
  id: "mock-user-00000000-0000-0000-0000-000000000001",
  email: "mock@vf-wedding.test",
  user_metadata: { full_name: "Mock User" },
  app_metadata: { role: "OWNER" },
  role: "authenticated",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const MOCK_SESSION: AuthSession = {
  access_token: "mock-access-token",
  refresh_token: "mock-refresh-token",
  expires_in: 3600,
  expires_at: Date.now() + 3600 * 1000,
  user: MOCK_USER,
};

export const MOCK_MEMBERSHIP: WorkspaceMembership = {
  workspaceId: "mock-workspace-00000000-0000-0000-0000-000000000001",
  userId: MOCK_USER.id,
  role: "OWNER",
};
