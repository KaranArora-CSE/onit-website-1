import { useState } from "react";
import { MessageSquare, X, Send, Bot } from "lucide-react";
import { api } from "../api";

export function ChatbotWidget({ onOpenBooking }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Namaste! I'm ONIT AI Assistant. Ask me about services, check PIN code availability (e.g. 201014), or track a Ticket ID (e.g. ONIT-2026-1001).",
    },
  ]);

  async function sendMessage(textOverride) {
    const text = (textOverride ?? input).trim();
    if (!text) return;
    setMessages((prev) => [...prev, { sender: "user", text }]);
    if (!textOverride) setInput("");
    setLoading(true);
    try {
      const res = await api.chat(text);
      setMessages((prev) => [...prev, { sender: "bot", text: res.reply, action: res.action }]);
    } catch {
      setMessages((prev) => [...prev, { sender: "bot", text: "Sorry, I couldn't reach the server right now." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="chatbot-fab"
        onClick={() => setOpen(!open)}
        aria-label="Open ONIT AI Chatbot"
      >
        {open ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {open && (
        <div className="chatbot-window">
          <div className="chatbot-head">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Bot size={20} color="#2dd4bf" />
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>ONIT AI Assistant</div>
                <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Connected to Live Booking DB</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", color: "#cbd5e1" }}
            >
              <X size={18} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-msg ${m.sender === "bot" ? "chat-bot" : "chat-user"}`}>
                <div>{m.text}</div>
                {m.action === "open_booking" && (
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => { setOpen(false); onOpenBooking(); }}
                  >
                    Open Booking Form
                  </button>
                )}
              </div>
            ))}
            {loading && <div className="chat-msg chat-bot">Checking ONIT database...</div>}
          </div>

          <div style={{ padding: "6px 10px", display: "flex", gap: 6, flexWrap: "wrap", background: "#fff", borderTop: "1px solid var(--border)" }}>
            {["Check PIN 201014", "Track ONIT-2026-1001", "List services"].map((q) => (
              <button
                key={q}
                type="button"
                className="btn btn-outline btn-sm"
                style={{ fontSize: "0.72rem", padding: "4px 8px" }}
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            className="chatbot-input"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              placeholder="Ask about services, PIN, or ticket..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" type="submit">
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
