const {
  buildEncryptionTag,
  hasEncryptionTag,
  parseEncryptionTag,
} = require("./cipher.tags");

describe("cipher.tags", () => {
  it("builds and parses an encryption tag round-trip", () => {
    const tag = buildEncryptionTag({ magicNumber: 123, version: 9 });
    const input = `hello world${tag}`;

    const parsed = parseEncryptionTag(input);

    expect(parsed).not.toBeNull();
    expect(parsed.magicNumber).toBe(123);
    expect(parsed.version).toBe(9);
    expect(parsed.textWithoutTag).toBe("hello world");
  });

  it("detects tags with trailing whitespace", () => {
    const tag = buildEncryptionTag({ magicNumber: 7, version: 1 });

    expect(hasEncryptionTag(`cipher text${tag}   `)).toBe(true);
  });

  it("returns null when no valid tag exists", () => {
    expect(parseEncryptionTag("plain text")).toBeNull();
  });

  it("returns null for invalid encoded tag payload", () => {
    expect(parseEncryptionTag("hello[AAA][A1]")).toBeNull();
  });

  it("returns null when encoded magic includes unsupported alphabet letters", () => {
    expect(parseEncryptionTag("hello[AAA][AA]")).toBeNull();
  });

  it("returns null when encoded version includes unsupported alphabet letters", () => {
    const tag = buildEncryptionTag({ magicNumber: 55, version: 2 });
    const tampered = tag.replace(/\]\[[A-Z]{2}\]$/u, "][AA]");

    expect(parseEncryptionTag(`hello${tampered}`)).toBeNull();
  });

  it("throws when attempting to build a tag from negative values", () => {
    expect(() => buildEncryptionTag({ magicNumber: -1, version: 1 })).toThrow();
  });

  it("parses tags when surrounded by trailing whitespace and newlines", () => {
    const tag = buildEncryptionTag({ magicNumber: 88, version: 3 });
    const parsed = parseEncryptionTag(`payload${tag}\n\n`);

    expect(parsed).not.toBeNull();
    expect(parsed.magicNumber).toBe(88);
    expect(parsed.version).toBe(3);
    expect(parsed.textWithoutTag).toBe("payload");
  });

  it("returns false when no tag exists", () => {
    expect(hasEncryptionTag("just plaintext")).toBe(false);
  });
});
