import { db } from "../../index";
import { categories } from "../../schema/categories.schema";
import { and, desc, eq, lt, or } from "drizzle-orm";
import type { InferInsertModel } from "drizzle-orm";

export type NewCategory = InferInsertModel<typeof categories>;

// ---------------- getAllCategoriesQuery ----------------
/**
 * @controller getAllCategories
 * @service getAllCategoriesService
 * @description get all categories data expect suspended category data ascending by created_at and category_id for cursor-based pagination
 */
export const getAllCategoriesQuery = async (
  cursor?: { created_at: Date; category_id: string },
  limit = 10,
) => {
  const cursorCondition = cursor
    ? or(
        lt(categories.created_at, cursor.created_at),
        and(
          eq(categories.created_at, cursor.created_at),
          lt(categories.category_id, cursor.category_id),
        ),
      )
    : undefined;

  const rows = await db
    .select()
    .from(categories)
    .where(
      cursorCondition
        ? and(eq(categories.category_active, true), cursorCondition)
        : eq(categories.category_active, true),
    )
    .orderBy(desc(categories.created_at), desc(categories.category_id))
    .limit(limit + 1);

  const hasNextPage = rows.length > limit;
  const data = hasNextPage ? rows.slice(0, limit) : rows;

  return {
    data,
    hasNextPage,
    nextCursor:
      hasNextPage && data.length > 0
        ? {
            created_at: data[data.length - 1].created_at,
            category_id: data[data.length - 1].category_id,
          }
        : null,
  };
};

// ---------------- getAllCategoriesAdminQuery ----------------
/**
 * @controller getAllCategoriesAdmin
 * @service getAllCategoriesAdminService
 * @description get all categories data ascending by created_at and category_id for cursor-based pagination
 */
export const getAllCategoriesAdminQuery = async (
  cursor?: { created_at: Date; category_id: string },
  limit = 10,
) => {
  const cursorCondition = cursor
    ? or(
        lt(categories.created_at, cursor.created_at),
        and(
          eq(categories.created_at, cursor.created_at),
          lt(categories.category_id, cursor.category_id),
        ),
      )
    : undefined;

  const rows = await db
    .select()
    .from(categories)
    .where(cursorCondition)
    .orderBy(desc(categories.created_at), desc(categories.category_id))
    .limit(limit + 1);

  const hasNextPage = rows.length > limit;
  const data = hasNextPage ? rows.slice(0, limit) : rows;

  return {
    data,
    hasNextPage,
    nextCursor:
      hasNextPage && data.length > 0
        ? {
            created_at: data[data.length - 1].created_at,
            category_id: data[data.length - 1].category_id,
          }
        : null,
  };
};

// ---------------- getCategoryByIdQuery ----------------
export const getCategoryByIdQuery = async (category_id: string) => {
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.category_id, category_id))
    .limit(1);

  return category;
};

// ---------------- findCategoryByNameQuery ----------------
/**
 * @controller createCategory
 * @service createCategoryService
 * @description find category exits by name
 */
export const findCategoryByNameQuery = async (category_name: string) => {
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.category_name, category_name))
    .limit(1);

  return category;
};

// ---------------- createCategoryQuery ----------------
/**
 * @controller createCategory
 * @service createCategoryService
 * @description create a new category data
 */
export const createCategoryQuery = async (data: NewCategory) => {
  const [category] = await db.insert(categories).values(data).returning();

  return category;
};

// ---------------- updateCategoryByIdQuery ----------------
/**
 * @controller updateCategoryById
 * @service updateCategoryByIdService
 * @description update a single category data by category id
 */
export const updateCategoryByIdQuery = async (
  category_id: string,
  data: { category_name?: string },
) => {
  const [category] = await db
    .update(categories)
    .set({ ...data, updated_at: new Date() })
    .where(eq(categories.category_id, category_id))
    .returning();

  return category;
};

// ---------------- suspendCategoryByIdQuery ----------------
/**
 * @controller suspendCategoryById
 * @service suspendCategoryByIdService
 * @description suspend category by category id
 */
export const suspendCategoryByIdQuery = async (
  category_id: string,
  category_active: boolean,
) => {
  const [category] = await db
    .update(categories)
    .set({ category_active })
    .where(eq(categories.category_id, category_id))
    .returning({
      category_id: categories.category_id,
      category_name: categories.category_name,
      category_active: categories.category_active,
    });

  return category;
};

// ---------------- deleteCategoryByIdQuery ----------------
/**
 * @controller deleteCategoryById
 * @service deleteCategoryByIdService
 * @description delete category data by category id
 */
export const deleteCategoryByIdQuery = async (category_id: string) => {
  const [category] = await db
    .delete(categories)
    .where(eq(categories.category_id, category_id))
    .returning();

  return category;
};
