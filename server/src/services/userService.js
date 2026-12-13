import bcrypt from "bcryptjs";

// PRACTICE DATA ONLY. In the next lesson, users move to MongoDB.
const users = [
  {
    id: 1,
    name: "Anu",
    email: "anu@example.com",
    role: "student",
    studentId: "S101",
    passwordHash: bcrypt.hashSync("anu12345", 10),
  },
  {
    id: 2,
    name: "Ravi",
    email: "ravi@example.com",
    role: "student",
    studentId: "S102",
    passwordHash: bcrypt.hashSync("ravi12345", 10),
  },
  {
    id: 3,
    name: "Teacher Meera",
    email: "meera@example.com",
    role: "teacher",
    studentId: null,
    passwordHash: bcrypt.hashSync("teacher123", 10),
  },
];

export function findUserByEmail(email) {
  return users.find((user) => user.email === email);
}

export function verifyPassword(user, password) {
  return bcrypt.compare(password, user.passwordHash);
}