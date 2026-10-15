import { AuthContext } from "../../../middleware/authuser";

// ----------------------------- GET ALL CATEGORIES ROUTE -----------------------------
/**
 * @route [GET] /api/categories
 * @description Get all categories
 * @action Public
 */
export const getAllCategories = async ({ set, query }: AuthContext) => {};

// ----------------------------- GET CATEGORIES BY ID ROUTE -----------------------------
/**
 * @route [GET] /api/categories/:id
 * @description Get a single categories by id
 * @action Public
 */
export const getCatagoryById = async ({ set, params }: AuthContext) => {};

// ----------------------------- CREATE CATEGORIES ROUTE -----------------------------
/**
 * @route [POST] /api/categories/create
 * @description Create a new categories
 * @action User, Manager
 */
export const createCategory = async ({ set, body }: AuthContext) => {};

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
}: AuthContext) => {};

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
}: AuthContext) => {};

// ----------------------------- DELETE CATEGORIES BY ID ROUTE -----------------------------
/**
 * @route [DELETE] /api/categories/deleted/:id
 * @description Delete a single categories by id
 * @action User, Manager
 */
export const deleteCategoryById = async ({ set, params }: AuthContext) => {};
