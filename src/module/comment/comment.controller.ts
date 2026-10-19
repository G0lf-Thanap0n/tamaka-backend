import { AuthContext } from "../../../middleware/authuser";
import { 
    createCommentService,
    updateCommentService,
    suspendCommentService,
    deleteCommentService
} from "./comment.service";
import { 
    createCommentBodyType, 
    updateCommentBodyType, 
    suspendCommentBodyType 
} from "./comment.model";

// ----------------------------- CREATE COMMENTS ROUTE -----------------------------
/**
 * @route [POST] /api/comments/create
 * @description Create a new comments
 * @action User, Manager
 */
export const createComment = async ({ set, params, user, body}: AuthContext & { body: createCommentBodyType }) => {

    try {

        // validate body by validation body model in route

        // validate params by validation params model in route

        const comment = await createCommentService({
            user_id: user.user_id,
            post_id: params.id,
            comment_content: body.comment_content,
        });

        if (!comment) {
            set.status = 500;
            return { error: "comment creation failed" };
        }

        set.status = 201;
        return {
            success: true,
            message: "comment created successfully",
            data: comment,
        }
    } catch (err) {
        console.error("Error during create comment:", err);

        set.status = 500;
        return { error: "internal server error" };
    }
}

// ----------------------------- GET ALL COMMENTS ROUTE (waiting to implement pagination)👷🏗️ -----------------------------
/**
 * @route [GET] /api/comments
 * @description Get all comments
 * @action Public
 */
export const getAllComments = async ({ set, }: AuthContext) => {

    try {

        

    } catch (err) {
        console.error("Error during get all comments:", err);

        set.status = 500;
        return { error: "internal server error" };
    }
}

// ----------------------------- UPDATE COMMENTS ROUTE -----------------------------
/**
 * @route [PATCH] /api/comments/update/:id
 * @description Update a single existing comments
 * @action User, Manager
 */
export const updateComment = async ({ set, params, body }: AuthContext & { body: updateCommentBodyType }) => {

   try {
        // validate params by validation params model in route
        const { id: comment_id } = params;

        // validate body by validation body model in route
        const { comment_content } = body;

        const comment = await updateCommentService(comment_id, {
            comment_content,
        });

        if (!comment) {
            set.status = 404;
            return { error: "Comment not found" };
        }

        set.status = 200;
        return {
            success: true,
            message: "Comment updated successfully",
            data: comment,
        }

    } catch (err) {
        console.error("Error during update comment by id:", err);

        set.status = 500;
        return { error: "internal server error" };
    }
}

// ----------------------------- SUSPEND COMMENTS BY ID ROUTE -----------------------------
/**
 * @route [PATCH] /api/comments/suspend/:id
 * @description Suspend a single comments by id
 * @action User, Manager
 */
export const suspendComment = async ({set, params, user, body}: AuthContext & { body: suspendCommentBodyType }) => {

    try {

        // validate params by validation params model in route
        const { id: comment_id } = params;

        // validate body by validation body model in route
        const { comment_active } = body;

        const comment = await suspendCommentService(comment_id, user.user_id, comment_active);

        if (!comment) {
            set.status = 404;
            return { error: "Comment not found" };
        }

        set.status = 200;
        return {
            success: true,
            message: "Comment suspended successfully",
            data: comment,
        }

    } catch (err) {
        console.error("Error during suspend comment by id:", err);

        set.status = 500;
        return { error: "internal server error" };
    }
}

// ----------------------------- DELETE COMMENTS BY ID ROUTE -----------------------------
/**
 * @route [DELETE] /api/comments/deleted/:id
 * @description Delete a single comments by id
 * @action Admin
 */
export const deleteComment = async ({set, params}: AuthContext) => {

    try {

        // validate params by validation params model in route
        const { id: comment_id } = params;
        const deletedComment = await deleteCommentService(comment_id);

        if (!deletedComment) {
            set.status = 404;
            return { error: "Comment not found" };
        }

        set.status = 200;
        return {
            success: true,
            message: "Comment deleted successfully",
            data: deletedComment,
        }

    } catch (err) {
        console.error("Error during delete comment by id:", err);

        set.status = 500;
        return { error: "internal server error" };
    }
}