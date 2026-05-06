import { useState, type KeyboardEvent, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import EligibilityChecker from "./components/EligibilityChecker";

interface Source {
  scheme: string;
  section: string;
}

interface UserMessage {
  role: "user";
  text: string;
}

interface BotMessage {
  role: "bot";
  text: string;
  sources?: Source[];
  confidence?: string | number;
}

type Message = UserMessage | BotMessage;

interface QueryResponse {
  answer: string;
  sources?: Source[];
  confidence?: string | number;
}

function App() {
  const [activeMode, setActiveMode] = useState<"chat" | "eligibility">("chat");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      text: "Namaste! I am the **AI Sabha Assistant**. Ask me any question about Indian Government Schemes (e.g., 'Who is eligible for PM-KISAN?').",
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (): Promise<void> => {
    if (!input.trim()) return;

    const userText = input.trim();
    const userMessage: UserMessage = { role: "user", text: userText };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setErrorMsg(null);

    try {
      const historyPayload = messages.map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const res = await fetch("http://127.0.0.1:8000/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          query: userText,
          history: historyPayload
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data: QueryResponse = await res.json();

      const botMessage: BotMessage = {
        role: "bot",
        text: data.answer,
        sources: data.sources,
        confidence: data.confidence,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to connect to the AI Sabha server. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-surface selection:bg-saffron/10">
      {/* Paper Legislature Header */}
      <header className="sticky top-0 z-10 bg-surface/80 backdrop-blur-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-saffron">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
            {[...Array(24)].map((_, i) => (
              <line 
                key={i}
                x1="12" y1="12" 
                x2={12 + 10 * Math.cos((i * 15 * Math.PI) / 180)} 
                y2={12 + 10 * Math.sin((i * 15 * Math.PI) / 180)} 
                stroke="currentColor" strokeWidth="0.5"
              />
            ))}
          </svg>
          <div>
            <h1 className="logo-text text-lg leading-none">AI Sabha</h1>
            <p className="text-[10px] text-ink-secondary font-ui uppercase tracking-wider mt-0.5">National Policy Archive</p>
          </div>
        </div>
        
        {/* Navigation Toggle */}
        <nav className="flex items-center gap-6 font-ui text-[13px] uppercase tracking-widest font-bold">
          <button
            onClick={() => setActiveMode("chat")}
            className={`transition-all pb-1 border-b-2 ${
              activeMode === "chat" ? "border-saffron text-ink" : "border-transparent text-ink-tertiary hover:text-ink-secondary"
            }`}
          >
            Chat
          </button>
          <span className="text-border-strong font-light">|</span>
          <button
            onClick={() => setActiveMode("eligibility")}
            className={`transition-all pb-1 border-b-2 ${
              activeMode === "eligibility" ? "border-saffron text-ink" : "border-transparent text-ink-tertiary hover:text-ink-secondary"
            }`}
          >
            Eligibility
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-ashoka-green"></div>
          <span className="hidden md:inline text-[10px] uppercase tracking-tighter font-bold text-ink-tertiary">Verified Access</span>
        </div>
      </header>

      {activeMode === "chat" ? (
        <>
          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto px-4 pb-32 pt-4 hide-scrollbar page-reveal">
            <div className="max-w-[680px] mx-auto">
              {messages.length === 1 && messages[0].role === "bot" && (
                <div className="py-20 text-center space-y-6">
                  <div className="w-12 h-12 border border-saffron rounded-full flex items-center justify-center mx-auto text-saffron">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M12 17V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      <path d="M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <h2 className="text-2xl text-ink font-serif italic">Welcome to the Digital Sabha</h2>
                  <p className="text-ink-secondary font-ui text-sm max-w-sm mx-auto leading-relaxed">
                    Consulting India's vast policy landscape. Ask about eligibility, benefits, and application procedures.
                  </p>
                  
                  <div className="pt-8 grid gap-3">
                    {[
                      "Who is eligible for PM-KISAN?",
                      "Benefits of PM-JAY (Ayushman Bharat)?",
                      "How to apply for Atal Pension Yojana?"
                    ].map((suggestion, i) => (
                      <button 
                        key={i}
                        onClick={() => { setInput(suggestion); }}
                        className="text-left px-4 py-3 bg-surface-raised border border-border-warm rounded-document text-sm text-ink-secondary hover:border-saffron hover:bg-saffron-light/20 transition-all flex justify-between items-center group"
                      >
                        {suggestion}
                        <span className="text-ink-tertiary group-hover:text-saffron transition-colors">→</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, index) => (
                <div key={index} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <div className="transcript-line">
                    <span className={`speaker-label ${msg.role === "user" ? "speaker-you" : "speaker-sabha"}`}>
                      {msg.role === "user" ? "YOU" : "AI SABHA"}
                    </span>
                    <span className="timestamp">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div className={`py-2 ${msg.role === "bot" ? "prose-sabha" : "text-ink font-ui leading-relaxed"}`}>
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    )}
                  </div>

                  {msg.role === "bot" && (msg.sources?.length || msg.confidence) && (
                    <div className="mt-8 mb-4">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex-1 h-[1px] bg-border-warm"></div>
                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-ink-tertiary">Sources</span>
                        <div className="flex-1 h-[1px] bg-border-warm"></div>
                      </div>
                      
                      <div className="grid gap-2">
                        {msg.sources?.map((s, i) => (
                          <div key={i} className="flex items-center justify-between text-[13px] group">
                            <span className="text-ashoka-green font-medium font-ui">
                              {s.scheme} <span className="text-ink-tertiary font-normal mx-1">·</span> {s.section}
                            </span>
                            {msg.confidence && i === 0 && (
                              <span className="flex items-center gap-1.5 text-[11px] font-bold text-ink-secondary uppercase tracking-tighter">
                                <span className={`w-1.5 h-1.5 rounded-full ${Number(msg.confidence) > 0.8 || msg.confidence === 'High' ? 'bg-ashoka-green' : 'bg-goldenrod'}`}></span>
                                {msg.confidence} Confidence
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="animate-in fade-in duration-300">
                  <div className="transcript-line">
                    <span className="speaker-label speaker-sabha">AI SABHA</span>
                  </div>
                  <p className="text-ink-tertiary italic font-serif text-[15px] animate-pulse">
                    Consulting policy documents ···
                  </p>
                </div>
              )}

              {errorMsg && (
                <div className="mt-8 p-4 border border-dashed border-red-200 bg-red-50/30 text-sm text-red-700 font-ui text-center italic">
                  {errorMsg}
                </div>
              )}
              
              <div ref={bottomRef} className="h-10" />
            </div>
          </main>

          {/* Persistent Input Dock */}
          <footer className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border-warm p-4 z-20">
            <div className="max-w-[680px] mx-auto relative">
              <div className="relative flex items-center bg-surface-raised border border-border-warm rounded-document focus-within:border-saffron focus-within:ring-2 focus-within:ring-saffron/10 transition-all">
                <textarea
                  className="w-full bg-transparent text-ink placeholder:text-ink-tertiary px-4 py-3 pr-12 focus:outline-none resize-none font-ui"
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Inquire about scheme eligibility or details..."
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                  disabled={loading}
                />
                
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || loading}
                  className={`absolute right-2 p-2 rounded-document transition-all ${
                    !input.trim() || loading
                      ? "text-ink-tertiary opacity-30"
                      : "text-saffron hover:bg-saffron-light/30 active:scale-95"
                  }`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
              <p className="text-center text-[10px] text-ink-tertiary uppercase tracking-widest font-bold mt-3">
                Verify with official government portals
              </p>
            </div>
          </footer>
        </>
      ) : (
        <main className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth hide-scrollbar page-reveal">
          <EligibilityChecker />
        </main>
      )}
    </div>
  );
}

export default App;