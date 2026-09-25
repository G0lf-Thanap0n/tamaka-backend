import {
  createUser,
  findUserByUsername,
  NewUser,
} from "../../../db/schema/queries/users.query";

export const registerUser = async (data: NewUser) => {
  const userExists = await findUserByUsername(data.user_username);

  return userExists;
};

export const signupUserService = async (data: NewUser) => {
  const hashedPassword = await Bun.password.hash(data.user_password);

  return createUser({ ...data, user_password: hashedPassword });
};
