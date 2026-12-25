// ---------------------------------------------------------------------------
// Database types for Supabase
// ---------------------------------------------------------------------------
// This file is populated by `supabase gen types typescript --local`
// after migrations are applied to a local Supabase instance.
// Until then, minimal placeholder types are provided.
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

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DatabasePublicTables = Database["public"]["Tables"];
