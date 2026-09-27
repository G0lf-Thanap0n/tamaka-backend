import { db } from "../../index";
import { users } from "../../schema/users.schema";
import { eq, InferInsertModel } from "drizzle-orm";

export type NewUser = InferInsertModel<typeof users>;

// get user by id
export const getUserById = async (userId: string) => {
  return db.select().from(users).where(eq(users.user_id, userId)).execute();
};

//  get all users
export const getAllUsers = async () => {
  return db.select().from(users).execute();
};

// check if the user already exists by username
export const findUserByUsername = async (user_username: string) => {
  const [user] = await db
    .select({ user_id: users.user_id })
    .from(users)
    .where(eq(users.user_username, user_username))
    .limit(1)
    .execute();

  return !!user;
};

// create a new user
export const createUser = async (data: NewUser) => {
  const [user] = await db.insert(users).values(data).returning();

  return user;
};

// find user by username for login
export const findUserForLogin = async (user_username: string) => {
  const [user] = await db
    .select({
      user_id: users.user_id,
      user_username: users.user_username,
      user_password: users.user_password,
      user_role: users.user_role,
      user_department: users.user_department,
      user_active: users.user_active,
    })
    .from(users)
    .where(eq(users.user_username, user_username))
    .limit(1);

  return user;
};

// find user_id and update user status
export const updateUserStatus = async (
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
