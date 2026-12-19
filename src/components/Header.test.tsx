import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const push = vi.fn();
let pathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push }),
}));

import { Header } from "./Header";

beforeEach(() => {
  push.mockClear();
  pathname = "/";
});

describe("Header", () => {
  it("tombol menu punya label", () => {
    render(<Header />);
    expect(screen.getByRole("button", { name: /menu/i })).toBeTruthy();
  });

  it("/ membuka halaman search", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.keyboard("/");
    expect(push).toHaveBeenCalledWith("/search");
  });

  it("/ tidak aktif saat mengetik di input", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Header />
        <input aria-label="field" />
      </>
    );
    await user.click(screen.getByLabelText("field"));
    await user.keyboard("/");
    expect(push).not.toHaveBeenCalled();
    expect((screen.getByLabelText("field") as HTMLInputElement).value).toBe("/");
  });

  it("/ di halaman search memfokuskan input tanpa navigasi", async () => {
    pathname = "/search";
    const user = userEvent.setup();
    render(
      <>
        <Header />
        <input id="search-input" aria-label="Search" />
      </>
    );
    await user.keyboard("/");
    expect(push).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByLabelText("Search"));
  });

  it("/ dengan modifier diabaikan", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.keyboard("{Control>}/{/Control}");
    expect(push).not.toHaveBeenCalled();
  });
});
