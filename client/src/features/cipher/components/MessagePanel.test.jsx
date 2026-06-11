import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MessagePanel from "./MessagePanel";

describe("MessagePanel", () => {
  it("renders title, count, and textarea state", () => {
    render(
      <MessagePanel
        id="input-message"
        title="Input Message"
        value="hello"
      />,
    );

    expect(screen.getByRole("heading", { name: "Input Message" })).toBeInTheDocument();
    expect(screen.getByText(/5\s*\/\s*1000/)).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Input Message" })).toHaveValue("hello");
  });

  it("calls onChange for editable panel", () => {
    const onChange = vi.fn();

    render(
      <MessagePanel
        id="input-message"
        title="Input Message"
        value="hello"
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Input Message" }), {
      target: { value: "world" },
    });

    expect(onChange).toHaveBeenCalledWith("world");
  });

  it("renders actions when provided", () => {
    const onClick = vi.fn();

    render(
      <MessagePanel
        id="output-message"
        title="Output Message"
        value="cipher"
        actions={[{ label: "Copy", onClick }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
