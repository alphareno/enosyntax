import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

async function load() {
  vi.resetModules();
  return import("./language-pref");
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseLang", () => {
  it("menerima id bahasa yang valid", async () => {
    const { parseLang } = await load();
    expect(parseLang("go")).toBe("go");
  });

  it("menolak nilai yang tidak ada di daftar bahasa", async () => {
    const { parseLang } = await load();
    expect(parseLang("<script>alert(1)</script>")).toBeNull();
    expect(parseLang("__proto__")).toBeNull();
    expect(parseLang("")).toBeNull();
    expect(parseLang(null)).toBeNull();
    expect(parseLang(42)).toBeNull();
  });
});

describe("getLangPref", () => {
  it("null kalau belum ada pilihan", async () => {
    const { getLangPref } = await load();
    expect(getLangPref()).toBeNull();
  });

  it("membaca localStorage", async () => {
    window.localStorage.setItem("enosyntax:lang", "rust");
    const { getLangPref } = await load();
    expect(getLangPref()).toBe("rust");
  });

  it("mengabaikan nilai localStorage yang tidak valid", async () => {
    window.localStorage.setItem("enosyntax:lang", "<img onerror=x>");
    const { getLangPref } = await load();
    expect(getLangPref()).toBeNull();
  });

  it("?lang= menang atas localStorage dan ikut disimpan", async () => {
    window.localStorage.setItem("enosyntax:lang", "rust");
    window.history.replaceState({}, "", "/concepts/variables?lang=go");
    const { getLangPref } = await load();
    expect(getLangPref()).toBe("go");
    expect(window.localStorage.getItem("enosyntax:lang")).toBe("go");
  });

  it("?lang= berbahaya diabaikan", async () => {
    window.history.replaceState({}, "", "/?lang=%3Cscript%3E");
    const { getLangPref } = await load();
    expect(getLangPref()).toBeNull();
  });

  it("tidak crash saat localStorage melempar error", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const { getLangPref, setLangPref } = await load();
    expect(getLangPref()).toBeNull();
    setLangPref("go");
    expect(getLangPref()).toBe("go");
  });
});

describe("setLangPref", () => {
  it("menyimpan, memberi tahu subscriber, dan menolak nilai tidak valid", async () => {
    const { getLangPref, setLangPref, subscribeLangPref } = await load();
    const listener = vi.fn();
    const unsubscribe = subscribeLangPref(listener);
    setLangPref("python");
    expect(getLangPref()).toBe("python");
    expect(window.localStorage.getItem("enosyntax:lang")).toBe("python");
    expect(listener).toHaveBeenCalledTimes(1);
    setLangPref("nope");
    expect(getLangPref()).toBe("python");
    unsubscribe();
    setLangPref("go");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("null menghapus pilihan", async () => {
    const { getLangPref, setLangPref } = await load();
    setLangPref("go");
    setLangPref(null);
    expect(getLangPref()).toBeNull();
    expect(window.localStorage.getItem("enosyntax:lang")).toBeNull();
  });
});
