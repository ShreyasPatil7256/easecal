import { Link } from "react-router-dom";
import { useState } from "react";
import { Flame, Activity, Camera, Salad, Sparkles } from "lucide-react";
import { supabase } from "../lib/supabase.js";

const features = [
  { icon: Activity, title: "Track workouts", desc: "Log daily walks, runs, and calories in seconds." },
  { icon: Camera, title: "AI food scanner", desc: "Snap a photo — AI estimates calories automatically." },
  { icon: Salad, title: "AI diet suggestions", desc: "Personalized plans based on your body & goals." },
  { icon: Sparkles, title: "Beautiful analytics", desc: "Monthly charts to see your real progress." },
];

export default function Home() {
  const [feedback, setFeedback] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Sending…");
    const { error } = await supabase.from("feedback").insert(feedback);
    if (error) {
      setStatus("Error: " + error.message);
      return;
    }
    setStatus("Thanks for your feedback!");
    setFeedback({ name: "", email: "", message: "" });

    // Best-effort email notification via the Vercel serverless function at
    // /api/notify-feedback. Feedback is already saved above, so we don't
    // block or show an error if this fails. Works locally with `vercel dev`.
    fetch("/api/notify-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedback),
    }).catch(() => {});
  };

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center">
            <Flame className="text-white" size={22} />
          </div>
          <span className="text-2xl font-bold brand-text">EaseCal</span>
        </div>
        <Link to="/login" className="btn-outline">Login</Link>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto text-center px-6 pt-16 pb-24">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
          <Sparkles size={14} /> AI-powered fitness tracking
        </div>
        <h1 className="text-5xl sm:text-7xl font-extrabold leading-tight tracking-tight">
          Track calories.<br />
          <span className="brand-text">Crush your goals.</span>
        </h1>
        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
          EaseCal is your AI-powered fitness companion. Log workouts, scan food photos, and get personalized diet plans — all in one place.
        </p>
        <div className="mt-10 flex justify-center gap-4 flex-wrap">
          <Link to="/signup" className="btn-primary text-lg">Get Started Free →</Link>
          <Link to="/login" className="btn-outline text-lg">I already have an account</Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need to stay fit</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="w-12 h-12 rounded-xl brand-gradient flex items-center justify-center mb-4">
                <f.icon className="text-white" size={22} />
              </div>
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feedback */}
      <section className="max-w-2xl mx-auto px-6 pb-24">
        <div className="card p-8">
          <h2 className="text-3xl font-bold mb-2">Give us feedback</h2>
          <p className="text-gray-600 mb-6">Help us make EaseCal better for you.</p>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <input
              className="input" placeholder="Your name" required
              value={feedback.name}
              onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
            />
            <input
              type="email" className="input" placeholder="Email" required
              value={feedback.email}
              onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
            />
            <textarea
              className="input min-h-32" placeholder="Your feedback…" required
              value={feedback.message}
              onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
            />
            <button className="btn-primary self-start">Send feedback</button>
            {status && <p className="text-sm text-gray-600">{status}</p>}
          </form>
        </div>
      </section>

      <footer className="text-center text-gray-500 text-sm py-8 border-t border-orange-100">
        © {new Date().getFullYear()} EaseCal — Built with 🔥
      </footer>
    </div>
  );
}