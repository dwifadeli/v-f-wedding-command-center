// Role-based access control tests
// V + F | Wedding Command Center

import { describe, it, expect } from "vitest";
import {
  hasRole,
  hasPermission,
  canManageWorkspace,
  canEditOperationalData,
  canReadOnly,
  Role,
  ROLE_RANK,
} from "@/lib/security/roles";

describe("role hierarchy", () => {
  it("ranks VIEWER < EDITOR < OWNER", () => {
    expect(ROLE_RANK.VIEWER).toBeLessThan(ROLE_RANK.EDITOR);
    expect(ROLE_RANK.EDITOR).toBeLessThan(ROLE_RANK.OWNER);
  });
});

describe("hasRole", () => {
  it("returns true when role meets or exceeds required", () => {
    expect(hasRole("OWNER", "VIEWER")).toBe(true);
    expect(hasRole("EDITOR", "VIEWER")).toBe(true);
    expect(hasRole("OWNER", "EDITOR")).toBe(true);
    expect(hasRole("VIEWER", "EDITOR")).toBe(false);
    expect(hasRole("EDITOR", "OWNER")).toBe(false);
  });

  it("returns false for undefined role", () => {
    expect(hasRole(undefined as unknown as Role, "VIEWER")).toBe(false);
  });
});

describe("hasPermission", () => {
  it("VIEWER can read but not create", () => {
    expect(hasPermission("VIEWER", "read", "workspaces")).toBe(true);
    expect(hasPermission("VIEWER", "create", "timeline_tasks")).toBe(false);
  });

  it("EDITOR can read and create operational data", () => {
    expect(hasPermission("EDITOR", "read", "budget_transactions")).toBe(true);
    expect(hasPermission("EDITOR", "create", "budget_transactions")).toBe(true);
    expect(hasPermission("EDITOR", "delete", "budget_transactions")).toBe(true);
  });

  it("OWNER can manage workspace members", () => {
    expect(hasPermission("OWNER", "manage", "workspace_members")).toBe(true);
    expect(hasPermission("EDITOR", "manage", "workspace_members")).toBe(false);
    expect(hasPermission("VIEWER", "manage", "workspace_members")).toBe(false);
  });

  it("returns false for undefined role", () => {
    expect(hasPermission(undefined as unknown as Role, "read", "workspaces")).toBe(
      false
    );
  });
});

describe("canManageWorkspace", () => {
  it("only OWNER can manage workspace", () => {
    expect(canManageWorkspace("OWNER")).toBe(true);
    expect(canManageWorkspace("EDITOR")).toBe(false);
    expect(canManageWorkspace("VIEWER")).toBe(false);
    expect(canManageWorkspace(undefined as unknown as Role)).toBe(false);
  });
});

describe("canEditOperationalData", () => {
  it("OWNER and EDITOR can edit, VIEWER cannot", () => {
    expect(canEditOperationalData("OWNER")).toBe(true);
    expect(canEditOperationalData("EDITOR")).toBe(true);
    expect(canEditOperationalData("VIEWER")).toBe(false);
  });
});

describe("canReadOnly", () => {
  it("all roles can read", () => {
    expect(canReadOnly("OWNER")).toBe(true);
    expect(canReadOnly("EDITOR")).toBe(true);
    expect(canReadOnly("VIEWER")).toBe(true);
    expect(canReadOnly(undefined as unknown as Role)).toBe(false);
  });
});
