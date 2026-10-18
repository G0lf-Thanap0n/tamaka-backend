import {
  getAllVotesByIdQuery,
  createVoteByIdQuery,
  deleteVoteByIdQuery,
} from "../../../db/schema/queries/vote.query";

// --- getAllVotesByIdService service ----------------
export const getAllVotesByIdService = async (
  user_id: string,
  post_id: string,
) => {
  return await getAllVotesByIdQuery(user_id, post_id);
};

// --- createVoteByIdService service ----------------
export const createVoteByIdService = async (
  user_id: string,
  post_id: string,
  vote_type: "like" | "dislike",
) => {
  return await createVoteByIdQuery(user_id, post_id, vote_type);
};

// --- deleteVoteByIdService service ----------------
export const deleteVoteByIdService = async (
  user_id: string,
  post_id: string,
) => {
  return await deleteVoteByIdQuery(user_id, post_id);
};
