const BASE = "http://localhost:5000/api";

const accounts = {
  anu: { email: "anu@example.com", password: "anu12345" },
  ravi: { email: "ravi@example.com", password: "ravi12345" },
  meera: { email: "meera@example.com", password: "teacher123" },
  wrong: { email: "anu@example.com", password: "wrongpassword" },
};

const who = process.argv[2] ?? "none";
const rawMessage = process.argv[3] ?? "";
const message = rawMessage === "LONG" ? "a".repeat(600) : rawMessage;

const headers = { "Content-Type": "application/json" };

if (who !== "none") {
  const loginResponse = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers,
    body: JSON.stringify(accounts[who]),
  });
  const loginData = await loginResponse.json();

  if (!loginResponse.ok) {
    console.log("Login failed. Status:", loginResponse.status, loginData);
    process.exit(0);
  }

  headers.Authorization = `Bearer ${loginData.token}`;
}

const response = await fetch(`${BASE}/chat`, {
  method: "POST",
  headers,
  body: JSON.stringify({ message }),
});

console.log("User:", who, "| Status:", response.status);
console.log(await response.json());