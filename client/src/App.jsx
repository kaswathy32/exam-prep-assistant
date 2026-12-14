import { useCallback, useEffect, useState } from "react";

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

function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    file: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" /><path d="M13 3v7h7M8 14h8M8 17h8" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.5-3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M23 11h-6" /></>,
  };
  return <svg {...common}>{paths[name] || null}</svg>;
}

function Brand({ compact = false }) {
  return (
    <div className={`brand${compact ? " brand-compact" : ""}`}>
      <span className="brand-mark"><Icon name="sparkles" size={21} /></span>
      <span className="brand-name">Exam Prep <b>Assistant</b></span>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("anu@example.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api("/auth/login", { method: "POST", json: { email, password } });
      if (r.ok) onLogin(r.data);
      else setError(r.data.error || "Login failed. Check your details and try again.");
    } catch {
      setError("We couldn't connect to the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-story-inner">
          <Brand />
          <div className="story-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL STUDY SPACE</span>
            <h1>Make every study session <em>count.</em></h1>
            <p>Get unstuck, understand the why, and feel ready for what comes next.</p>
            <div className="story-points">
              <div><span className="point-icon"><Icon name="sparkles" /></span><span><b>Answers that teach</b><small>Clear explanations, grounded in your course notes.</small></span></div>
              <div><span className="point-icon"><Icon name="book" /></span><span><b>Your materials, connected</b><small>Get help that references the sources you study.</small></span></div>
              <div><span className="point-icon"><Icon name="calendar" /></span><span><b>Support when you need it</b><small>Request time with your teacher for tricky topics.</small></span></div>
            </div>
          </div>
          <p className="story-footer">A little progress, every day.</p>
        </div>
      </section>
      <section className="login-main">
        <div className="login-form-wrap">
          <div className="login-mobile-brand"><Brand /></div>
          <div className="login-heading">
            <span className="login-icon"><Icon name="book" size={22} /></span>
            <h2>Welcome back</h2>
            <p>Sign in to pick up where you left off.</p>
          </div>
          <form onSubmit={submit} className="login-form">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <button className="button button-primary login-button" type="submit" disabled={busy}>
              {busy ? "Signing in..." : "Sign in"} {!busy && <Icon name="arrow" size={18} />}
            </button>
          </form>
          <div className="demo-note">
            <span className="demo-note-icon"><Icon name="shield" size={17} /></span>
            <span><b>Demo access</b><small>Students: anu@example.com, ravi@example.com<br />Teacher: meera@example.com</small></span>
          </div>
          <p className="login-privacy">Your learning space, ready when you are.</p>
        </div>
      </section>
    </main>
  );
}

function PageHeader({ user, onLogout }) {
  const teacher = user.role === "teacher";
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand compact />
        <div className="topbar-right">
          <span className="role-pill">{teacher ? "Teacher workspace" : "Student workspace"}</span>
          <span className="topbar-divider" />
          <span className="avatar">{(user.name || "U").slice(0, 1).toUpperCase()}</span>
          <span className="user-name">{user.name}</span>
          <button className="button button-quiet logout-button" onClick={onLogout} aria-label="Log out"><Icon name="logout" size={17} /><span>Log out</span></button>
        </div>
      </div>
    </header>
  );
}

function PageIntro({ label, title, description, icon }) {
  return (
    <div className="page-intro">
      <div className="page-intro-icon"><Icon name={icon} size={22} /></div>
      <div>
        <span className="eyebrow">{label}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = (status || "pending").toLowerCase();
  return <span className={`status-badge status-${normalized}`}><span />{normalized[0].toUpperCase() + normalized.slice(1)}</span>;
}

function formatSource(source) {
  if (source.page) return `${source.file} · p. ${source.page}`;
  if (source.lines) return `${source.file} · lines ${source.lines.from}–${source.lines.to}`;
  return source.file;
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Student({ token, userName }) {
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [bookingFormOpen, setBookingFormOpen] = useState(false);
  const [bookingTopic, setBookingTopic] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingRequestError, setBookingRequestError] = useState("");
  const [bookingRequestSuccess, setBookingRequestSuccess] = useState("");

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError("");
    try {
      const r = await api("/my/bookings", { token });
      if (!r.ok) throw new Error(r.data.error || "We couldn't load your bookings.");
      const loadedBookings = r.data.bookings || [];
      setBookings(loadedBookings);
      return loadedBookings;
    } catch (error) {
      setBookingsError(error.message || "We couldn't connect to the server.");
      return null;
    } finally {
      setBookingsLoading(false);
    }
  }, [token]);

  useEffect(() => { void Promise.resolve().then(loadBookings); }, [loadBookings]);

  async function send(event) {
    event?.preventDefault();
    if (!text.trim() || busy || bookingBusy) return;
    const question = text.trim();
    setText("");
    setBusy(true);
    setMsgs((messages) => [...messages, { who: "me", text: question }]);
    try {
      const r = await api("/chat", { method: "POST", token, json: { message: question } });
      setMsgs((messages) => [...messages, r.ok
        ? { who: "bot", text: r.data.answer, data: r.data }
        : { who: "bot", text: r.data.error || "We couldn't get an answer. Please try again.", error: true }]);
    } catch {
      setMsgs((messages) => [...messages, { who: "bot", text: "We couldn't connect to the assistant. Please check your connection and try again.", error: true }]);
    } finally {
      setBusy(false);
    }
  }

  async function requestSession(event) {
    event.preventDefault();
    if (bookingBusy || bookingsLoading || bookingsError || busy || !bookingTopic.trim() || !bookingDate) return;

    const topic = bookingTopic.trim();
    const date = bookingDate;
    const previousBookingIds = new Set(bookings.map((booking) => booking._id));
    const question = `Book a doubt session on ${topic} on ${date}`;
    setBookingBusy(true);
    setBookingRequestError("");
    setBookingRequestSuccess("");

    try {
      const r = await api("/chat", { method: "POST", token, json: { message: question } });
      if (!r.ok) throw new Error(r.data.error || "We couldn't submit your session request.");

      setMsgs((messages) => [
        ...messages,
        { who: "me", text: question },
        { who: "bot", text: r.data.answer, data: r.data },
      ]);

      if (!r.data.toolsUsed?.includes("bookDoubtSession")) {
        throw new Error("The assistant didn't create a booking. Please try again or request it through Ask a Question.");
      }

      const updatedBookings = await loadBookings();
      if (!updatedBookings) {
        throw new Error("We couldn't verify the new request. Refresh My Bookings before trying again.");
      }
      const createdBooking = updatedBookings.find((booking) =>
        !previousBookingIds.has(booking._id) &&
        booking.date === date &&
        booking.topic?.trim().toLowerCase() === topic.toLowerCase()
      );
      if (!createdBooking) {
        throw new Error("The request wasn't confirmed in My Bookings. Please try again.");
      }

      setBookingRequestSuccess(`Session requested for ${createdBooking.date}. It will appear as pending until your teacher reviews it.`);
      setBookingTopic("");
      setBookingDate("");
      setBookingFormOpen(false);
    } catch (error) {
      setBookingRequestError(error.message || "We couldn't submit your session request.");
    } finally {
      setBookingBusy(false);
    }
  }

  return (
    <>
      <PageIntro label="YOUR LEARNING SPACE" title={`Good to see you, ${userName.split(" ")[0]}.`} description="Ask a question, explore your notes, or check in on your teacher sessions." icon="sparkles" />
      <div className="student-grid">
        <section className="panel question-panel">
          <div className="panel-heading">
            <div className="panel-title-icon violet"><Icon name="sparkles" /></div>
            <div><h2>Ask a question</h2><p>Your AI study companion is ready to help.</p></div>
          </div>
          {msgs.length === 0 ? (
            <div className="chat-welcome">
              <span className="welcome-sparkle"><Icon name="sparkles" size={22} /></span>
              <h3>What are you working on?</h3>
              <p>Ask about a concept, a problem, or something from your study notes.</p>
              <div className="prompt-suggestions">
                <span>Try asking</span>
                <button type="button" onClick={() => setText("Can you explain Newton's second law?")}>“Can you explain Newton's second law?”</button>
              </div>
            </div>
          ) : (
            <div className="chat-thread" aria-live="polite">
              {msgs.map((message, index) => (
                <article key={`${index}-${message.who}`} className={`chat-message ${message.who === "me" ? "chat-user" : "chat-assistant"}${message.error ? " chat-error" : ""}`}>
                  <div className="message-avatar">{message.who === "me" ? "You" : <Icon name="sparkles" size={17} />}</div>
                  <div className="message-content">
                    <span className="message-author">{message.who === "me" ? "You" : "Study assistant"}</span>
                    <p>{message.text}</p>
                    {message.data && (
                      <div className="answer-details">
                        {message.data.sources?.length > 0 && (
                          <div className="source-list">
                            <span className="source-heading"><Icon name="file" size={15} /> Sources</span>
                            {message.data.sources.map((source, sourceIndex) => <span className="source-chip" key={`${source.file}-${sourceIndex}`}>{formatSource(source)}</span>)}
                          </div>
                        )}
                        {(message.data.agent || message.data.toolsUsed?.length > 0) && (
                          <div className="answer-meta">{message.data.agent && <span>Answered by {message.data.agent}</span>}{message.data.toolsUsed?.length > 0 && <span>Tools: {message.data.toolsUsed.join(", ")}</span>}</div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
              {busy && <div className="thinking-state"><span className="thinking-dots"><i /><i /><i /></span><span>Putting together an explanation...</span></div>}
            </div>
          )}
          <form className="question-form" onSubmit={send}>
            <label className="sr-only" htmlFor="question">Ask your study question</label>
            <textarea id="question" rows="2" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(e); } }} placeholder="Ask a Physics or study question..." />
            <div className="question-form-bottom"><span>Press Enter to send · Shift + Enter for a new line</span><button className="button button-primary" type="submit" disabled={busy || bookingBusy || !text.trim()}>{busy ? "Thinking..." : "Send"} {!busy && <Icon name="arrow" size={17} />}</button></div>
          </form>
        </section>
        <aside className="panel bookings-panel">
          <div className="panel-heading panel-heading-spread">
            <div className="panel-heading">
              <div className="panel-title-icon blue"><Icon name="calendar" /></div>
              <div><h2>My bookings</h2><p>Teacher support sessions</p></div>
            </div>
            <button className="icon-button" onClick={loadBookings} disabled={bookingsLoading} aria-label="Refresh bookings"><Icon name="refresh" size={17} /></button>
          </div>
          <div className="booking-request-trigger">
            <span>Need help with a topic?</span>
            <button className="button button-secondary" type="button" onClick={() => {
              setBookingFormOpen((isOpen) => !isOpen);
              setBookingRequestError("");
              setBookingRequestSuccess("");
            }} disabled={bookingBusy || busy}>
              {bookingFormOpen ? "Close request" : "+ Request a session"}
            </button>
          </div>
          {bookingRequestSuccess && <div className="booking-feedback booking-feedback-success" role="status"><Icon name="check" size={16} />{bookingRequestSuccess}</div>}
          {bookingFormOpen && (
            <form className="booking-request-form" onSubmit={requestSession}>
              <div className="booking-form-heading"><b>Request teacher support</b><span>Choose a topic and preferred date.</span></div>
              <label htmlFor="booking-topic">What would you like help with?</label>
              <input id="booking-topic" value={bookingTopic} onChange={(event) => setBookingTopic(event.target.value)} maxLength={100} placeholder="e.g. Newton's laws" required />
              <label htmlFor="booking-date">Preferred date</label>
              <input id="booking-date" type="date" min={localDateString()} value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} required />
              {bookingRequestError && <div className="booking-feedback booking-feedback-error" role="alert">{bookingRequestError}</div>}
              <button className="button button-primary booking-submit" type="submit" disabled={bookingBusy || bookingsLoading || Boolean(bookingsError) || busy || !bookingTopic.trim() || !bookingDate}>
                {bookingBusy ? "Submitting request..." : "Send session request"}
                {!bookingBusy && <Icon name="arrow" size={16} />}
              </button>
              <p className="booking-form-note">{bookingsLoading ? "Loading your current bookings..." : bookingsError ? "Refresh your bookings before submitting a request." : "Your request will be sent to your teacher for approval."}</p>
            </form>
          )}
          {!bookingsLoading && !bookingsError && bookings.length > 0 && <div className="booking-count">{bookings.length} {bookings.length === 1 ? "session" : "sessions"}</div>}
          {bookingsLoading ? (
            <div className="panel-state"><span className="spinner" /><span>Loading your bookings...</span></div>
          ) : bookingsError ? (
            <div className="empty-state"><span className="empty-icon alert-empty"><Icon name="close" /></span><b>Couldn't load bookings</b><p>{bookingsError}</p><button className="button button-secondary" onClick={loadBookings}>Try again</button></div>
          ) : bookings.length === 0 ? (
            <div className="empty-state"><span className="empty-icon"><Icon name="calendar" /></span><b>No bookings yet</b><p>When you request a doubt session, its status will show up here.</p></div>
          ) : (
            <div className="booking-list">
              {bookings.map((booking) => (
                <article className="booking-card" key={booking._id}>
                  <div className="booking-card-top"><span className="booking-topic-icon"><Icon name="book" size={17} /></span><StatusBadge status={booking.status} /></div>
                  <h3>{booking.topic}</h3>
                  <div className="booking-date"><Icon name="calendar" size={15} />{booking.date}</div>
                </article>
              ))}
            </div>
          )}
          <div className="booking-help"><Icon name="clock" size={16} /><span>Requests stay pending until your teacher approves them.</span></div>
        </aside>
      </div>
    </>
  );
}

function Teacher({ token }) {
  const [pending, setPending] = useState([]);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionId, setActionId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [notice, setNotice] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [bookingResponse, documentResponse] = await Promise.all([
        api("/bookings/pending", { token }),
        api("/documents", { token }),
      ]);
      const errors = [];
      if (bookingResponse.ok) setPending(bookingResponse.data.bookings || []);
      else errors.push(bookingResponse.data.error || "Pending sessions couldn't be loaded.");
      if (documentResponse.ok) setDocs(documentResponse.data.documents || []);
      else errors.push(documentResponse.data.error || "Study materials couldn't be loaded.");
      if (errors.length) setLoadError(errors.join(" "));
    } catch {
      setLoadError("We couldn't connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void Promise.resolve().then(loadAll); }, [loadAll]);

  async function decide(id, decision) {
    setActionId(id);
    setNotice(null);
    try {
      const r = await api(`/bookings/${id}/decision`, { method: "PATCH", token, json: { decision } });
      if (!r.ok) throw new Error(r.data.error || `The session couldn't be ${decision}.`);
      setNotice({ type: "success", text: `Session ${decision}.` });
      await loadAll();
    } catch (error) {
      setNotice({ type: "error", text: error.message || "We couldn't update the session." });
    } finally {
      setActionId("");
    }
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setUploading(true);
    setNotice({ type: "info", text: `Uploading ${file.name}...` });
    try {
      const r = await api("/documents", { method: "POST", token, form });
      if (!r.ok) throw new Error(r.data.error || "The file couldn't be uploaded.");
      setNotice({ type: "success", text: `${r.data.document.name} uploaded successfully.` });
      await loadAll();
    } catch (error) {
      setNotice({ type: "error", text: error.message || "We couldn't connect to the server." });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function remove(document) {
    if (!window.confirm(`Delete "${document.name}"? Students will no longer be able to use it as a study source.`)) return;
    setDeletingId(document.id);
    setNotice(null);
    try {
      const r = await api(`/documents/${document.id}`, { method: "DELETE", token });
      if (!r.ok) throw new Error(r.data.error || "The document couldn't be deleted.");
      setNotice({ type: "success", text: `${document.name} deleted.` });
      await loadAll();
    } catch (error) {
      setNotice({ type: "error", text: error.message || "We couldn't connect to the server." });
    } finally {
      setDeletingId("");
    }
  }

  return (
    <>
      <PageIntro label="TEACHER WORKSPACE" title="Your teaching hub." description="Manage student doubt sessions and keep your learning materials up to date." icon="users" />
      {notice && <div className={`alert alert-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}><span>{notice.type === "success" ? <Icon name="check" size={17} /> : notice.type === "error" ? <Icon name="close" size={17} /> : <span className="spinner spinner-small" />}</span>{notice.text}</div>}
      {loadError && <div className="alert alert-error" role="alert"><Icon name="close" size={17} />{loadError}<button className="alert-action" onClick={loadAll}>Retry</button></div>}
      <div className="teacher-grid">
        <section className="panel teacher-sessions">
          <div className="panel-heading panel-heading-spread">
            <div className="panel-heading">
              <div className="panel-title-icon amber"><Icon name="calendar" /></div>
              <div><h2>Pending doubt sessions</h2><p>Review and respond to student requests.</p></div>
            </div>
            <div className="heading-actions"><span className="pending-count">{pending.length} pending</span><button className="icon-button" onClick={loadAll} disabled={loading} aria-label="Refresh sessions"><Icon name="refresh" size={17} /></button></div>
          </div>
          {loading && pending.length === 0 ? <div className="panel-state"><span className="spinner" /><span>Loading sessions...</span></div> : pending.length === 0 ? (
            <div className="empty-state"><span className="empty-icon success-empty"><Icon name="check" /></span><b>You're all caught up</b><p>New student session requests will appear here.</p></div>
          ) : (
            <div className="request-list">
              {pending.map((booking) => (
                <article className="request-card" key={booking._id}>
                  <div className="request-avatar">{(booking.studentId || "S").slice(0, 1).toUpperCase()}</div>
                  <div className="request-info"><span className="request-student">{booking.studentId}</span><h3>{booking.topic}</h3><span className="request-date"><Icon name="calendar" size={14} />{booking.date}</span></div>
                  <div className="request-actions">
                    <button className="button button-approve" onClick={() => decide(booking._id, "approved")} disabled={Boolean(actionId)}><Icon name="check" size={16} />{actionId === booking._id ? "Saving..." : "Approve"}</button>
                    <button className="button button-reject" onClick={() => decide(booking._id, "rejected")} disabled={Boolean(actionId)}><Icon name="close" size={16} />Reject</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="panel materials-panel">
          <div className="panel-heading">
            <div className="panel-title-icon blue"><Icon name="file" /></div>
            <div><h2>Study materials</h2><p>Notes used to ground student answers.</p></div>
          </div>
          <label className={`upload-zone${uploading ? " upload-disabled" : ""}`}>
            <input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={upload} disabled={uploading} />
            <span className="upload-icon"><Icon name="upload" size={21} /></span>
            <b>{uploading ? "Uploading your file..." : "Add a study document"}</b>
            <span>Choose a PDF or TXT file · up to 5 MB</span>
            <span className="button button-secondary upload-button">{uploading ? "Please wait" : "Browse files"}</span>
          </label>
          <div className="materials-list-heading"><b>Uploaded documents</b><span>{docs.length}</span></div>
          {loading && docs.length === 0 ? <div className="panel-state compact-state"><span className="spinner" /><span>Loading documents...</span></div> : docs.length === 0 ? (
            <div className="materials-empty">Your uploaded materials will appear here.</div>
          ) : (
            <div className="document-list">
              {docs.map((document) => (
                <article className="document-card" key={document.id}>
                  <span className="document-icon"><Icon name="file" size={18} /></span>
                  <div className="document-info"><b title={document.name}>{document.name}</b><span>{document.type?.toUpperCase()} · {document.chunks} chunks</span></div>
                  <button className="delete-button" onClick={() => remove(document)} disabled={Boolean(deletingId)} aria-label={`Delete ${document.name}`} title="Delete document">{deletingId === document.id ? <span className="spinner spinner-small" /> : <Icon name="trash" size={17} />}</button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  return session ? (
    <div className="app-shell">
      <PageHeader user={session.user} onLogout={() => setSession(null)} />
      <main className="dashboard-wrap">
        {session.user.role === "teacher" ? <Teacher token={session.token} /> : <Student token={session.token} userName={session.user.name} />}
        <footer className="app-footer"><Brand compact /><span>Made for steady progress.</span></footer>
      </main>
    </div>
  ) : <Login onLogin={setSession} />;
}
