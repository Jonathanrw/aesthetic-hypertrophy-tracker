
// Aesthetic Hypertrophy Tracker - Standalone
// Data stored in localStorage; PWA installable; offline-capable
const { useState, useEffect, useMemo } = React;

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const fmtDate = (d) => new Date(d).toLocaleDateString();
const LS_KEY = "pf_prog_logs_v1";

const epley = (weight, reps) => {
  const w = Number(weight || 0);
  const r = Number(reps || 0);
  if (!w || !r) return 0;
  return w * (1 + r / 30);
};

const uid = () => Math.random().toString(36).slice(2, 10);

const PROGRAM = [
  {
    id: "push-a",
    name: "Push-A (Chest Emphasis)",
    day: "Mon",
    focus: "Chest → Delts → Tris",
    exercises: [
      { name: "Smith Low-Incline Press (15–20°)", sets: 4, reps: [6, 10], tempo: "3-1-1-0", rest: "120–180s", rir: "1–2", region: "upper" },
      { name: "Machine Chest Press (neutral)", sets: 3, reps: [8, 12], tempo: "2-0-1-0", rest: "90–120s", rir: "1–2", region: "upper" },
      { name: "High-Cable Fly (deep stretch)", sets: 3, reps: [12, 15], tempo: "2-1-2-1", rest: "60–90s", rir: "0–1", region: "upper" },
      { name: "Seated DB Shoulder Press", sets: 3, reps: [6, 10], tempo: "2-0-1-0", rest: "120–150s", rir: "1–2", region: "upper" },
      { name: "Cable Lateral Raise (single-arm)", sets: 4, reps: [12, 20], tempo: "2-0-2-0", rest: "60–75s", rir: "0–1", region: "upper" },
      { name: "Overhead Cable Triceps Extension (rope)", sets: 3, reps: [10, 15], tempo: "2-0-2-0", rest: "60–90s", rir: "0–1", region: "upper" },
    ],
  },
  {
    id: "pull",
    name: "Pull (Width + Rear Delts)",
    day: "Tue",
    focus: "Lats/Rear Delts → Biceps",
    exercises: [
      { name: "Neutral-Grip Pulldown / Assisted Pull-Up", sets: 4, reps: [6, 10], tempo: "3-1-1-0", rest: "120–180s", rir: "1–2", region: "upper" },
      { name: "Chest-Supported Row (machine)", sets: 3, reps: [6, 10], tempo: "2-1-1-0", rest: "120–150s", rir: "1–2", region: "upper" },
      { name: "Single-Arm Cable Row (with rotation)", sets: 3, reps: [10, 15], tempo: "2-1-1-0", rest: "90–120s", rir: "1", region: "upper" },
      { name: "Straight-Arm Cable Pulldown", sets: 3, reps: [10, 15], tempo: "2-0-2-1", rest: "60–90s", rir: "0–1", region: "upper" },
      { name: "Rear-Delt Cable Fly (cross-body)", sets: 3, reps: [12, 20], tempo: "2-0-2-1", rest: "60–75s", rir: "0", region: "upper" },
      { name: "Cable EZ-Bar Curl", sets: 3, reps: [8, 12], tempo: "2-0-1-0", rest: "60–90s", rir: "0–1", region: "upper" },
    ],
  },
  {
    id: "legs",
    name: "Legs (Machine-Friendly)",
    day: "Wed",
    focus: "Quads/Hams/Glutes → Calves",
    exercises: [
      { name: "Leg Press (quad bias)", sets: 4, reps: [8, 12], tempo: "2-0-1-0", rest: "120–180s", rir: "1–2", region: "lower" },
      { name: "Smith Squat (high-bar style)", sets: 3, reps: [6, 10], tempo: "3-1-1-0", rest: "120–180s", rir: "1–2", region: "lower" },
      { name: "DB Romanian Deadlift", sets: 3, reps: [6, 10], tempo: "3-1-1-0", rest: "120–180s", rir: "1–2", region: "lower" },
      { name: "Seated Leg Curl", sets: 3, reps: [8, 12], tempo: "2-0-2-1", rest: "60–90s", rir: "0–1", region: "lower" },
      { name: "Leg Extension (peak squeeze)", sets: 3, reps: [10, 15], tempo: "2-0-2-1", rest: "60–90s", rir: "0", region: "lower" },
      { name: "Leg-Press Calf Raise", sets: 4, reps: [8, 12], tempo: "2-1-1-1", rest: "60–90s", rir: "0–1", region: "lower" },
    ],
  },
  {
    id: "push-b",
    name: "Push-B (Upper-Chest/Medial Delt)",
    day: "Thu",
    focus: "Upper Chest → Delts → Tris",
    exercises: [
      { name: "Smith High-Incline Press (25–30°)", sets: 4, reps: [6, 10], tempo: "3-1-1-0", rest: "120–180s", rir: "1–2", region: "upper" },
      { name: "Pec-Deck (deep stretch)", sets: 3, reps: [10, 15], tempo: "2-1-2-1", rest: "60–90s", rir: "0–1", region: "upper" },
      { name: "Cable Low-to-High Fly (upper chest)", sets: 3, reps: [12, 15], tempo: "2-1-2-1", rest: "60–90s", rir: "0", region: "upper" },
      { name: "Machine Shoulder Press", sets: 3, reps: [6, 10], tempo: "2-0-1-0", rest: "120–150s", rir: "1–2", region: "upper" },
      { name: "Cable Lateral Raise (dual-arm)", sets: 3, reps: [12, 20], tempo: "2-0-2-0", rest: "60–75s", rir: "0", region: "upper" },
      { name: "Rope Pressdown", sets: 3, reps: [10, 15], tempo: "2-0-2-0", rest: "60–90s", rir: "0–1", region: "upper" },
    ],
  },
  {
    id: "arms-delts",
    name: "Arms & Delts (Priority Pump)",
    day: "Sat",
    focus: "Biceps/Triceps/Medial + Rear Delts",
    exercises: [
      { name: "Incline DB Curl", sets: 3, reps: [8, 12], tempo: "3-0-1-0", rest: "60–90s", rir: "0–1", region: "upper" },
      { name: "DB Hammer Curl", sets: 3, reps: [10, 15], tempo: "2-0-2-0", rest: "60–90s", rir: "0–1", region: "upper" },
      { name: "Overhead Cable Triceps (rope)", sets: 3, reps: [8, 12], tempo: "2-0-2-0", rest: "60–90s", rir: "0–1", region: "upper" },
      { name: "Close-Grip Smith Press / Machine Dip", sets: 3, reps: [6, 10], tempo: "2-0-1-0", rest: "120–150s", rir: "1–2", region: "upper" },
      { name: "Cable Lateral Raise (mech. drop)", sets: 3, reps: [12, 20], tempo: "2-0-2-0", rest: "45–60s", rir: "0", region: "upper" },
      { name: "Rear-Delt Pec-Deck", sets: 3, reps: [12, 20], tempo: "2-0-2-1", rest: "60–75s", rir: "0", region: "upper" },
    ],
  },
];

const defaultLogForWorkout = (workout) => {
  const entries = {};
  workout.exercises.forEach((ex) => {
    const exId = slug(ex.name);
    entries[exId] = {
      notes: "",
      sets: Array.from({ length: ex.sets }, () => ({ weight: "", reps: "", rir: "" })),
    };
  });
  return {
    id: uid(),
    dateISO: new Date().toISOString(),
    workoutId: workout.id,
    entries,
    glucosePre: "",
    glucosePost: "",
  };
};

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

function RestTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, running]);
  const start = (s) => {
    setSeconds(s);
    setRunning(true);
  };
  return React.createElement("div", { className: "rounded-2xl border p-4 shadow-sm bg-white" },
    React.createElement("div", { className: "flex items-center justify-between" },
      React.createElement("h3", { className: "text-lg font-semibold" }, "Rest Timer"),
      React.createElement("div", { className: "text-2xl font-bold tabular-nums" }, seconds + "s")
    ),
    React.createElement("div", { className: "mt-3 flex flex-wrap gap-2" },
      [60, 90, 120, 150, 180].map((s) =>
        React.createElement("button", { key: s, onClick: () => start(s), className: "px-3 py-1 rounded-xl border hover:bg-gray-50" }, s + "s")
      ),
      React.createElement("button", { onClick: () => setRunning(false), className: "px-3 py-1 rounded-xl border hover:bg-gray-50" }, "Pause"),
      React.createElement("button", { onClick: () => { setRunning(false); setSeconds(0); }, className: "px-3 py-1 rounded-xl border hover:bg-gray-50" }, "Reset")
    )
  );
}

function History({ logs, workoutId }) {
  const hist = useMemo(() => logs.filter((l) => l.workoutId === workoutId).slice(-5).reverse(), [logs, workoutId]);
  if (!hist.length) return React.createElement("p", { className: "text-sm text-gray-500" }, "No history yet.");
  return React.createElement("div", { className: "space-y-3" },
    hist.map((log) =>
      React.createElement("div", { key: log.id, className: "rounded-2xl border p-4 bg-white shadow-sm" },
        React.createElement("div", { className: "flex items-center justify-between mb-2" },
          React.createElement("div", { className: "font-semibold" }, fmtDate(log.dateISO)),
          React.createElement("div", { className: "text-xs text-gray-500" }, "Pre: " + (log.glucosePre || "–") + " • Post: " + (log.glucosePost || "–"))
        ),
        React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3" },
          Object.entries(log.entries).map(([exId, data]) =>
            React.createElement("div", { key: exId, className: "rounded-xl border p-3" },
              React.createElement("div", { className: "font-medium mb-1" }, exId.replace(/-/g, " ")),
              React.createElement("table", { className: "w-full text-sm" },
                React.createElement("thead", null,
                  React.createElement("tr", { className: "text-left text-gray-500" },
                    React.createElement("th", { className: "py-1" }, "Set"),
                    React.createElement("th", null, "Wt"),
                    React.createElement("th", null, "Reps"),
                    React.createElement("th", null, "RIR"),
                    React.createElement("th", null, "Est 1RM"),
                  )
                ),
                React.createElement("tbody", null,
                  data.sets.map((s, i) =>
                    React.createElement("tr", { key: i, className: "border-t" },
                      React.createElement("td", { className: "py-1" }, i + 1),
                      React.createElement("td", null, s.weight || ""),
                      React.createElement("td", null, s.reps || ""),
                      React.createElement("td", null, (s.rir === 0 || s.rir === "0") ? 0 : (s.rir || "")),
                      React.createElement("td", null, (epley(s.weight, s.reps) || 0).toFixed(0)),
                    )
                  )
                )
              )
            )
          )
        )
      )
    )
  );
}

function ExportImport({ logs, setLogs }) {
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aesthetic-tracker-logs.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportCSV = () => {
    const rows = [[
      "date","workout","exercise","set","weight","reps","rir","tempo","rest","repMin","repMax","glucosePre","glucosePost"
    ].join(",")];
    logs.forEach((log) => {
      const workout = PROGRAM.find((w) => w.id === log.workoutId);
      if (!workout) return;
      workout.exercises.forEach((ex) => {
        const exId = slug(ex.name);
        const entry = log.entries[exId];
        if (!entry) return;
        entry.sets.forEach((s, i) => {
          rows.push([
            fmtDate(log.dateISO),
            workout.name,
            ex.name,
            i + 1,
            s.weight || "",
            s.reps || "",
            s.rir || "",
            ex.tempo,
            ex.rest,
            ex.reps[0],
            ex.reps[1],
            log.glucosePre || "",
            log.glucosePost || "",
          ].join(","));
        });
      });
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aesthetic-tracker-logs.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  const importJSON = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (Array.isArray(parsed)) setLogs(parsed);
        else alert("Invalid file");
      } catch (err) {
        alert("Import failed");
      }
    };
    reader.readAsText(file);
  };
  return React.createElement("div", { className: "rounded-2xl border p-4 bg-white shadow-sm flex flex-wrap items-center gap-2" },
    React.createElement("button", { onClick: exportJSON, className: "px-4 py-2 rounded-xl border hover:bg-gray-50" }, "Export JSON"),
    React.createElement("button", { onClick: exportCSV, className: "px-4 py-2 rounded-xl border hover:bg-gray-50" }, "Export CSV"),
    React.createElement("label", { className: "px-4 py-2 rounded-xl border hover:bg-gray-50 cursor-pointer" }, "Import JSON",
      React.createElement("input", { type: "file", accept: "application/json", className: "hidden", onChange: (e) => e.target.files?.[0] && importJSON(e.target.files[0]) })
    ),
    React.createElement("button", { onClick: () => { if (confirm("Clear all logs?")) setLogs([]); }, className: "px-4 py-2 rounded-xl border hover:bg-red-50 text-red-600" }, "Reset All Logs"),
  );
}

function ProgressHint({ workout, logs, exercise, exId }) {
  const last = [...logs].reverse().find((l) => l.workoutId === workout.id && l.entries[exId]);
  if (!last) return null;
  const entry = last.entries[exId];
  const allAtCeiling = entry.sets.every((s) => Number(s.reps) >= exercise.reps[1]);
  const lowRIR = entry.sets.filter((s) => s.rir !== "").every((s) => Number(s.rir) <= 1);
  if (allAtCeiling && lowRIR) {
    const suggestion = exercise.region === "lower" ? "+10 lb next session (or next pin)" : "+5 lb next session (or next pin)";
    return React.createElement("div", { className: "text-xs text-green-600" }, "Progression: " + suggestion);
  }
  return null;
}

function WorkoutLogger({ workout, logs, setLogs, onBack }) {
  const [current, setCurrent] = useState(() => defaultLogForWorkout(workout));
  const updateSet = (exId, idx, field, value) => {
    setCurrent((c) => {
      const copy = { ...c, entries: { ...c.entries } };
      copy.entries[exId] = { ...copy.entries[exId], sets: copy.entries[exId].sets.map((s, i) => (i === idx ? { ...s, [field]: value } : s)) };
      return copy;
    });
  };
  const updateNotes = (exId, value) => {
    setCurrent((c) => ({ ...c, entries: { ...c.entries, [exId]: { ...c.entries[exId], notes: value } } }));
  };
  const finish = () => {
    setLogs((ls) => [{ ...current }, ...ls]);
    onBack();
  };
  return React.createElement("div", { className: "space-y-6" },
    React.createElement("div", { className: "flex items-center justify-between" },
      React.createElement("div", null,
        React.createElement("h2", { className: "text-2xl font-bold" }, workout.name),
        React.createElement("p", { className: "text-sm text-gray-600" }, workout.day + " • Focus: " + workout.focus),
      ),
      React.createElement("button", { onClick: onBack, className: "px-3 py-2 rounded-xl border hover:bg-gray-50" }, "Back")
    ),
    React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4" },
      React.createElement("div", { className: "rounded-2xl border p-4 bg-white shadow-sm" },
        React.createElement("h3", { className: "font-semibold mb-2" }, "Warm-Up (8–10 min)"),
        React.createElement("ul", { className: "list-disc list-inside text-sm text-gray-700 space-y-1" },
          React.createElement("li", null, "3–5 min brisk walk"),
          React.createElement("li", null, "Band pull-aparts • Shoulder ERs • Hip hinges (8–12 reps)"),
          React.createElement("li", null, "2–4 ramp-up sets on first compound (never to failure)"),
        )
      ),
      React.createElement(RestTimer, null),
      React.createElement("div", { className: "rounded-2xl border p-4 bg-white shadow-sm" },
        React.createElement("h3", { className: "font-semibold mb-2" }, "Glucose (optional)"),
        React.createElement("div", { className: "flex gap-3 text-sm" },
          React.createElement("label", { className: "flex items-center gap-2" }, "Pre ", React.createElement("input", { type: "number", className: "w-20 px-2 py-1 rounded border", value: current.glucosePre, onChange: (e) => setCurrent((c) => ({ ...c, glucosePre: e.target.value })) })),
          React.createElement("label", { className: "flex items-center gap-2" }, "Post ", React.createElement("input", { type: "number", className: "w-20 px-2 py-1 rounded border", value: current.glucosePost, onChange: (e) => setCurrent((c) => ({ ...c, glucosePost: e.target.value })) })),
        )
      )
    ),
    React.createElement("div", { className: "space-y-4" },
      workout.exercises.map((ex) => {
        const exId = slug(ex.name);
        const entry = current.entries[exId];
        return React.createElement("div", { key: exId, className: "rounded-2xl border p-4 bg-white shadow-sm" },
          React.createElement("div", { className: "flex flex-wrap items-end justify-between gap-2" },
            React.createElement("div", null,
              React.createElement("div", { className: "text-lg font-semibold" }, ex.name),
              React.createElement("div", { className: "text-xs text-gray-600" }, `${ex.sets}×${ex.reps[0]}–${ex.reps[1]} • Tempo ${ex.tempo} • Rest ${ex.rest} • RIR ${ex.rir}`),
            ),
            React.createElement(ProgressHint, { workout, logs, exercise: ex, exId }),
          ),
          React.createElement("div", { className: "overflow-x-auto mt-3" },
            React.createElement("table", { className: "w-full text-sm" },
              React.createElement("thead", null,
                React.createElement("tr", { className: "text-left text-gray-500" },
                  React.createElement("th", { className: "py-2" }, "Set"),
                  React.createElement("th", null, "Weight"),
                  React.createElement("th", null, "Reps"),
                  React.createElement("th", null, "RIR"),
                  React.createElement("th", null, "Est 1RM"),
                )
              ),
              React.createElement("tbody", null,
                entry.sets.map((s, i) => React.createElement("tr", { key: i, className: "border-t" },
                  React.createElement("td", { className: "py-2" }, i + 1),
                  React.createElement("td", null, React.createElement("input", { type: "number", inputMode: "decimal", placeholder: "lb", className: "w-24 px-2 py-1 rounded border", value: s.weight, onChange: (e) => updateSet(exId, i, "weight", e.target.value) })),
                  React.createElement("td", null, React.createElement("input", { type: "number", placeholder: "#", className: "w-20 px-2 py-1 rounded border", value: s.reps, onChange: (e) => updateSet(exId, i, "reps", e.target.value) })),
                  React.createElement("td", null, React.createElement("select", { className: "w-20 px-2 py-1 rounded border", value: s.rir, onChange: (e) => updateSet(exId, i, "rir", e.target.value) },
                    React.createElement("option", { value: "" }, "–"),
                    React.createElement("option", { value: "0" }, "0"),
                    React.createElement("option", { value: "1" }, "1"),
                    React.createElement("option", { value: "2" }, "2"),
                    React.createElement("option", { value: "3" }, "3"),
                  )),
                  React.createElement("td", { className: "tabular-nums" }, (epley(s.weight, s.reps) || 0).toFixed(0)),
                ))
              )
            )
          ),
          React.createElement("textarea", { className: "mt-3 w-full rounded-xl border p-2 text-sm", rows: 2, placeholder: "Notes / cues / adjustments", value: entry.notes, onChange: (e) => updateNotes(exId, e.target.value) })
        );
      })
    ),
    React.createElement("div", { className: "flex items-center gap-3" },
      React.createElement("button", { onClick: finish, className: "px-4 py-2 rounded-2xl border bg-black text-white hover:opacity-90" }, "Finish Workout (Save)"),
      React.createElement("div", { className: "text-xs text-gray-500" }, "Tip: Only isolations should hit 0 RIR. Compounds: 1–2 RIR.")
    ),
    React.createElement("div", { className: "mt-8" },
      React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Recent History"),
      React.createElement(History, { logs, workoutId: workout.id })
    )
  );
}

function App() {
  const [logs, setLogs] = useLocalStorage(LS_KEY, []);
  const [selectedId, setSelectedId] = useState("");

  const selectedWorkout = useMemo(() => PROGRAM.find((w) => w.id === selectedId), [selectedId]);

  if (selectedWorkout) {
    return React.createElement("div", { className: "min-h-screen bg-gray-100 text-gray-900 p-4 md:p-8" },
      React.createElement("div", { className: "mx-auto max-w-6xl space-y-6" },
        React.createElement("header", { className: "flex flex-wrap items-center justify-between gap-3" },
          React.createElement("div", null,
            React.createElement("h1", { className: "text-2xl md:text-3xl font-extrabold" }, "Aesthetic Hypertrophy Tracker"),
            React.createElement("p", { className: "text-sm text-gray-600" }, "Planet Fitness • 5-Day Split • Auto-saved locally")
          ),
          React.createElement(ExportImport, { logs, setLogs })
        ),
        React.createElement(WorkoutLogger, { workout: selectedWorkout, logs, setLogs, onBack: () => setSelectedId("") }),
        React.createElement("footer", { className: "py-4 text-center text-xs text-gray-500" }, "Built for Jonathan • Data stays in your browser • Export anytime")
      )
    );
  }

  return React.createElement("div", { className: "min-h-screen bg-gray-100 text-gray-900 p-4 md:p-8" },
    React.createElement("div", { className: "mx-auto max-w-6xl space-y-6" },
      React.createElement("header", { className: "flex flex-wrap items-center justify-between gap-3" },
        React.createElement("div", null,
          React.createElement("h1", { className: "text-2xl md:text-3xl font-extrabold" }, "Aesthetic Hypertrophy Tracker"),
          React.createElement("p", { className: "text-sm text-gray-600" }, "Planet Fitness • 5-Day Split • Auto-saved locally")
        ),
        React.createElement(ExportImport, { logs, setLogs })
      ),
      React.createElement("div", { className: "rounded-2xl border p-4 bg-white shadow-sm" },
        React.createElement("h2", { className: "text-lg font-semibold mb-2" }, "Weekly Layout"),
        React.createElement("p", { className: "text-sm text-gray-700" },
          "Mon ", React.createElement("span", { className: "font-semibold" }, "Push-A"),
          " • Tue ", React.createElement("span", { className: "font-semibold" }, "Pull"),
          " • Wed ", React.createElement("span", { className: "font-semibold" }, "Legs"),
          " • Thu ", React.createElement("span", { className: "font-semibold" }, "Push-B"),
          " • Fri OFF • Sat ", React.createElement("span", { className: "font-semibold" }, "Arms/Delts"),
          " • Sun OFF"
        ),
        React.createElement("p", { className: "text-xs text-gray-500 mt-1" }, "Deload week 4 & 8 (−50% volume, −10–15% load). Rest: compounds 120–180s; isolations 60–90s. Tempo is Eccentric–Pause–Concentric–Pause.")
      ),
      React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" },
        PROGRAM.map((w) =>
          React.createElement("div", { key: w.id, className: "rounded-2xl border p-4 bg-white shadow-sm flex flex-col" },
            React.createElement("div", { className: "flex items-center justify-between" },
              React.createElement("div", { className: "text-xs text-gray-500" }, w.day),
              React.createElement("div", { className: "text-[11px] rounded-full px-2 py-0.5 bg-gray-100 border" }, w.focus)
            ),
            React.createElement("h3", { className: "text-lg font-semibold mt-1" }, w.name),
            React.createElement("ul", { className: "mt-2 text-sm text-gray-700 space-y-1 list-disc list-inside" },
              w.exercises.map((ex) =>
                React.createElement("li", { key: ex.name },
                  React.createElement("span", { className: "font-medium" }, ex.name),
                  " — ", `${ex.sets}×${ex.reps[0]}–${ex.reps[1]} • Tempo ${ex.tempo} • Rest ${ex.rest}`
                )
              )
            ),
            React.createElement("button", { onClick: () => setSelectedId(w.id), className: "mt-3 self-start px-3 py-2 rounded-xl border hover:bg-gray-50" }, "Start")
          )
        )
      ),
      React.createElement("div", { className: "rounded-2xl border p-4 bg-white shadow-sm" },
        React.createElement("h2", { className: "text-lg font-semibold mb-2" }, "Progression Rules (built in)"),
        React.createElement("ul", { className: "text-sm text-gray-700 list-disc list-inside space-y-1" },
          React.createElement("li", null, "When you reach the top of the rep range on all sets with ≤1 RIR, the app suggests a load bump next time (+5 lb upper / +10 lb lower, or next pin)."),
          React.createElement("li", null, "Track RIR honestly; compounds should live 1–2 RIR, isolations may hit 0 RIR with perfect form."),
          React.createElement("li", null, "If a stack caps out, slow the eccentric (3–4s) or use myo-reps/rest–pause on isolations.")
        )
      ),
      React.createElement("footer", { className: "py-4 text-center text-xs text-gray-500" }, "Built for Jonathan • Data stays in your browser • Export anytime")
    )
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
