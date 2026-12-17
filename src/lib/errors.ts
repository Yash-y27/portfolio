/** Errors that carry a safe, user-facing message. Anything else is reported generically. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly code: "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "RATE_LIMITED" | "VALIDATION",
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Please sign in to continue.") {
    super(message, "UNAUTHORIZED");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to do that.") {
    super(message, "FORBIDDEN");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "That item no longer exists.") {
    super(message, "NOT_FOUND");
  }
}

export class ConflictError extends AppError {
  constructor(message = "That change conflicts with existing content.") {
    super(message, "CONFLICT");
  }
}

export class ValidationError extends AppError {
  constructor(message = "Some values are not allowed.") {
    super(message, "VALIDATION");
  }
}

/** Signed in with a password, but the account also needs its authenticator code. */
export class MfaRequiredError extends UnauthorizedError {
  constructor(message = "Enter the code from your authenticator app to continue.") {
    super(message);
  }
}
