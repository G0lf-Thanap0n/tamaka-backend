import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { app } from "../src/app";

/**
 * Generate a static OpenAPI specification from the live Elysia app.
 *
 * Usage: bun run openapi:generate
 */
const response = await app.handle(new Request("http://localhost/openapi/json"));

if (!response.ok) {
  console.error(
    `Failed to generate OpenAPI spec: ${response.status} ${response.statusText}`,
  );
  process.exit(1);
}

const spec = await response.json();
const outputPath = fileURLToPath(
  new URL("../docs/openapi.json", import.meta.url),
);

await mkdir(dirname(outputPath), { recursive: true });
await Bun.write(outputPath, `${JSON.stringify(spec, null, 2)}\n`);

const paths = Object.keys(
  (spec as { paths?: Record<string, unknown> }).paths ?? {},
).length;

console.log(`✅ OpenAPI spec written to ${outputPath} (${paths} paths)`);
process.exit(0);
