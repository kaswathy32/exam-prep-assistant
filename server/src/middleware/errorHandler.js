export function errorHandler(err, req, res, next) {
  console.error("Server error:", err.message);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "The file is too large (maximum 5 MB)." });
  }

  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({ error: "Send one file in the field named 'file'." });
  }

  const status = err.status && err.status < 500 ? err.status : 500;

  let message = "Something went wrong. Please try again.";
  if (status < 500) {
    message = err.expose ? err.message : "Bad request. Please check your message.";
  }

  res.status(status).json({ error: message });
}