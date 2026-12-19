/**
 * Daftar sumber iklan pihak ketiga yang diizinkan. Satu-satunya tempat yang perlu
 * diubah saat menambah jaringan iklan. `adCspSources()` dipakai src/lib/csp.ts
 * (stream C) untuk menambah direktif CSP.
 */
export const AD_SCRIPT_HOSTS = [
  "pagead2.googlesyndication.com",
  "adservice.google.com",
  "www.googletagservices.com",
] as const;

const AD_FRAME_HOSTS = [
  "googleads.g.doubleclick.net",
  "tpc.googlesyndication.com",
  "pagead2.googlesyndication.com",
];

const AD_IMG_HOSTS = [
  "pagead2.googlesyndication.com",
  "googleads.g.doubleclick.net",
  "tpc.googlesyndication.com",
];

const AD_CONNECT_HOSTS = [
  "pagead2.googlesyndication.com",
  "googleads.g.doubleclick.net",
  "ep1.adtrafficquality.google",
];

function extraHosts(extra: string | undefined): string[] {
  return (extra ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter((h) => /^[a-z0-9.-]+$/.test(h) && h.includes("."));
}

export function allowedScriptHosts(
  extra: string | undefined = process.env.AD_EXTRA_SCRIPT_HOSTS,
): string[] {
  return [...AD_SCRIPT_HOSTS, ...extraHosts(extra)];
}

export function isAllowedScriptSrc(
  src: string,
  extra?: string,
): boolean {
  try {
    const u = new URL(src);
    if (u.protocol !== "https:") return false;
    return allowedScriptHosts(extra ?? process.env.AD_EXTRA_SCRIPT_HOSTS).includes(
      u.hostname.toLowerCase(),
    );
  } catch {
    return false;
  }
}

const https = (hosts: string[]) => hosts.map((h) => `https://${h}`);

/** Sumber yang perlu ditambahkan ke CSP bila iklan pihak ketiga dipakai. */
export function adCspSources(extra?: string) {
  return {
    script: https(allowedScriptHosts(extra ?? process.env.AD_EXTRA_SCRIPT_HOSTS)),
    frame: https(AD_FRAME_HOSTS),
    img: https(AD_IMG_HOSTS),
    connect: https(AD_CONNECT_HOSTS),
  };
}
