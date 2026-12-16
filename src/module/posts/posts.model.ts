import { t } from "elysia";
import { createInsertSchema } from "drizzle-typebox";
import { postsTable } from "../../../db/schema/posts.schema";
import { categoriesTable } from "../../../db/schema/categories.schema";

// ----------------------------- Params User ID Model for Dynamic Route 🕒 -----------------------------
export const paramsUserId = t.Object({ id: t.String() });

export type ParamsUserIdType = typeof paramsUserId.static;

// ----------------------------- Cookie Model 🍪 -----------------------------
export const userCookie = t.Object({
  access_token: t.Optional(t.String()),
});

export type UserCookieType = typeof userCookie.static;

// ----------------------------- Params Post ID Model for Dynamic Route 🕒 -----------------------------
export const paramsPostId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsCategoryIdType = typeof paramsPostId.static;

// ----------------------------- Query Model for GET ALL POSTS ROUTE 💪  -----------------------------
export const postGetAllQuerySchema = t.Object({
  limit: t.Optional(
    t.String({
      pattern: "^[0-9]+$",
      description: "Quanity of posts you want to get",
    }),
  ),
  cursor: t.Optional(
    t.String({
      minLength: 1,
      description: "Cursor for get next post",
    }),
  ),
  search: t.Optional(
    t.String({
      maxLength: 200,
      description: "Search post title or description",
    }),
  ),
  author_id: t.Optional(
    t.String({
      format: "uuid",
      description: "Only return posts created by this user",
    }),
  ),
});

export type postGetAllQueryType = typeof postGetAllQuerySchema.static;
// ----------------------------- Body Model for CREATE POST ROUTE 💪  -----------------------------
const postCreateBodySchema = createInsertSchema(postsTable.posts, {
  post_title: (schema) => t.String({ ...schema, minLength: 1, maxLength: 200 }),
  post_description: (schema) =>
    t.String({ ...schema, minLength: 1, maxLength: 500 }),
});

export const createPostBodySchema = t.Pick(postCreateBodySchema, [
  "post_title",
  "post_description",
]);

export type createPostBodyType = typeof createPostBodySchema.static;

// ----------------------------- Body Model for ATTACH CATEGORIES ROUTE 💪 -----------------------------
export const attachCategoriesBodySchema = t.Object({
  category_ids: t.Array(t.String({ format: "uuid" }), {
    minItems: 1,
    uniqueItems: true,
  }),
});

export type attachCategoriesBodyType = typeof attachCategoriesBodySchema.static;

// ----------------------------- Body Model for UPDATE ROUTE 💪  -----------------------------
export const postUpdateBodySchema = createInsertSchema(postsTable.posts, {
  post_title: (schema) => t.String({ ...schema, minLength: 1, maxLength: 200 }),
  post_description: (schema) =>
    t.String({ ...schema, minLength: 1, maxLength: 500 }),
});

export const updatePostBodySchema = t.Pick(postUpdateBodySchema, [
  "post_title",
  "post_description",
]);

export type updatePostBodyType = typeof updatePostBodySchema.static;

// ----------------------------- Body Model for SUSPEND POSTS ROUTE 💪  -----------------------------
export const postSuspendBodySchema = createInsertSchema(postsTable.posts, {
  post_active: (schema) => t.Boolean({ ...schema, default: true }),
});

export const suspendPostBodySchema = t.Pick(postSuspendBodySchema, [
  "post_active",
]);

export type suspendPostBodyType = typeof suspendPostBodySchema.static;
