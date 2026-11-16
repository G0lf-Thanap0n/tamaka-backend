import type { OpenAPIV3 } from "openapi-types";

export type Schema = OpenAPIV3.SchemaObject;
export type Properties = Record<string, Schema | OpenAPIV3.ReferenceObject>;

/**
 * Small helper for building OpenAPI object schemas.
 */
export const obj = (
  properties: Properties,
  required?: string[],
  description?: string,
): Schema => ({
  type: "object",
  ...(description ? { description } : {}),
  properties,
  ...(required ? { required } : {}),
});

export const arrayOf = (schema: Schema | OpenAPIV3.ReferenceObject): Schema => ({
  type: "array",
  items: schema,
});

export const ref = (name: string): OpenAPIV3.ReferenceObject => ({
  $ref: `#/components/schemas/${name}`,
});

export const nullableString: Schema = {
  type: "string",
  nullable: true,
};

export const uuid = (description?: string): Schema => ({
  type: "string",
  format: "uuid",
  ...(description ? { description } : {}),
});

export const dateTime = (description?: string): Schema => ({
  type: "string",
  format: "date-time",
  ...(description ? { description } : {}),
});

export const count = (description?: string): Schema => ({
  type: "integer",
  ...(description ? { description } : {}),
});
