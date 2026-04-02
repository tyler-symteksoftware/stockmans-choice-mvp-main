"use client";

import { useCallback, useEffect, useState } from "react";
import { Section } from "@/components/layout";
import { Button } from "@/components/ui/Button";
import { TerritoryTable } from "@/components/territories/TerritoryTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { getTerritories, upsertTerritories, deleteTerritory } from "@/lib/api/territories";
import { syncTerritoriesFromTileset } from "@/lib/api/mapbox";
import type { Territory } from "@/lib/types/territory";
import { typography } from "@/styles/tokens";

export default function AdminTerritoriesPage() {
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Territory | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const terrs = await getTerritories();
      setTerritories(terrs);
    } catch {
      setError("Failed to load territories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteTerritory(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch {
      setError("Failed to delete territory");
      setDeleteTarget(null);
    }
  }, [deleteTarget, loadData]);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    setError(null);
    setSyncMessage(null);
    try {
      const tileResults = await syncTerritoriesFromTileset();
      if (tileResults.length === 0) {
        setSyncMessage("No territories found in tileset.");
        setSyncing(false);
        return;
      }
      await upsertTerritories(tileResults);
      setSyncMessage(`Synced ${tileResults.length} territories.`);
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sync failed";
      setError(msg);
    } finally {
      setSyncing(false);
    }
  }, [loadData]);

  const pageHeader = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className={typography.pageTitle}>Territories</h1>
        <h2 className={typography.pageSubtitle}>
          View territories and their assigned territory managers.
        </h2>
      </div>
      <Button
        variant="primary"
        onClick={handleSync}
        disabled={syncing}
        isLoading={syncing}
      >
        {syncing ? "Syncing…" : "Sync"}
      </Button>
    </div>
  );

  if (loading) {
    return (
      <Section>
        {pageHeader}
        <div className="flex min-h-[20vh] items-center justify-center">
          <span className="text-[var(--ink-muted)]">Loading territories…</span>
        </div>
      </Section>
    );
  }

  if (error) {
    return (
      <Section>
        {pageHeader}
        <div className="flex min-h-[20vh] items-center justify-center">
          <span className="text-red-600">{error}</span>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      {pageHeader}
      {syncMessage && (
        <p className="text-sm text-green-700 mb-4">{syncMessage}</p>
      )}
      <TerritoryTable
        territories={territories}
        onDelete={(t) => setDeleteTarget(t)}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Territory"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </Section>
  );
}
