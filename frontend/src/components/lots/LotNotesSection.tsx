"use client";

import { useState, useEffect, useCallback } from "react";
import {
  createLotNote,
  getNotesForLot,
  updateLotNote,
  deleteLotNote,
} from "@/lib/api/lot-notes";
import type { LotNote } from "@/lib/types/lot-note";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const MAX_NOTE_LENGTH = 2000;

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

interface LotNotesSectionProps {
  lotId: number;
}

export function LotNotesSection({ lotId }: LotNotesSectionProps) {
  const { user } = useAuth();
  const [notes, setNotes] = useState<LotNote[]>([]);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isEditSaving, setIsEditSaving] = useState(false);

  // Delete confirmation state
  const [deleteConfirmNoteId, setDeleteConfirmNoteId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    getNotesForLot(lotId)
      .then(setNotes)
      .catch(() => setNotes([]))
      .finally(() => setIsLoading(false));
  }, [lotId]);

  const handleSubmit = useCallback(async () => {
    const trimmed = content.trim();
    if (!trimmed || !user) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const newNote = await createLotNote(lotId, user.id, trimmed);
      setNotes((prev) => [newNote, ...prev]);
      setContent("");
    } catch {
      setError("Failed to save note. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [content, lotId, user]);

  const handleEditStart = useCallback((note: LotNote) => {
    setEditingNoteId(note.id);
    setEditContent(note.content);
    setError(null);
  }, []);

  const handleEditCancel = useCallback(() => {
    setEditingNoteId(null);
    setEditContent("");
  }, []);

  const handleEditSave = useCallback(async () => {
    if (!editingNoteId) return;
    const trimmed = editContent.trim();
    if (!trimmed || trimmed.length > MAX_NOTE_LENGTH) return;

    setError(null);
    setIsEditSaving(true);
    try {
      const updated = await updateLotNote(editingNoteId, trimmed);
      setNotes((prev) =>
        prev.map((n) => (n.id === editingNoteId ? updated : n))
      );
      setEditingNoteId(null);
      setEditContent("");
    } catch {
      setError("Failed to update note. Please try again.");
    } finally {
      setIsEditSaving(false);
    }
  }, [editingNoteId, editContent]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfirmNoteId) return;

    setError(null);
    try {
      await deleteLotNote(deleteConfirmNoteId);
      setNotes((prev) => prev.filter((n) => n.id !== deleteConfirmNoteId));
    } catch {
      setError("Failed to delete note. Please try again.");
    } finally {
      setDeleteConfirmNoteId(null);
    }
  }, [deleteConfirmNoteId]);

  const trimmedLength = content.trim().length;
  const isDisabled =
    isSubmitting || trimmedLength === 0 || trimmedLength > MAX_NOTE_LENGTH;

  const editTrimmedLength = editContent.trim().length;
  const isEditDisabled =
    isEditSaving || editTrimmedLength === 0 || editTrimmedLength > MAX_NOTE_LENGTH;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[var(--ink)]">Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Input form */}
        <div className="space-y-2">
          <textarea
            className="w-full rounded-none border border-[var(--border)] bg-white px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
            rows={3}
            placeholder="Add a note..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_NOTE_LENGTH}
            disabled={isSubmitting}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--ink-muted)]">
              {trimmedLength}/{MAX_NOTE_LENGTH}
            </span>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isDisabled}
              isLoading={isSubmitting}
            >
              {isSubmitting ? "Saving…" : "Add Note"}
            </Button>
          </div>
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* Notes log */}
        {isLoading ? (
          <p className="text-sm text-[var(--ink-muted)]">Loading notes…</p>
        ) : notes.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">No notes yet.</p>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => {
              const isOwner = note.authorId === user?.id;
              const isEditing = editingNoteId === note.id;

              return (
                <div
                  key={note.id}
                  className="rounded-none border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {note.authorName}
                    </span>
                    <span className="whitespace-nowrap text-xs text-[var(--ink-muted)]">
                      {formatTimestamp(note.createdAt)}
                      {note.updatedAt && (
                        <span className="ml-1 italic">(edited)</span>
                      )}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="mt-2 space-y-2">
                      <textarea
                        className="w-full rounded-none border border-[var(--border)] bg-white px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                        rows={3}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        maxLength={MAX_NOTE_LENGTH}
                        disabled={isEditSaving}
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[var(--ink-muted)]">
                          {editTrimmedLength}/{MAX_NOTE_LENGTH}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="danger"
                            onClick={handleEditCancel}
                            disabled={isEditSaving}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            onClick={handleEditSave}
                            disabled={isEditDisabled}
                            isLoading={isEditSaving}
                          >
                            {isEditSaving ? "Saving…" : "Save"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--ink)]">
                        {note.content}
                      </p>
                      {isOwner && (
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            className="rounded-none border border-[var(--border)] px-2 py-0.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                            onClick={() => handleEditStart(note)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="rounded-none border border-[var(--border)] px-2 py-0.5 text-xs font-medium text-[var(--ink)] hover:border-red-500 hover:text-red-600"
                            onClick={() => setDeleteConfirmNoteId(note.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={deleteConfirmNoteId !== null}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirmNoteId(null)}
      />
    </Card>
  );
}
