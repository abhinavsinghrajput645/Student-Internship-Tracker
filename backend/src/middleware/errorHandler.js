export class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let code = err.code || "SERVER_ERROR";

  if (err.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(". ");
    code = "VALIDATION_ERROR";
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    if (duplicateField === "application") {
      message = "A weekly log for this internship and week number already exists.";
    } else {
      message = `A record with this ${duplicateField} already exists.`;
    }
    code = "DUPLICATE_ERROR";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier format.";
    code = "INVALID_ID";
  } else if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "Uploaded file exceeds the 5 MB size limit.";
    code = "FILE_TOO_LARGE";
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== "test") {
    console.error("[Error]", err);
  }

  res.status(statusCode).json({
    message,
    code,
  });
};
