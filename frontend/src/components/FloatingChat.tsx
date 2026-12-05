import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, ChevronDown } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";

interface Message {
  id: number;
  from: "bot" | "user";
  text: string;
}

const BOT_MESSAGES: Message[] = [
  {
    id: 1,
    from: "bot",
    text: "Hi! 👋 Welcome to RR Express. How can we help with your delivery today?",
  },
  {
    id: 2,
    from: "bot",
    text: "Ask us about our courier services, shipping rates, or tracking — or send a message and we'll get back to you shortly.",
  },
];

const QUICK_REPLIES = [
  "Domestic Courier",
  "International Shipping",
  "Truck Services",
  "Get a Quote",
];

export default function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(BOT_MESSAGES);
  const [input, setInput] = useState("");
  const [sent, setSent] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { settings } = useSiteSettings();

  const whatsappNumber = (settings.company_whatsapp || "").replace(/\D/g, "");

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now(), from: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSent(true);

    setTimeout(() => {
      const reply: Message = {
        id: Date.now() + 1,
        from: "bot",
        text: whatsappNumber
          ? "Thanks! Our team will reach out shortly. You can also chat with us directly on WhatsApp for faster response. 💬"
          : "Thanks for your message! Our team will get back to you as soon as possible.",
      };
      setMessages((prev) => [...prev, reply]);
    }, 800);
  };

  const handleQuickReply = (text: string) => {
    sendMessage(text);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div className="w-80 rounded-2xl shadow-2xl border border-hairline bg-white flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-navy to-navy-container px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              </div>
              <div>
                <p className="text-white font-semibold text-sm">RR Express</p>
                <p className="text-white/70 text-xs">Typically replies instantly</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-64 bg-periwinkle">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.from === "user"
                      ? "bg-navy text-white rounded-br-sm"
                      : "bg-white text-ink border border-hairline-variant rounded-bl-sm shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Quick replies */}
            {!sent && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_REPLIES.map((r) => (
                  <button
                    key={r}
                    onClick={() => handleQuickReply(r)}
                    className="px-3 py-1 rounded-full border border-navy/20 text-navy text-xs hover:bg-white transition-colors"
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* WhatsApp CTA */}
          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber}?text=Hi%20RR%20Express%2C%20I%27d%20like%20to%20know%20more%20about%20your%20services.`}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-4 my-2 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium py-2 rounded-xl transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Continue on WhatsApp
            </a>
          )}

          {/* Input */}
          <div className="px-4 pb-4 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              placeholder="Type a message…"
              className="flex-1 text-sm border border-hairline-variant rounded-xl px-3 py-2 outline-none focus:border-navy transition-colors"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              className="w-9 h-9 rounded-xl bg-navy hover:bg-express disabled:bg-hairline-variant flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-navy to-navy-container shadow-lg shadow-navy/30 hover:shadow-navy/50 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
      >
        {open ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <MessageCircle className="w-6 h-6 text-white" />
        )}
      </button>
    </div>
  );
}
