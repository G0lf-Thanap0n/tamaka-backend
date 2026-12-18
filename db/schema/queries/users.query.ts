import { db } from "../../index";
import { users } from "../../schema/users.schema";
import { eq, asc, count } from "drizzle-orm";
import type { InferInsertModel } from "drizzle-orm";

export type NewUser = InferInsertModel<typeof users>;

// ---------------- findUserByUsernameQuery query ----------------
/**
 * @controller signupUser
 * @service registerUser
 * @description check if the user already exists by username
 */
export const findUserByUsernameQuery = async (user_username: string) => {
  const [user] = await db
    .select({ user_id: users.user_id })
    .from(users)
    .where(eq(users.user_username, user_username))
    .limit(1)
    .execute();

  return !!user;
};

// ---------------- createUserQuery query ----------------
/**
 * @controller signupUser
 * @service signupUserService
 * @description create a new user data and hash password
 */
export const createUserQuery = async (data: NewUser) => {
  const [user] = await db.insert(users).values(data).returning({
    user_id: users.user_id,
    user_name: users.user_name,
    user_surname: users.user_surname,
    user_username: users.user_username,
    user_department: users.user_department,
    user_role: users.user_role,
    user_image: users.user_image,
    user_status: users.user_status,
    user_active: users.user_active,
    created_at: users.created_at,
    updated_at: users.updated_at,
  });

  return user;
};

// ---------------- getAllUsersQuery query ----------------
/**
 * @controller getAllusers
 * @service getAllUsersService
 * @description get all users data ascending by created_at and user_id for offset pagination
 */
export const getAllUsersQuery = async (page: number, pageSize: number) => {
  const offset = (page - 1) * pageSize;

  const result = await db
    .select({
      user_id: users.user_id,
      user_name: users.user_name,
      user_surname: users.user_surname,
      user_username: users.user_username,
      user_department: users.user_department,
      user_role: users.user_role,
      user_status: users.user_status,
      user_active: users.user_active,
      created_at: users.created_at,
      updated_at: users.updated_at,
    })
    .from(users)
    .orderBy(asc(users.created_at), asc(users.user_id))
    .limit(pageSize)
    .offset(offset);

  return result;
};

// ---------------- countUsersQuery query ----------------
/**
 * @controller getAllusers
 * @service getAllUsersService
 * @description count all users data by user_id for pagination
 */
export const countUsersQuery = async () => {
  const [{ total }] = await db
    .select({ total: count(users.user_id) })
    .from(users);

  return total;
};

// ---------------- findUserForLoginQuery query ----------------
/**
 * @controller loginUser
 * @description find user by username for login
 */
export const findUserForLoginQuery = async (user_username: string) => {
  const [user] = await db
    .select({
      user_id: users.user_id,
      user_name: users.user_name,
      user_surname: users.user_surname,
      user_username: users.user_username,
      user_password: users.user_password,
      user_role: users.user_role,
      user_department: users.user_department,
      user_image: users.user_image,
      user_active: users.user_active,
    })
    .from(users)
    .where(eq(users.user_username, user_username))
    .limit(1);

  return user;
};

// ---------------- updateUserStatusQuery query ----------------
/**
 * @controller logoutUser
 * @description find user_id and update user status
 */
export const updateUserStatusQuery = async (
  user_id: string,
  user_status: boolean,
) => {
  const [user] = await db
    .update(users)
    .set({ user_status })
    .where(eq(users.user_id, user_id))
    .returning({
      user_id: users.user_id,
      user_username: users.user_status,
    });

  return user;
};

// ---------------- findUserById query ----------------
/**
 * @controller getUserById
 * @description get user data by id
 */
export const findUserByIdQuery = async (user_id: string) => {
  const [user] = await db
    .select({
      user_id: users.user_id,
      user_name: users.user_name,
      user_surname: users.user_surname,
      user_username: users.user_username,
      user_department: users.user_department,
      user_role: users.user_role,
      user_image: users.user_image,
      user_status: users.user_status,
      user_active: users.user_active,
      created_at: users.created_at,
      updated_at: users.updated_at,
    })
    .from(users)
    .where(eq(users.user_id, user_id))
    .execute();

  return user;
};

// ---------------- findUserById query ----------------
/**
 * @controller getCurrentUser
 * @description get user profile data by id
 */
export const findUserProfileByIdQuery = async (user_id: string) => {
  const [user] = await db
    .select({
      user_id: users.user_id,
      user_username: users.user_username,
      user_name: users.user_name,
      user_surname: users.user_surname,
      user_image: users.user_image,
      user_role: users.user_role,
      user_department: users.user_department,
      user_active: users.user_active,
    })
    .from(users)
    .where(eq(users.user_id, user_id))
    .execute();

  return user;
};

// ---------------- updateUserQuery query ----------------
/**
 * @controller updateUser
 * @description update user data by id
 */
export const updateUserQuery = async (
  user_id: string,
  data: {
    user_name?: string;
    user_surname?: string;
    user_username?: string;
    user_department?: "สำนักปลัด" | "สาธารณสุข" | "กองคลัง" | "งานป้องกันภัย";
    user_image?: string | null;
  },
) => {
  const [updatedUser] = await db
    .update(users)
    .set({
      ...data,
      updated_at: new Date(),
    })
    .where(eq(users.user_id, user_id))
    .returning({
      user_id: users.user_id,
      user_name: users.user_name,
      user_surname: users.user_surname,
      user_username: users.user_username,
      user_department: users.user_department,
      user_image: users.user_image,
      user_role: users.user_role,
      updated_at: users.updated_at,
    });

  return updatedUser;
};

// ---------------- deleteUser query ----------------
/**
 * @controller deleteUser
 * @service deleteUserService
 * @description delete user data by id
 */
export const deleteUserQuery = async (user_id: string) => {
  const [deletedUser] = await db
    .delete(users)
    .where(eq(users.user_id, user_id))
    .returning({
      user_id: users.user_id,
    });

  return deletedUser;
};

// ---------------- getUserById query ----------------
/**
 * @controller getUserById
 * @description get user by id
 */
// get user by id
export const getUserById = async (user_id: string) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.user_id, user_id))
    .limit(1);
  return user;
};

// ---------------- suspendUserById query ----------------
/**
 * @controller suspendUserById
 * @description suspend user by id
 */
export const suspendUserQuery = async (
  user_id: string,
  user_active: boolean,
) => {
  const [user] = await db
    .update(users)
    .set({ user_active })
    .where(eq(users.user_id, user_id))
    .returning({
      user_id: users.user_id,
      user_username: users.user_username,
      user_active: users.user_active,
    });

  return user;
};
