import type { OpenAPIV3 } from "openapi-types";

/** Reference to a component schema registered in `documentation.components.schemas`. */
export const ref = (name: string): OpenAPIV3.ReferenceObject => ({
  $ref: `#/components/schemas/${name}`,
});

/** Build a JSON response object for `detail.responses`. */
export const jsonResponse = (
  description: string,
  schema: OpenAPIV3.SchemaObject | OpenAPIV3.ReferenceObject,
): OpenAPIV3.ResponseObject => ({
  description,
  content: {
    "application/json": { schema },
  },
});

/** Standard error response using the shared `ErrorResponse` component. */
export const errorResponse = (description: string): OpenAPIV3.ResponseObject =>
  jsonResponse(description, ref("ErrorResponse"));

/** Document a `Set-Cookie` response header (e.g. auth cookies being set/cleared). */
export const setCookieHeader = (
  description: string,
): OpenAPIV3.HeaderObject => ({
  description,
  schema: { type: "string" },
});

/** Security requirement for endpoints that require the httpOnly `access_token` cookie. */
export const secured: { security: OpenAPIV3.SecurityRequirementObject[] } = {
  security: [{ cookieAuth: [] }],
};

/** Explicitly mark an endpoint as public (no authentication). */
export const publicRoute: { security: OpenAPIV3.SecurityRequirementObject[] } = {
  security: [],
};

/** Common error responses shared by most protected endpoints. */
export const authErrors = {
  401: errorResponse("Unauthorized: missing, invalid or expired access token"),
  403: errorResponse("Forbidden: insufficient permissions or inactive account"),
};

/** Common unhandled error response. */
export const serverError = {
  500: errorResponse("Internal server error"),
};
