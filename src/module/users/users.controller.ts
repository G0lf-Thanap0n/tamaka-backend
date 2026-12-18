import type { Context } from "elysia";
import {
  signupUserService,
  findUserForLoginService,
  findUserByIdService,
  getAllUsersService,
  updateUserService,
  registerUserSerivce,
  suspendUserService,
  deleteUserService,
  revokeRefreshTokenService,
  issueRefreshTokenService,
  rotateRefreshTokenService,
  findUserProfileByIdService,
} from "./users.service";
import type {
  LoginUserBodyType,
  SignupUserBodyType,
  UpdateUserBodyType,
  suspendUserBodyType,
} from "./users.model";
import { updateUserStatusQuery } from "../../../db/schema/queries/users.query";
import type { JWTContext } from "../../../utils/jwtplugin";
import type { AuthContext } from "../../../middleware/authuser";
import {
  getAccessTokenCookieOptions,
  mapAuthUser,
} from "../../../utils/auth-contract";
import { refreshCookieOptions } from "../../../utils/refreshtoken";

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
  cookie: { access_token, refresh_token },
}: Context<{ body: SignupUserBodyType }> & JWTContext) => {
  try {
    // validate params by validation params model in route
    const userExists = await registerUserSerivce(body);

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

    access_token.set({
      value: token,
      ...getAccessTokenCookieOptions(Bun.env.NODE_ENV),
    });

    // issue a refresh token so new accounts can rotate sessions too
    const refreshToken = await issueRefreshTokenService(user.user_id);
    refresh_token.set({ ...refreshCookieOptions, value: refreshToken });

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

// ---------------- GET CURRENT USER CONTROLLER ----------------
/**
 * @api [get] /api/users/me
 * @description Return the authenticated session user
 * @action authentication
 */
export const getCurrentUser = async ({ user, set }: AuthContext) => {
  const currentUser = await findUserProfileByIdService(user.user_id);

  if (!currentUser) {
    set.status = 404;
    return { error: "User not found" };
  }

  set.status = 200;
  return {
    success: true,
    message: "Current user retrieved successfully",
    user: mapAuthUser(currentUser),
  };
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
  cookie: { access_token, refresh_token },
  jwt,
}: Context<{ body: LoginUserBodyType }> & JWTContext) => {
  try {
    // validate body by validation body model in route
    const { user_username, user_password } = body;

    //  find user by username for login
    const user = await findUserForLoginService(user_username);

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
    access_token.set({
      value: accessToken,
      httpOnly: true,
      maxAge: 15 * 60,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    // refresk token cookie
    const refreshToken = await issueRefreshTokenService(user.user_id);
    refresh_token.set({ ...refreshCookieOptions, value: refreshToken });

    /**
     * Set cookie stateful for testing in localhost
     */
    // access_token.set({
    //   value: accessToken,
    //   ...getAccessTokenCookieOptions(Bun.env.NODE_ENV),
    // });

    // set user status to true
    await updateUserStatusQuery(user.user_id, true);

    set.status = 200;
    return {
      success: true,
      message: "login successful",
      data: { accessToken },
      user: mapAuthUser(user),
    };
  } catch (err) {
    console.error("Error during login", err);

    set.status = 500;
    return { error: "Internal server error" };
  }
};

// ---------------- REFRESH TOKEN CONTROLLER ----------------
/**
 * @api [post] /api/users/refresh
 * @description Rotate the refresh token and issue a new access token
 * @action refresh
 * */
export const refreshUser = async ({
  set,
  cookie: { access_token, refresh_token },
  jwt,
}: Context & JWTContext) => {
  try {
    const raw = refresh_token.value;
    if (typeof raw !== "string" || !raw) {
      set.status = 401;
      return { error: "Unauthorized: No refresh token provided" };
    }

    const result = await rotateRefreshTokenService(raw);

    if (!result.ok) {
      refresh_token.set({ ...refreshCookieOptions, value: "", maxAge: 0 });
      set.status = result.reason === "inactive" ? 403 : 401;

      const messages = {
        invalid: "Unauthorized: Invalid refresh token",
        expired: "Unauthorized: Refresh token expired",
        reused: "Unauthorized: Refresh token already used",
        inactive: "Forbidden: User account is inactive",
      } as const;

      return { error: messages[result.reason] };
    }

    const accessToken = await jwt.sign({
      sub: result.user.user_id,
      username: result.user.user_username,
      role: result.user.user_role,
      exp: Math.floor(Date.now() / 1000) + 15 * 60,
    });

    access_token.set({
      value: accessToken,
      ...getAccessTokenCookieOptions(Bun.env.NODE_ENV),
    });
    refresh_token.set({ ...refreshCookieOptions, value: result.refreshToken });

    set.status = 200;
    return {
      success: true,
      message: "Token refreshed successfully",
      data: { accessToken },
      user: mapAuthUser(result.user),
    };
  } catch (err) {
    console.error("Error during refresh", err);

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
export const getAllusers = async ({ query, set }: AuthContext) => {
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

// ---------------- GET USER BY ID CONTROLLER ----------------
/**
 * @api [GET] /api/users/:id
 * @description Get a single user
 * @action public
 */
export const getUserById = async ({ set, params }: AuthContext) => {
  try {
    // validate params by validation params model in route
    const { id: user_id } = params;
    const user = await findUserByIdService(user_id);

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
  user,
}: AuthContext & { body: UpdateUserBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: user_id } = params;

    // validate body by validation body model in route
    const {
      user_name,
      user_surname,
      user_username,
      user_department,
      user_image,
    } = body;

    // check user is owner of the profile or admin
    if (user_id !== user.user_id && user.user_role !== "Admin") {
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
  cookie: { access_token, refresh_token },
  user,
}: AuthContext) => {
  try {
    // revoke refresh token
    const raw = refresh_token.value;
    if (typeof raw === "string" && raw) await revokeRefreshTokenService(raw);
    refresh_token.set({ ...refreshCookieOptions, value: "", maxAge: 0 });

    // remove cookie
    access_token.remove();

    await updateUserStatusQuery(user.user_id, false);

    // remove both cookie (use the same path in set)
    // refresh_token.set({ ...refreshCookieOptions, value: "", maxAge: 0 });
    // access_token.set({
    //   ...getAccessTokenCookieOptions(Bun.env.NODE_ENV),
    //   value: "",
    //   maxAge: 0,
    // });

    set.status = 200;
    return { success: true, message: "Logout successful (Cookie removed!)" };
  } catch (err) {
    console.error("Error during logout:", err);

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
  user,
}: AuthContext & { body: suspendUserBodyType }) => {
  try {
    // validate params by validation params model in route
    const { id: user_id } = params;

    // validate body by validation body model in route
    const { user_active } = body;

    // check user is owner of the profile or admin
    if (user_id !== user.user_id && user.user_role !== "Admin") {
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
export const deleteUser = async ({ set, params }: AuthContext) => {
  // validate params by validation params model in route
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
