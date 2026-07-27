import { useMutation, useQuery } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";

type StorageBucket = "order-media" | "store-assets";

interface CreateSignedUrlOptions {
  bucket: StorageBucket;
  path: string;
  expiresIn?: number;
}

interface CreateSignedUrlsOptions {
  bucket: StorageBucket;
  paths: string[];
  expiresIn?: number;
}

interface UploadFileOptions {
  bucket: StorageBucket;
  path: string;
  file: File | Blob;
  upsert?: boolean;
}

interface DeleteFileOptions {
  bucket: StorageBucket;
  paths: string[];
}

interface ListFilesOptions {
  bucket: StorageBucket;
  path?: string;
  limit?: number;
  offset?: number;
}

/**
 * Get signed URL for a single file
 */
export function useSignedUrl(options: CreateSignedUrlOptions) {
  return useQuery({
    queryKey: ["storage", "signed-url", options.bucket, options.path],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(options.bucket)
        .createSignedUrl(options.path, options.expiresIn ?? 3600);

      if (error) throw error;
      return data.signedUrl;
    },
    enabled: !!options.path,
    staleTime: (options.expiresIn ?? 3600) * 1000 * 0.9, // 90% of expiry time
  });
}

/**
 * Get signed URLs for multiple files
 */
export function useSignedUrls(options: CreateSignedUrlsOptions) {
  return useQuery({
    queryKey: ["storage", "signed-urls", options.bucket, options.paths.sort()],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(options.bucket)
        .createSignedUrls(options.paths, options.expiresIn ?? 3600);

      if (error) throw error;

      // Convert array to map for easier access
      const urlMap = new Map<string, string>();
      data.forEach((item) => {
        const path = item.signedUrl?.split("/").pop()?.split("?")[0];
        if (path && item.signedUrl) {
          urlMap.set(path, item.signedUrl);
        }
      });

      return urlMap;
    },
    enabled: options.paths.length > 0,
    staleTime: (options.expiresIn ?? 3600) * 1000 * 0.9,
  });
}

/**
 * Get public URL for a single file (if bucket is public)
 */
export function usePublicUrl(options: CreateSignedUrlOptions) {
  return useQuery({
    queryKey: ["storage", "public-url", options.bucket, options.path],
    queryFn: async () => {
      const supabase = createClient();
      const { data } = supabase.storage
        .from(options.bucket)
        .getPublicUrl(options.path);

      return data.publicUrl;
    },
    enabled: !!options.path,
    staleTime: Infinity, // Public URLs don't expire
  });
}

/**
 * Upload file to storage
 */
export function useUploadFile() {
  return useMutation({
    mutationFn: async ({
      bucket,
      path,
      file,
      upsert = false,
    }: UploadFileOptions) => {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { upsert });

      if (error) throw error;
      return data;
    },
  });
}

/**
 * Upload multiple files to storage
 */
export function useUploadFiles() {
  return useMutation({
    mutationFn: async (
      uploads: Array<{
        bucket: StorageBucket;
        path: string;
        file: File | Blob;
        upsert?: boolean;
      }>,
    ) => {
      const supabase = createClient();

      const results = await Promise.all(
        uploads.map(({ bucket, path, file, upsert = false }) =>
          supabase.storage.from(bucket).upload(path, file, { upsert }),
        ),
      );

      const errors = results.filter((r) => r.error);
      if (errors.length > 0) {
        throw new Error(
          `Failed to upload ${errors.length} file(s): ${errors[0].error?.message}`,
        );
      }

      return results.map((r) => r.data);
    },
  });
}

/**
 * Delete files from storage
 */
export function useDeleteFiles() {
  return useMutation({
    mutationFn: async ({ bucket, paths }: DeleteFileOptions) => {
      const supabase = createClient();
      const { data, error } = await supabase.storage.from(bucket).remove(paths);

      if (error) throw error;
      return data;
    },
  });
}

/**
 * List files in a bucket
 */
export function useListFiles(options: ListFilesOptions) {
  return useQuery({
    queryKey: ["storage", "list", options.bucket, options.path ?? ""],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(options.bucket)
        .list(options.path, {
          limit: options.limit,
          offset: options.offset,
        });

      if (error) throw error;
      return data;
    },
    enabled: !!options.bucket,
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Download file from storage
 */
export function useDownloadFile(options: CreateSignedUrlOptions) {
  return useQuery({
    queryKey: ["storage", "download", options.bucket, options.path],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(options.bucket)
        .download(options.path);

      if (error) throw error;
      return data;
    },
    enabled: !!options.path,
    staleTime: (options.expiresIn ?? 3600) * 1000 * 0.9,
  });
}

/**
 * Helper function to add signed URLs to media objects
 */
export async function addSignedUrlsToMedia<T extends { file_path: string }>(
  bucket: StorageBucket,
  mediaItems: T[],
  expiresIn: number = 3600,
): Promise<Array<T & { signed_url: string | null }>> {
  const supabase = createClient();

  const paths = mediaItems.map((m) => m.file_path);

  if (paths.length === 0) return [];

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrls(paths, expiresIn);

  if (error) throw error;

  const urlMap = new Map<string, string>();
  data.forEach((item) => {
    if (item.path && item.signedUrl) {
      urlMap.set(item.path, item.signedUrl);
    }
  });

  return mediaItems.map((media) => ({
    ...media,
    signed_url: urlMap.get(media.file_path) || null,
  }));
}

/**
 * Helper function to add signed URL to a single media object
 */
export async function addSignedUrlToMedia<T extends { file_path: string }>(
  bucket: StorageBucket,
  media: T,
  expiresIn: number = 3600,
): Promise<T & { signed_url: string | null }> {
  const supabase = createClient();

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(media.file_path, expiresIn);

  if (error) throw error;
  if (!data) throw new Error("No data returned from Supabase");

  return {
    ...media,
    signed_url: data.signedUrl ?? null,
  };
}
