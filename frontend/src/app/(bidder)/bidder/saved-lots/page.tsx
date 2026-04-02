"use client";

import { Suspense } from "react";
import { ViewLotsContent } from "@/components/lots/ViewLotsContent";
import { typography } from "@/styles/tokens";

function SavedLotsInner() {
  return <ViewLotsContent lots={[]} catalogVariant="saved" />;
}

export default function SavedLotsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] flex-1 items-center justify-center">
          <span className={typography.bodyMuted}>Loading…</span>
        </div>
      }
    >
      <SavedLotsInner />
    </Suspense>
  );
}
