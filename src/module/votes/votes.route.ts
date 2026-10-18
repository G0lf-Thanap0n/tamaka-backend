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

export const votesRoute = new Elysia({ prefix: "/api/votes" })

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
      .get("/:id", getAllVotesById, { params: paramsPostId })

      // --- CREATE VOTE BY ID ROUTE -----------------------------
      /**
       * @route /api/votes/member/create/:id
       * @description Create a new vote of a single post by post id
       * @action User, Manager
       */
      .post("/create/:id", createVoteById, {
        params: paramsPostId,
        body: createVoteBodySchema,
      })

      // --- DELETE VOTE BY ID ROUTE -----------------------------
      /**
       * @route /api/votes/member/deleted/:id
       * @description Delete a votes of a single post by id
       * @action User, Manager
       */
      .delete("/deleted/:id", deleteVoteById, { params: paramsPostId }),
  );
