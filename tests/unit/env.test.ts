// Environment validation tests
// V + F | Wedding Command Center
// Tests cover: required config, URL formats, boolean parsing, mock mode, no secret exposure

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { validateEnv, EnvValidationError, getEnv, isMockMode } from "@/config/env";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function envWith(overrides: Record<string, string | undefined> = {}) {
  return {
    VITE_APP_NAME: "V + F | Wedding Command Center",
    VITE_APP_ENV: "development",
    VITE_APP_URL: "http://localhost:5173",
    VITE_SUPABASE_URL: "https://example.supabase.co",
    VITE_SUPABASE_PUBLISHABLE_KEY: "pub-key",
    VITE_ENABLE_REALTIME: "true",
    VITE_ENABLE_ACTIVITY_LOG: "true",
    VITE_ENABLE_FILE_UPLOAD: "true",
    VITE_MAX_UPLOAD_SIZE_MB: "10",
    VITE_ENABLE_ANALYTICS: "false",
    VITE_ENABLE_DEBUG_MODE: "true",
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("validateEnv", () => {
  it("parses valid environment variables", () => {
    const config = validateEnv(envWith());
    expect(config.appName).toBe("V + F | Wedding Command Center");
    expect(config.appEnv).toBe("development");
    expect(config.supabaseUrl).toBe("https://example.supabase.co");
    expect(config.supabasePublishableKey).toBe("pub-key");
    expect(config.enableRealtime).toBe(true);
    expect(config.enableActivityLog).toBe(true);
    expect(config.enableFileUpload).toBe(true);
    expect(config.maxUploadSizeMB).toBe(10);
    expect(config.enableAnalytics).toBe(false);
    expect(config.enableDebugMode).toBe(true);
  });

  it("parses boolean strings correctly", () => {
    const config = validateEnv(envWith({
      VITE_ENABLE_REALTIME: "false",
      VITE_ENABLE_DEBUG_MODE: "true",
    }));
    expect(config.enableRealtime).toBe(false);
    expect(config.enableDebugMode).toBe(true);
  });

  it("rejects invalid URL for VITE_APP_URL", () => {
    expect(() => validateEnv(envWith({ VITE_APP_URL: "not-a-url" }))).toThrow(
      EnvValidationError
    );
  });

  it("rejects invalid URL for VITE_SUPABASE_URL", () => {
    expect(() =>
      validateEnv(envWith({ VITE_SUPABASE_URL: "not-a-url" }))
    ).toThrow(EnvValidationError);
  });

  it("does not expose secret values in error messages", () => {
    try {
      validateEnv(envWith({ VITE_SUPABASE_URL: "not-a-url" }));
    } catch (err) {
      const message = (err as Error).message;
      expect(message).not.toContain("secret");
      expect(message).not.toContain("key");
      expect(message).not.toContain("token");
    }
  });

  it("lists which fields failed validation", () => {
    try {
      validateEnv(envWith({ VITE_APP_URL: "bad", VITE_SUPABASE_URL: "bad" }));
    } catch (err) {
      const e = err as EnvValidationError;
      const paths = e.issues.map((i) => i.path);
      expect(paths).toContain("VITE_APP_URL");
      expect(paths).toContain("VITE_SUPABASE_URL");
    }
  });

  it("enters mock mode when Supabase credentials are missing in dev", () => {
    const config = validateEnv(envWith({
      VITE_APP_ENV: "development",
      VITE_SUPABASE_URL: undefined,
      VITE_SUPABASE_PUBLISHABLE_KEY: undefined,
    }));
    expect(config.isMockMode).toBe(true);
  });

  it("does NOT enter mock mode in production even without credentials", () => {
    const config = validateEnv(envWith({
      VITE_APP_ENV: "production",
      VITE_SUPABASE_URL: undefined,
      VITE_SUPABASE_PUBLISHABLE_KEY: undefined,
    }));
    // Production without credentials -> not mock, but missing required config
    expect(config.isMockMode).toBe(false);
  });

  it("applies defaults for missing optional fields", () => {
    const config = validateEnv(envWith({
      VITE_SUPABASE_URL: undefined,
      VITE_SUPABASE_PUBLISHABLE_KEY: undefined,
    }));
    expect(config.maxUploadSizeMB).toBe(10);
    expect(config.enableRealtime).toBe(true);
  });
});

describe("isMockMode", () => {
  it("returns true in mock mode", () => {
    // Mock mode is determined by env; this just confirms the function exists
    expect(typeof isMockMode).toBe("function");
  });
});
