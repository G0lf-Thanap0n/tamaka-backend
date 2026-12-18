import type { AuthContext } from "../../../middleware/authuser";
import {
  getAllVotesByIdService,
  createVoteByIdService,
  deleteVoteByIdService,
} from "./votes.service";
import type { createVoteBodyType } from "./vote.model";

// ----------------------------- GET ALL VOTES BY POST ID ROUTE -----------------------------
/**
 * @route [GET] /api/votes/member/:id
 * @description Get all votes of a single post by id
 * @action User, Manager
 */

export const getAllVotesById = async ({ params, user, set }: AuthContext) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;
    const result = await getAllVotesByIdService(user.user_id, post_id);

    if (!result) {
      set.status = 404;
      return { error: "Vote not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Get all votes by post id successfully",
      data: result,
    };
  } catch (err) {
    console.error("Error during get all votes by post id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- CREATE VOTE ROUTE -----------------------------
/**
 * @route [POST] /api/votes/member/create/:id
 * @description Create a new vote of a single post yourself by id
 * @action User, Manager
 */

export const createVoteById = async ({
  params,
  body,
  user,
  set,
}: AuthContext & { body: createVoteBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;

    // validate body by validation body model in route
    const { vote_type } = body;

    const result = await createVoteByIdService(
      user.user_id,
      post_id,
      vote_type,
    );

    if (!result) {
      set.status = 404;
      return { error: "Vote not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Get all votes by post id successfully",
      data: result,
    };
  } catch (err) {
    console.error("Error during get all votes by post id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- DELETE VOTE BY ID ROUTE -----------------------------
/**
 * @route [DELETE] /api/votes/member/deleted/:id
 * @description Cancel a single vote by id of a single post
 * @action User, Manager
 */
export const deleteVoteById = async ({ params, user, set }: AuthContext) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;
    const deletedVote = await deleteVoteByIdService(user.user_id, post_id);

    if (!deletedVote) {
      set.status = 404;
      return { error: "Vote not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Get all votes by post id successfully",
      data: deletedVote,
    };
  } catch (err) {
    console.error("Error during get all votes by post id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};
