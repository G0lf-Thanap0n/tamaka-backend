import { count, dateTime, obj, ref, uuid } from "./utils";

export const voteSchemas = {
  Vote: obj(
    {
      vote_id: uuid(),
      user_id: uuid(),
      post_id: uuid(),
      vote_type: { type: "string", enum: ["like", "dislike"] },
      created_at: dateTime(),
      updated_at: dateTime(),
    },
    ["vote_id", "user_id", "post_id", "vote_type", "created_at", "updated_at"],
  ),

  VotesSummary: obj(
    {
      likeCount: count(),
      dislikeCount: count(),
      userVote: {
        type: "string",
        enum: ["like", "dislike"],
        nullable: true,
        description: "The authenticated user's own vote on this post",
      },
    },
    ["likeCount", "dislikeCount", "userVote"],
  ),

  VotesSummaryResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("VotesSummary"),
    },
    ["success", "message", "data"],
  ),

  VoteResponse: obj(
    {
      success: { type: "boolean", example: true },
      message: { type: "string" },
      data: ref("Vote"),
    },
    ["success", "message", "data"],
  ),
};
