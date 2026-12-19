import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CodeBlock } from "./CodeBlock";

afterEach(() => {
  vi.restoreAllMocks();
});

function setClipboard(value: unknown) {
  Object.defineProperty(navigator, "clipboard", {
    value,
    configurable: true,
  });
}

function setExecCommand(result: boolean) {
  const fn = vi.fn().mockReturnValue(result);
  Object.defineProperty(document, "execCommand", {
    value: fn,
    configurable: true,
    writable: true,
  });
  return fn;
}

describe("CodeBlock copy", () => {
  it("menampilkan Copied saat clipboard berhasil", async () => {
    const user = userEvent.setup({ writeToClipboard: false });
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    render(<CodeBlock code="let x = 1;" language="Rust" />);
    await user.click(screen.getByRole("button", { name: /copy/i }));
    expect(writeText).toHaveBeenCalledWith("let x = 1;");
    expect(await screen.findByText("Copied")).toBeTruthy();
  });

  it("menampilkan pesan saat clipboard ditolak dan fallback gagal", async () => {
    const user = userEvent.setup({ writeToClipboard: false });
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    setExecCommand(false);
    render(<CodeBlock code="x" language="Rust" />);
    await user.click(screen.getByRole("button", { name: /copy/i }));
    expect((await screen.findByRole("status")).textContent).toMatch(/couldn.t copy/i);
  });

  it("memakai fallback execCommand saat clipboard tidak ada", async () => {
    const user = userEvent.setup({ writeToClipboard: false });
    setClipboard(undefined);
    const exec = setExecCommand(true);
    render(<CodeBlock code="x" language="Rust" />);
    await user.click(screen.getByRole("button", { name: /copy/i }));
    expect(exec).toHaveBeenCalledWith("copy");
    expect(await screen.findByText("Copied")).toBeTruthy();
  });

  it("menampilkan pesan saat clipboard tidak ada dan fallback gagal", async () => {
    const user = userEvent.setup({ writeToClipboard: false });
    setClipboard(undefined);
    setExecCommand(false);
    render(<CodeBlock code="x" language="Rust" />);
    await user.click(screen.getByRole("button", { name: /copy/i }));
    expect((await screen.findByRole("status")).textContent).toMatch(/couldn.t copy/i);
  });
});
