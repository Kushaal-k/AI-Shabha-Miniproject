import { useState } from "react";

interface UserProfile {
  age: number;
  gender: string;
  income: number;
  category: string;
  occupation: string;
  additional_info?: string;
}

interface SchemeEligibility {
  scheme_name: string;
  status: "eligible" | "potential" | "ineligible";
  reason: string;
}

export default function EligibilityChecker() {
  const [profile, setProfile] = useState<UserProfile>({
    age: 18,
    gender: "Male",
    income: 0,
    category: "General",
    occupation: "",
    additional_info: "",
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SchemeEligibility[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "eligible" | "potential">("all");

  const checkEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setResults(null);

    try {
      const res = await fetch("http://127.0.0.1:8000/check-eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      if (!res.ok) throw new Error("Failed to check eligibility");
      
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      setResults(data.results);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-8 animate-in fade-in duration-300">
      <div className="bg-slate-800/80 border border-slate-700/50 p-6 sm:p-8 rounded-2xl shadow-xl backdrop-blur-sm">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Check Your Eligibility</h2>
          <p className="text-slate-400 text-sm">Enter your details to instantly find out which government schemes you qualify for.</p>
        </div>

        <form onSubmit={checkEligibility} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Age</label>
              <input
                type="number"
                required
                min={0}
                max={120}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white"
                value={profile.age}
                onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Gender</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white"
                value={profile.gender}
                onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Annual Family Income (₹)</label>
              <input
                type="number"
                required
                min={0}
                step={10000}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white"
                value={profile.income}
                onChange={(e) => setProfile({ ...profile, income: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Social Category</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white"
                value={profile.category}
                onChange={(e) => setProfile({ ...profile, category: e.target.value })}
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-slate-300">Occupation</label>
              <input
                type="text"
                required
                placeholder="e.g., Farmer, Student, Unemployed, Business"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white"
                value={profile.occupation}
                onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
              />
            </div>
            
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-slate-300">Additional Info (Optional)</label>
              <input
                type="text"
                placeholder="e.g., Landless, BPL Card holder, Disabled"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white"
                value={profile.additional_info}
                onChange={(e) => setProfile({ ...profile, additional_info: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/30 transition-all flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Evaluating...
              </>
            ) : "Check Eligibility"}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-center">
          {errorMsg}
        </div>
      )}

      {results && (
        <div className="space-y-6 mt-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700 pb-3">
            <h3 className="text-xl font-bold text-white">Evaluation Results</h3>
            
            <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === "all" ? "bg-slate-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilter("eligible")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === "eligible" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-emerald-400"}`}
              >
                Eligible
              </button>
              <button
                type="button"
                onClick={() => setFilter("potential")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === "potential" ? "bg-amber-600 text-white shadow-sm" : "text-slate-400 hover:text-amber-400"}`}
              >
                Potential
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {results
              .filter(res => filter === "all" || res.status === filter)
              .map((res, i) => {
              const isEligible = res.status === "eligible";
              const isPotential = res.status === "potential";
              return (
                <div 
                  key={i} 
                  className={`p-5 rounded-2xl border ${
                    isEligible 
                      ? "bg-emerald-500/10 border-emerald-500/30" 
                      : isPotential 
                        ? "bg-amber-500/10 border-amber-500/30" 
                        : "bg-slate-800/50 border-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-semibold text-white leading-tight">{res.scheme_name}</h4>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                      isEligible ? "bg-emerald-500/20 text-emerald-400" :
                      isPotential ? "bg-amber-500/20 text-amber-400" :
                      "bg-slate-700 text-slate-400"
                    }`}>
                      {res.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{res.reason}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
