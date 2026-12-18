import { describe, expect, test } from "bun:test";
import {
  getAccessTokenCookieOptions,
  mapAuthUser,
} from "../utils/auth-contract";

describe("authentication contract", () => {
  test("maps the authenticated database user to the public session user", () => {
    const result = mapAuthUser({
      user_id: "user-1",
      user_username: "somchai",
      user_name: "Somchai",
      user_surname: "Jaidee",
      user_role: "Manager",
      user_department: "กองคลัง",
      user_image: null,
      user_active: true,
    });

    expect(result).toEqual({
      id: "user-1",
      username: "somchai",
      name: "Somchai",
      surname: "Jaidee",
      image: null,
      role: "Manager",
      department: "กองคลัง",
      active: true,
    });
  });

  test("does not mark local development cookies as secure", () => {
    expect(getAccessTokenCookieOptions("development")).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
  });

  test("marks production cookies as secure", () => {
    expect(getAccessTokenCookieOptions("production")).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
    });
  });
});
