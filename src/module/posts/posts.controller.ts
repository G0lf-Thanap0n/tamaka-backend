import { Context } from "elysia";
import {
  InvalidCategoryIdsError,
  getMemberFeedService,
  attachCategoriesToPostService,
  getAllPostsService,
  getPostByIdService,
  getAllPostsAdminService,
  createPostService,
  updatePostService,
  suspendPostService,
  deletePostService,
} from "./posts.service";
import { normalizePostSearch } from "../../../utils/post-search";
import { AuthContext } from "../../../middleware/authuser";
import {
  attachCategoriesBodyType,
  createPostBodyType,
  updatePostBodyType,
  suspendPostBodyType,
} from "./posts.model";

// ----------------------------- GET ALL POST ROUTE -----------------------------
/**
 * @route [GET] /api/posts
 * @description Get all posts of a single user
 * @action Public
 */
export const getAllPosts = async ({ query, set, user }: AuthContext) => {
  try {
    // default limit is 10
    const limit = Number(query.limit ?? 10);

    // check if limit is between 1 and 50
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      set.status = 400;
      return { error: "Limit must be between 1 and 50" };
    }

    // transform cursor from query string to object
    let cursor:
      | {
          created_at: Date;
          post_id: string;
        }
      | undefined;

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
        !("post_id" in decodedCursor) ||
        typeof decodedCursor.created_at !== "string" ||
        typeof decodedCursor.post_id !== "string" ||
        !Number.isFinite(Date.parse(decodedCursor.created_at)) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          decodedCursor.post_id,
        )
      ) {
        set.status = 400;
        return { error: "Invalid cursor values" };
      }

      cursor = {
        created_at: new Date(decodedCursor.created_at),
        post_id: decodedCursor.post_id,
      };
    }

    // get all posts
    const result = await getMemberFeedService(
      user.user_id,
      cursor,
      limit,
      normalizePostSearch(query.search),
      query.author_id,
    );

    const nextCursor = result.nextCursor
      ? btoa(
          JSON.stringify({
            created_at: result.nextCursor.created_at.toISOString(),
            post_id: result.nextCursor.post_id,
          }),
        )
      : null;

    set.status = 200;
    return {
      success: true,
      message: "Get all posts successfully",
      data: result.data,
      pagination: { limit, hasNextPage: result.hasNextPage, nextCursor },
    };
  } catch (err) {
    console.error("Error during get all posts:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- GET ALL POST ADMIN ROUTE -----------------------------
/**
 * @route [GET] /api/posts/admin
 * @description Get all posts data except suspended post of a single user
 * @action Admin
 */
export const getAllPostsAdmin = async ({ query, set }: Context) => {
  try {
    // default limit is 10
    const limit = Number(query.limit ?? 10);

    // check if limit is between 1 and 50
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      set.status = 400;
      return { error: "Limit must be between 1 and 50" };
    }

    // transform cursor from query string to object
    let cursor:
      | {
          created_at: Date;
          post_id: string;
        }
      | undefined;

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
        !("post_id" in decodedCursor) ||
        typeof decodedCursor.created_at !== "string" ||
        typeof decodedCursor.post_id !== "string" ||
        !Number.isFinite(Date.parse(decodedCursor.created_at)) ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          decodedCursor.post_id,
        )
      ) {
        set.status = 400;
        return { error: "Invalid cursor values" };
      }

      cursor = {
        created_at: new Date(decodedCursor.created_at),
        post_id: decodedCursor.post_id,
      };
    }

    // get all posts
    const result = await getAllPostsAdminService(cursor, limit);

    const nextCursor = result.nextCursor
      ? btoa(
          JSON.stringify({
            created_at: result.nextCursor.created_at.toISOString(),
            post_id: result.nextCursor.post_id,
          }),
        )
      : null;

    set.status = 200;
    return {
      success: true,
      message: "Get all posts successfully",
      data: result.data,
      pagination: { limit, hasNextPage: result.hasNextPage, nextCursor },
    };
  } catch (err) {
    console.error("Error during get all posts:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- GET POST BY ID ROUTE -----------------------------
/**
 * @route [GET] /api/posts/:id
 * @description Get a single posts by id of a single user
 * @action Public
 */
export const getPostById = async ({ set, params }: Context) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;
    const post = await getPostByIdService(post_id);

    if (!post) {
      set.status = 404;
      return { error: "Post not found" };
    }

    set.status = 200;
    return { success: true, message: "Post found successfully", post };
  } catch (err) {
    console.error("Error during get post by id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- CREATE POST ROUTE -----------------------------
/**
 * @route [POST] /api/posts
 * @description Create a new post
 * @action User, Manager
 */
export const createPost = async ({
  user,
  body,
  set,
}: AuthContext & { body: createPostBodyType }) => {
  try {
    // validate body by validation body model in route

    const post = await createPostService({
      user_id: user.user_id,
      post_title: body.post_title,
      post_description: body.post_description,
    });

    if (!post) {
      set.status = 400;
      return { error: "post creation failed" };
    }

    set.status = 201;
    return { success: true, message: "post created successfully", data: post };
  } catch (err) {
    console.error("Error during create post:", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ----------------------------- ATTACH CATEGORIES TO POST ROUTE -----------------------------
/**
 * @route [POST] /api/posts/member/:id/categories
 * @description Attach existing categories to a post
 * @action User, Manager
 */
export const attachCategoriesToPost = async ({
  user,
  set,
  params,
  body,
}: AuthContext & { body: attachCategoriesBodyType }) => {
  try {
    const result = await attachCategoriesToPostService(
      user.user_id,
      params.id,
      body.category_ids,
    );

    if (!result) {
      set.status = 404;
      return { error: "Post not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Categories attached to post successfully",
      data: result,
    };
  } catch (err) {
    if (err instanceof InvalidCategoryIdsError) {
      set.status = 400;
      return { error: err.message };
    }

    console.error("Error attaching categories to post:", err);
    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- UPDATE POST ROUTE -----------------------------
/**
 * @route [PATCH] /api/posts/:id
 * @description Update a single existing post
 * @action User, Manager
 */
export const updatePost = async ({
  user,
  set,
  params,
  body,
}: AuthContext & { body: updatePostBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;

    // validate body by validation body model in route
    const { post_title, post_description } = body;

    const post = await updatePostService(user.user_id, post_id, {
      post_title,
      post_description,
    });

    if (!post) {
      set.status = 404;
      return { error: "Post not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Post updated successfully",
      data: post,
    };
  } catch (err) {
    console.error("Error during update post:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- SUSPENDED POSTS BY ID ROUTE -----------------------------
/**
 * @route [PATCH] /api/posts/suspended/:id
 * @description Suspend a single posts by id
 * @action User, Manager
 */
export const suspendPostById = async ({
  set,
  params,
  body,
}: AuthContext & { body: suspendPostBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;

    // validate body by validation body model in route
    const { post_active } = body;

    const result = await suspendPostService(post_id, post_active);

    if (!result) {
      set.status = 404;
      return { error: "Post not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: result
        ? "Post suspended successfully"
        : "Post activated successfully",
      data: result,
    };
  } catch (err) {
    console.error("Error during suspend post by id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- DELETE POST BY ID ROUTE -----------------------------
/**
 * @route [DELETE] /api/posts/:id
 * @description Delete a single posts by id
 * @action Admin
 */
export const deletePostById = async ({ set, params }: Context) => {
  try {
    // validate params by validation params model in route
    const { id: post_id } = params;
    const deletedPost = await deletePostService(post_id);

    if (!deletedPost) {
      set.status = 404;
      return { error: "Post not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "Post deleted successfully",
      data: deletedPost,
    };
  } catch (err) {
    console.error("Error during delete post by id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};
