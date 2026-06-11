const mongoose = require("mongoose");
const healthController = require("./health");

describe("health controller", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns API and database status payload", () => {
    vi.stubEnv("NODE_ENV", "test");
    mongoose.connection.readyState = 1;

    const req = {};
    const res = { json: vi.fn() };

    healthController.status(req, res);

    expect(res.json).toHaveBeenCalledTimes(1);
    const payload = res.json.mock.calls[0][0];
    expect(payload.status).toBe("ok");
    expect(payload.service).toBe("enigma-api");
    expect(payload.environment).toBe("test");
    expect(payload.database.readyState).toBe(1);
    expect(payload.database.status).toBe("connected");
  });
});
