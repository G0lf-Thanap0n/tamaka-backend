import { db } from "../../index";
import { votes } from "../../schema/votes.schema";
import { and } from "drizzle-orm";
import type { InferInsertModel } from "drizzle-orm";
import { eq, sql } from "drizzle-orm";

export type NewVote = InferInsertModel<typeof votes>;

// ---------------- getAllVotesById query ----------------
/**
 * @controller getAllVotesById
 * @service getAllVotesByIdService
 * @description Count all users vote data and own vote data by user_id and post_id
 */
export const getAllVotesByIdQuery = async (
  user_id: string,
  post_id: string,
) => {
  const [vote] = await db
    .select({
      // count all like in post
      likeCount: sql<number>`
        COUNT(*) FILTER (WHERE ${votes.vote_type} = 'like')
      `.mapWith(Number),

      // count all dislike in post
      dislikeCount: sql<number>`
        COUNT(*) FILTER (WHERE ${votes.vote_type} = 'dislike')
      `.mapWith(Number),

      // retrieve own vote type
      userVote: sql<"like" | "dislike" | null>`
        MAX(
          CASE WHEN ${votes.user_id} = ${user_id}
          THEN ${votes.vote_type}::text
          ELSE NULL
          END
        )
      `,
    })
    .from(votes)
    .where(eq(votes.post_id, post_id));

  return vote;
};

// ---------------- createVoteById query ----------------
/**
 * @controller createVoteById
 * @service createVoteByIdService
 * @description Create a new vote data and update own user vote data
 */
export const createVoteByIdQuery = async (
  user_id: string,
  post_id: string,
  vote_type: "like" | "dislike",
) => {
  const [vote] = await db
    .insert(votes)
    .values({
      user_id,
      post_id,
      vote_type,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .onConflictDoUpdate({
      target: [votes.user_id, votes.post_id],
      set: {
        vote_type,
        updated_at: new Date(),
      },
    })
    .returning();

  return vote;
};

// ---------------- deleteVoteById query ----------------
/**
 * @controller deleteVoteById
 * @service deleteVoteByIdService
 * @description Delete a single vote data by user_id and post_id
 */
export const deleteVoteByIdQuery = async (user_id: string, post_id: string) => {
  const [deletedVote] = await db
    .delete(votes)
    .where(and(eq(votes.user_id, user_id), eq(votes.post_id, post_id)))
    .returning();

  return deletedVote;
};
