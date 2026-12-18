import type { AuthContext } from "../../../middleware/authuser";
import {
  CategoryAlreadyExistsError,
  CategoryNameConflictError,
  createCategoryService,
  getAllCategoriesService,
  getAllCategoriesAdminService,
  getCategoryByIdService,
  updateCategoryByIdService,
  suspendCategoryByIdService,
  deleteCategoryByIdService,
} from "./categories.service";
import type {
  createCategoryBodyType,
  updateCategoryBodyType,
  suspendCategoryBodyType,
} from "./categories.model";

// ----------------------------- GET ALL CATEGORIES ROUTE -----------------------------
/**
 * @route [GET] /api/categories
 * @description Get all categories except suspended categories
 * @action User, Manager
 */
export const getAllCategories = async ({ set, query }: AuthContext) => {
  try {
    // default limit is 10
    const limit = Number(query.limit ?? 10);

    // check if limit is between 1 and 50
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      set.status = 400;
      return { error: "Limit must be between 1 and 50" };
    }

    // transform cursor from query string to object
    let cursor: { created_at: Date; category_id: string } | undefined;

    if (query.cursor) {
      let decodedCursor: unknown;

      try {
        decodedCursor = JSON.parse(atob(query.cursor));
      } catch {
        set.status = 400;
        return { error: "Invalid cursor format" };
      }

      if (
        typeof decodedCursor !== "object" ||
        decodedCursor === null ||
        !("created_at" in decodedCursor) ||
        !("category_id" in decodedCursor) ||
        typeof decodedCursor.created_at !== "string" ||
        typeof decodedCursor.category_id !== "string" ||
        !Number.isFinite(Date.parse(decodedCursor.created_at)) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          decodedCursor.category_id,
        )
      ) {
        set.status = 400;
        return { error: "Invalid cursor values" };
      }

      cursor = {
        created_at: new Date(decodedCursor.created_at),
        category_id: decodedCursor.category_id,
      };
    }

    // get all categories
    const result = await getAllCategoriesService(cursor, limit);

    const nextCursor = result.nextCursor
      ? btoa(
          JSON.stringify({
            created_at: result.nextCursor.created_at.toISOString(),
            category_id: result.nextCursor.category_id,
          }),
        )
      : null;

    set.status = 200;
    return {
      success: true,
      message: "Get all categories successfully",
      data: result.data,
      pagination: {
        limit,
        hasNextPage: result.hasNextPage,
        nextCursor,
      },
    };
  } catch (err) {
    console.error("Error during get all categories:", err);
    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- GET ALL CATEGORIES ADMIN ROUTE -----------------------------
/**
 * @route [GET] /api/categories/admin
 * @description Get all categories
 * @action Admin
 */
export const getAllCategoriesAdmin = async ({ set, query }: AuthContext) => {
  try {
    // default limit is 10
    const limit = Number(query.limit ?? 10);

    // check if limit is between 1 and 50
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      set.status = 400;
      return { error: "Limit must be between 1 and 50" };
    }

    // transform cursor from query string to object
    let cursor: { created_at: Date; category_id: string } | undefined;

    if (query.cursor) {
      let decodedCursor: unknown;

      try {
        decodedCursor = JSON.parse(atob(query.cursor));
      } catch {
        set.status = 400;
        return { error: "Invalid cursor format" };
      }

      if (
        typeof decodedCursor !== "object" ||
        decodedCursor === null ||
        !("created_at" in decodedCursor) ||
        !("category_id" in decodedCursor) ||
        typeof decodedCursor.created_at !== "string" ||
        typeof decodedCursor.category_id !== "string" ||
        !Number.isFinite(Date.parse(decodedCursor.created_at)) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          decodedCursor.category_id,
        )
      ) {
        set.status = 400;
        return { error: "Invalid cursor values" };
      }

      cursor = {
        created_at: new Date(decodedCursor.created_at),
        category_id: decodedCursor.category_id,
      };
    }

    // get all categories
    const result = await getAllCategoriesAdminService(cursor, limit);

    const nextCursor = result.nextCursor
      ? btoa(
          JSON.stringify({
            created_at: result.nextCursor.created_at.toISOString(),
            category_id: result.nextCursor.category_id,
          }),
        )
      : null;

    set.status = 200;
    return {
      success: true,
      message: "Get all categories successfully",
      data: result.data,
      pagination: {
        limit,
        hasNextPage: result.hasNextPage,
        nextCursor,
      },
    };
  } catch (err) {
    console.error("Error during get all categories:", err);
    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- GET CATEGORIES BY ID ROUTE -----------------------------
/**
 * @route [GET] /api/categories/:id
 * @description Get a single categories by id
 * @action Public
 */
export const getCategoryById = async ({ set, params }: AuthContext) => {
  try {
    // validate params by validation params model in route
    const { id: category_id } = params;
    const category = await getCategoryByIdService(category_id);

    if (!category) {
      set.status = 404;
      return { error: "Category not found" };
    }

    set.status = 200;
    return { success: true, message: "Category found successfully", category };
  } catch (err) {
    console.error("Error during get category by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- CREATE CATEGORIES ROUTE -----------------------------
/**
 * @route [POST] /api/categories/create
 * @description Create a new categories
 * @action User, Manager
 */
export const createCategory = async ({
  set,
  body,
}: AuthContext & { body: createCategoryBodyType }) => {
  try {
    // validate body by validation body model in route

    const category = await createCategoryService(body);

    if (!category) {
      set.status = 400;
      return { error: "category creation failed" };
    }

    set.status = 201;
    return {
      success: true,
      message: "category created successfully",
      data: category,
    };
  } catch (err) {
    if (err instanceof CategoryAlreadyExistsError) {
      set.status = 409;
      return { error: "Category already exists" };
    }

    console.error("Error during create category:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- UPDATE CATEGORIES ROUTE -----------------------------
/**
 * @route [PATCH] /api/categories/update/:id
 * @description Update a single existing categories
 * @action User, Manager
 */
export const updateCategoryById = async ({
  set,
  params,
  body,
}: AuthContext & { body: updateCategoryBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: category_id } = params;

    // validate body by validation body model in route
    const { category_name } = body;

    const category = await updateCategoryByIdService(category_id, {
      category_name,
    });

    if (!category) {
      set.status = 404;
      return { error: "Category not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Category updated successfully",
      data: category,
    };
  } catch (err) {
    if (err instanceof CategoryNameConflictError) {
      set.status = 409;
      return { error: "Category name already exists" };
    }

    console.error("Error during update category by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- SUSPEND CATEGORIES BY ID ROUTE -----------------------------
/**
 * @route [PATCH] /api/categories/suspend/:id
 * @description Suspend a single categories by id
 * @action User, Manager
 */
export const suspendCategoryById = async ({
  set,
  params,
  body,
}: AuthContext & { body: suspendCategoryBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: category_id } = params;

    /// validate body by validation body model in route
    const { category_active } = body;

    const category = await suspendCategoryByIdService(
      category_id,
      category_active,
    );

    if (!category) {
      set.status = 404;
      return { error: "Category not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: category_active
        ? "Category suspended successfully"
        : "Category activated successfully",
      data: category,
    };
  } catch (err) {
    console.error("Error during suspend category by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- DELETE CATEGORIES BY ID ROUTE -----------------------------
/**
 * @route [DELETE] /api/categories/deleted/:id
 * @description Delete a single categories by id
 * @action Admin
 */
export const deleteCategoryById = async ({ set, params }: AuthContext) => {
  try {
    // validate params by validation params model in route
    const { id: category_id } = params;
    const deletedCategory = await deleteCategoryByIdService(category_id);

    if (!deletedCategory) {
      set.status = 404;
      return { error: "Category not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Category deleted successfully",
      data: deletedCategory,
    };
  } catch (err) {
    console.error("Error during delete category by id:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};
