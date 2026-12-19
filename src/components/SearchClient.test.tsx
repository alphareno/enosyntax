import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchClient } from "./SearchClient";
import type { SearchItem } from "@/lib/search";

const items: SearchItem[] = [
  {
    type: "concept",
    slug: "variables",
    title: "Variables",
    category: "basics",
    description: "Named storage for values.",
    difficulty: "beginner",
    examples: [{ language: "rust" }],
  },
  {
    type: "algorithm",
    slug: "binary-search",
    title: "Binary Search",
    category: "searching",
    description: "Halve the range each step.",
    difficulty: "beginner",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    examples: [{ language: "python" }],
  },
];

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
});

describe("SearchClient", () => {
  it("query yang hanya cocok di tipe lain tetap menampilkan empty state", async () => {
    const user = userEvent.setup();
    render(<SearchClient items={items} />);
    await user.type(screen.getByLabelText("Search"), "variables");
    await user.click(screen.getByRole("button", { name: "Algorithms" }));
    expect(screen.getByText(/No results found/)).toBeTruthy();
  });

  it("mencari nama bahasa", async () => {
    const user = userEvent.setup();
    render(<SearchClient items={items} />);
    await user.type(screen.getByLabelText("Search"), "rust");
    expect(screen.getByText("Variables")).toBeTruthy();
    expect(screen.queryByText("Binary Search")).toBeNull();
  });

  it("tombol clear mengosongkan query", async () => {
    const user = userEvent.setup();
    render(<SearchClient items={items} />);
    await user.type(screen.getByLabelText("Search"), "zzz");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect((screen.getByLabelText("Search") as HTMLInputElement).value).toBe("");
    expect(screen.getByText("Binary Search")).toBeTruthy();
  });

  it("memilih bahasa favorit menyimpan preferensi", async () => {
    const user = userEvent.setup();
    render(<SearchClient items={items} />);
    await user.selectOptions(screen.getByLabelText("Preferred language"), "go");
    expect(window.localStorage.getItem("enosyntax:lang")).toBe("go");
  });
});
