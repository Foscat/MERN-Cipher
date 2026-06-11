import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CipherWheel from "./CipherWheel";

function getWheelElement(container) {
  const wheel = container.querySelector(".enigma-wheel");

  if (!wheel) {
    throw new Error("Wheel element not found.");
  }

  return wheel;
}

describe("CipherWheel", () => {
  it("uses encrypt-direction classes for encrypt mode", () => {
    const { container } = render(<CipherWheel meta={{ mode: "encrypt" }} />);
    const wheel = getWheelElement(container);

    expect(wheel.className).toContain("is-mode-encrypt");
    expect(wheel.className).not.toContain("is-mode-decrypt");
  });

  it("uses decrypt-direction classes for decrypt mode", () => {
    const { container } = render(<CipherWheel meta={{ mode: "decrypt" }} />);
    const wheel = getWheelElement(container);

    expect(wheel.className).toContain("is-mode-decrypt");
    expect(wheel.className).not.toContain("is-mode-encrypt");
  });

  it("falls back to decrypt when requested mode is decrypt", () => {
    const { container } = render(<CipherWheel meta={{ requestedMode: "decrypt" }} />);
    const wheel = getWheelElement(container);

    expect(wheel.className).toContain("is-mode-decrypt");
  });
});
