import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageTabs } from "./LanguageTabs";
import { setLangPref } from "@/lib/language-pref";

const examples = [
  { language: "javascript", code: "// js code" },
  { language: "go", code: "// go code" },
];

beforeEach(() => {
  setLangPref(null);
});

describe("LanguageTabs", () => {
  it("memakai role tablist, tab, dan aria-selected", () => {
    render(<LanguageTabs examples={examples} />);
    expect(screen.getByRole("tablist")).toBeTruthy();
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(2);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[1].getAttribute("aria-selected")).toBe("false");
  });

  it("klik tab mengganti kode dan menyimpan preferensi", async () => {
    const user = userEvent.setup();
    render(<LanguageTabs examples={examples} />);
    await user.click(screen.getByRole("tab", { name: "Go" }));
    expect(screen.getByText("// go code")).toBeTruthy();
    expect(window.localStorage.getItem("enosyntax:lang")).toBe("go");
  });

  it("memakai preferensi tersimpan setelah mount", async () => {
    setLangPref("go");
    render(<LanguageTabs examples={examples} />);
    expect(await screen.findByText("// go code")).toBeTruthy();
  });

  it("preferensi yang tidak ada di examples jatuh ke default", () => {
    setLangPref("rust");
    render(<LanguageTabs examples={examples} />);
    expect(screen.getByText("// js code")).toBeTruthy();
  });
});
