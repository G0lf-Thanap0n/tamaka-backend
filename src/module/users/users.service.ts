import {
  createUser,
  findUserByUsername,
  NewUser,
  deleteUser,
  getAllUsers,
  countUsers,
} from "../../../db/schema/queries/users.query";

// ---------------- registerUser service ----------------
/**
 * @controller signupUser
 * @query findUserByUsername query
 * @description check if the user already exists by username
 */
export const registerUser = async (data: NewUser) => {
  const userExists = await findUserByUsername(data.user_username);

  return userExists;
};

// ---------------- signupUserService service ----------------
/**
 * @controller signupUser
 * @description hash user password by bun.js
 */
export const signupUserService = async (data: NewUser) => {
  const hashedPassword = await Bun.password.hash(data.user_password);

  return createUser({ ...data, user_password: hashedPassword });
};

// ---------------- getAllUsersService service ----------------
/**
 * @controller signupUser
 * @query getAllUsers query, countUsers query
 * @description retrive all users data and total count by pagination
 */
export const getAllUsersService = async (page: number, pageSize: number) => {
  const [usersData, total] = await Promise.all([
    getAllUsers(page, pageSize),
    countUsers(),
  ]);

  return {
    data: usersData,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

// ---------------- deleteUserService service ----------------
/**
 * @controller deleteUser
 * @query deleteUser
 * @description delete user data by id
 */
export const deleteUserService = async (user_id: string) => {
  return await deleteUser(user_id);
};
