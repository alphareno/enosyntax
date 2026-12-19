"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import type { ProviderConfig } from "@/lib/ads/schema";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type Navigator2 = Navigator & { connection?: { saveData?: boolean } };

/**
 * Memuat script iklan pihak ketiga hanya di client, setelah halaman interaktif,
 * dan tidak sama sekali bila pengunjung meminta hemat data.
 */
export function AdEmbed({ config }: { config: ProviderConfig }) {
  const [allowed, setAllowed] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    const reduced =
      window.matchMedia?.("(prefers-reduced-data: reduce)").matches ||
      (navigator as Navigator2).connection?.saveData === true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keputusan bergantung pada API browser
    setAllowed(!reduced);
  }, []);

  useEffect(() => {
    if (!allowed || config.provider !== "adsense" || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* iklan gagal tidak boleh merusak halaman */
    }
  }, [allowed, config]);

  if (!allowed) return null;

  if (config.provider === "adsense") {
    return (
      <>
        <Script
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(config.publisherId)}`}
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
        <ins
          className="adsbygoogle"
          style={{ display: "block", height: "100%" }}
          data-ad-client={config.publisherId}
          data-ad-slot={config.slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </>
    );
  }

  if (config.provider === "script") {
    const dataAttrs = Object.fromEntries(config.attrs.map((a) => [a.name, a.value]));
    return (
      <>
        <Script src={config.src} strategy="lazyOnload" crossOrigin="anonymous" />
        <div {...dataAttrs} />
      </>
    );
  }
  return null;
}
