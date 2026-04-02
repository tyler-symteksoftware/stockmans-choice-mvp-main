const MAX_PHOTOS = 10;
const MAX_VIDEOS = 1;
const MAX_DOCUMENTS = 1;
const MAX_PHOTO_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200 MB
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // 10 MB

const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const ACCEPTED_DOCUMENT_TYPES = ["application/pdf"];

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePhotoFile(
  file: File,
  currentPhotoCount: number
): ValidationResult {
  if (currentPhotoCount >= MAX_PHOTOS) {
    return {
      valid: false,
      error: `Maximum of ${MAX_PHOTOS} photos per lot reached.`,
    };
  }

  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Unsupported file type. Accepted photo formats: JPEG, PNG, WebP.",
    };
  }

  if (file.size > MAX_PHOTO_SIZE) {
    return {
      valid: false,
      error: `File exceeds the 10 MB photo size limit.`,
    };
  }

  return { valid: true };
}

export function validateVideoFile(
  file: File,
  currentVideoCount: number
): ValidationResult {
  if (currentVideoCount >= MAX_VIDEOS) {
    return {
      valid: false,
      error: "Only 1 video allowed per lot. Delete the existing video first.",
    };
  }

  if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
    return {
      valid: false,
      error:
        "Unsupported file type. Accepted video formats: MP4, QuickTime (MOV), WebM.",
    };
  }

  if (file.size > MAX_VIDEO_SIZE) {
    return {
      valid: false,
      error: `File exceeds the 200 MB video size limit.`,
    };
  }

  return { valid: true };
}

export function validateDocumentFile(
  file: File,
  currentDocumentCount: number
): ValidationResult {
  if (currentDocumentCount >= MAX_DOCUMENTS) {
    return {
      valid: false,
      error: "Only 1 PDF document allowed per lot. Delete the existing document first.",
    };
  }

  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Unsupported file type. Only PDF documents are accepted.",
    };
  }

  if (file.size > MAX_DOCUMENT_SIZE) {
    return {
      valid: false,
      error: `File exceeds the 10 MB document size limit.`,
    };
  }

  return { valid: true };
}
