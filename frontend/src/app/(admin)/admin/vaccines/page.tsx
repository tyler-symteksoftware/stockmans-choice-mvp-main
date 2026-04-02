"use client";

import { useState, useEffect, useCallback } from "react";
import { getAllVaccines, createVaccine, updateVaccine, deleteVaccine } from "@/lib/api/vaccines";
import type { Vaccine } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { typography } from "@/styles/tokens";

export default function AdminVaccinesPage() {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editTarget, setEditTarget] = useState<Vaccine | null>(null);
  const [editName, setEditName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Vaccine | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchVaccines = useCallback(async () => {
    try {
      const data = await getAllVaccines();
      setVaccines(data);
    } catch {
      setVaccines([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVaccines();
  }, [fetchVaccines]);

  const handleAdd = useCallback(async () => {
    const trimmed = newName.trim();
    if (!trimmed) {
      setError("Vaccine name cannot be empty.");
      return;
    }
    if (trimmed.length > 100) {
      setError("Vaccine name must be 100 characters or less.");
      return;
    }
    setError(null);
    setIsAdding(true);
    try {
      await createVaccine(trimmed);
      setNewName("");
      await fetchVaccines();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        setError("A vaccine with that name already exists.");
      } else {
        setError("Failed to add vaccine. Please try again.");
      }
    } finally {
      setIsAdding(false);
    }
  }, [newName, fetchVaccines]);

  const startEdit = useCallback((vaccine: Vaccine) => {
    setEditTarget(vaccine);
    setEditName(vaccine.name);
    setError(null);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditTarget(null);
    setEditName("");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editTarget) return;
    const trimmed = editName.trim();
    if (!trimmed) {
      setError("Vaccine name cannot be empty.");
      return;
    }
    if (trimmed.length > 100) {
      setError("Vaccine name must be 100 characters or less.");
      return;
    }
    if (trimmed === editTarget.name) {
      cancelEdit();
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await updateVaccine(editTarget.id, trimmed);
      setEditTarget(null);
      setEditName("");
      await fetchVaccines();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        setError("A vaccine with that name already exists.");
      } else {
        setError("Failed to update vaccine. Please try again.");
      }
    } finally {
      setIsSaving(false);
    }
  }, [editTarget, editName, cancelEdit, fetchVaccines]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteVaccine(deleteTarget.id);
      setDeleteTarget(null);
      await fetchVaccines();
    } catch {
      setError("Failed to delete vaccine. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, fetchVaccines]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className={typography.pageTitle}>Vaccines</h1>
        <h2 className={typography.pageSubtitle}>
          Manage the list of vaccines available for lot assignments.
        </h2>
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Add Vaccine</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                label=""
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setError(null);
                }}
                placeholder="Enter vaccine name"
                disabled={isAdding}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAdd();
                  }
                }}
              />
            </div>
            <Button
              type="button"
              onClick={handleAdd}
              disabled={isAdding || !newName.trim()}
              isLoading={isAdding}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">
            All Vaccines ({vaccines.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-[var(--ink-muted)]">Loading…</p>
          ) : vaccines.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No vaccines yet. Add one above.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {vaccines.map((vaccine) => (
                <li
                  key={vaccine.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  {editTarget?.id === vaccine.id ? (
                    <>
                      <div className="flex-1">
                        <Input
                          label=""
                          value={editName}
                          onChange={(e) => {
                            setEditName(e.target.value);
                            setError(null);
                          }}
                          disabled={isSaving}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSaveEdit();
                            }
                            if (e.key === "Escape") {
                              cancelEdit();
                            }
                          }}
                          autoFocus
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveEdit}
                          disabled={isSaving || !editName.trim()}
                          isLoading={isSaving}
                        >
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={cancelEdit}
                          disabled={isSaving}
                        >
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-sm text-[var(--ink)]">
                        {vaccine.name}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => startEdit(vaccine)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(vaccine)}
                        >
                          Delete
                        </Button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete vaccine?"
        message={`This will remove "${deleteTarget?.name ?? ""}" from all lots. This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
