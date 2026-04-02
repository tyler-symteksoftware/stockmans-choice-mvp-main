"use client";

import { useState } from "react";
import Link from "next/link";
import { PageContainer } from "@/components/layout";
import { Button } from "@/components/ui";
import { RegistrationJotformEmbed } from "@/components/register/RegistrationJotformEmbed";
import { ROUTES } from "@/lib/constants/routes";
import { typography } from "@/styles/tokens";
const BUYER_FORM_ID = "252737376656066";
const SELLER_FORM_ID = "252777832184164";

type RegistrationKind = "buyer" | "seller";

export default function RegisterPage() {
  const [kind, setKind] = useState<RegistrationKind>("buyer");

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[var(--background-warm)]">
      <PageContainer className="max-w-[min(100%,112rem)] pb-12">
        <div className="mb-6">
          <Link
            href={ROUTES.home}
            className="text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            ← Back to Browse Lots
          </Link>
        </div>

        <h1 className={typography.pageTitle}>Register</h1>
        <p className={typography.pageSubtitle}>
          Apply to bid as a buyer or register to list cattle as a seller. Choose a
          form below; your application is submitted securely through our partner
          form.
        </p>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Registration type"
        >
          <Button
            type="button"
            variant={kind === "buyer" ? "primary" : "outline"}
            size="sm"
            onClick={() => setKind("buyer")}
            role="tab"
            aria-selected={kind === "buyer"}
            id="register-tab-buyer"
            aria-controls="register-panel-buyer"
          >
            Apply to buy
          </Button>
          <Button
            type="button"
            variant={kind === "seller" ? "primary" : "outline"}
            size="sm"
            onClick={() => setKind("seller")}
            role="tab"
            aria-selected={kind === "seller"}
            id="register-tab-seller"
            aria-controls="register-panel-seller"
          >
            Register to sell
          </Button>
        </div>

        <div
          id={kind === "buyer" ? "register-panel-buyer" : "register-panel-seller"}
          role="tabpanel"
          aria-labelledby={
            kind === "buyer" ? "register-tab-buyer" : "register-tab-seller"
          }
        >
          <RegistrationJotformEmbed
            formId={kind === "buyer" ? BUYER_FORM_ID : SELLER_FORM_ID}
            title={
              kind === "buyer"
                ? "Stockmans Choice Auction Buyer Registration"
                : "Stockmans Choice Auction Seller Registration"
            }
            minHeightPx={kind === "seller" ? 3200 : 2000}
            enableJotformResize={kind === "seller"}
          />
        </div>
      </PageContainer>
    </div>
  );
}
