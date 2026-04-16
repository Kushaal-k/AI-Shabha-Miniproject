import { useState, type KeyboardEvent } from "react";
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
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const sendMessage = async (): Promise<void> => {
    if (!input.trim()) return;

    const userMessage: UserMessage = { role: "user", text: input };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: input }),
      });

      const data: QueryResponse = await res.json();

      const botMessage: BotMessage = {
        role: "bot",
        text: data.answer,
        sources: data.sources,
        confidence: data.confidence,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">

      {/* Header */}
      <div className="bg-white shadow p-4 text-xl font-bold text-center">
        AI Sabha
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`max-w-xl px-4 py-3 rounded-xl whitespace-pre-wrap ${
              msg.role === "user"
                ? "ml-auto bg-blue-500 text-white"
                : "mr-auto bg-white shadow"
            }`}
          >
            {/* ✅ USER */}
            {msg.role === "user" && <p>{msg.text}</p>}

            {/* ✅ BOT (Markdown rendering) */}
            {msg.role === "bot" && (
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            )}

            {/* Extra info for bot */}
            {msg.role === "bot" && (
              <>
                {msg.confidence !== undefined && (
                  <p className="text-xs text-gray-500 mt-3">
                    Confidence: {msg.confidence}
                  </p>
                )}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs font-semibold text-gray-600">Sources:</p>
                    <ul className="text-xs text-gray-500 list-disc ml-4">
                      {msg.sources.map((s, i) => (
                        <li key={i}>
                          {s.scheme} — {s.section}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        ))}

        {loading && (
          <div className="text-gray-500">Thinking...</div>
        )}

      </div>

      {/* Input */}
      <div className="p-4 bg-white flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about schemes..."
          className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          onKeyDown={handleKeyDown}
        />

        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Send
        </button>
      </div>

    </div>
  );
}

export default App;