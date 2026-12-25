import { z } from "zod";

// ---------------------------------------------------------------------------
// Environment schema (client-side only, VITE_ prefixed)
// Server-only secrets must NOT be validated here; they are validated by the
// server-side boundary if one exists. Frontend never sees them.
// ---------------------------------------------------------------------------

const envSchema = z.object({
  VITE_APP_NAME: z.string().default("V + F | Wedding Command Center"),
  VITE_APP_ENV: z.enum(["development", "production", "test"]).default("development"),
  VITE_APP_URL: z.string().url().default("http://localhost:5173"),
  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  VITE_ENABLE_REALTIME: z.string().transform((val) => val === "true").default("true"),
  VITE_ENABLE_ACTIVITY_LOG: z.string().transform((val) => val === "true").default("true"),
  VITE_ENABLE_FILE_UPLOAD: z.string().transform((val) => val === "true").default("true"),
  VITE_MAX_UPLOAD_SIZE_MB: z
    .string()
    .transform((val) => parseInt(val, 10) || 10)
    .default("10"),
  VITE_ENABLE_ANALYTICS: z.string().transform((val) => val === "true").default("false"),
  VITE_ENABLE_DEBUG_MODE: z.string().transform((val) => val === "true").default("false"),
});

type EnvSchemaOutput = z.infer<typeof envSchema>;

// ---------------------------------------------------------------------------
// Validation result
// ---------------------------------------------------------------------------

export interface EnvConfig {
  appName: string;
  appEnv: "development" | "production" | "test";
  appUrl: string;
  supabaseUrl: string | undefined;
  supabasePublishableKey: string | undefined;
  enableRealtime: boolean;
  enableActivityLog: boolean;
  enableFileUpload: boolean;
  maxUploadSizeMB: number;
  enableAnalytics: boolean;
  enableDebugMode: boolean;
  isMockMode: boolean;
}

export class EnvValidationError extends Error {
  constructor(public issues: Array<{ path: string; message: string }>) {
    super("Environment validation failed");
    this.name = "EnvValidationError";
  }
}

// ---------------------------------------------------------------------------
// Validate and parse environment variables
// ---------------------------------------------------------------------------

export function validateEnv(rawEnv: Record<string, string | undefined>): EnvConfig {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    // Never expose secret values in errors — only list which fields failed.
    const fieldIssues = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    throw new EnvValidationError(fieldIssues);
  }

  const data = parsed.data as EnvSchemaOutput;

  // Mock mode: when real Supabase credentials are unavailable, the app runs
  // in a clearly labeled mock state. Production builds must not silently
  // fall back to mock authentication.
  const isMockMode =
    data.VITE_APP_ENV !== "production" &&
    (!data.VITE_SUPABASE_URL || !data.VITE_SUPABASE_PUBLISHABLE_KEY);

  return {
    appName: data.VITE_APP_NAME,
    appEnv: data.VITE_APP_ENV,
    appUrl: data.VITE_APP_URL,
    supabaseUrl: data.VITE_SUPABASE_URL,
    supabasePublishableKey: data.VITE_SUPABASE_PUBLISHABLE_KEY,
    enableRealtime: data.VITE_ENABLE_REALTIME,
    enableActivityLog: data.VITE_ENABLE_ACTIVITY_LOG,
    enableFileUpload: data.VITE_ENABLE_FILE_UPLOAD,
    maxUploadSizeMB: data.VITE_MAX_UPLOAD_SIZE_MB,
    enableAnalytics: data.VITE_ENABLE_ANALYTICS,
    enableDebugMode: data.VITE_ENABLE_DEBUG_MODE,
    isMockMode,
  };
}

// ---------------------------------------------------------------------------
// Runtime access (Vite injects import.meta.env)
// ---------------------------------------------------------------------------

declare global {
  interface ImportMeta {
    env: Record<string, string | undefined>;
  }
}

function readEnv(): Record<string, string | undefined> {
  return {
    VITE_APP_NAME: import.meta.env?.VITE_APP_NAME,
    VITE_APP_ENV: import.meta.env?.VITE_APP_ENV,
    VITE_APP_URL: import.meta.env?.VITE_APP_URL,
    VITE_SUPABASE_URL: import.meta.env?.VITE_SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY,
    VITE_ENABLE_REALTIME: import.meta.env?.VITE_ENABLE_REALTIME,
    VITE_ENABLE_ACTIVITY_LOG: import.meta.env?.VITE_ENABLE_ACTIVITY_LOG,
    VITE_ENABLE_FILE_UPLOAD: import.meta.env?.VITE_ENABLE_FILE_UPLOAD,
    VITE_MAX_UPLOAD_SIZE_MB: import.meta.env?.VITE_MAX_UPLOAD_SIZE_MB,
    VITE_ENABLE_ANALYTICS: import.meta.env?.VITE_ENABLE_ANALYTICS,
    VITE_ENABLE_DEBUG_MODE: import.meta.env?.VITE_ENABLE_DEBUG_MODE,
  };
}

let cachedEnv: EnvConfig | null = null;

export function getEnv(): EnvConfig {
  if (cachedEnv) return cachedEnv;
  cachedEnv = validateEnv(readEnv());
  return cachedEnv;
}

export function isMockMode(): boolean {
  return getEnv().isMockMode;
}
