import "dotenv/config";

const raw = process.env.MONGODB_URI || "";

try {
  const url = new URL(raw);
  const user = decodeURIComponent(url.username);
  const password = decodeURIComponent(url.password);

  console.log("user:", user);
  console.log("password length:", password.length);
  console.log("password is only letters and numbers:", /^[A-Za-z0-9]+$/.test(password));
  console.log("host:", url.host);
  console.log("database name:", url.pathname);
  console.log("has < or > signs:", /[<>]/.test(raw));
  console.log("has space or quote:", /[\s'"]/.test(raw));
} catch (error) {
  console.log("Cannot read MONGODB_URI:", error.message);
}