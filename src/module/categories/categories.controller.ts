import { AuthContext } from "../../../middleware/authuser";
import {
  CategoryAlreadyExistsError,
  CategoryNameConflictError,
  createCategoryService,
  getCategoryByIdService,
  updateCategoryByIdService,
  suspendCategoryByIdService,
  deleteCategoryByIdService,
} from "./categories.service";
import {
  createCategoryBodyType,
  updateCategoryBodyType,
  suspendCategoryBodyType,
} from "./categories.model";

// ----------------------------- GET ALL CATEGORIES ROUTE -----------------------------
/**
 * @route [GET] /api/categories
 * @description Get all categories
 * @action Public
 */
export const getAllCategories = async ({ set, query }: AuthContext) => {
  try {
  } catch (err) {
    console.error("Error during get all categories:", err);

    set.status = 500;
    return { error: "internal server error" };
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
