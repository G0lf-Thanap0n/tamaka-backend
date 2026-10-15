import { Elysia } from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authGuard } from "../../../middleware/authuser";
import { authorizeRole } from "../../../middleware/authrole";
import {
  getAllCategories,
  getCatagoryById,
  createCategory,
  updateCategoryById,
  suspendCategoryById,
  deleteCategoryById,
} from "./categories.controller";

export const categoriesRoute = new Elysia({ prefix: "/api/categories" })

  // ----------------------------- Public Routes -----------------------------

  // JWT Plugin for signing and verifying JWT tokens 🔑
  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(jwtPlugin)
  .use(authGuard)

  // --- GET ALL CATEGORIES ROUTE -----------------------------
  /**
   * @route /api/categories
   * @description Get all categories
   * @action Public
   */
  .get("/", getAllCategories)

  // --- GET CATEGORIES BY ID ROUTE -----------------------------
  /**
   * @route /api/categories/:id
   * @description Get a single categories by id
   * @action Public
   */
  .get("/:id", getCatagoryById)

  // ----------------------------- Admin Routes -----------------------------
  .group("/admin", (app) =>
    app

      // JWT Plugin for signing and verifying JWT tokens 🔑
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      .use(authGuard)
      .use(authorizeRole("Admin"))

      // --- DELETE CATEGORIES BY ID ROUTE -----------------------------
      /**
       * @route /api/categories/admin/deleted/:id
       * @description Delete a single categories by id
       * @action admin
       */
      .delete("deleted/:id", deleteCategoryById),
  )

  // ----------------------------- User Routes -----------------------------
  .group("/member", (app) =>
    app
      // JWT Plugin for signing and verifying JWT tokens 🔑
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      .use(authGuard)
      .use(authorizeRole("Manager", "User"))

      // --- CREATE CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member/create
       * @description Create a new categories
       * @action User, Manager
       */
      .post("/create", createCategory)

      // ---- UPDATE CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member/update/:id
       * @description Update a single existing categories
       * @action User, Manager
       */
      .patch("update/:id", updateCategoryById)

      // ---- SUSPEND CATEGORIES BY ID ROUTE -----------------------------
      /**
       * @route /api/categories/member/suspend/:id
       * @description Soft delete a single categories by id
       * @action User, Manager
       */
      .patch("suspend/:id", suspendCategoryById),
  );
