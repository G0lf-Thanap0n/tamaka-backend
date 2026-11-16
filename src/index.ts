import { Elysia } from "elysia";
import { rateLimit } from "elysia-rate-limit";
import { cors } from "@elysiajs/cors";
import { cookie } from "@elysiajs/cookie";
import { usersRoute } from "./module/users/users.route";
import { postsRoute } from "./module/posts/posts.route";
import { votesRoute } from "./module/votes/votes.route";
import { categoriesRoute } from "./module/categories/categorires.route";
import { commentsRoute } from "./module/comment/comment.route";
import { htmlPage } from "../utils/landingPage";
import { openapiPlugin } from "./openapi/config";
import { isHttpError } from "../utils/httpError";

export const app = new Elysia()

  // --- OpenAPI / Scalar documentation -----------------------------
  .use(openapiPlugin)

  // --- Security -----------------------------
  .use(
    rateLimit({
      scoping: "global", // global rate limiting
      duration: 60 * 1000, // 1 minute
      max: 120, // limit 120 requests per minute
      errorResponse: new Response(
        JSON.stringify({ status: "error", message: "rate-limit reached" }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      ),
    }),
  )

  .use(
    cors({
      origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
      ], // frontend dev server

      //  Methods allowed for CORS
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],

      //  Headers Frontend can send allowed for CORS
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Accept",
        "X-Requested-With",
      ],

      // allow Cookies/JWT Credentials
      credentials: true,

      // Preflight cache duration in 1 hour
      maxAge: 60 * 60,

      //  Allow headers exposed to the frontend
      exposeHeaders: [
        "Content-Length",
        "X-RateLimit-Remaining",
        "X-RateLimit-Reset",
      ],
    }),
  )

  .use(
    cookie({
      secret: Bun.env.COOKIE_SECRET,
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: true,
    }),
  )

  // --- Routes -----------------------------
  .use(usersRoute)
  .use(postsRoute)
  .use(votesRoute)
  .use(categoriesRoute)
  .use(commentsRoute)

  // --- Landing Page -----------------------------
  .use(htmlPage)

  // --- Error handling -----------------------------
  .onError(({ error, set }) => {
    // Turn explicit httpError(...) throws into a JSON error envelope while
    // leaving Elysia's built-in validation / not-found errors untouched.
    if (isHttpError(error)) {
      set.status = error.status;
      return { error: error.message };
    }
  })

  .listen(Bun.env.PORT || 3030);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`,
);
console.log(
  `📚 API documentation at http://${app.server?.hostname}:${app.server?.port}/openapi`,
);

export type App = typeof app;
