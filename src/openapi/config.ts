import openapi from "@elysia/openapi";
import { openApiSchemas } from "./schemas";

const port = Bun.env.PORT || "3030";

/**
 * OpenAPI / Scalar documentation plugin.
 *
 * - UI:   /openapi
 * - Spec: /openapi/json
 */
export const openapiPlugin = openapi({
  path: "/openapi",
  specPath: "/openapi/json",
  openapiVersion: "3.0.3",
  documentation: {
    info: {
      title: "Tamaka API",
      version: "1.0.50",
      description: [
        "REST API for the Tamaka community platform.",
        "",
        "Authentication uses a signed JWT stored in the httpOnly `access_token` cookie.",
        "Sign up or log in first, then the cookie is sent automatically by the browser.",
      ].join("\n"),
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: "Local development server",
      },
      {
        url: "/",
        description: "Current server",
      },
    ],
    tags: [
      {
        name: "Auth",
        description: "Sign up, log in and log out.",
      },
      {
        name: "Users",
        description: "User profile management and admin user operations.",
      },
      {
        name: "Dashboard",
        description: "Aggregated statistics and charts for the manager dashboard.",
      },
      {
        name: "Posts",
        description: "Post creation, listing and moderation.",
      },
      {
        name: "Votes",
        description: "Like / dislike votes on posts.",
      },
      {
        name: "Categories",
        description: "Category creation, listing and moderation.",
      },
      {
        name: "Comments",
        description: "Post comments and moderation.",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "access_token",
          description:
            "JWT access token issued by `/api/users/signup` or `/api/users/login` and stored in an httpOnly cookie.",
        },
        refreshCookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "refresh_token",
          description:
            "Rotating refresh token issued at signup/login. Exchange it at `/api/users/refresh` to obtain a new access token.",
        },
      },
      schemas: openApiSchemas,
    },
  },
});
