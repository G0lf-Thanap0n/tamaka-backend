import { t } from "elysia";

// ----------------------------- Params User ID Model for Dynamic Route 🕒 -----------------------------
export const paramsUserId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsUserIdType = typeof paramsUserId.static;

// ----------------------------- Cookie Model 🍪 -----------------------------
export const userCookie = t.Object({
  access_token: t.Optional(t.String()),
});

export type UserCookieType = typeof userCookie.static;

// ----------------------------- Params Category ID Model for Dynamic Route 🕒 -----------------------------
export const paramsCommentId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsCommentIdType = typeof paramsCommentId.static;

// ----------------------------- Body Model for CREATE COMMENTS ROUTE 💪  -----------------------------
const commentCreateBodySchema = t.Object({
  comment_content: t.String({ minLength: 1, maxLength: 500 }),
});

export const createCommentBodySchema = t.Pick(commentCreateBodySchema, [
  "comment_content",
]);

export type createCommentBodyType = typeof createCommentBodySchema.static;

// ----------------------------- Body Model for UPDATE COMMENTS ROUTE 💪  -----------------------------
const commentUpdateBodySchema = t.Object({
    comment_content: t.String({ minLength: 1, maxLength: 500 }),
})

export const updateCommentBodySchema = t.Pick(commentUpdateBodySchema, [
    "comment_content",
])

export type updateCommentBodyType = typeof updateCommentBodySchema.static;

// ----------------------------- Body Model for SUSPEND COMMENTS ROUTE 💪  -----------------------------
const commentSuspendBodySchema = t.Object({
    comment_active: t.Boolean({ default: true })
})

export const suspendCommentBodySchema = t.Pick(commentSuspendBodySchema, [
    "comment_active",
])

export type suspendCommentBodyType = typeof suspendCommentBodySchema.static;