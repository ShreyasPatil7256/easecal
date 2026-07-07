import { useState } from "react";
import { groq, hasGroq } from "../lib/groq.js";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Camera, Upload } from "lucide-react";

const readAsDataURL = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });

export default function Scanner() {
  const { user } = useAuth();
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const analyze = async (file) => {
    setErr(""); setResult(null); setLoading(true);
    try {
      const dataUrl = await readAsDataURL(file);
      setPreview(dataUrl);
      const resp = await groq.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [{
          role: "user",
          content: [
            { type: "text", text:
              'Identify the food in this image and estimate total calories. Respond ONLY with JSON: {"food":"name","calories":number,"notes":"short"}' },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        }],
      });
      const txt = resp.choices[0].message.content;
      const match = txt.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(match ? match[0] : txt);
      setResult(parsed);
    } catch (e) {
      setErr(e.message || "Failed to analyze");
    } finally {
      setLoading(false);
    }
  };

  const saveToLog = async () => {
    if (!result) return;
    const today = new Date().toISOString().split("T")[0];
    const { data: existing } = await supabase.from("entries").select("*")
      .eq("user_id", user.id).eq("date", today).maybeSingle();
    const newCal = (existing?.calories_eaten || 0) + Math.round(result.calories);
    await supabase.from("entries").upsert({
      user_id: user.id, date: today, calories_eaten: newCal,
      walked_km: existing?.walked_km ?? 0, ran_km: existing?.ran_km ?? 0,
    }, { onConflict: "user_id,date" });
    await supabase.from("food_scans").insert({
      user_id: user.id, food_name: result.food, calories: Math.round(result.calories),
    });
    alert(`Added ${Math.round(result.calories)} kcal to today.`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">AI Food Scanner</h1>
      <p className="text-gray-600 mb-6">Upload a photo — Groq AI estimates the calories.</p>
      {!hasGroq && (
        <div className="card p-4 mb-4 border-red-200 bg-red-50 text-red-700 text-sm">
          Add <code>VITE_GROQ_API_KEY</code> in your <code>.env</code> to use the scanner.
        </div>
      )}
      <div className="card p-6">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-orange-200 rounded-xl p-10 cursor-pointer hover:bg-orange-50">
          <Upload className="text-orange-500 mb-2" />
          <span className="font-medium">Click to upload a food photo</span>
          <span className="text-xs text-gray-500">JPG / PNG</span>
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && analyze(e.target.files[0])} />
        </label>

        {preview && (
          <img src={preview} alt="" className="mt-6 rounded-xl max-h-72 mx-auto" />
        )}
        {loading && <p className="mt-4 text-center text-orange-600">Analyzing with AI…</p>}
        {err && <p className="mt-4 text-red-600 text-sm">{err}</p>}
        {result && (
          <div className="mt-6 p-4 rounded-xl bg-orange-50">
            <p className="text-lg font-bold">{result.food}</p>
            <p className="text-3xl font-extrabold brand-text mt-1">
              {Math.round(result.calories)} kcal
            </p>
            {result.notes && <p className="text-sm text-gray-600 mt-2">{result.notes}</p>}
            <button onClick={saveToLog} className="btn-primary mt-4">
              <Camera size={16} /> Add to today's log
            </button>
          </div>
        )}
      </div>
    </div>
  );
}