"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import type { Territory } from "@/lib/types/territory";

interface TerritoryTableProps {
  territories: Territory[];
  onDelete?: (territory: Territory) => void;
}

export function TerritoryTable({ territories, onDelete }: TerritoryTableProps) {
  if (territories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Territories</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-[var(--ink-muted)] py-8">
            No territories found. Click &quot;Sync&quot; to load territories.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[var(--ink)]">
          Territories ({territories.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-raised)]">
                <th className="px-4 py-3 text-left font-medium text-[var(--ink-muted)]">
                  Name
                </th>
                <th className="px-4 py-3 text-left font-medium text-[var(--ink-muted)]">
                  Manager
                </th>
                <th className="px-4 py-3 text-left font-medium text-[var(--ink-muted)]">
                  Email
                </th>
                <th className="px-4 py-3 text-left font-medium text-[var(--ink-muted)]">
                  Phone
                </th>
                {onDelete && (
                  <th className="px-4 py-3 text-right font-medium text-[var(--ink-muted)]">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {territories.map((territory) => (
                <tr
                  key={territory.id}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">
                    {territory.name}
                  </td>
                  <td className="px-4 py-3">
                    {territory.managerName ? (
                      <div className="flex items-center gap-2">
                        {territory.managerPhoto && (
                          <img
                            src={territory.managerPhoto}
                            alt=""
                            className="h-8 w-8 rounded-none object-cover border border-[var(--border)]"
                          />
                        )}
                        <span className="text-[var(--ink)]">{territory.managerName}</span>
                      </div>
                    ) : (
                      <span className="text-[var(--ink-muted)]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-muted)]">
                    {territory.managerEmail || "—"}
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-muted)]">
                    {territory.managerPhone || "—"}
                  </td>
                  {onDelete && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDelete(territory)}
                        className="cursor-pointer rounded-none p-1.5 text-[#444] hover:text-[#222] hover:bg-[var(--surface-raised)] transition-colors"
                        aria-label={`Delete ${territory.name}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
