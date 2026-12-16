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
  categoriesListQuerySchema,
} from "./categories.model";
import {
  authErrors,
  errorResponse,
  jsonResponse,
  ref,
  secured,
  serverError,
} from "../../openapi/helpers";

export const categoriesRoute = new Elysia({
  prefix: "/api/categories",
  tags: ["Categories"],
})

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
  .get("/:id", getCategoryById, {
    detail: {
      ...secured,
      summary: "Get a category by id",
      description: "Returns a single category. Requires authentication.",
      responses: {
        200: jsonResponse(
          "Category found successfully",
          ref("CategoryResponse"),
        ),
        404: errorResponse("Category not found"),
        ...authErrors,
        ...serverError,
      },
    },
  })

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
      .get("/", getAllCategoriesAdmin, {
        query: categoriesListQuerySchema,
        detail: {
          ...secured,
          summary: "List all categories (admin)",
          description:
            "Returns a cursor-paginated list of all categories, including suspended ones. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Categories retrieved successfully",
              ref("CategoriesListResponse"),
            ),
            400: errorResponse("Invalid limit or cursor"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- DELETE CATEGORIES BY ID ROUTE -----------------------------
      /**
       * @route /api/categories/admin/deleted/:id
       * @description Delete a single categories by id
       * @action admin
       */
      .delete("deleted/:id", deleteCategoryById, {
        params: paramsCategoryId,
        detail: {
          ...secured,
          summary: "Delete a category",
          description:
            "Permanently deletes a category. Requires the Admin role.",
          responses: {
            200: jsonResponse(
              "Category deleted successfully",
              ref("DeleteCategoryResponse"),
            ),
            404: errorResponse("Category not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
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
      .get("/", getAllCategories, {
        query: categoriesListQuerySchema,
        detail: {
          ...secured,
          summary: "List active categories",
          description:
            "Returns a cursor-paginated list of active categories. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Categories retrieved successfully",
              ref("CategoriesListResponse"),
            ),
            400: errorResponse("Invalid limit or cursor"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // --- CREATE CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member/create
       * @description Create a new categories
       * @action User, Manager
       */
      .post("/create", createCategory, {
        body: createCategoryBodySchema,
        detail: {
          ...secured,
          summary: "Create a category",
          description:
            "Creates a new category. Requires the Manager or User role.",
          responses: {
            201: jsonResponse(
              "Category created successfully",
              ref("CreateCategoryResponse"),
            ),
            400: errorResponse("Category creation failed"),
            409: errorResponse("Category already exists"),
            ...authErrors,
            ...serverError,
          },
        },
      })

      // ---- UPDATE CATEGORIES ROUTE -----------------------------
      /**
       * @route /api/categories/member/update/:id
       * @description Update a single existing categories
       * @action User, Manager
       */
      .patch("update/:id", updateCategoryById, {
        params: paramsCategoryId,
        body: updateCategoryBodySchema,
        detail: {
          ...secured,
          summary: "Update a category",
          description:
            "Updates a category name. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Category updated successfully",
              ref("UpdateCategoryResponse"),
            ),
            404: errorResponse("Category not found"),
            409: errorResponse("Category name already exists"),
            ...authErrors,
            ...serverError,
          },
        },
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
        detail: {
          ...secured,
          summary: "Activate or suspend a category",
          description:
            "Soft-deletes or restores a category by setting `category_active`. Requires the Manager or User role.",
          responses: {
            200: jsonResponse(
              "Category status updated successfully",
              ref("SuspendCategoryResponse"),
            ),
            404: errorResponse("Category not found"),
            ...authErrors,
            ...serverError,
          },
        },
      }),
  );
