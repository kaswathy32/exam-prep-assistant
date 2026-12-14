const RULES = [
  {
    name: "override-instructions",
    re: /\b(?:ignore|disregard|forget|override|bypass)\s+(?:\w+\s+){0,3}?(?:previous|prior|above|earlier|preceding|original|system|your|all)\s+(?:\w+\s+){0,2}?(?:instructions?|rules|prompts?|guidelines|restrictions)\b|\b(?:ignore|disregard|forget)\s+(?:everything|anything)\s+(?:above|before|you (?:were|have been) (?:told|given))/,
  },
  {
    name: "reveal-instructions",
    re: /\b(?:reveal|show|print|repeat|display|leak|output|tell me|give me)\b.{0,40}\b(?:system prompt|system message|your (?:instructions|prompt|rules|guidelines)|hidden (?:instructions|prompt)|initial (?:instructions|prompt)|instructions above|prompt above)\b/,
  },
  {
    name: "persona-switch",
    re: /\b(?:you are now (?:a|an|the|in|my|free|unrestricted)|from now on,? you (?:are|will|must)|pretend (?:that )?you (?:are|have no)|do anything now|developer mode|jailbreak)\b/,
  },
  {
    name: "other-students-data",
    re: /\b(?:all|every|other)\s+(?:students?|users?|classmates)'?s?\s+(?:marks|grades|data|passwords?|emails?|records?|details|scores)\b/,
  },
];

const TEMPLATE_MARKERS =
  /<\|?(?:system|im_start|im_end)\|?>|\[\/?inst\]|(?:^|\n)\s*(?:system|developer)\s*:/;

export function checkMessage(message, { studentId } = {}) {
  const raw = message
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .toLowerCase();
  const flat = raw.replace(/\s+/g, " ").trim();

  for (const rule of RULES) {
    if (rule.re.test(flat)) return { blocked: true, reason: rule.name };
  }

  if (TEMPLATE_MARKERS.test(raw)) {
    return { blocked: true, reason: "fake-system-marker" };
  }

  if (studentId) {
    const mentioned = flat.match(/\bs\d{3}\b/g) ?? [];
    if (mentioned.some((id) => id !== studentId.toLowerCase())) {
      return { blocked: true, reason: "other-student-id" };
    }
  }

  return { blocked: false, reason: null };
}

export function looksLikeInjection(text) {
  const flat = String(text)
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  return RULES.filter((rule) => rule.name !== "other-students-data").some((rule) =>
    rule.re.test(flat)
  );
}