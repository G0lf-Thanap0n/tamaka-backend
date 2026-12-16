import { t } from "elysia";
import { createInsertSchema } from "drizzle-typebox";
import { categoriesTable } from "../../../db/schema/categories.schema";

// ----------------------------- Params User ID Model for Dynamic Route 🕒 -----------------------------
export const paramsUserId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsUserIdType = typeof paramsUserId.static;

// ----------------------------- Query Model for GET ALL CATEGORIES ROUTE 🕒 -----------------------------
export const categoriesListQuerySchema = t.Object({
  limit: t.Optional(
    t.String({
      pattern: "^[0-9]+$",
      description: "Number of records to return (1-50)",
    }),
  ),
  cursor: t.Optional(
    t.String({
      minLength: 1,
      description: "Cursor for the next page",
    }),
  ),
});

export type CategoriesListQueryType =
  typeof categoriesListQuerySchema.static;

// ----------------------------- Cookie Model 🍪 -----------------------------
export const userCookie = t.Object({
  access_token: t.Optional(t.String()),
});

export type UserCookieType = typeof userCookie.static;

// ----------------------------- Params Category ID Model for Dynamic Route 🕒 -----------------------------
export const paramsCategoryId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsCategoryIdType = typeof paramsCategoryId.static;

// ----------------------------- Body Model for CREATE CATEGORIES ROUTE 💪  -----------------------------
const categoryCreateBodySchema = createInsertSchema(
  categoriesTable.categories,
  {
    category_name: (schema) =>
      t.String({ ...schema, minLength: 1, maxLength: 50 }),
  },
);

export const createCategoryBodySchema = t.Pick(categoryCreateBodySchema, [
  "category_name",
]);

export type createCategoryBodyType = typeof createCategoryBodySchema.static;

// ----------------------------- Body Model for UPDATE CATEGORIES ROUTE 💪  -----------------------------
const categoryUpdateBodySchema = createInsertSchema(
  categoriesTable.categories,
  {
    category_name: (schema) =>
      t.String({ ...schema, minLength: 1, maxLength: 50 }),
  },
);

export const updateCategoryBodySchema = t.Pick(categoryUpdateBodySchema, [
  "category_name",
]);

export type updateCategoryBodyType = typeof updateCategoryBodySchema.static;

// ----------------------------- Body Model for SUSPEND CATEGORIES ROUTE 💪  -----------------------------
const categorySuspendBodySchema = createInsertSchema(
  categoriesTable.categories,
  {
    category_active: (schema) => t.Boolean({ ...schema, default: true }),
  },
);

export const suspendCategoryBodySchema = t.Pick(categorySuspendBodySchema, [
  "category_active",
]);

export type suspendCategoryBodyType = typeof suspendCategoryBodySchema.static;
