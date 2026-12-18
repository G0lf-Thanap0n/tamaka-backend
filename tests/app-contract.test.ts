import { describe, expect, test } from "bun:test";
import { app } from "../src";

describe("backend app contract", () => {
  test("exports the Elysia app without requiring server startup", async () => {
    const response = await app.handle(
      new Request("http://localhost/openapi/json"),
    );

    expect(response.status).toBe(200);
  });
});
