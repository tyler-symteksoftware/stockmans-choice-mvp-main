"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getSellers,
  createSeller,
  updateSeller,
  deleteSeller,
} from "@/lib/api/sellers";
import type { Seller } from "@/lib/types/seller";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { typography } from "@/styles/tokens";

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // Edit state
  const [editTarget, setEditTarget] = useState<Seller | null>(null);
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Seller | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSellers = useCallback(async () => {
    try {
      const data = await getSellers();
      setSellers(data);
    } catch {
      setSellers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSellers();
  }, [fetchSellers]);

  const handleAdd = useCallback(async () => {
    const trimmedName = newName.trim();
    const trimmedAddress = newAddress.trim();
    const trimmedPhone = newPhone.trim();
    if (!trimmedName || !trimmedAddress || !trimmedPhone) {
      setError("All fields are required.");
      return;
    }
    setError(null);
    setIsAdding(true);
    try {
      await createSeller({
        name: trimmedName,
        address: trimmedAddress,
        phone: trimmedPhone,
      });
      setNewName("");
      setNewAddress("");
      setNewPhone("");
      setShowAddForm(false);
      await fetchSellers();
    } catch {
      setError("Failed to add seller. Please try again.");
    } finally {
      setIsAdding(false);
    }
  }, [newName, newAddress, newPhone, fetchSellers]);

  const startEdit = useCallback((seller: Seller) => {
    setEditTarget(seller);
    setEditName(seller.name);
    setEditAddress(seller.address);
    setEditPhone(seller.phone);
    setError(null);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditTarget(null);
    setEditName("");
    setEditAddress("");
    setEditPhone("");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editTarget) return;
    const trimmedName = editName.trim();
    const trimmedAddress = editAddress.trim();
    const trimmedPhone = editPhone.trim();
    if (!trimmedName || !trimmedAddress || !trimmedPhone) {
      setError("All fields are required.");
      return;
    }
    if (
      trimmedName === editTarget.name &&
      trimmedAddress === editTarget.address &&
      trimmedPhone === editTarget.phone
    ) {
      cancelEdit();
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await updateSeller(editTarget.id, {
        name: trimmedName,
        address: trimmedAddress,
        phone: trimmedPhone,
      });
      setEditTarget(null);
      setEditName("");
      setEditAddress("");
      setEditPhone("");
      await fetchSellers();
    } catch {
      setError("Failed to update seller. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [editTarget, editName, editAddress, editPhone, cancelEdit, fetchSellers]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteSeller(deleteTarget.id);
      setDeleteTarget(null);
      await fetchSellers();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 409) {
        setError(
          "This seller is assigned to one or more lots and cannot be deleted."
        );
      } else {
        setError("Failed to delete seller. Please try again.");
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, fetchSellers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={typography.pageTitle}>Sellers</h1>
          <h2 className={typography.pageSubtitle}>
            Manage seller records for lot assignments.
          </h2>
        </div>
        {!showAddForm && (
          <Button type="button" onClick={() => setShowAddForm(true)}>
            Add Seller
          </Button>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-[var(--ink)]">Add Seller</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              label="Name *"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setError(null);
              }}
              placeholder="Seller name"
              disabled={isAdding}
            />
            <Input
              label="Address *"
              value={newAddress}
              onChange={(e) => {
                setNewAddress(e.target.value);
                setError(null);
              }}
              placeholder="Seller address"
              disabled={isAdding}
            />
            <Input
              label="Phone *"
              value={newPhone}
              onChange={(e) => {
                setNewPhone(e.target.value);
                setError(null);
              }}
              placeholder="Seller phone"
              disabled={isAdding}
            />
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                onClick={handleAdd}
                disabled={
                  isAdding ||
                  !newName.trim() ||
                  !newAddress.trim() ||
                  !newPhone.trim()
                }
                isLoading={isAdding}
              >
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAddForm(false);
                  setNewName("");
                  setNewAddress("");
                  setNewPhone("");
                  setError(null);
                }}
                disabled={isAdding}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">
            All Sellers ({sellers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-[var(--ink-muted)]">Loading…</p>
          ) : sellers.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No sellers yet. Add one above.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {sellers.map((seller) => (
                <li key={seller.id} className="py-3">
                  {editTarget?.id === seller.id ? (
                    <div className="space-y-3">
                      <Input
                        label="Name *"
                        value={editName}
                        onChange={(e) => {
                          setEditName(e.target.value);
                          setError(null);
                        }}
                        disabled={isSaving}
                        autoFocus
                      />
                      <Input
                        label="Address *"
                        value={editAddress}
                        onChange={(e) => {
                          setEditAddress(e.target.value);
                          setError(null);
                        }}
                        disabled={isSaving}
                      />
                      <Input
                        label="Phone *"
                        value={editPhone}
                        onChange={(e) => {
                          setEditPhone(e.target.value);
                          setError(null);
                        }}
                        disabled={isSaving}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSaveEdit}
                          disabled={
                            isSaving ||
                            !editName.trim() ||
                            !editAddress.trim() ||
                            !editPhone.trim()
                          }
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
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[var(--ink)]">
                          {seller.name}
                        </p>
                        <p className="text-sm text-[var(--ink-muted)]">
                          {seller.address}
                        </p>
                        <p className="text-sm text-[var(--ink-muted)]">
                          {seller.phone}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => startEdit(seller)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(seller)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete seller?"
        message={`This will permanently remove "${deleteTarget?.name ?? ""}". This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
