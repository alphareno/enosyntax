export const THEME_STORAGE_KEY = "enosyntax:theme";

/** Warna bar browser di HP, sama dengan latar header (--card). */
const BAR_COLOR = { light: "#ffffff", dark: "#1c1e27" };

/**
 * Dijalankan di <head> sebelum paint pertama, jadi pilihan gelap tidak berkedip putih dulu.
 * Meta theme-color dibuat di sini karena nilainya bergantung pada pilihan pengunjung.
 */
export const themeScript = `(function(){var t="light";try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")t="dark"}catch(e){}document.documentElement.dataset.theme=t;var m=document.createElement("meta");m.name="theme-color";m.content=${JSON.stringify(BAR_COLOR)}[t];document.head.appendChild(m)})()`;

/** Balik tema dengan efek lingkaran yang membesar dari tombol. */
export function toggleTheme(button: Element) {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => {
    root.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLOR[next]);
  };
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // localStorage tidak tersedia, pilihan hanya berlaku sampai halaman dimuat ulang.
  }

  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    apply();
    return;
  }
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(
    () =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 450, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
      ),
    () => {}, // Transisi dilewati browser, tema tetap sudah berganti.
  );
}
