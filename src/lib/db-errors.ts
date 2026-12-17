import { ConflictError, ForbiddenError, ValidationError } from "./errors";

type PostgrestLikeError = { code?: string; message?: string };

function isPostgrestError(error: unknown): error is PostgrestLikeError {
  return typeof error === "object" && error !== null && "code" in error;
}

/**
 * Turns well-known Postgres errors into safe, user-facing errors. Anything else is
 * returned unchanged so the caller reports it generically (details are never shown).
 */
export function mapDbError(error: unknown): unknown {
  if (!isPostgrestError(error)) return error;
  switch (error.code) {
    case "23505":
      return new ConflictError("Another item already uses that value. Slugs must be unique.");
    case "23503":
      return new ConflictError("This item is still used by other content. Remove those links first.");
    case "23514":
    case "22P02":
    case "22007":
    case "22008":
      return new ValidationError("Some values are not allowed. Check dates, links and lengths.");
    case "42501":
      return new ForbiddenError();
    default:
      return error;
  }
}
