import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:5000/api";
const filePath = process.argv[2];
const cleanup = process.argv[3] === "cleanup";

if (!filePath) {
  console.log('Usage: node src/utils/documentTest.js "<path to pdf>" [cleanup]');
  process.exit(1);
}

async function login(email, password) {
  const response = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return (await response.json()).token;
}

async function api(route, { method = "GET", token, body, json } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";

  const response = await fetch(`${BASE}${route}`, {
    method,
    headers,
    body: json ? JSON.stringify(json) : body,
  });
  return { status: response.status, data: await response.json() };
}

function fileForm(bytes, name) {
  const form = new FormData();
  form.append("file", new Blob([bytes]), name);
  return form;
}

const anu = await login("anu@example.com", "anu12345");
const meera = await login("meera@example.com", "teacher123");
const realBytes = fs.readFileSync(filePath);
const realName = path.basename(filePath);

console.log("1) Student Anu tries to upload");
let r = await api("/documents", { method: "POST", token: anu, body: fileForm(realBytes, realName) });
console.log("   Status:", r.status, "(expect 403)");

console.log("\n2) Teacher sends no file");
r = await api("/documents", { method: "POST", token: meera, body: new FormData() });
console.log("   Status:", r.status, "(expect 400)", r.data.error);

console.log("\n3) Teacher uploads a fake PDF (plain text with a .pdf name)");
r = await api("/documents", { method: "POST", token: meera, body: fileForm("hello, I am not a pdf", "fake.pdf") });
console.log("   Status:", r.status, "(expect 400)", r.data.error);

console.log("\n4) Teacher uploads the real file");
r = await api("/documents", { method: "POST", token: meera, body: fileForm(realBytes, realName) });
console.log("   Status:", r.status, "(expect 201, or 409 if already uploaded)");
console.log("  ", r.data.document ?? r.data.error);
const documentId = r.data.document?.id;

console.log("\n5) Teacher uploads the same file again");
r = await api("/documents", { method: "POST", token: meera, body: fileForm(realBytes, realName) });
console.log("   Status:", r.status, "(expect 409)", r.data.error);

console.log("\n6) Teacher lists documents");
r = await api("/documents", { token: meera });
console.log("   Status:", r.status, "| documents:", r.data.documents?.length);

console.log("\n7) Anu asks the assistant two questions");
for (const message of ["What is gravity?", "What is the difference between mass and weight?"]) {
  r = await api("/chat", { method: "POST", token: anu, json: { message } });
  console.log("   Q:", message);
  console.log("   agent:", r.data.agent, "| usedFallback:", r.data.usedFallback);
  console.log("   sources:", JSON.stringify(r.data.sources));
}

if (cleanup && documentId) {
  console.log("\n8) Teacher deletes the uploaded document");
  r = await api(`/documents/${documentId}`, { method: "DELETE", token: meera });
  console.log("   Status:", r.status, r.data.message);

  r = await api("/chat", { method: "POST", token: anu, json: { message: "What is gravity?" } });
  console.log("   After delete -> usedFallback:", r.data.usedFallback, "(expect true)");
}