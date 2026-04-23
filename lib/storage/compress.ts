"use client";

import imageCompression from "browser-image-compression";

export async function compressImage(file: File): Promise<File> {
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    initialQuality: 0.85,
    fileType: "image/webp",
  });
}

export function validateFileSize(file: File, maxMB: number): boolean {
  return file.size <= maxMB * 1024 * 1024;
}

export function isPDF(file: File): boolean {
  return file.type === "application/pdf";
}

export function isImage(file: File): boolean {
  return file.type.startsWith("image/");
}

export const MAX_PDF_SIZE_MB = 2;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];
