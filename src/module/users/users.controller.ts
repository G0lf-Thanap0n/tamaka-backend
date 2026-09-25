import { Context } from "elysia";
import { signupUserService, registerUser } from "./users.service";
import { NewUser } from "../../../db/schema/queries/users.query";
import { JWTContext } from "../../../utils/jwtplugin";

type SignUpBody = NewUser;

// ---------------- SIGNUP CONTROLLER ----------------
/**
 * @api [post] /api/users/signup
 * @description Create a new user account
 * @action public
 * */
export const signupUser = async ({
  body,
  set,
  jwt,
}: Context<{ body: SignUpBody }> & JWTContext) => {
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
    });

    set.status = 201;
    return { success: true, message: "user created successfully", token, user };
  } catch (err) {
    console.error("Error during signup", err);

    set.status = 500;
    return { error: "internal server error" };
  }
};
