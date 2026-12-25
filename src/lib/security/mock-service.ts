// ---------------------------------------------------------------------------
// Mock data service — synthetic test records for development
// Clearly labeled mock data — never production authentication.
// V + F | Wedding Command Center
// ---------------------------------------------------------------------------

import { isMockMode } from "@/config/env";
import type { AuthUser, WorkspaceMembership } from "@/lib/security/roles";

export const MOCK_WORKSPACE = {
  id: "mock-workspace-00000000-0000-0000-0000-000000000001",
  name: "V + F Wedding",
  slug: "vf-wedding",
  partner_one: "Fadeli",
  partner_two: "Vivi",
  wedding_date: "2026-06-15",
  currency: "IDR",
  is_active: true,
};

export const MOCK_MEMBERSHIP: WorkspaceMembership = {
  workspaceId: MOCK_WORKSPACE.id,
  userId: "mock-user-00000000-0000-0000-0000-000000000001",
  role: "OWNER",
};

export const MOCK_USER: AuthUser = {
  id: "mock-user-00000000-0000-0000-0000-000000000001",
  email: "mock@vf-wedding.test",
  user_metadata: { full_name: "Fadeli & Vivi" },
  app_metadata: { role: "OWNER" },
  role: "authenticated",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const MOCK_TIMELINE_TASKS = [
  {
    id: "mock-task-001",
    workspace_id: MOCK_WORKSPACE.id,
    title: "Book wedding venue",
    description: "Secure the ceremony and reception venue",
    due_date: "2026-03-01",
    category: "venue",
    status: "in_progress",
    priority: "high",
    order_index: 1,
  },
  {
    id: "mock-task-002",
    workspace_id: MOCK_WORKSPACE.id,
    title: "Select wedding dress",
    description: "Choose and order the wedding dress",
    due_date: "2026-04-01",
    category: "attire",
    status: "pending",
    priority: "high",
    order_index: 2,
  },
  {
    id: "mock-task-003",
    workspace_id: MOCK_WORKSPACE.id,
    title: "Finalize guest list",
    description: "Confirm all guest addresses and RSVPs",
    due_date: "2026-05-01",
    category: "guests",
    status: "pending",
    priority: "medium",
    order_index: 3,
  },
];

export const MOCK_GUESTS = [
  {
    id: "mock-guest-001",
    workspace_id: MOCK_WORKSPACE.id,
    first_name: "Budi",
    last_name: "Santoso",
    email: "budi@example.com",
    plus_one: true,
    attending: true,
  },
  {
    id: "mock-guest-002",
    workspace_id: MOCK_WORKSPACE.id,
    first_name: "Siti",
    last_name: "Rahayu",
    email: "siti@example.com",
    plus_one: false,
    attending: true,
  },
];

export const MOCK_BUDGET_CATEGORIES = [
  {
    id: "mock-budget-001",
    workspace_id: MOCK_WORKSPACE.id,
    name: "Venue",
    allocated_amount: 50000000,
    spent_amount: 20000000,
  },
  {
    id: "mock-budget-002",
    workspace_id: MOCK_WORKSPACE.id,
    name: "Catering",
    allocated_amount: 75000000,
    spent_amount: 0,
  },
];

// ---------------------------------------------------------------------------
// Mock service factory
// ---------------------------------------------------------------------------

export class MockService {
  static isEnabled(): boolean {
    return isMockMode();
  }

  static label(): string {
    return "[MOCK]";
  }

  static warn() {
    if (typeof console !== "undefined") {
      console.warn(
        "[MOCK MODE] Using synthetic data — not production data"
      );
    }
  }
}
