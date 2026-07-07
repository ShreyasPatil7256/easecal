import Groq from "groq-sdk";

const apiKey = import.meta.env.VITE_GROQ_API_KEY;

export const groq = new Groq({
  apiKey: apiKey || "missing-key",
  dangerouslyAllowBrowser: true,
});

export const hasGroq = Boolean(apiKey);
