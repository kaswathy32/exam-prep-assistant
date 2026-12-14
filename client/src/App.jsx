import { useState } from "react";

const API = "http://localhost:5000/api";

async function api(path, { method = "GET", token, json, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  const res = await fetch(API + path, {
    method,
    headers,
    body: json ? JSON.stringify(json) : form,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("anu@example.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    const r = await api("/auth/login", { method: "POST", json: { email, password } });
    if (r.ok) onLogin(r.data);
    else setError(r.data.error || "Login failed");
  }

  return (
    <div className="card">
      <h2>Exam Prep Assistant</h2>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
      <button onClick={submit}>Log in</button>
      {error && <p className="err">{error}</p>}
      <small>Practice accounts: anu@example.com, ravi@example.com (students), meera@example.com (teacher)</small>
    </div>
  );
}

function Student({ token }) {
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [bookings, setBookings] = useState([]);

  async function send() {
    if (!text.trim()) return;
    const question = text;
    setText("");
    setBusy(true);
    setMsgs((m) => [...m, { who: "me", text: question }]);
    const r = await api("/chat", { method: "POST", token, json: { message: question } });
    setMsgs((m) => [
      ...m,
      r.ok
        ? { who: "bot", text: r.data.answer, data: r.data }
        : { who: "bot", text: r.data.error || "Error", error: true },
    ]);
    setBusy(false);
  }

  async function loadBookings() {
    const r = await api("/my/bookings", { token });
    setBookings(r.data.bookings || []);
  }

  return (
    <>
      <div className="card">
        <h3>Ask a question</h3>
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.who === "me" ? "me" : "bot"}`}>
            {m.text}
            {m.data && (
              <small>
                Agent: {m.data.agent}
                {m.data.toolsUsed.length > 0 && ` | Tools: ${m.data.toolsUsed.join(", ")}`}
                {m.data.sources.length > 0 &&
                  ` | Sources: ${m.data.sources
                    .map((s) => (s.page ? `${s.file} p.${s.page}` : s.lines ? `${s.file} lines ${s.lines.from}-${s.lines.to}` : s.file))
                    .join("; ")}`}
              </small>
            )}
          </div>
        ))}
        <input style={{ width: "70%" }} value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask a Physics question..." />
        <button onClick={send} disabled={busy}>{busy ? "Thinking..." : "Send"}</button>
      </div>
      <div className="card">
        <h3>My bookings</h3>
        <button className="alt" onClick={loadBookings}>Refresh</button>
        {bookings.map((b) => (
          <div key={b._id} className="msg bot">{b.topic} on {b.date}: <b>{b.status}</b></div>
        ))}
      </div>
    </>
  );
}

function Teacher({ token }) {
  const [pending, setPending] = useState([]);
  const [docs, setDocs] = useState([]);
  const [note, setNote] = useState("");

  async function loadAll() {
    setPending((await api("/bookings/pending", { token })).data.bookings || []);
    setDocs((await api("/documents", { token })).data.documents || []);
  }

  async function decide(id, decision) {
    await api(`/bookings/${id}/decision`, { method: "PATCH", token, json: { decision } });
    loadAll();
  }

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setNote("Uploading...");
    const r = await api("/documents", { method: "POST", token, form });
    setNote(r.ok ? `Uploaded: ${r.data.document.name} (${r.data.document.chunks} chunks)` : r.data.error);
    e.target.value = "";
    loadAll();
  }

  async function remove(id) {
    await api(`/documents/${id}`, { method: "DELETE", token });
    loadAll();
  }

  return (
    <>
      <div className="card">
        <h3>Pending doubt sessions</h3>
        <button className="alt" onClick={loadAll}>Refresh</button>
        {pending.map((b) => (
          <div key={b._id} className="msg bot">
            {b.studentId}: {b.topic} on {b.date}
            <div>
              <button onClick={() => decide(b._id, "approved")}>Approve</button>
              <button className="alt" onClick={() => decide(b._id, "rejected")}>Reject</button>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Upload notes (PDF or TXT)</h3>
        <input type="file" accept=".pdf,.txt" onChange={upload} />
        <p>{note}</p>
        {docs.map((d) => (
          <div key={d.id} className="msg bot">
            {d.name} ({d.type}, {d.chunks} chunks)
            <button className="alt" onClick={() => remove(d.id)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [session, setSession] = useState(null);

  return (
    <div className="wrap">
      {!session ? (
        <Login onLogin={setSession} />
      ) : (
        <>
          <div className="card">
            Logged in as <b>{session.user.name}</b> ({session.user.role})
            <button className="alt" style={{ float: "right" }} onClick={() => setSession(null)}>Log out</button>
          </div>
          {session.user.role === "teacher" ? <Teacher token={session.token} /> : <Student token={session.token} />}
        </>
      )}
    </div>
  );
}