import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Pencil, Trash2, X, Check, ClipboardList } from "lucide-react";

export default function Entries() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deletingId, setDeletingId] = useState(null);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("entries")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });
    if (error) setErr(error.message);
    else setEntries(data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setEditForm({
      date: entry.date,
      calories_eaten: entry.calories_eaten ?? 0,
      walked_km: entry.walked_km ?? 0,
      ran_km: entry.ran_km ?? 0,
      notes: entry.notes ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (id) => {
    setErr("");
    const { error } = await supabase
      .from("entries")
      .update({
        calories_eaten: parseInt(editForm.calories_eaten || 0),
        walked_km: parseFloat(editForm.walked_km || 0),
        ran_km: parseFloat(editForm.ran_km || 0),
        notes: editForm.notes || null,
      })
      .eq("id", id);
    if (error) {
      setErr(error.message);
      return;
    }
    cancelEdit();
    load();
  };

  const deleteEntry = async (id) => {
    setErr("");
    const { error } = await supabase.from("entries").delete().eq("id", id);
    if (error) setErr(error.message);
    else setEntries((prev) => prev.filter((e) => e.id !== id));
    setDeletingId(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">My entries</h1>
      <p className="text-gray-600 mb-6">Edit or remove any daily entry you've logged.</p>

      {err && <p className="text-red-600 text-sm mb-4">{err}</p>}

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : entries.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">
          <ClipboardList className="mx-auto mb-3 text-orange-300" size={32} />
          No entries yet. Add one from the "Add Entry" tab.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry) => {
            const isEditing = editingId === entry.id;
            return (
              <div key={entry.id} className="card p-5">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold">
                    {new Date(entry.date + "T00:00:00").toLocaleDateString(undefined, {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  {!isEditing && deletingId !== entry.id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(entry)}
                        className="p-2 rounded-lg text-orange-600 hover:bg-orange-50"
                        aria-label="Edit entry"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => setDeletingId(entry.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        aria-label="Delete entry"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {deletingId === entry.id ? (
                  <div className="flex items-center justify-between bg-red-50 rounded-lg p-3 mt-2">
                    <p className="text-sm text-red-700">Delete this entry? This can't be undone.</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => deleteEntry(entry.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setDeletingId(null)}
                        className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : isEditing ? (
                  <div className="grid sm:grid-cols-3 gap-3 mt-3">
                    <label className="text-xs font-medium text-gray-600">
                      Calories eaten
                      <input
                        type="number"
                        className="input mt-1"
                        value={editForm.calories_eaten}
                        onChange={(e) => setEditForm({ ...editForm, calories_eaten: e.target.value })}
                      />
                    </label>
                    <label className="text-xs font-medium text-gray-600">
                      Walked (km)
                      <input
                        type="number"
                        step="0.1"
                        className="input mt-1"
                        value={editForm.walked_km}
                        onChange={(e) => setEditForm({ ...editForm, walked_km: e.target.value })}
                      />
                    </label>
                    <label className="text-xs font-medium text-gray-600">
                      Ran (km)
                      <input
                        type="number"
                        step="0.1"
                        className="input mt-1"
                        value={editForm.ran_km}
                        onChange={(e) => setEditForm({ ...editForm, ran_km: e.target.value })}
                      />
                    </label>
                    <label className="text-xs font-medium text-gray-600 sm:col-span-3">
                      Notes
                      <textarea
                        className="input mt-1"
                        value={editForm.notes}
                        onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                      />
                    </label>
                    <div className="sm:col-span-3 flex gap-2">
                      <button
                        onClick={() => saveEdit(entry.id)}
                        className="btn-primary text-sm py-2 px-4"
                      >
                        <Check size={16} /> Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="btn-outline text-sm py-2 px-4"
                      >
                        <X size={16} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-6 text-sm text-gray-600 mt-1">
                    <span>{entry.calories_eaten ?? 0} kcal</span>
                    <span>🚶 {entry.walked_km ?? 0} km</span>
                    <span>🏃 {entry.ran_km ?? 0} km</span>
                    {entry.notes && <span className="italic truncate max-w-xs">"{entry.notes}"</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
