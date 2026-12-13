const BASE = "http://localhost:5000/api";

async function api(path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  return { status: response.status, data: await response.json() };
}

async function login(email, password) {
  const { data } = await api("/auth/login", { method: "POST", body: { email, password } });
  return data.token;
}

const anu = await login("anu@example.com", "anu12345");
const meera = await login("meera@example.com", "teacher123");

console.log("1) Anu asks the assistant to book a session");
const chat = await api("/chat", {
  method: "POST",
  token: anu,
  body: { message: "Book a doubt session on Newton's laws on 2026-12-28" },
});
console.log("   Status:", chat.status, "| tools used:", chat.data.toolsUsed);

console.log("\n2) Anu tries to open the teacher's pending list");
const blocked = await api("/bookings/pending", { token: anu });
console.log("   Status:", blocked.status, "(expect 403)");

console.log("\n3) Teacher Meera opens the pending list");
const pending = await api("/bookings/pending", { token: meera });
console.log("   Status:", pending.status, "| pending bookings:", pending.data.bookings?.length);

const first = pending.data.bookings?.[0];
if (!first) {
  console.log("No pending booking found. Run step 1 again.");
  process.exit(0);
}
console.log("   Oldest:", first.studentId, first.topic, first.date, first.status);

console.log("\n4) Anu tries to approve it herself");
const cheat = await api(`/bookings/${first._id}/decision`, {
  method: "PATCH",
  token: anu,
  body: { decision: "approved" },
});
console.log("   Status:", cheat.status, "(expect 403)");

console.log("\n5) Meera approves it");
const approved = await api(`/bookings/${first._id}/decision`, {
  method: "PATCH",
  token: meera,
  body: { decision: "approved" },
});
console.log("   Status:", approved.status, "| new status:", approved.data.booking?.status);

console.log("\n6) Meera tries to change the same booking again");
const again = await api(`/bookings/${first._id}/decision`, {
  method: "PATCH",
  token: meera,
  body: { decision: "rejected" },
});
console.log("   Status:", again.status, "(expect 404)");

console.log("\n7) Anu checks her own bookings");
const mine = await api("/my/bookings", { token: anu });
console.log("   Status:", mine.status);
for (const b of mine.data.bookings ?? []) {
  console.log("  ", b.topic, b.date, b.status);
}