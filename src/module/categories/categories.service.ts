import type { NewCategory } from "../../../db/schema/queries/categories.query";
import {
  getAllCategoriesQuery,
  getAllCategoriesAdminQuery,
  findCategoryByNameQuery,
  createCategoryQuery,
  getCategoryByIdQuery,
  updateCategoryByIdQuery,
  suspendCategoryByIdQuery,
  deleteCategoryByIdQuery,
} from "../../../db/schema/queries/categories.query";

// ----------------------------- CategoryAlreadyExistsError -----------------------------
export class CategoryAlreadyExistsError extends Error {
  constructor() {
    super("Category already exists");
    this.name = "CategoryAlreadyExistsError";
  }
}

// ----------------------------- CategoryAlreadyExistsError -----------------------------
export class CategoryNameConflictError extends Error {
  constructor() {
    super("Category name conflict");
    this.name = "CategoryNameConflictError";
  }
}

// ----------------------------- isCategoryNameConflict -----------------------------
const isCategoryNameConflict = (err: unknown): boolean => {
  let current: unknown = err;

  while (current instanceof Error) {
    const dbError = current as Error & {
      code?: string;
      constraint?: string;
      constraint_name?: string;
      cause?: unknown;
    };

    if (
      dbError.code === "23505" &&
      (dbError.constraint === "categories_category_name_unique" ||
        dbError.constraint_name ===
          "categories_category_name_uniquecategory_name_key")
    ) {
      return true;
    }

    current = dbError.cause;
  }

  return false;
};

// --- getAllCategoriesService service ----------------
export const getAllCategoriesService = async (
  cursor?: {
    created_at: Date;
    category_id: string;
  },
  limit = 10,
) => {
  return await getAllCategoriesQuery(cursor, limit);
};

// --- getAllCategoriesAdminService service ----------------
export const getAllCategoriesAdminService = async (
  cursor?: {
    created_at: Date;
    category_id: string;
  },
  limit = 10,
) => {
  return await getAllCategoriesAdminQuery(cursor, limit);
};

// --- getCategoryByIdService service ----------------
export const getCategoryByIdService = async (category_id: string) => {
  return await getCategoryByIdQuery(category_id);
};

// --- createCategoryService service ----------------
export const createCategoryService = async (data: NewCategory) => {
  const categoryExists = await findCategoryByNameQuery(data.category_name);

  if (categoryExists) {
    throw new CategoryAlreadyExistsError();
  }

  return await createCategoryQuery(data);
};

// --- updateCategoryByIdService service ----------------
export const updateCategoryByIdService = async (
  category_id: string,
  data: { category_name?: string },
) => {
  try {
    return await updateCategoryByIdQuery(category_id, data);
  } catch (err) {
    if (isCategoryNameConflict(err)) {
      throw new CategoryNameConflictError();
    }

    throw err;
  }
};

// --- suspendCategoryByIdService service ----------------
export const suspendCategoryByIdService = async (
  category_id: string,
  category_active: boolean,
) => {
  return await suspendCategoryByIdQuery(category_id, category_active);
};

// --- deleteCategoryByIdService service ----------------
export const deleteCategoryByIdService = async (category_id: string) => {
  return await deleteCategoryByIdQuery(category_id);
};
