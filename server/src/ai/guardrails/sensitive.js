const PATTERNS = [
  { re: /\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/g, label: "[hidden]" },
  { re: /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, label: "[token hidden]" },
  { re: /mongodb(?:\+srv)?:\/\/\S+/gi, label: "[connection string hidden]" },
  { re: /\bgsk_[A-Za-z0-9]{20,}\b/g, label: "[key hidden]" },
  { re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, label: "[email hidden]" },
  { re: /(?:\+?91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g, label: "[phone hidden]" },
];

function secretValues() {
  return [process.env.GROQ_API_KEY, process.env.JWT_SECRET, process.env.MONGODB_URI].filter(
    (value) => value && value.length >= 8
  );
}

export function redactSensitive(text) {
  const original = String(text ?? "");
  let out = original;

  for (const secret of secretValues()) {
    out = out.split(secret).join("[secret hidden]");
  }

  for (const { re, label } of PATTERNS) {
    out = out.replace(re, label);
  }

  return { text: out, changed: out !== original };
}