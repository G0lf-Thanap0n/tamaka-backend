import { Elysia } from "elysia";
import { jwtPlugin } from "../../../utils/jwtplugin";
import { authGuard } from "../../../middleware/authuser";
import { authorizeRole } from "../../../middleware/authrole";
import {
  getAllCategories,
  getAllCategoriesAdmin,
  getCategoryById,
  createCategory,
  updateCategoryById,
  suspendCategoryById,
  deleteCategoryById,
} from "./categories.controller";
import {
  paramsCategoryId,
  createCategoryBodySchema,
  updateCategoryBodySchema,
  suspendCategoryBodySchema,
} from "./categories.model";

export const categoriesRoute = new Elysia({ prefix: "/api/categories" })

  // ----------------------------- Public Routes -----------------------------

  // JWT Plugin for signing and verifying JWT tokens 🔑
  // Middleware Plugin to authenticate user and check active status for suspended 🔐
  .use(jwtPlugin)
  .use(authGuard)

  // --- GET CATEGORIES BY ID ROUTE -----------------------------
  /**
   * @route /api/categories/:id
   * @description Get a single categories by id
   * @action Public + authentication
   */
  .get("/:id", getCategoryById)

  // ----------------------------- Admin Routes -----------------------------
  .group("/admin", (app) =>
    app

      // JWT Plugin for signing and verifying JWT tokens 🔑
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      // .use(authGuard)
      .use(authorizeRole("Admin"))

      // --- GET ALL CATEGORIES ADMIN ROUTE -----------------------------
      /**
       * @route /api/categories/admin
       * @description Get all categories
       * @action User, Manager
       */
      .get("/", getAllCategoriesAdmin)

      // --- DELETE CATEGORIES BY ID ROUTE -----------------------------
      /**
       * @route /api/categories/admin/deleted/:id
       * @description Delete a single categories by id
       * @action admin
       */
      .delete("deleted/:id", deleteCategoryById, { params: paramsCategoryId }),
  )

  // ----------------------------- User Routes -----------------------------
  .group("/member", (app) =>
    app
      // JWT Plugin for signing and verifying JWT tokens 🔑
      // Middleware Plugin to authenticate user and check active status for suspended 🔐
      // .use(authGuard)
      .use(authorizeRole("Manager", "User"))

      // --- GET ALL CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member
       * @description Get all categories except suspended categories
       * @action User, Manager
       */
      .get("/", getAllCategories)

      // --- CREATE CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member/create
       * @description Create a new categories
       * @action User, Manager
       */
      .post("/create", createCategory, { body: createCategoryBodySchema })

      // ---- UPDATE CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member/update/:id
       * @description Update a single existing categories
       * @action User, Manager
       */
      .patch("update/:id", updateCategoryById, {
        params: paramsCategoryId,
        body: updateCategoryBodySchema,
      })

      // ---- SUSPEND CATEGORIES BY ID ROUTE -----------------------------
      /**
       * @route /api/categories/member/suspend/:id
       * @description Soft delete a single categories by id
       * @action User, Manager
       */
      .patch("suspend/:id", suspendCategoryById, {
        params: paramsCategoryId,
        body: suspendCategoryBodySchema,
      }),
  );
