// ---------------------------------------------------------------------------
// Storage service — Supabase Storage with mock fallback
// V + F | Wedding Command Center
// ---------------------------------------------------------------------------

import { supabase } from "@/lib/supabase/client";
import { isMockMode, getEnv } from "@/config/env";

export const STORAGE_BUCKETS = {
  MOODBOARD: "moodboard",
  VENDOR_INVOICES: "vendor-invoices",
  PAYMENT_RECEIPTS: "payment-receipts",
  CONTRACTS: "contracts",
  ADMIN_DOCUMENTS: "admin-documents",
  WEDDING_PHOTOS: "wedding-photos",
  ATTACHMENTS: "attachments",
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export const MAX_UPLOAD_SIZE_MB = getEnv().maxUploadSizeMB;

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "application/pdf",
  "text/plain",
];

// ---------------------------------------------------------------------------
// Storage error type
// ---------------------------------------------------------------------------

export class StorageError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "StorageError";
  }
}

// ---------------------------------------------------------------------------
// Upload result
// ---------------------------------------------------------------------------

export interface UploadResult {
  path: string;
  id: string;
  bucket: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  signedUrl: string | null;
}

// ---------------------------------------------------------------------------
// Storage service
// ---------------------------------------------------------------------------

export class StorageService {
  private bucket: StorageBucket;

  constructor(bucket: StorageBucket = STORAGE_BUCKETS.ATTACHMENTS) {
    this.bucket = bucket;
  }

  // Generate a unique storage path: bucket/userId/timestamp-random/fileName
  private generatePath(fileName: string, userId?: string): string {
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const timestamp = Date.now();
    const random = crypto.randomUUID().slice(0, 8);
    const prefix = userId ? `user/${userId}` : "anonymous";
    return `${prefix}/${timestamp}-${random}/${safeName}`;
  }

  // Validate file before upload
  validateFile(file: File): { valid: boolean; error?: string } {
    const maxBytes = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      return {
        valid: false,
        error: `File size exceeds ${MAX_UPLOAD_SIZE_MB} MB limit`,
      };
    }
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: `File type "${file.type}" is not allowed`,
      };
    }
    return { valid: true };
  }

  async upload(
    file: File,
    options: { userId?: string; entityType?: string; entityId?: string } = {}
  ): Promise<UploadResult> {
    const validation = this.validateFile(file);
    if (!validation.valid) {
      throw new StorageError(validation.error!, "VALIDATION_ERROR", 400);
    }

    const path = this.generatePath(file.name, options.userId);

    if (isMockMode()) {
      // Mock upload — clearly labeled
      const id = crypto.randomUUID();
      const result: UploadResult = {
        path,
        id,
        bucket: this.bucket,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        signedUrl: `/mock/storage/signed/${path}`,
      };
      return result;
    }

    try {
      const { data, error } = await supabase.storage
        .from(this.bucket)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        const e = error as any;
        throw new StorageError(e.message, e.code, e.statusCode);
      }

      // Get a signed URL for secure download (valid 1 hour)
      const { data: signedData, error: signedError } =
        await supabase.storage.from(this.bucket).createSignedUrl(path, 3600);

      if (signedError) {
        const e = signedError as any;
        throw new StorageError(e.message, e.code, 500);
      }

      return {
        path: data.path,
        id: crypto.randomUUID(),
        bucket: this.bucket,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        signedUrl: signedData.signedUrl ?? null,
      };
    } catch (err) {
      if (err instanceof StorageError) throw err;
      throw new StorageError(
        err instanceof Error ? err.message : "Upload failed",
        "UNKNOWN",
        500
      );
    }
  }

  async getSignedUrl(path: string, expiresIn: number = 3600): Promise<string> {
    if (isMockMode()) {
      return `/mock/storage/signed/${path}?expires=${expiresIn}`;
    }
    try {
      const { data, error } = await supabase.storage
        .from(this.bucket)
        .createSignedUrl(path, expiresIn);
      if (error) throw new StorageError((error as any).message, (error as any).code, (error as any).statusCode);
      return data.signedUrl;
    } catch (err) {
      if (err instanceof StorageError) throw err;
      throw new StorageError(
        err instanceof Error ? err.message : "Failed to get signed URL",
        "UNKNOWN",
        500
      );
    }
  }

  async download(path: string): Promise<Blob> {
    if (isMockMode()) {
      return new Blob([]);
    }
    try {
      const { data, error } = await supabase.storage.from(this.bucket).download(path);
      if (error) throw new StorageError((error as any).message, (error as any).code, (error as any).statusCode);
      return data;
    } catch (err) {
      if (err instanceof StorageError) throw err;
      throw new StorageError(
        err instanceof Error ? err.message : "Download failed",
        "UNKNOWN",
        500
      );
    }
  }

  async remove(path: string): Promise<void> {
    if (isMockMode()) return;
    try {
      const { error } = await supabase.storage.from(this.bucket).remove([path]);
      if (error) throw new StorageError((error as any).message, (error as any).code, (error as any).statusCode);
    } catch (err) {
      if (err instanceof StorageError) throw err;
      throw new StorageError(
        err instanceof Error ? err.message : "Delete failed",
        "UNKNOWN",
        500
      );
    }
  }

  async list(): Promise<Array<{ name: string; path: string; size: number }>> {
    if (isMockMode()) return [];
    try {
      const { data, error } = await supabase.storage.from(this.bucket).list();
      if (error) throw new StorageError((error as any).message, (error as any).code, (error as any).statusCode);
      return (data ?? []).map((f: any) => ({
        name: f.name,
        path: f.path ?? "",
        size: f.metadata?.size ?? 0,
      }));
    } catch (err) {
      if (err instanceof StorageError) throw err;
      throw new StorageError(
        err instanceof Error ? err.message : "List failed",
        "UNKNOWN",
        500
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Attachment record service (database metadata for files)
// ---------------------------------------------------------------------------

export interface AttachmentRecord {
  id: string;
  workspace_id: string;
  entity_type: string;
  entity_id: string;
  file_path: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  storage_bucket: string;
  uploaded_by: string | null;
  created_at: string;
}

export class AttachmentService {
  async create(record: Omit<AttachmentRecord, "id" | "created_at">) {
    if (isMockMode()) {
      return {
        data: { ...record, id: crypto.randomUUID(), created_at: new Date().toISOString() },
        error: null,
      };
    }
    return supabase.from("attachments").insert(record).select().single();
  }

  async listByEntity(entityType: string, entityId: string) {
    if (isMockMode()) {
      return { data: [], error: null };
    }
    return supabase
      .from("attachments")
      .select("*")
      .eq("entity_type", entityType)
      .eq("entity_id", entityId)
      .order("created_at", { ascending: false });
  }

  async remove(id: string) {
    if (isMockMode()) return { error: null };
    return supabase.from("attachments").delete().eq("id", id);
  }
}

export const storageService = new StorageService();
export const attachmentService = new AttachmentService();
