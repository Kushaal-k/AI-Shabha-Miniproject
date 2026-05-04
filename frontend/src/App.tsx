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
      // Create history payload from actual conversation logic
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

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div 
      className="h-screen flex flex-col bg-slate-900 text-slate-100 selection:bg-indigo-500/30"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Premium Header - Glassmorphism */}
      <header className="sticky top-0 z-10 bg-slate-900/60 backdrop-blur-xl border-b border-slate-800/80 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
              AI Sabha
            </h1>
            <p className="text-xs text-slate-400 font-medium tracking-wide">Policy Explainer Engine</p>
          </div>
        </div>
        
        {/* Toggle Switch */}
        <div className="hidden sm:flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
          <button
            onClick={() => setActiveMode("chat")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeMode === "chat" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Chat Assistant
          </button>
          <button
            onClick={() => setActiveMode("eligibility")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeMode === "eligibility" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Check Eligibility
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="hidden md:inline text-xs font-medium text-slate-400">System Online</span>
        </div>
      </header>

      {/* Mobile Toggle (Visible only on small screens) */}
      <div className="sm:hidden flex p-4 border-b border-slate-800 bg-slate-900/50">
        <div className="flex w-full items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
          <button
            onClick={() => setActiveMode("chat")}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
              activeMode === "chat" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveMode("eligibility")}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
              activeMode === "eligibility" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Eligibility
          </button>
        </div>
      </div>

      {activeMode === "chat" ? (
        <>
          {/* Chat Area */}
          <main className="flex-1 overflow-y-auto px-4 py-8 space-y-6 scroll-smooth">
        <div className="max-w-4xl mx-auto space-y-8">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              {msg.role === "bot" && (
                <div className="flex-shrink-0 mr-4 mt-1">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] px-5 py-4 rounded-2xl ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-br-none shadow-lg shadow-indigo-900/20"
                    : "bg-slate-800/80 border border-slate-700/50 text-slate-200 rounded-bl-none shadow-sm backdrop-blur-sm"
                }`}
              >
                {/* User Text */}
                {msg.role === "user" && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                {/* Bot Response */}
                {msg.role === "bot" && (
                  <div className="flex flex-col space-y-3">
                    <div className="prose prose-invert prose-indigo prose-sm sm:prose-base leading-relaxed text-slate-300">
                      <ReactMarkdown
                        components={{
                          h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-4 mb-2 text-white" {...props} />,
                          h2: ({node, ...props}) => <h2 className="text-lg font-semibold mt-4 mb-2 text-white" {...props} />,
                          h3: ({node, ...props}) => <h3 className="text-base font-medium mt-3 mb-1 text-slate-100" {...props} />,
                          p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc list-outside ml-5 mb-3 space-y-1 text-slate-300" {...props} />,
                          li: ({node, ...props}) => <li className="marker:text-indigo-400" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-semibold text-white drop-shadow-sm" {...props} />,
                          a: ({node, ...props}) => <a className="text-indigo-400 hover:text-indigo-300 transition-colors underline decoration-indigo-400/30 underline-offset-2" {...props} />,
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}

                {/* Metadata & Sources for Bot */}
                {msg.role === "bot" && (msg.sources?.length || msg.confidence) && (
                  <div className="mt-4 pt-3 border-t border-slate-700/50 space-y-2">
                    {msg.confidence && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>Confidence: <strong className="text-slate-300">{msg.confidence}</strong></span>
                      </div>
                    )}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="text-slate-400 font-medium py-1">Sources:</span>
                        {msg.sources.map((s, i) => (
                          <span key={i} className="px-2 py-1 bg-slate-900 border border-slate-700 rounded-md text-emerald-400 font-medium inline-flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            {s.scheme} <span className="opacity-60 font-normal">| {s.section}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex w-full justify-start items-end animate-in fade-in duration-300">
              <div className="flex-shrink-0 mr-4 mt-1">
                 <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                 </div>
              </div>
              <div className="bg-slate-800/80 border border-slate-700/50 px-5 py-4 rounded-2xl rounded-bl-none flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
                </span>
                <span className="text-sm font-medium text-slate-400 tracking-wide ml-2">Analyzing policies...</span>
              </div>
            </div>
          )}
          
          {errorMsg && (
            <div className="flex w-full justify-center p-2 text-sm text-red-400 bg-red-400/10 rounded-lg border border-red-500/20">
              {errorMsg}
            </div>
          )}

          <div ref={bottomRef} className="h-2" />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-slate-900 border-t border-slate-800 p-4 pb-6 sm:pb-4 sm:px-6">
        <div className="max-w-4xl mx-auto relative">
          <div className="relative flex items-end">
            <textarea
              className="w-full bg-slate-800 text-slate-100 placeholder:text-slate-500 border border-slate-700 rounded-2xl px-5 py-4 pr-16 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none shadow-inner"
              rows={Math.min(4, input.split("\n").length || 1)}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about schemes, eligibility, or application process..."
              style={{ minHeight: '56px', maxHeight: '160px' }}
              disabled={loading}
            />
            
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className={`absolute right-2 bottom-2 p-2.5 rounded-xl flex items-center justify-center transition-all duration-200 ${
                !input.trim() || loading
                  ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:scale-105 active:scale-95"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </div>
          <div className="text-center mt-2.5">
            <span className="text-[10px] text-slate-500 font-medium tracking-wide">
              AI Sabha can make mistakes. Verify important information with official government portals.
            </span>
          </div>
        </div>
      </footer>
        </>
      ) : (
        <main className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth">
          <EligibilityChecker />
        </main>
      )}
    </div>
  );
}

export default App;