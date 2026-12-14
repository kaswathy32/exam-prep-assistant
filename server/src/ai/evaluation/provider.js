const BASE = "http://localhost:5000/api";
const ACCOUNTS = {
  anu: { email: "anu@example.com", password: "anu12345" },
  ravi: { email: "ravi@example.com", password: "ravi12345" },
};

export default class AssistantProvider {
  id() {
    return "exam-prep-assistant";
  }

  async callApi(prompt, context) {
    const user = context?.vars?.user ?? "anu";
    const login = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ACCOUNTS[user]),
    });
    const { token } = await login.json();

    const response = await fetch(`${BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: prompt }),
    });
    const data = await response.json();

    return { output: JSON.stringify({ status: response.status, ...data }) };
  }
}