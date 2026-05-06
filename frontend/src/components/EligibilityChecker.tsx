import { useState, useRef, useEffect } from "react";

interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  className?: string;
}

function CustomSelect({ value, onChange, options, placeholder = "Select...", className = "" }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${className} flex justify-between items-center text-left ${isOpen ? "border-saffron ring-4 ring-saffron/5" : ""}`}
      >
        <span className={value ? "text-ink" : "text-ink-tertiary"}>
          {value || placeholder}
        </span>
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180 text-saffron" : "text-ink-tertiary"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-surface-raised border border-border-warm rounded-document shadow-lg overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
          <ul className="max-h-60 overflow-y-auto hide-scrollbar py-1">
            {options.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-ui transition-colors ${
                    value === option 
                      ? "bg-saffron/10 text-saffron font-medium" 
                      : "text-ink hover:bg-saffron/5"
                  }`}
                >
                  {option}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

interface UserProfile {
  age: number | string;
  gender: string;
  income: number | string;
  category: string;
  occupation: string;
  state: string;
  additional_info?: string;
}

interface SchemeDetails {
  description: string;
  benefits: string;
  eligibility: string;
  documents: string;
  application: string;
  ministry?: string;
  tags?: string[];
}

interface SchemeEligibility {
  scheme_name: string;
  status: "eligible" | "potential" | "ineligible";
  reason: string;
  url?: string;
  details?: SchemeDetails;
}

export default function EligibilityChecker() {
  const [profile, setProfile] = useState<UserProfile>({
    age: "",
    gender: "Male",
    income: "",
    category: "General",
    occupation: "",
    state: "Delhi",
    additional_info: "",
  });

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [results, setResults] = useState<SchemeEligibility[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "eligible" | "potential">("all");
  const [selectedScheme, setSelectedScheme] = useState<SchemeEligibility | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [keyword, setKeyword] = useState("");

  const checkEligibility = async (e?: React.FormEvent, isLoadMore = false) => {
    if (e) e.preventDefault();
    
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setResults(null);
      setOffset(0);
    }
    setErrorMsg(null);

    try {
      const currentOffset = isLoadMore ? offset + 15 : 0;
      const payload = {
        ...profile,
        age: profile.age === "" ? 0 : Number(profile.age),
        income: profile.income === "" ? 0 : Number(profile.income),
        additional_info: profile.additional_info + (keyword ? ` Search keywords: ${keyword}` : ""),
        offset: currentOffset,
        top_k: 15
      };

      const res = await fetch("http://127.0.0.1:8000/check-eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to check eligibility");
      
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      if (isLoadMore) {
        setResults(prev => [...(prev || []), ...data.results]);
        setOffset(currentOffset);
      } else {
        setResults(data.results);
      }
      setHasMore(data.meta?.has_more || false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const inputClass = "w-full bg-surface-raised border border-border-warm rounded-document px-4 py-3 focus:outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/5 text-ink font-ui transition-all";
  const labelClass = "text-[11px] uppercase tracking-widest font-bold text-ink-secondary block mb-1.5 ml-1";

  return (
    <div className="max-w-[680px] mx-auto pb-20 animate-in fade-in duration-500">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-serif mb-3">Eligibility Evaluation</h2>
        <div className="w-16 h-[1px] bg-saffron mx-auto mb-4"></div>
        <p className="text-ink-secondary text-sm font-ui leading-relaxed max-w-md mx-auto">
          Submit your profile details to be evaluated against the national scheme register.
        </p>
      </div>

      <div className="bg-surface-raised border border-border-warm rounded-document p-6 sm:p-10 shadow-sm mb-12">
        <form onSubmit={checkEligibility} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-1">
              <label className={labelClass}>Age of Applicant</label>
              <input
                type="number"
                required
                min={0}
                max={120}
                className={inputClass}
                value={profile.age}
                onChange={(e) => setProfile({ ...profile, age: e.target.value })}
              />
            </div>
            
            <div className="space-y-1">
              <label className={labelClass}>Gender Identity</label>
              <CustomSelect
                value={profile.gender}
                onChange={(val) => setProfile({ ...profile, gender: val })}
                options={["Male", "Female", "Other"]}
                className={inputClass}
                placeholder="Select Gender"
              />
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Annual Family Income (₹)</label>
              <input
                type="number"
                required
                min={0}
                step={10000}
                className={inputClass}
                value={profile.income}
                onChange={(e) => setProfile({ ...profile, income: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Social Category</label>
              <CustomSelect
                value={profile.category}
                onChange={(val) => setProfile({ ...profile, category: val })}
                options={["General", "OBC", "SC", "ST"]}
                className={inputClass}
                placeholder="Select Category"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className={labelClass}>Primary Occupation</label>
              <input
                type="text"
                required
                placeholder="e.g., Small Farmer, Student, Artisan"
                className={inputClass}
                value={profile.occupation}
                onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
              />
            </div>
            
            <div className="space-y-1 sm:col-span-2">
              <label className={labelClass}>Residency State</label>
              <CustomSelect
                value={profile.state}
                onChange={(val) => setProfile({ ...profile, state: val })}
                options={[
                  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", 
                  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", 
                  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", 
                  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", 
                  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
                  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
                ]}
                className={inputClass}
                placeholder="Select State"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className={labelClass}>Additional Designations (Optional)</label>
              <input
                type="text"
                placeholder="e.g., BPL Card holder, Differently Abled, Widow"
                className={inputClass}
                value={profile.additional_info}
                onChange={(e) => setProfile({ ...profile, additional_info: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-8 py-4 bg-saffron hover:bg-saffron/90 text-white font-ui font-bold text-xs uppercase tracking-[0.2em] rounded-document transition-all shadow-md active:scale-[0.98] flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Profile...
              </>
            ) : "Evaluate Eligibility →"}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50/50 border border-dashed border-red-200 rounded-document text-red-700 text-center italic text-sm font-ui">
          {errorMsg}
        </div>
      )}

      {results && (
        <div className="space-y-8 mt-16 animate-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-border-warm pb-4">
            <h3 className="text-xl font-serif italic text-ink">Evaluation Register</h3>
            
            <nav className="flex items-center gap-3 font-ui text-[11px] uppercase tracking-widest font-bold">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`transition-colors ${filter === "all" ? "text-saffron" : "text-ink-tertiary hover:text-ink-secondary"}`}
              >
                All
              </button>
              <span className="text-border-warm font-light">·</span>
              <button
                type="button"
                onClick={() => setFilter("eligible")}
                className={`transition-colors ${filter === "eligible" ? "text-ashoka-green" : "text-ink-tertiary hover:text-ink-secondary"}`}
              >
                Eligible
              </button>
              <span className="text-border-warm font-light">·</span>
              <button
                type="button"
                onClick={() => setFilter("potential")}
                className={`transition-colors ${filter === "potential" ? "text-goldenrod" : "text-ink-tertiary hover:text-ink-secondary"}`}
              >
                Potential
              </button>
            </nav>
          </div>

          <div className="ledger-container">
            {results
              .filter(res => filter === "all" || res.status === filter)
              .map((res, i, arr) => {
                const isEligible = res.status === "eligible";
                const isPotential = res.status === "potential";
                const isIneligible = res.status === "ineligible";
                
                return (
                  <div key={i}>
                    <div className={`ledger-row ${
                      isEligible ? "ledger-row-eligible" : 
                      isPotential ? "ledger-row-potential" : 
                      "ledger-row-ineligible"
                    }`}>
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <button 
                          type="button"
                          onClick={() => setSelectedScheme(res)}
                          className="group/link flex-1 text-left"
                        >
                          <h4 className="text-[17px] font-semibold text-ink leading-snug group-hover/link:text-saffron transition-colors flex items-center gap-2">
                            {res.scheme_name}
                            <svg className="w-3.5 h-3.5 opacity-0 group-hover/link:opacity-100 transition-all transform translate-x-[-4px] group-hover/link:translate-x-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M5 12h14M12 5l7 7-7 7"/>
                            </svg>
                          </h4>
                        </button>
                        <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-sm whitespace-nowrap tracking-wider ${
                          isEligible ? "bg-ashoka-green/10 text-ashoka-green border-ashoka-green/20" :
                          isPotential ? "bg-goldenrod/10 text-goldenrod border-goldenrod/20" :
                          "bg-surface-sunken text-ink-tertiary border-border-warm"
                        }`}>
                          {res.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[14px] text-ink-secondary leading-relaxed font-ui">{res.reason}</p>
                    </div>
                    {i < arr.length - 1 && <div className="ledger-divider"></div>}
                  </div>
                );
            })}

            {results.filter(res => filter === "all" || res.status === filter).length === 0 && (
              <div className="py-12 text-center text-ink-tertiary italic font-ui text-sm">
                No entries found in this category.
              </div>
            )}
          </div>

          <div className="text-center pt-8 space-y-8">
            <div className="max-w-md mx-auto pt-8 border-t border-border-warm">
              <p className="text-[11px] font-bold text-ink-tertiary uppercase tracking-widest mb-4">
                Looking for something specific?
              </p>
              <form 
                onSubmit={(e) => { e.preventDefault(); checkEligibility(); }}
                className="relative flex items-center bg-surface-raised border border-border-warm rounded-document focus-within:border-saffron transition-all"
              >
                <input
                  type="text"
                  placeholder="e.g. Agriculture, Scholarship, Housing..."
                  className="w-full bg-transparent px-4 py-2 text-sm focus:outline-none"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="pr-4 text-saffron hover:scale-110 transition-transform"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                  </svg>
                </button>
              </form>
            </div>

            {hasMore && (
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => checkEligibility(undefined, true)}
                className="px-6 py-2 border border-saffron text-saffron hover:bg-saffron/5 font-ui font-bold text-[10px] uppercase tracking-widest rounded-document transition-all disabled:opacity-50"
              >
                {loadingMore ? "Searching deeper..." : "Check further available schemes"}
              </button>
            )}

             <p className="text-[12px] text-ink-tertiary font-ui italic">
               Summary: Found {results.filter(r => r.status === 'eligible').length} eligible and {results.filter(r => r.status === 'potential').length} potential matches.
             </p>
          </div>
        </div>
      )}
      {/* Scheme Details Dialog */}
      {selectedScheme && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-ink/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div 
            className="bg-surface border border-border-warm rounded-document shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-border-warm flex items-start justify-between bg-surface-raised sticky top-0 z-10">
              <div className="pr-8">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[10px] font-bold text-saffron uppercase tracking-[0.2em] px-2 py-0.5 bg-saffron/5 border border-saffron/20 rounded-full">
                    {selectedScheme.details?.ministry || "General Scheme"}
                  </span>
                  {selectedScheme.status === "eligible" && (
                    <span className="text-[9px] font-bold text-ashoka-green uppercase tracking-widest px-2 py-0.5 bg-ashoka-green/10 border border-ashoka-green/20 rounded-full">
                      Highly Recommended
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-display font-bold text-ink leading-tight tracking-tight">
                  {selectedScheme.scheme_name}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedScheme(null)}
                className="p-2 hover:bg-ink/5 rounded-full transition-colors text-ink-tertiary"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 hide-scrollbar">
              {/* Status Banner */}
              <div className={`p-4 rounded-document border flex items-start gap-4 ${
                selectedScheme.status === "eligible" ? "bg-ashoka-green/5 border-ashoka-green/20" :
                selectedScheme.status === "potential" ? "bg-goldenrod/5 border-goldenrod/20" :
                "bg-ink/5 border-border-warm"
              }`}>
                <div className={`mt-1 w-2 h-2 rounded-full ${
                  selectedScheme.status === "eligible" ? "bg-ashoka-green" :
                  selectedScheme.status === "potential" ? "bg-goldenrod" : "bg-ink-tertiary"
                }`}></div>
                <div>
                   <p className="text-[11px] font-bold uppercase tracking-wider mb-1">
                     Evaluation Status: <span className={
                       selectedScheme.status === "eligible" ? "text-ashoka-green" :
                       selectedScheme.status === "potential" ? "text-goldenrod" : "text-ink-tertiary"
                     }>{selectedScheme.status}</span>
                   </p>
                   <p className="text-sm text-ink-secondary italic leading-relaxed">
                     "{selectedScheme.reason}"
                   </p>
                </div>
              </div>

              {/* Tags */}
              {selectedScheme.details?.tags && selectedScheme.details.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedScheme.details.tags.map((tag: string, i: number) => (
                    <span key={i} className="text-[10px] px-2.5 py-1 bg-surface-raised text-ink-secondary rounded-full border border-border-warm font-ui">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Sections */}
              {[
                { label: "Description", content: selectedScheme.details?.description },
                { label: "Benefits", content: selectedScheme.details?.benefits },
                { label: "Eligibility Criteria", content: selectedScheme.details?.eligibility },
                { label: "Required Documents", content: selectedScheme.details?.documents },
                { label: "Application Process", content: selectedScheme.details?.application },
              ].map((section, idx) => section.content && (
                <div key={idx} className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-ink-secondary border-b border-border-warm pb-2">
                    {section.label}
                  </h4>
                  <div className="text-sm text-ink leading-relaxed font-ui whitespace-pre-wrap">
                    {section.content}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-surface-raised border-t border-border-warm flex justify-between items-center">
              <a 
                href={selectedScheme.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-saffron uppercase tracking-widest hover:underline"
              >
                External Source →
              </a>
              <button 
                onClick={() => setSelectedScheme(null)}
                className="px-6 py-2 bg-ink text-white font-ui text-[10px] uppercase tracking-widest rounded-document"
              >
                Close
              </button>
            </div>
          </div>
          {/* Overlay closer */}
          <div className="absolute inset-0 -z-10" onClick={() => setSelectedScheme(null)}></div>
        </div>
      )}
    </div>
  );
}
