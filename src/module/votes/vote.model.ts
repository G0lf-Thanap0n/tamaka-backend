import { t } from "elysia";
import { createInsertSchema } from "drizzle-typebox";
import { votesTable } from "../../../db/schema/votes.schema";

// ----------------------------- Params Model for UPDATE ROUTE 🕒 -----------------------------
export const paramsUserId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsUserIdType = typeof paramsUserId.static;

// ----------------------------- Cookie Model 🍪 -----------------------------
export const userCookie = t.Object({
  access_token: t.Optional(t.String()),
});

export type UserCookieType = typeof userCookie.static;

// ----------------------------- Params Post ID Model for Vote Dynamic Route 🕒 -----------------------------
export const paramsPostId = t.Object({ id: t.String({ format: "uuid" }) });

export type ParamsPostIdType = typeof paramsPostId.static;

// ----------------------------- Body Model CREATE VOTE BY ID ROUTE 💪  -----------------------------
export const voteCreateBodySchema = createInsertSchema(votesTable.votes, {
  vote_type: () => t.Union([t.Literal("like"), t.Literal("dislike")]),
});

export const createVoteBodySchema = t.Pick(voteCreateBodySchema, ["vote_type"]);

export type createVoteBodyType = typeof createVoteBodySchema.static;
