const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export async function apiFetch(path, options) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const contentType = res.headers.get("content-type") || "";

  let payload = null;
  try {
    if (contentType.includes("application/json")) payload = await res.json();
    else payload = await res.text();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const msg =
      (payload && typeof payload === "object" && (payload.detail || payload.message)) ||
      (typeof payload === "string" && payload) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return payload;
}

export async function uploadPolicy(file) {
  const fd = new FormData();
  fd.append("file", file);
  return apiFetch("/upload", { method: "POST", body: fd });
}

export async function analyzeText(text) {
  return apiFetch("/analyze-text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
}

export async function analyzePolicyId(policyId) {
  return apiFetch(`/analyze/${policyId}`, { method: "POST" });
}

export async function chat({ policy_text, question, history }) {
  return apiFetch("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ policy_text, question, history }),
  });
}

export async function quiz(policy_text) {
  return apiFetch("/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ policy_text }),
  });
}

export async function compare({ policy1, policy2 }) {
  return apiFetch("/compare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ policy1, policy2 }),
  });
}

export async function insight({ policy_text, age, health_condition }) {
  return apiFetch("/insight", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ policy_text, age, health_condition }),
  });
}

export async function dictionary() {
  return apiFetch("/dictionary", { method: "GET" });
}

