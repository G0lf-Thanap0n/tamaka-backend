import type { Schema } from "./utils";
import { categorySchemas } from "./categories";
import { commentSchemas } from "./comments";
import { dashboardSchemas } from "./dashboard";
import { postSchemas } from "./posts";
import { sharedSchemas } from "./shared";
import { userSchemas } from "./users";
import { voteSchemas } from "./votes";

/**
 * All component schemas, grouped by the module that owns them.
 *
 * Add new module files here. Schemas reference each other by name through
 * `ref("Name")`, so this registry is the single place that stitches them
 * together into `components.schemas`.
 */
const modules = {
  shared: sharedSchemas,
  users: userSchemas,
  dashboard: dashboardSchemas,
  posts: postSchemas,
  votes: voteSchemas,
  categories: categorySchemas,
  comments: commentSchemas,
} satisfies Record<string, Record<string, Schema>>;

const registry: Record<string, Schema> = {};
const owners = new Map<string, string>();

for (const [moduleName, schemas] of Object.entries(modules)) {
  for (const [name, schema] of Object.entries(schemas)) {
    const existingOwner = owners.get(name);

    if (existingOwner) {
      throw new Error(
        `Duplicate OpenAPI schema "${name}" defined in "${existingOwner}" and "${moduleName}"`,
      );
    }

    owners.set(name, moduleName);
    registry[name] = schema;
  }
}

export const openApiSchemas: Record<string, Schema> = registry;
