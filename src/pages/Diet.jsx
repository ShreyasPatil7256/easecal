import { useState } from "react";
import { groq, hasGroq } from "../lib/groq.js";

export default function Diet() {
  const [form, setForm] = useState({ age: "", gender: "male", height_cm: "", weight_kg: "", goal: "maintain" });
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const suggest = async (e) => {
    e.preventDefault();
    setErr(""); setPlan(""); setLoading(true);
    try {
      const resp = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a certified nutritionist. Return a concise, actionable one-day meal plan (breakfast, lunch, dinner, snacks) with approximate calories per meal and a short daily tip. Use plain text with clear headings, no markdown." },
          { role: "user", content:
            `Age: ${form.age}\nGender: ${form.gender}\nHeight: ${form.height_cm} cm\nWeight: ${form.weight_kg} kg\nGoal: ${form.goal}\n\nSuggest a diet.` },
        ],
      });
      setPlan(resp.choices[0].message.content);
    } catch (e) {
      setErr(e.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">AI Diet Plan</h1>
      <p className="text-gray-600 mb-6">Get a personalized meal plan from AI.</p>
      {!hasGroq && (
        <div className="card p-4 mb-4 border-red-200 bg-red-50 text-red-700 text-sm">
          Add <code>VITE_GROQ_API_KEY</code> in your <code>.env</code>.
        </div>
      )}
      <form onSubmit={suggest} className="card p-6 grid sm:grid-cols-2 gap-4 mb-6">
        <label className="text-sm font-medium">Age
          <input type="number" required className="input mt-1" value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })} />
        </label>
        <label className="text-sm font-medium">Gender
          <select className="input mt-1" value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="text-sm font-medium">Height (cm)
          <input type="number" required className="input mt-1" value={form.height_cm}
            onChange={(e) => setForm({ ...form, height_cm: e.target.value })} />
        </label>
        <label className="text-sm font-medium">Weight (kg)
          <input type="number" required className="input mt-1" value={form.weight_kg}
            onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">Goal
          <select className="input mt-1" value={form.goal}
            onChange={(e) => setForm({ ...form, goal: e.target.value })}>
            <option value="lose">Lose weight</option>
            <option value="maintain">Maintain</option>
            <option value="gain">Gain muscle</option>
          </select>
        </label>
        <button className="btn-primary sm:col-span-2 justify-self-start" disabled={loading}>
          {loading ? "Thinking…" : "Suggest my diet"}
        </button>
      </form>
      {err && <p className="text-red-600 text-sm mb-4">{err}</p>}
      {plan && (
        <div className="card p-6 whitespace-pre-wrap font-mono text-sm leading-relaxed">
          {plan}
        </div>
      )}
    </div>
  );
}