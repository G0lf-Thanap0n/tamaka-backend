import app from "./app";

app.listen(Bun.env.PORT || 3030);

console.log(`🦊 Elysia is running at http://localhost:${Bun.env.PORT || 3030}`);
console.log(
  `📚 API documentation at http://localhost:${Bun.env.PORT || 3030}/openapi`,
);

export { app };
export type { App } from "./app";
export default app;
