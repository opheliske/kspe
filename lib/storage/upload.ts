"use client";

import { createClient } from "@/lib/supabase/client";
import { compressImage, validateFileSize, isPDF, MAX_PDF_SIZE_MB } from "./compress";

const supabase = createClient();

export async function uploadPatientMedia(
  file: File,
  patientId: string,
  bucket: "patient-media" | "documents" | "avatars"
): Promise<string> {
  let uploadFile = file;

  if (bucket === "documents") {
    if (!isPDF(file)) throw new Error("Seuls les fichiers PDF sont acceptés.");
    if (!validateFileSize(file, MAX_PDF_SIZE_MB)) {
      throw new Error(`Le fichier dépasse ${MAX_PDF_SIZE_MB} MB. Veuillez le re-scanner à une résolution inférieure.`);
    }
  } else if (bucket === "patient-media" || bucket === "avatars") {
    uploadFile = await compressImage(file);
  }

  const ext = bucket === "documents" ? "pdf" : "webp";
  const filename = `${patientId}/${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filename, uploadFile, { upsert: false });

  if (error) throw new Error(error.message);

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return urlData.publicUrl;
}

export function getThumbnailUrl(url: string, width = 400): string {
  const base = url.split("?")[0];
  return `${base}?width=${width}&format=webp`;
}
