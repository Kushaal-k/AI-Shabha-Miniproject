import { useState, type KeyboardEvent, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";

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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '56px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 160) + 'px';
    }
  }, [input]);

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

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div 
      className="h-screen flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100"
      style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
    >
      {/* Enhanced Header with Gradient */}
      <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-2xl border-b border-slate-800/60 px-6 py-4 shadow-lg shadow-black/10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {/* Enhanced Logo */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl blur-md opacity-40"></div>
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/30 ring-1 ring-white/10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-indigo-200" style={{ fontFamily: "'Outfit', 'Inter', sans-serif" }}>
                AI Sabha
              </h1>
              <p className="text-[11px] text-slate-400 font-medium tracking-wide mt-0.5">
                Government Scheme Intelligence
              </p>
            </div>
          </div>
          
          {/* Enhanced Status Indicator */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-lg shadow-emerald-400/50"></span>
            </span>
            <span className="text-[11px] font-semibold text-emerald-400 tracking-wide uppercase">Online</span>
          </div>
        </div>
      </header>

      {/* Chat Messages Area */}
      <main className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-3 duration-500`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Bot Avatar */}
              {msg.role === "bot" && (
                <div className="flex-shrink-0 mr-3 mt-1">
                  <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 flex items-center justify-center shadow-lg">
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" className="relative h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] sm:max-w-[75%] px-5 py-4 rounded-2xl transition-all hover:scale-[1.01] ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-indigo-600 via-indigo-600 to-indigo-700 text-white rounded-br-md shadow-xl shadow-indigo-900/30 ring-1 ring-indigo-500/20"
                    : "bg-slate-800/60 border border-slate-700/50 text-slate-200 rounded-bl-md shadow-xl backdrop-blur-sm ring-1 ring-white/5"
                }`}
              >
                {/* User Message */}
                {msg.role === "user" && (
                  <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                )}

                {/* Bot Response */}
                {msg.role === "bot" && (
                  <div className="flex flex-col space-y-3">
                    <div className="prose prose-invert prose-indigo prose-sm sm:prose-base max-w-none">
                      <ReactMarkdown
                        components={{
                          h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-4 mb-3 text-white" {...props} />,
                          h2: ({node, ...props}) => <h2 className="text-lg font-semibold mt-4 mb-2 text-white/95" {...props} />,
                          h3: ({node, ...props}) => <h3 className="text-base font-medium mt-3 mb-2 text-slate-100" {...props} />,
                          p: ({node, ...props}) => <p className="mb-3 last:mb-0 leading-relaxed text-slate-300" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc list-outside ml-5 mb-3 space-y-1.5 text-slate-300" {...props} />,
                          li: ({node, ...props}) => <li className="marker:text-indigo-400 pl-1" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-semibold text-white" {...props} />,
                          a: ({node, ...props}) => (
                            <a 
                              className="text-indigo-400 hover:text-indigo-300 transition-colors underline decoration-indigo-400/40 underline-offset-2 hover:decoration-indigo-400/60" 
                              {...props} 
                            />
                          ),
                          code: ({node, ...props}) => (
                            <code className="px-1.5 py-0.5 rounded bg-slate-900/60 text-indigo-300 text-sm font-mono border border-slate-700/50" {...props} />
                          ),
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}

                {/* Enhanced Metadata & Sources */}
                {msg.role === "bot" && (msg.sources?.length || msg.confidence) && (
                  <div className="mt-4 pt-3.5 border-t border-slate-700/40 space-y-2.5">
                    {msg.confidence && (
                      <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-700/30">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>Confidence: <strong className="text-emerald-400 font-semibold">{msg.confidence}</strong></span>
                      </div>
                    )}
                    
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                          Referenced Sources
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((s, i) => (
                            <div 
                              key={i} 
                              className="group px-3 py-1.5 bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/60 rounded-lg hover:border-indigo-500/40 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/10"
                            >
                              <div className="flex items-center gap-2 text-xs">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <div className="flex flex-col">
                                  <span className="font-semibold text-indigo-300 group-hover:text-indigo-200 transition-colors">{s.scheme}</span>
                                  <span className="text-[10px] text-slate-500 font-medium">{s.section}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* User Avatar (right side) */}
              {msg.role === "user" && (
                <div className="flex-shrink-0 ml-3 mt-1">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center shadow-lg ring-2 ring-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Enhanced Loading State */}
          {loading && (
            <div className="flex w-full justify-start items-end animate-in fade-in duration-300">
              <div className="flex-shrink-0 mr-3 mt-1">
                <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 flex items-center justify-center shadow-lg">
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 animate-pulse"></div>
                  <svg xmlns="http://www.w3.org/2000/svg" className="relative h-5 w-5 text-indigo-400 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
              </div>
              <div className="bg-slate-800/60 border border-slate-700/50 px-5 py-4 rounded-2xl rounded-bl-md flex items-center gap-3 shadow-xl backdrop-blur-sm">
                <span className="flex gap-1.5">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
                </span>
                <span className="text-sm font-medium text-slate-400 tracking-wide">Analyzing policies...</span>
              </div>
            </div>
          )}
          
          {/* Enhanced Error Message */}
          {errorMsg && (
            <div className="flex w-full justify-center animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3 p-4 text-sm text-red-400 bg-red-500/10 rounded-xl border border-red-500/30 shadow-lg max-w-2xl">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-semibold mb-1">Connection Error</p>
                  <p className="text-red-300/80">{errorMsg}</p>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} className="h-4" />
        </div>
      </main>

      {/* Enhanced Input Area */}
      <footer className="bg-slate-900/60 backdrop-blur-xl border-t border-slate-800/60 p-4 pb-6 sm:pb-4 sm:px-6 shadow-2xl shadow-black/20">
        <div className="max-w-4xl mx-auto">
          {/* Suggestion Pills (optional - can be shown when chat is empty) */}
          {messages.length === 1 && (
            <div className="mb-4 flex flex-wrap gap-2 justify-center animate-in fade-in slide-in-from-bottom-3 duration-500">
              {["PM-KISAN eligibility", "Ayushman Bharat benefits", "How to apply for schemes"].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setInput(suggestion)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-full transition-all hover:text-slate-300 hover:shadow-lg"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          
          <div className="relative">
            <div className="relative flex items-end bg-slate-800/60 border border-slate-700/60 rounded-2xl shadow-xl ring-1 ring-white/5 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500/50 transition-all">
              <textarea
                ref={textareaRef}
                className="w-full bg-transparent text-slate-100 placeholder:text-slate-500 px-5 py-4 pr-14 focus:outline-none resize-none"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about government schemes, eligibility, or application process..."
                style={{ minHeight: '56px', maxHeight: '160px' }}
                disabled={loading}
              />
              
              <button
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className={`absolute right-2 bottom-2 p-3 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  !input.trim() || loading
                    ? "bg-slate-700/50 text-slate-500 cursor-not-allowed"
                    : "bg-gradient-to-br from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-lg shadow-indigo-600/40 hover:shadow-xl hover:shadow-indigo-600/50 hover:scale-105 active:scale-95 ring-2 ring-indigo-500/20"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </div>
          </div>
          
          {/* Footer Text */}
          <div className="text-center mt-3">
            <p className="text-[10px] text-slate-500 font-medium tracking-wide">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 inline mr-1 -mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              AI Sabha can make mistakes. Verify important information with official government portals.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;