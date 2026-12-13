const input = process.argv[2] ?? "";
const message = input === "LONG" ? "a".repeat(600) : input;

const response = await fetch("http://localhost:5000/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message }),
});

console.log("Status:", response.status);
console.log(await response.json());