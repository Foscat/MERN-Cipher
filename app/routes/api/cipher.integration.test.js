const request = require("supertest");
const createApp = require("../../createApp");
const config = require("../../config/env");

describe("cipher API routes", () => {
  const app = createApp(config);

  it("returns cipher options from GET /api/cipher/options", async () => {
    const response = await request(app)
      .get("/api/cipher/options")
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.apiVersion).toBe("ENIGMA_API_V1");
    expect(response.body.data.alphabets.length).toBeGreaterThan(0);
  });

  it("transforms plaintext via POST /api/cipher/transform", async () => {
    const response = await request(app)
      .post("/api/cipher/transform")
      .send({
        mode: "auto",
        text: "Route integration test",
        alphabetId: "enigma-legacy",
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.result).toBeTypeOf("string");
    expect(response.body.data.meta.mode).toBe("encrypt");
    expect(response.body.data.inputLength).toBe(Array.from("Route integration test").length);
    expect(response.body.data.outputLength).toBe(Array.from(response.body.data.result).length);
  });

  it("normalizes newline variants before transform", async () => {
    const response = await request(app)
      .post("/api/cipher/transform")
      .send({
        mode: "encrypt",
        text: "line1\r\nline2\rline3\u2028line4",
        shift: 9,
        alphabetId: "enigma-legacy",
      })
      .expect(200);

    const decryptResponse = await request(app)
      .post("/api/cipher/transform")
      .send({
        mode: "decrypt",
        text: response.body.data.result,
        alphabetId: "enigma-legacy",
      })
      .expect(200);

    expect(decryptResponse.body.data.result).toBe("line1\nline2\nline3\nline4");
  });

  it("returns validation errors for invalid payloads", async () => {
    const response = await request(app)
      .post("/api/cipher/transform")
      .send({
        mode: "encrypt",
        text: "hello",
        shift: 1000,
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("SHIFT_OUT_OF_RANGE");
  });

  it("returns API not found payload for missing API routes", async () => {
    const response = await request(app)
      .get("/api/unknown-route")
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("API_ROUTE_NOT_FOUND");
  });
});
