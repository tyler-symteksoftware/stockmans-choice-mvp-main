"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { MediaLink, LotStatus } from "@/lib/types";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types";
import {
  uploadAndCreateMediaLink,
  deleteMediaLink,
} from "@/lib/api/media";
import {
  validateVideoFile,
  validateDocumentFile,
} from "@/lib/utils/media-validation";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils/cn";

export interface LotMediaUploaderProps {
  lotId: number;
  mediaLinks: MediaLink[];
  lotStatus: LotStatus;
  onMediaChange: () => void;
  className?: string;
}

interface StagedFile {
  file: File;
  previewUrl: string;
}

const canEdit = (status: LotStatus) =>
  status === LOT_LIFECYCLE_STATUS.DRAFT ||
  status === LOT_LIFECYCLE_STATUS.ACTIVE;

export function LotMediaUploader({
  lotId,
  mediaLinks,
  lotStatus,
  onMediaChange,
  className,
}: LotMediaUploaderProps) {
  const videoInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const [videoUploadProgress, setVideoUploadProgress] = useState<number | null>(null);
  const [documentUploadProgress, setDocumentUploadProgress] = useState<number | null>(null);
  const [stagedVideo, setStagedVideo] = useState<StagedFile | null>(null);
  const [stagedDocument, setStagedDocument] = useState<StagedFile | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<MediaLink | null>(null);

  const editable = canEdit(lotStatus);
  const photos = mediaLinks
    .filter((m) => m.type === "photo")
    .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const video = mediaLinks.find((m) => m.type === "video") ?? null;
  const document = mediaLinks.find((m) => m.type === "document") ?? null;

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (stagedVideo) URL.revokeObjectURL(stagedVideo.previewUrl);
      if (stagedDocument) URL.revokeObjectURL(stagedDocument.previewUrl);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Video file selection (stage only, no upload) ---
  const handleVideoSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = "";

      const videoCount = video ? 1 : 0;
      const validation = validateVideoFile(file, videoCount);
      if (!validation.valid) {
        setErrors([`${file.name}: ${validation.error}`]);
        return;
      }

      // Revoke previous staged video URL if any
      if (stagedVideo) URL.revokeObjectURL(stagedVideo.previewUrl);

      setErrors([]);
      setStagedVideo({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    },
    [video, stagedVideo]
  );

  // --- Document (PDF) file selection (stage only, no upload) ---
  const handleDocumentSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = "";

      const docCount = document ? 1 : 0;
      const validation = validateDocumentFile(file, docCount);
      if (!validation.valid) {
        setErrors([`${file.name}: ${validation.error}`]);
        return;
      }

      // Revoke previous staged document URL if any
      if (stagedDocument) URL.revokeObjectURL(stagedDocument.previewUrl);

      setErrors([]);
      setStagedDocument({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    },
    [document, stagedDocument]
  );

  // --- Remove staged files ---
  const removeStagedVideo = useCallback(() => {
    if (stagedVideo) {
      URL.revokeObjectURL(stagedVideo.previewUrl);
      setStagedVideo(null);
    }
  }, [stagedVideo]);

  const removeStagedDocument = useCallback(() => {
    if (stagedDocument) {
      URL.revokeObjectURL(stagedDocument.previewUrl);
      setStagedDocument(null);
    }
  }, [stagedDocument]);

  // --- Upload staged video ---
  const handleUploadVideo = useCallback(async () => {
    if (!stagedVideo) return;
    setErrors([]);
    setVideoUploadProgress(0);
    try {
      await uploadAndCreateMediaLink(lotId, stagedVideo.file, "video", (percent) => {
        setVideoUploadProgress(percent);
      });
      URL.revokeObjectURL(stagedVideo.previewUrl);
      setStagedVideo(null);
    } catch {
      setErrors([`${stagedVideo.file.name}: Upload failed. Please try again.`]);
    } finally {
      setVideoUploadProgress(null);
    }
    onMediaChange();
  }, [lotId, stagedVideo, onMediaChange]);

  // --- Upload staged document ---
  const handleUploadDocument = useCallback(async () => {
    if (!stagedDocument) return;
    setErrors([]);
    setDocumentUploadProgress(0);
    try {
      await uploadAndCreateMediaLink(lotId, stagedDocument.file, "document", (percent) => {
        setDocumentUploadProgress(percent);
      });
      URL.revokeObjectURL(stagedDocument.previewUrl);
      setStagedDocument(null);
    } catch {
      setErrors([`${stagedDocument.file.name}: Upload failed. Please try again.`]);
    } finally {
      setDocumentUploadProgress(null);
    }
    onMediaChange();
  }, [lotId, stagedDocument, onMediaChange]);

  // --- Delete ---
  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteMediaLink(deleteTarget.id, deleteTarget.url);
      onMediaChange();
    } catch {
      setErrors(["Failed to delete media. Please try again."]);
    } finally {
      setDeleteTarget(null);
    }
  }, [deleteTarget, onMediaChange]);

  // Extract filename from URL for display
  const getFilename = (url: string) => {
    try {
      const parts = url.split("/");
      const encoded = parts[parts.length - 1];
      const decoded = decodeURIComponent(encoded);
      // Strip timestamp prefix (e.g., "1711270800000-filename.pdf")
      const dashIndex = decoded.indexOf("-");
      return dashIndex > 0 ? decoded.substring(dashIndex + 1) : decoded;
    } catch {
      return "document.pdf";
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Errors */}
      {errors.length > 0 && (
        <div className="space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-sm text-red-600" role="alert">
              {err}
            </p>
          ))}
        </div>
      )}

      {/* Video */}
      <div>
        <h4 className="mb-2 text-sm font-medium text-[var(--ink)]">
          Video{" "}
          <span className="text-[var(--ink-muted)]">(optional, 1 max, up to 200 MB)</span>
        </h4>
        {video ? (
          <div className="relative max-w-xs">
            <video
              src={video.url}
              controls
              className="w-full rounded-none border border-[var(--border)]"
            >
              Your browser does not support the video tag.
            </video>
            {editable && (
              <button
                type="button"
                onClick={() => setDeleteTarget(video)}
                className="absolute right-2 top-2 rounded-none bg-black/50 px-2 py-1 text-sm text-white hover:bg-black/70"
              >
                Remove
              </button>
            )}
          </div>
        ) : editable ? (
          <>
            {videoUploadProgress !== null && (
              <div className="mb-2 flex items-center gap-2 rounded-none border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3">
                <div className="flex-1">
                  <div className="w-full rounded-none bg-gray-200">
                    <div
                      className="h-2 rounded-none bg-[var(--primary)] transition-all"
                      style={{ width: `${videoUploadProgress}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm text-[var(--ink-muted)]">
                  {videoUploadProgress}%
                </span>
              </div>
            )}
            {stagedVideo && videoUploadProgress === null ? (
              <div className="mb-2 max-w-xs">
                <div className="relative">
                  <video
                    src={stagedVideo.previewUrl}
                    className="w-full rounded-none border-2 border-dashed border-[var(--primary)] bg-[var(--surface-muted)]"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="rounded-none bg-black/60 px-2 py-1 text-xs text-white">
                      Staged: {stagedVideo.file.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeStagedVideo}
                    className="absolute right-2 top-2 rounded-none bg-black/50 px-2 py-1 text-sm text-white hover:bg-black/70"
                  >
                    Remove
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleUploadVideo}
                  className="mt-2 w-full rounded-none bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--primary-hover)]"
                >
                  Upload Video
                </button>
              </div>
            ) : videoUploadProgress === null ? (
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="flex items-center gap-2 rounded-none border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--ink-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <span className="text-lg">+</span>
                <span>Add video</span>
              </button>
            ) : null}
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              className="hidden"
              onChange={handleVideoSelect}
            />
          </>
        ) : null}
      </div>

      {/* PDF Document */}
      <div>
        <h4 className="mb-2 text-sm font-medium text-[var(--ink)]">
          PDF Document{" "}
          <span className="text-[var(--ink-muted)]">(optional, 1 max, up to 10 MB)</span>
        </h4>
        {document ? (
          <div className="relative inline-flex flex-col items-center gap-2 rounded-none border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <a
              href={document.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden hover:opacity-80"
            >
              <div className="h-32 w-24 overflow-hidden rounded-none border border-[var(--border)] bg-white">
                <iframe
                  src={`${document.url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                  title={getFilename(document.url)}
                  className="pointer-events-none border-none"
                  scrolling="no"
                  style={{
                    width: "300px",
                    height: "500px",
                    transformOrigin: "top left",
                    transform: "scale(0.32) translate(-20px, -44px)",
                    overflow: "hidden",
                  }}
                  tabIndex={-1}
                />
              </div>
              <span className="mt-2 block max-w-[160px] truncate text-center text-xs font-medium text-[var(--primary)] hover:underline">
                {getFilename(document.url)}
              </span>
            </a>
            {editable && (
              <button
                type="button"
                onClick={() => setDeleteTarget(document)}
                className="absolute right-1 top-1 rounded-none bg-black/50 p-1 text-white hover:bg-black/70"
                aria-label="Remove document"
              >
                <svg
                  className="h-3 w-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        ) : editable ? (
          <>
            {documentUploadProgress !== null && (
              <div className="mb-2 flex items-center gap-2 rounded-none border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3">
                <div className="flex-1">
                  <div className="w-full rounded-none bg-gray-200">
                    <div
                      className="h-2 rounded-none bg-[var(--primary)] transition-all"
                      style={{ width: `${documentUploadProgress}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm text-[var(--ink-muted)]">
                  {documentUploadProgress}%
                </span>
              </div>
            )}
            {stagedDocument && documentUploadProgress === null ? (
              <div className="mb-2 inline-flex flex-col items-center gap-2">
                <div className="relative rounded-none border-2 border-dashed border-[var(--primary)] bg-[var(--surface-muted)] p-4">
                  <div className="h-32 w-24 overflow-hidden rounded-none border border-[var(--border)] bg-white">
                    <iframe
                      src={`${stagedDocument.previewUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                      title={stagedDocument.file.name}
                      className="pointer-events-none border-none"
                      scrolling="no"
                      style={{
                        width: "300px",
                        height: "500px",
                        transformOrigin: "top left",
                        transform: "scale(0.32) translate(-20px, -44px)",
                        overflow: "hidden",
                      }}
                      tabIndex={-1}
                    />
                  </div>
                  <span className="mt-2 block max-w-[160px] truncate text-center text-xs font-medium text-[var(--ink-muted)]">
                    Staged: {stagedDocument.file.name}
                  </span>
                  <button
                    type="button"
                    onClick={removeStagedDocument}
                    className="absolute right-1 top-1 rounded-none bg-black/50 p-1 text-white hover:bg-black/70"
                    aria-label="Remove staged document"
                  >
                    <svg
                      className="h-3 w-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleUploadDocument}
                  className="w-full rounded-none bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--primary-hover)]"
                >
                  Upload PDF
                </button>
              </div>
            ) : documentUploadProgress === null ? (
              <button
                type="button"
                onClick={() => documentInputRef.current?.click()}
                className="flex items-center gap-2 rounded-none border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--ink-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <span className="text-lg">+</span>
                <span>Add PDF document</span>
              </button>
            ) : null}
            <input
              ref={documentInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleDocumentSelect}
            />
          </>
        ) : null}
      </div>

      {/* Legacy Photos (read-only) */}
      {photos.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-medium text-[var(--ink)]">
            Photos{" "}
            <span className="text-[var(--ink-muted)]">
              ({photos.length} existing)
            </span>
          </h4>
          <div className="flex flex-wrap gap-3">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative h-24 w-24 overflow-hidden rounded-none border border-[var(--border)] bg-[var(--surface-muted)]"
              >
                <img
                  src={photo.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-1 top-1 rounded-none bg-[var(--primary)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Cover
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.type ?? "media"}?`}
        message="This will permanently remove this file. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
