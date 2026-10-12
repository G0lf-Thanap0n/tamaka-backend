import { Context } from "elysia";
import {
  signupUserService,
  getAllUsersService,
  registerUser,
  deleteUserService,
} from "./users.service";
import {
  LoginUserBodyType,
  SignupUserBodyType,
  UpdateUserBodyType,
  suspendUserBodyType,
} from "./users.model";
import {
  findUserForLogin,
  updateUserStatus,
  updateUserService,
  findUserById,
  suspendUserService,
} from "../../../db/schema/queries/users.query";
import { JWTContext } from "../../../utils/jwtplugin";

// ---------------- SIGNUP USER CONTROLLER ----------------
/**
 * @api [post] /api/users/signup
 * @description Create a new user account
 * @action public
 * */
export const signupUser = async ({
  body,
  set,
  jwt,
}: Context<{ body: SignupUserBodyType }> & JWTContext) => {
  try {
    // validate the body
    if (!body) {
      throw new Error("No body provided");
    }

    const userExists = await registerUser(body);

    // check if the user already exists by username
    if (userExists) {
      set.status = 409;
      return { error: "Username already exists" };
    }

    const user = await signupUserService(body);

    // check if user creation was failed
    if (!user) {
      set.status = 400;
      return { error: "user creation failed" };
    }

    // generate token
    const token = await jwt.sign({
      sub: user.user_id,
      username: user.user_username,
      role: user.user_role,
      exp: Math.floor(Date.now() / 1000) + 15 * 60,
    });

    const payload = await jwt.verify(token);
    if (!payload) {
      set.status = 401;
      return { error: "Unauthorized: Invalid token" };
    }

    // set user status to true
    user.user_status = true;

    set.status = 201;
    return { success: true, message: "user created successfully", token, user };
  } catch (err) {
    console.error("Error during signup", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};

// ---------------- GET USER BY ID CONTROLLER ----------------
/**
 * @api [GET] /api/users/:id
 * @description Get a single user
 * @action public
 */
export const getUserById = async ({ set, params }: Context & JWTContext) => {
  try {
    const { id: user_id } = params;
    const user = await findUserById(user_id);

    if (!user) {
      set.status = 404;
      return { error: "User not found" };
    }

    set.status = 200;
    return { success: true, message: "User found successfully", user };
  } catch (err) {
    console.error("Error during get user by id:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- LOGIN USER CONTROLLER ----------------
/**
 * @api [post] /api/users/login
 * @description login user account
 * @action public
 * */
export const loginUser = async ({
  set,
  body,
  cookie: { access_token },
  jwt,
}: Context<{ body: LoginUserBodyType }> & JWTContext) => {
  try {
    // check body
    if (!body) {
      throw new Error("No body provided");
    }

    // destructure username and password from body
    const { user_username, user_password } = body;

    //  find user by username for login
    const user = await findUserForLogin(user_username);

    if (!user) {
      set.status = 401;
      return { error: "Invalid username of password" };
    }

    const isValidPassword = await Bun.password.verify(
      user_password,
      user.user_password,
    );

    if (!isValidPassword) {
      set.status = 401;
      return { error: "Invalid username of password" };
    }

    // generate token
    const accessToken = await jwt.sign({
      sub: user.user_id,
      username: user.user_username,
      role: user.user_role,
      exp: Math.floor(Date.now() / 1000) + 15 * 60,
    });

    /**
     * Set cookie stateful for production
     */
    // access_token.set({
    //   value: accessToken,
    //   httpOnly: true,
    //   maxAge: 15 * 60,
    //   secure: true,
    //   sameSite: "none",
    //   path: "/",
    // });

    /**
     * Set cookie stateful for testing in localhost
     */
    access_token.set({
      value: accessToken,
      httpOnly: true,
      maxAge: 15 * 60 * 1000,
      secure: true,
      sameSite: "lax",
      path: "/",
    });

    // set user status to true
    updateUserStatus(user.user_id, true);

    set.status = 200;
    return {
      success: true,
      message: "login successful",
      data: { accessToken },
      user: {
        id: user.user_id,
        username: user.user_username,
        role: user.user_role,
        department: user.user_department,
        active: user.user_active,
      },
    };
  } catch (err) {
    console.error("Error during login", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- UPDATE USER CONTROLLER ----------------
/**
 * @api [patch] /api/users/update/:id
 * @description update a single user by id
 * @action public + authentication
 * */
export const updateUser = async ({
  params,
  body,
  set,
  cookie: { access_token },
  jwt,
}: Context<{ body: UpdateUserBodyType }> & JWTContext) => {
  try {
    const { id: user_id } = params;

    const {
      user_name,
      user_surname,
      user_username,
      user_department,
      user_image,
    } = body;

    // check body
    if (!body) {
      return { status: "error", message: "No body provided" };
    }

    // get token from cookie
    const token = access_token.value;

    if (typeof token !== "string" || !token) {
      set.status = 401;
      return { error: "Unauthorized: No token provided" };
    }

    // verify token
    const payload = await jwt.verify(token);

    if (!payload) {
      set.status = 401;
      return { error: "Unauthorized: Invalid token or expired token" };
    }

    // check user is owner of the profile or admin
    if (user_id !== payload.sub && payload.role !== "Admin") {
      set.status = 403;
      return { error: "Forbidden: You can only update your own profile" };
    }

    // update user
    const updatedUser = await updateUserService(user_id, {
      user_name,
      user_surname,
      user_username,
      user_department,
      user_image,
    });

    set.status = 200;
    return {
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    };
  } catch (err) {
    console.error("Error during updating user:", err);

    if (
      err instanceof Error &&
      err.message.includes("user_user_username_key")
    ) {
      set.status = 400;
      return { error: "Username already exists" };
    }

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- LOGOUT USER CONTROLLER ----------------
/**
 * @api [post] /api/users/logout
 * @description logout user account
 * @action public
 * */
export const logoutUser = async ({
  set,
  cookie: { access_token },
  jwt,
}: Context & JWTContext) => {
  try {
    //  get token from cookie
    const token = String(access_token.value);

    if (token) {
      const payload = await jwt.verify(token);

      if (payload) {
        // set user status to false
        await updateUserStatus(payload.sub, false);
      }
    }

    // remove cookie
    access_token.remove();

    set.status = 200;
    return { success: true, message: "Logout successful (Cookie removed!)" };
  } catch (err) {
    console.error("Error during logout:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- GET ALL USER CONTROLLER ----------------
/**
 * @api [GET] /api/users
 * @description Get all users
 * @action admin
 */
export const getAllusers = async ({ query, set }: Context) => {
  try {
    const page = Number(query.page) || 1;
    const pageSize = Number(query.pageSize) || 10;

    const result = await getAllUsersService(page, pageSize);

    set.status = 200;
    return {
      success: true,
      message: "Get all users successfully",
      ...result,
    };
  } catch (err) {
    console.error("Error during get all users:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------SUSPEND USER CONTROLLER ----------------
/**
 * @api [PATCH] api/users/suspended/:id
 * @description Suspend a single user
 * @action admin
 */
export const suspendUserById = async ({
  params,
  set,
  body,
  cookie: { access_token },
  jwt,
}: Context<{ body: suspendUserBodyType }> & JWTContext) => {
  try {
    const { id: user_id } = params;
    const { user_active } = body;

    // get token from cookie
    const token = access_token.value;

    if (typeof token !== "string" || !token) {
      set.status = 401;
      return { error: "Unauthorized: No token provided" };
    }

    // verify token
    const payload = await jwt.verify(token);

    if (!payload) {
      set.status = 401;
      return { error: "Unauthorized: Invalid token or expired token" };
    }

    // check user is owner of the profile or admin
    if (user_id !== payload.sub && payload.role !== "Admin") {
      set.status = 403;
      return { error: "Forbidden: You can only update your own profile" };
    }

    // suspend user
    const result = await suspendUserService(user_id, user_active);

    //  check if user exists
    if (!result) {
      set.status = 404;
      return { error: "User not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "User suspended successfully",
      data: result,
    };
  } catch (err) {
    console.error("Error during suspend user:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ----------------------------- DELETE USER CONTROLLER -----------------------------
/**
 * @api [DELETE] /api/users/deleted/:id
 * @description Delete a single user
 * @action public
 */
export const deleteUser = async ({ set, params }: Context & JWTContext) => {
  const { id: user_id } = params;
  try {
    const deletedUser = await deleteUserService(user_id);

    if (!deletedUser) {
      set.status = 404;
      return { error: "User not found" };
    }

    set.status = 200;
    return {
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    };
  } catch (err) {
    console.error("Error during delete user:", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};
