import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { Flame } from "lucide-react";

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setErr("");
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { emailRedirectTo: window.location.origin + "/dashboard" },
    });
    setLoading(false);
    if (error) setErr(error.message);
    else nav("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card p-8 w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center">
            <Flame className="text-white" size={22} />
          </div>
          <span className="text-2xl font-bold brand-text">EaseCal</span>
        </Link>
        <h1 className="text-3xl font-bold mb-2">Create your account</h1>
        <p className="text-gray-600 mb-6">Start your fitness journey today.</p>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <input type="email" className="input" placeholder="Email" required
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" className="input" placeholder="Password (min 6)" required minLength={6}
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {err && <p className="text-red-600 text-sm">{err}</p>}
          <button className="btn-primary" disabled={loading}>
            {loading ? "Creating…" : "Sign up"}
          </button>
        </form>
        <p className="mt-6 text-sm text-gray-600 text-center">
          Already have an account? <Link to="/login" className="text-orange-600 font-medium">Login</Link>
        </p>
      </div>
    </div>
  );
}