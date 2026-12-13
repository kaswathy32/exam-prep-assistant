export function errorHandler(err, req, res, next) {
  console.error("Server error:", err.message);

  const status = err.status && err.status < 500 ? err.status : 500;
  const message =
    status === 500
      ? "Something went wrong. Please try again."
      : "Bad request. Please check your message.";

  res.status(status).json({ error: message });
}