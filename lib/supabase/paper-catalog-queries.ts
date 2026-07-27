import { createClient } from "@/lib/supabase/client";
import type {
  PaperCatalog,
  PaperCatalogInsert,
  PaperCatalogUpdate,
} from "@/types/paper-catalog";

const BUCKET_NAME = "paper-catalogs";

export async function getPaperCatalogs(
  storeId: string,
): Promise<PaperCatalog[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("paper_catalogs")
    .select("*")
    .eq("store_id", storeId)
    .order("code", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createPaperCatalog(
  paper: PaperCatalogInsert,
): Promise<PaperCatalog> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("paper_catalogs")
    .insert(paper)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updatePaperCatalog(
  id: string,
  updates: PaperCatalogUpdate,
): Promise<PaperCatalog> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("paper_catalogs")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deletePaperCatalog(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("paper_catalogs").delete().eq("id", id);

  if (error) throw error;
}

export async function uploadPaperCatalogPdf(
  storeId: string,
  file: File,
): Promise<string> {
  const supabase = createClient();
  const timestamp = Date.now();
  const filePath = `${storeId}/catalog-${timestamp}.pdf`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error) throw error;
  return filePath;
}

export async function getPaperCatalogPdfUrl(
  storeId: string,
): Promise<string | null> {
  const supabase = createClient();

  const { data: files, error: listError } = await supabase.storage
    .from(BUCKET_NAME)
    .list(storeId, {
      sortBy: { column: "created_at", order: "desc" },
      limit: 1,
    });

  if (listError || !files || files.length === 0) {
    return null;
  }

  const latestFile = files[0];
  const filePath = `${storeId}/${latestFile.name}`;

  const { data: signedUrlData } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, 3600);

  return signedUrlData?.signedUrl || null;
}

export async function deletePaperCatalogPdf(filePath: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([filePath]);

  if (error) throw error;
}
