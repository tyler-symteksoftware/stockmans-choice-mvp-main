"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    jotformEmbedHandler?: (selector: string, base: string) => void;
  }
}

export interface RegistrationJotformEmbedProps {
  formId: string;
  title: string;
  /** Minimum iframe height (px). */
  minHeightPx?: number;
  /**
   * JotForm’s `jotformEmbedHandler` posts resize messages into the iframe. Calling it
   * repeatedly (or on multi-step forms) can reset wizard UI (Back/Next flicker, wrong
   * button styles). Use only for long single-page-style embeds (e.g. seller).
   */
  enableJotformResize?: boolean;
}

function attachJotformHandler(formId: string) {
  if (typeof window === "undefined") return;
  window.jotformEmbedHandler?.(
    `iframe[id='JotFormIFrame-${formId}']`,
    "https://form.jotform.com/"
  );
}

export function RegistrationJotformEmbed({
  formId,
  title,
  minHeightPx = 539,
  enableJotformResize = false,
}: RegistrationJotformEmbedProps) {
  const [handlerLoaded, setHandlerLoaded] = useState(false);

  /** Single delayed attach for seller — never stack multiple timers or onLoad + effect. */
  useEffect(() => {
    if (!enableJotformResize || !handlerLoaded) return;
    const t = window.setTimeout(() => attachJotformHandler(formId), 450);
    return () => window.clearTimeout(t);
  }, [enableJotformResize, handlerLoaded, formId]);

  return (
    <>
      <Script
        src="https://cdn.jotfor.ms/s/umd/latest/for-form-embed-handler.js"
        strategy="afterInteractive"
        onLoad={() => setHandlerLoaded(true)}
      />
      <iframe
        key={formId}
        id={`JotFormIFrame-${formId}`}
        title={title}
        src={`https://form.jotform.com/${formId}`}
        allow="geolocation; microphone; camera; fullscreen; payment"
        onLoad={() => {
          window.scrollTo(0, 0);
        }}
        style={{ minHeight: minHeightPx }}
        className="mt-6 w-full min-w-0 border-0 bg-transparent"
      />
    </>
  );
}
