import apiClient from "./client";
import type { MediaLink } from "@/lib/types";

const BUCKET = "lot-media";

/**
 * Map media type to its storage folder.
 */
const TYPE_FOLDERS: Record<MediaLink["type"], string> = {
  photo: "photos",
  video: "videos",
  document: "documents",
};

export async function getMediaForLot(lotId: number): Promise<MediaLink[]> {
  const response = await apiClient.get<MediaLink[]>(
    `/rest/v1/media_links?lot_id=eq.${lotId}&select=*&order=sequence_order.asc`
  );
  return response.data;
}

/**
 * Get count of photos for a lot (for pre-upload validation).
 */
export async function getPhotoCountForLot(lotId: number): Promise<number> {
  const response = await apiClient.get<MediaLink[]>(
    `/rest/v1/media_links?lot_id=eq.${lotId}&type=eq.photo&select=id`,
    { headers: { Prefer: "count=exact" } }
  );
  const contentRange = response.headers["content-range"] ?? "";
  const totalMatch = contentRange.match(/\/(\d+)/);
  return totalMatch ? Number(totalMatch[1]) : response.data.length;
}

/**
 * Get count of videos for a lot (for pre-upload validation).
 */
export async function getVideoCountForLot(lotId: number): Promise<number> {
  const response = await apiClient.get<MediaLink[]>(
    `/rest/v1/media_links?lot_id=eq.${lotId}&type=eq.video&select=id`,
    { headers: { Prefer: "count=exact" } }
  );
  const contentRange = response.headers["content-range"] ?? "";
  const totalMatch = contentRange.match(/\/(\d+)/);
  return totalMatch ? Number(totalMatch[1]) : response.data.length;
}

/**
 * Get the next sequence_order value for a new photo in a lot.
 */
async function getNextSequenceOrder(lotId: number): Promise<number> {
  const response = await apiClient.get<MediaLink[]>(
    `/rest/v1/media_links?lot_id=eq.${lotId}&type=eq.photo&select=sequence_order&order=sequence_order.desc&limit=1`
  );
  if (response.data.length === 0) return 0;
  return (response.data[0].sequenceOrder ?? 0) + 1;
}

/**
 * Upload a file to Supabase Storage and create a media_links row.
 *
 * Files are organized by lot, then type:
 *   lot-media/{lotId}/photos/{timestamp}-{filename}
 *   lot-media/{lotId}/videos/{timestamp}-{filename}
 *   lot-media/{lotId}/documents/{timestamp}-{filename}
 */
export async function uploadAndCreateMediaLink(
  lotId: number,
  file: File,
  type: MediaLink["type"],
  onUploadProgress?: (percent: number) => void
): Promise<MediaLink> {
  const folder = TYPE_FOLDERS[type];
  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${lotId}/${folder}/${timestamp}-${safeName}`;

  // Upload to Supabase Storage with progress tracking
  await apiClient.post(`/storage/v1/object/${BUCKET}/${path}`, file, {
    headers: {
      "Content-Type": file.type,
    },
    onUploadProgress: onUploadProgress
      ? (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(percent);
          }
        }
      : undefined,
  });

  // Build the public URL
  const baseUrl = apiClient.defaults.baseURL;
  const publicUrl = `${baseUrl}/storage/v1/object/public/${BUCKET}/${path}`;

  // Determine sequence_order for photos
  const sequenceOrder = type === "photo" ? await getNextSequenceOrder(lotId) : 0;

  // Create the media_links row with the storage URL
  const response = await apiClient.post<MediaLink[]>(
    "/rest/v1/media_links",
    { lotId, url: publicUrl, type, sequenceOrder },
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

/**
 * Create a media_links row with an existing URL (no upload).
 * Use this for URLs that already exist (e.g., external links, migrations).
 */
export async function createMediaLink(data: {
  lotId: number;
  url: string;
  type: MediaLink["type"];
}): Promise<MediaLink> {
  const response = await apiClient.post<MediaLink[]>(
    "/rest/v1/media_links",
    data,
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

/**
 * Batch update sequence_order for media links (used after drag-and-drop reorder).
 */
export async function reorderMediaLinks(
  items: { id: number; sequenceOrder: number }[]
): Promise<void> {
  await Promise.all(
    items.map((item) =>
      apiClient.patch(
        `/rest/v1/media_links?id=eq.${item.id}`,
        { sequenceOrder: item.sequenceOrder },
        { headers: { Prefer: "return=minimal" } }
      )
    )
  );
}

/**
 * Delete a media_links row. If the URL points to our Storage bucket,
 * also delete the file from Storage.
 */
export async function deleteMediaLink(id: number, url?: string): Promise<void> {
  // Delete the DB row
  await apiClient.delete(`/rest/v1/media_links?id=eq.${id}`);

  // If URL is in our bucket, clean up the storage file
  if (url) {
    const bucketPrefix = `/storage/v1/object/public/${BUCKET}/`;
    const idx = url.indexOf(bucketPrefix);
    if (idx !== -1) {
      const storagePath = url.substring(idx + bucketPrefix.length);
      await apiClient.delete(
        `/storage/v1/object/${BUCKET}/${storagePath}`
      ).catch(() => {
        // Storage cleanup is best-effort — don't fail the delete
      });
    }
  }
}
