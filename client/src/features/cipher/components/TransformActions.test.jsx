import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TransformActions from "./TransformActions";

describe("TransformActions", () => {
  it("disables action when there is no input", () => {
    render(<TransformActions isLoading={false} hasInput={false} onRun={vi.fn()} />);

    const button = screen.getByRole("button", { name: /encrypt/i });
    expect(button).toBeDisabled();
  });

  it("shows loading label and triggers onRun when enabled", () => {
    const onRun = vi.fn();
    const { rerender } = render(
      <TransformActions isLoading={false} hasInput={true} onRun={onRun} />,
    );

    const encryptButton = screen.getByRole("button", { name: /encrypt/i });
    fireEvent.click(encryptButton);
    expect(onRun).toHaveBeenCalledTimes(1);

    rerender(<TransformActions isLoading={true} hasInput={true} onRun={onRun} />);
    expect(screen.getByRole("button", { name: /running api/i })).toBeDisabled();
  });

  it("renders decrypt label when mode indicates decrypt", () => {
    render(<TransformActions isLoading={false} hasInput={true} onRun={vi.fn()} isEncrypting={false} />);

    expect(screen.getByRole("button", { name: /decrypt/i })).toBeEnabled();
  });
});
