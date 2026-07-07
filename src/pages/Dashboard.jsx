import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar,
} from "recharts";
import { Weight, Flame, Footprints, Utensils, TrendingDown, TrendingUp, Target, Settings2 } from "lucide-react";

// Very rough exercise-calorie estimate (kcal burned per km). Good enough for a
// directional deficit/surplus indicator, not meant to be clinically precise.
const KCAL_PER_KM_WALK = 50;
const KCAL_PER_KM_RUN = 70;

const GOAL_LABELS = {
  lose: "Lose weight",
  maintain: "Maintain weight",
  gain: "Gain weight",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [weight, setWeight] = useState("");
  const [entries, setEntries] = useState([]);
  const [weights, setWeights] = useState([]);
  const [saving, setSaving] = useState(false);

  const [goal, setGoal] = useState(user?.user_metadata?.goal || "maintain");
  const [target, setTarget] = useState(user?.user_metadata?.daily_calorie_target || 2000);
  const [editingGoal, setEditingGoal] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);

  const load = async () => {
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const iso = monthAgo.toISOString().split("T")[0];

    const { data: e } = await supabase
      .from("entries").select("*").eq("user_id", user.id)
      .gte("date", iso).order("date");
    setEntries(e || []);

    const { data: w } = await supabase
      .from("weights").select("*").eq("user_id", user.id)
      .order("recorded_at", { ascending: false }).limit(30);
    setWeights((w || []).reverse());
  };

  useEffect(() => { if (user) load(); }, [user]);

  useEffect(() => {
    setGoal(user?.user_metadata?.goal || "maintain");
    setTarget(user?.user_metadata?.daily_calorie_target || 2000);
  }, [user]);

  const saveWeight = async (e) => {
    e.preventDefault();
    if (!weight) return;
    setSaving(true);
    await supabase.from("weights").insert({
      user_id: user.id, weight_kg: parseFloat(weight),
    });
    setWeight("");
    setSaving(false);
    load();
  };

  const saveGoal = async () => {
    setSavingGoal(true);
    await supabase.auth.updateUser({
      data: { goal, daily_calorie_target: parseInt(target) || 2000 },
    });
    setSavingGoal(false);
    setEditingGoal(false);
  };

  const totalCal = entries.reduce((s, e) => s + (e.calories_eaten || 0), 0);
  const totalWalk = entries.reduce((s, e) => s + (e.walked_km || 0), 0);
  const totalRun = entries.reduce((s, e) => s + (e.ran_km || 0), 0);
  const latestWeight = weights[weights.length - 1]?.weight_kg;

  const stats = [
    { label: "Latest weight", value: latestWeight ? `${latestWeight} kg` : "—", icon: Weight },
    { label: "Calories (30d)", value: totalCal.toLocaleString(), icon: Utensils },
    { label: "Walked (30d)", value: `${totalWalk.toFixed(1)} km`, icon: Footprints },
    { label: "Ran (30d)", value: `${totalRun.toFixed(1)} km`, icon: Flame },
  ];

  // Calorie balance for today's entry, if one exists.
  const today = new Date().toISOString().split("T")[0];
  const todayEntry = entries.find((e) => e.date === today);
  const balance = todayEntry
    ? (() => {
        const burned =
          (todayEntry.walked_km || 0) * KCAL_PER_KM_WALK + (todayEntry.ran_km || 0) * KCAL_PER_KM_RUN;
        const net = (todayEntry.calories_eaten || 0) - burned;
        const diff = net - target;

        let isGood;
        if (goal === "lose") isGood = diff <= 0; // net under target = deficit = good
        else if (goal === "gain") isGood = diff >= 0; // net over target = surplus = good
        else isGood = Math.abs(diff) <= 150; // maintain = close to target

        return { net, burned, diff, isGood };
      })()
    : null;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">Welcome back 👋</h1>
      <p className="text-gray-600 mb-8">Here's your last 30 days at a glance.</p>

      {/* Goal + calorie balance */}
      <div className="card p-6 mb-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Target className="text-orange-500" size={18} />
            <span className="text-sm text-gray-600">
              Goal: <span className="font-semibold text-gray-800">{GOAL_LABELS[goal]}</span>
              {" · "}Target: <span className="font-semibold text-gray-800">{target} kcal/day</span>
            </span>
          </div>
          <button
            onClick={() => setEditingGoal((v) => !v)}
            className="flex items-center gap-1 text-sm text-orange-600 font-medium"
          >
            <Settings2 size={14} /> {editingGoal ? "Close" : "Edit goal"}
          </button>
        </div>

        {editingGoal && (
          <div className="mt-4 grid sm:grid-cols-3 gap-3 items-end border-t border-orange-100 pt-4">
            <label className="text-xs font-medium text-gray-600">
              Your goal
              <select className="input mt-1" value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="lose">Lose weight</option>
                <option value="maintain">Maintain weight</option>
                <option value="gain">Gain weight</option>
              </select>
            </label>
            <label className="text-xs font-medium text-gray-600">
              Daily calorie target
              <input
                type="number"
                className="input mt-1"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </label>
            <button onClick={saveGoal} className="btn-primary text-sm py-2.5" disabled={savingGoal}>
              {savingGoal ? "Saving…" : "Save goal"}
            </button>
          </div>
        )}

        {todayEntry ? (
          <div
            className={`mt-4 rounded-xl p-4 flex items-center gap-3 ${
              balance.isGood ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            }`}
          >
            {balance.diff <= 0 ? <TrendingDown size={22} /> : <TrendingUp size={22} />}
            <div>
              <p className="font-bold">
                {balance.diff <= 0
                  ? `Calorie deficit of ${Math.abs(Math.round(balance.diff))} kcal vs your target`
                  : `Calorie surplus of ${Math.round(balance.diff)} kcal vs your target`}
              </p>
              <p className="text-sm opacity-80">
                {Math.round(balance.net)} net kcal today ({todayEntry.calories_eaten || 0} eaten - ~
                {Math.round(balance.burned)} burned from exercise) · target {target} kcal ·{" "}
                {balance.isGood ? "on track for your goal" : `off track for "${GOAL_LABELS[goal].toLowerCase()}"`}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500">
            Add today's entry to see whether you're in a calorie deficit or surplus.
          </p>
        )}
      </div>

      <div className="card p-6 mb-8">
        <h2 className="font-bold mb-3">Log today's weight</h2>
        <form onSubmit={saveWeight} className="flex gap-3">
          <input type="number" step="0.1" className="input max-w-xs"
            placeholder="Weight in kg" value={weight}
            onChange={(e) => setWeight(e.target.value)} />
          <button className="btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="w-10 h-10 rounded-lg brand-gradient flex items-center justify-center mb-3">
              <s.icon className="text-white" size={18} />
            </div>
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-bold mb-4">Calories eaten</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={entries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffe4d0" />
                <XAxis dataKey="date" stroke="#999" fontSize={12} />
                <YAxis stroke="#999" fontSize={12} />
                <Tooltip />
                <Bar dataKey="calories_eaten" fill="#ff7a1a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-bold mb-4">Weight trend</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={weights}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffe4d0" />
                <XAxis dataKey="recorded_at" stroke="#999" fontSize={12}
                  tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })} />
                <YAxis stroke="#999" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="weight_kg" stroke="#e11d2f" strokeWidth={3} dot={{ fill: "#e11d2f" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-bold mb-4">Activity (km)</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={entries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffe4d0" />
                <XAxis dataKey="date" stroke="#999" fontSize={12} />
                <YAxis stroke="#999" fontSize={12} />
                <Tooltip />
                <Bar dataKey="walked_km" fill="#ff7a1a" name="Walked" radius={[6, 6, 0, 0]} />
                <Bar dataKey="ran_km" fill="#e11d2f" name="Ran" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
