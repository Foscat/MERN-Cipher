const errorHandler = require("./errorHandler");

function createRes() {
  const res = {
    headersSent: false,
    statusCode: 200,
    status: vi.fn(function status(code) {
      this.statusCode = code;
      return this;
    }),
    json: vi.fn(function json(payload) {
      this.payload = payload;
      return this;
    }),
  };

  return res;
}

describe("errorHandler middleware", () => {
  it("returns parse error payload for invalid JSON", () => {
    const req = { originalUrl: "/api/cipher/transform", method: "POST" };
    const res = createRes();
    const next = vi.fn();

    const error = new SyntaxError("Unexpected token");
    error.type = "entity.parse.failed";
    error.status = 400;

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.payload.error.code).toBe("INVALID_JSON");
    expect(res.payload.error.message).toBe("Request body must be valid JSON.");
    expect(next).not.toHaveBeenCalled();
  });

  it("returns payload too large response", () => {
    const req = { originalUrl: "/api/cipher/transform", method: "POST" };
    const res = createRes();

    const error = new Error("too large");
    error.type = "entity.too.large";
    error.status = 413;

    errorHandler(error, req, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(413);
    expect(res.payload.error.code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("hides internal server error details", () => {
    const req = { originalUrl: "/api/cipher/transform", method: "POST" };
    const res = createRes();
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const error = new Error("database blew up");
    error.status = 500;

    errorHandler(error, req, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.payload.error.code).toBe("INTERNAL_SERVER_ERROR");
    expect(res.payload.error.message).toBe("An unexpected server error occurred.");
    expect(res.payload.error.details).toBeUndefined();

    consoleSpy.mockRestore();
  });

  it("forwards when headers already sent", () => {
    const req = { originalUrl: "/api/health", method: "GET" };
    const res = createRes();
    res.headersSent = true;
    const next = vi.fn();
    const error = new Error("late error");

    errorHandler(error, req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });
});
