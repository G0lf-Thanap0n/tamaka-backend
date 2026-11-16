import { Elysia } from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authGuard } from "../../../middleware/authuser";
import { authorizeRole } from "../../../middleware/authrole";
import {
  getAllVotesById,
  createVoteById,
  deleteVoteById,
} from "./votes.controller";
import { paramsPostId, createVoteBodySchema } from "./vote.model";
import {
  authErrors,
  errorResponse,
  jsonResponse,
  ref,
  secured,
  serverError,
} from "../../openapi/helpers";

export const votesRoute = new Elysia({
  prefix: "/api/votes",
  tags: ["Votes"],
})

  // JWT Plugin for signing and verifying JWT tokens 🔑
  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(jwtPlugin)
  .use(authGuard)

  // ----------------------------- User Routes -----------------------------
  .group("/member", (app) =>
    app
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      // Middleware Plugin to authorize user based on their role Admin 🔐
      // .use(authGuard)
      .use(authorizeRole("User", "Manager"))

      // --- GET ALL VOTES BY POST ID ROUTE -----------------------------
      /**
       * @route /api/votes/member/:id
       * @description Get all votes of a single post by post id
       * @action User, Manager
       */
      .get("/:id", getAllVotesById, {
        params: paramsPostId,
        detail: {
          ...secured,
          summary: "Get vote summary for a post",
          description:
            "Returns like/dislike counts and the authenticated user's own vote for a post. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Votes retrieved successfully",
              ref("VotesSummaryResponse"),
            ),
            404: errorResponse("Vote not found"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- CREATE VOTE BY ID ROUTE -----------------------------
      /**
       * @route /api/votes/member/create/:id
       * @description Create a new vote of a single post by post id
       * @action User, Manager
       */
      .post("/create/:id", createVoteById, {
        params: paramsPostId,
        body: createVoteBodySchema,
        detail: {
          ...secured,
          summary: "Vote on a post",
          description:
            "Creates or updates the authenticated user's like/dislike vote on a post. Requires the Manager or User role.",
          responses: {
            200: jsonResponse("Vote saved successfully", ref("VoteResponse")),
            404: errorResponse("Vote not found"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- DELETE VOTE BY ID ROUTE -----------------------------
      /**
       * @route /api/votes/member/deleted/:id
       * @description Delete a votes of a single post by id
       * @action User, Manager
       */
      .delete("/deleted/:id", deleteVoteById, {
        params: paramsPostId,
        detail: {
          ...secured,
          summary: "Remove a vote from a post",
          description:
            "Removes the authenticated user's vote from a post. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Vote removed successfully",
              ref("VoteResponse"),
            ),
            404: errorResponse("Vote not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
  );
