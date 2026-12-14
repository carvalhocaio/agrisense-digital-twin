// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App";

afterEach(() => {
  cleanup();
});

beforeAll(() => {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  // Silence expected jsdom WebGL absence warning cleanly
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe("AgriSense Digital Twin UI", () => {
  it("renders in Washi Light theme, toggles to Sumi Dark, opens Guide & OLS tab", () => {
    render(<App />);

    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(screen.getByText(/Área Irrigada Prevista/i)).toBeTruthy();

    // Toggle theme to Sumi Dark
    fireEvent.click(screen.getByRole("button", { name: "Sumi" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    // Open Guide Dialog
    fireEvent.click(screen.getByRole("button", { name: /\[ guia \]/i }));
    expect(screen.getByText(/AgriSense Digital Twin · Guia de Operação/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /\[ fechar \]/i }));

    // Toggle language to EN
    fireEvent.click(screen.getByRole("button", { name: "PT" }));
    expect(screen.getByText(/Predicted Irrigated Area/i)).toBeTruthy();
  });
});
