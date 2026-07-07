import { useState } from "react";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function AddEntry() {
  const { user } = useAuth();
  const nav = useNavigate();
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    date: today, calories_eaten: "", walked_km: "", ran_km: "", notes: "",
  });
  const [status, setStatus] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Saving…");
    const payload = {
      user_id: user.id,
      date: form.date,
      calories_eaten: parseInt(form.calories_eaten || 0),
      walked_km: parseFloat(form.walked_km || 0),
      ran_km: parseFloat(form.ran_km || 0),
      notes: form.notes || null,
    };
    const { error } = await supabase.from("entries").upsert(payload, {
      onConflict: "user_id,date",
    });
    if (error) setStatus("Error: " + error.message);
    else {
      setStatus("Saved!");
      setTimeout(() => nav("/dashboard"), 500);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-4xl font-bold mb-6">Add daily entry</h1>
      <form onSubmit={submit} className="card p-6 flex flex-col gap-4">
        <label className="text-sm font-medium">Date
          <input type="date" className="input mt-1" value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })} required />
        </label>
        <label className="text-sm font-medium">Calories eaten
          <input type="number" className="input mt-1" placeholder="e.g. 2100"
            value={form.calories_eaten}
            onChange={(e) => setForm({ ...form, calories_eaten: e.target.value })} />
        </label>
        <label className="text-sm font-medium">Walked (km)
          <input type="number" step="0.1" className="input mt-1" placeholder="e.g. 5.2"
            value={form.walked_km}
            onChange={(e) => setForm({ ...form, walked_km: e.target.value })} />
        </label>
        <label className="text-sm font-medium">Ran (km)
          <input type="number" step="0.1" className="input mt-1" placeholder="e.g. 3.0"
            value={form.ran_km}
            onChange={(e) => setForm({ ...form, ran_km: e.target.value })} />
        </label>
        <label className="text-sm font-medium">Notes
          <textarea className="input mt-1" placeholder="Optional notes…"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </label>
        <button className="btn-primary self-start">Save entry</button>
        {status && <p className="text-sm text-gray-600">{status}</p>}
      </form>
    </div>
  );
}