import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, DocumentType } from "@/types/database";

export const documentBucket = "student-documents";
export const maxDocumentSize = 10 * 1024 * 1024;
export const allowedDocumentTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "text/plain",
]);

type Client = SupabaseClient<Database>;

export async function listDocuments(client: Client, userId: string) {
  const { data, error } = await client
    .from("documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Unable to load documents: ${error.message}`);
  return data ?? [];
}

export async function uploadDocument(
  client: Client,
  userId: string,
  file: File,
  documentType: DocumentType,
) {
  if (file.size > maxDocumentSize) {
    throw new Error("Choose a file smaller than 10 MB.");
  }
  if (!allowedDocumentTypes.has(file.type)) {
    throw new Error("Choose a PDF, DOC, DOCX, JPG, PNG, or TXT file.");
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${userId}/${crypto.randomUUID()}-${safeFileName}`;
  const storage = client.storage.from(documentBucket);
  const { error: uploadError } = await storage.upload(storagePath, file, {
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) {
    throw new Error(`Unable to upload document: ${uploadError.message}`);
  }

  const { data, error } = await client
    .from("documents")
    .insert({
      user_id: userId,
      file_name: file.name,
      file_type: file.type,
      storage_path: storagePath,
      document_type: documentType,
    })
    .select("*")
    .single();

  if (error) {
    const { error: cleanupError } = await storage.remove([storagePath]);
    if (cleanupError) {
      throw new Error(
        `Document metadata could not be saved, and the uploaded file could not be removed: ${cleanupError.message}`,
      );
    }
    throw new Error(`Unable to save document details: ${error.message}`);
  }

  return data;
}

export async function createDocumentLink(client: Client, storagePath: string) {
  const { data, error } = await client.storage
    .from(documentBucket)
    .createSignedUrl(storagePath, 60);
  if (error) throw new Error(`Unable to open document: ${error.message}`);
  return data.signedUrl;
}

export async function deleteDocument(
  client: Client,
  userId: string,
  document: {
    id: string;
    storage_path: string;
    file_name: string;
    file_type: string;
    document_type: DocumentType;
    created_at: string;
  },
) {
  const { error: metadataError } = await client
    .from("documents")
    .delete()
    .eq("id", document.id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (metadataError) {
    throw new Error(`Unable to delete document details: ${metadataError.message}`);
  }

  const { error: storageError } = await client.storage
    .from(documentBucket)
    .remove([document.storage_path]);

  if (storageError) {
    const { error: restoreError } = await client.from("documents").insert({
      user_id: userId,
      file_name: document.file_name,
      file_type: document.file_type,
      storage_path: document.storage_path,
      document_type: document.document_type,
    });
    if (restoreError) {
      throw new Error(
        `The file could not be deleted and its database entry could not be restored: ${restoreError.message}`,
      );
    }
    throw new Error(`Unable to remove document file: ${storageError.message}`);
  }
}
