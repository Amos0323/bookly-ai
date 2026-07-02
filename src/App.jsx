import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Search,
  Send,
  Settings2,
  Sparkles,
  UserRound,
  X
} from "lucide-react";

const conversations = [
  { name: "Naledi Mokoena", preview: "14:30 works for me.", time: "10:42", unread: 2, active: true },
  { name: "Sipho Dlamini", preview: "Do you have anything for Saturday?", time: "10:21", unread: 1 },
  { name: "Lerato Khumalo", preview: "Thanks, see you then!", time: "09:48" },
  { name: "Jason Peters", preview: "Is Saturday morning available?", time: "09:15" },
  { name: "Nomsa Zulu", preview: "Okay, please confirm.", time: "Yesterday" },
  { name: "Thabo Khoza", preview: "What are your opening times?", time: "Yesterday" }
];

const initialMessages = [
  { id: 1, role: "user", text: "Hi, I’d like to book a haircut on Friday afternoon please.", time: "10:41" },
  {
    id: 2,
    role: "assistant",
    text: "Sure, I can help with that. Friday afternoon availability: 13:00, 14:30, 15:30 or 16:30. Which time works best?",
    time: "10:41"
  },
  { id: 3, role: "user", text: "14:30 works for me.", time: "10:42" },
  {
    id: 4,
    role: "assistant",
    text: "Great — 14:30 is reserved. Please confirm your name and mobile number to complete the booking.",
    time: "10:42"
  }
];

const schedule = [
  { time: "10:00", label: "Sipho Dlamini", meta: "10:00–11:00", tone: "booked" },
  { time: "12:00", label: "Lerato Khumalo", meta: "12:00–13:00", tone: "booked" },
  { time: "13:00", label: "Available", meta: "13:00–13:45", tone: "available" },
  { time: "14:30", label: "Selected", meta: "14:30–15:15", tone: "selected" },
  { time: "15:30", label: "Available", meta: "15:30–16:15", tone: "available" },
  { time: "16:30", label: "Available", meta: "16:30–17:15", tone: "available" }
];

function Avatar({ name }) {
  return <span className="avatar" aria-hidden="true">{name.split(" ").map((part) => part[0]).join("")}</span>;
}

function ConversationList() {
  return (
    <aside className="conversation-panel">
      <div className="panel-title">
        <h2>Conversations</h2>
        <button className="icon-button" aria-label="Search conversations"><Search size={17} /></button>
      </div>
      <label className="search-field">
        <Search size={15} />
        <input aria-label="Search conversations" placeholder="Search conversations..." />
      </label>
      <div className="conversation-list">
        {conversations.map((conversation) => (
          <button className={`conversation ${conversation.active ? "active" : ""}`} key={conversation.name}>
            <Avatar name={conversation.name} />
            <span className="conversation-copy">
              <strong>{conversation.name}</strong>
              <small>{conversation.preview}</small>
            </span>
            <span className="conversation-meta">
              <time>{conversation.time}</time>
              {conversation.unread ? <b>{conversation.unread}</b> : null}
            </span>
          </button>
        ))}
      </div>
      <div className="list-footer">
        <span className="selected">Open <b>2</b></span>
        <span>Closed <b>18</b></span>
      </div>
    </aside>
  );
}

function MessageBubble({ message }) {
  return (
    <div className={`message-row ${message.role}`}>
      {message.role === "assistant" ? <span className="ai-mark"><Sparkles size={13} /></span> : null}
      <div className="message-bubble">
        <p>{message.text}</p>
        <small>{message.time} {message.role === "assistant" ? "✓✓" : ""}</small>
      </div>
    </div>
  );
}

function ChatPanel({ messages, input, setInput, onSend, loading, onOpenBookings }) {
  const feedRef = useRef(null);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function submit(event) {
    event.preventDefault();
    onSend();
  }

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <div>
          <strong>Naledi Mokoena</strong>
          <span><span className="online-dot" /> online · +27 71 123 4567</span>
        </div>
        <button className="icon-button" aria-label="Conversation options"><MoreVertical size={18} /></button>
      </header>
      <div className="message-feed" ref={feedRef} aria-live="polite">
        <div className="day-label">Today</div>
        {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
        {loading ? (
          <div className="typing">
            <span /><span /><span />
          </div>
        ) : null}
      </div>
      <form className="composer" onSubmit={submit}>
        <button type="button" className="icon-button" aria-label="Attach file"><Paperclip size={18} /></button>
        <input
          aria-label="Message"
          placeholder="Type a message..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">
          <Send size={18} />
        </button>
      </form>
      <div className="chat-actions">
        <button className="secondary-button" onClick={() => setInput("Can I book a haircut on Friday at 15:30?")}>
          <Sparkles size={16} /> Test message
        </button>
        <button className="primary-button" onClick={onOpenBookings}>
          <CalendarDays size={16} /> Open bookings
        </button>
      </div>
    </section>
  );
}

function AvailabilityPanel({ selectedSlot, setSelectedSlot }) {
  return (
    <aside className="availability-panel">
      <div className="panel-title">
        <h2>Availability</h2>
        <CalendarDays size={17} />
      </div>
      <div className="date-switcher">
        <button aria-label="Previous day">‹</button>
        <strong>Friday, 04 July</strong>
        <button aria-label="Next day">›</button>
      </div>
      <div className="schedule">
        {schedule.map((item) => {
          const isSelected = selectedSlot === item.time;
          const tone = isSelected ? "selected" : item.tone === "selected" ? "available" : item.tone;
          return (
            <button
              key={item.time}
              className={`schedule-row ${tone} ${isSelected ? "active" : ""}`}
              onClick={() => item.tone !== "booked" && setSelectedSlot(item.time)}
              disabled={item.tone === "booked"}
            >
              <time>{item.time}</time>
              <span>
                <strong>{isSelected ? "Selected" : item.tone === "selected" ? "Available" : item.label}</strong>
                <small>{item.meta}</small>
              </span>
              {isSelected ? <Check size={15} /> : <ChevronRight size={15} />}
            </button>
          );
        })}
      </div>
      <div className="booking-fields">
        <label>
          Service duration
          <select defaultValue="45"><option value="45">45 minutes</option><option value="60">60 minutes</option></select>
        </label>
        <label>
          Staff
          <select defaultValue="Sello"><option>Sello</option><option>Any available</option></select>
        </label>
      </div>
      <button className="primary-button save-booking"><Check size={16} /> Save booking</button>
    </aside>
  );
}

function BookingDrawer({ onClose, selectedSlot }) {
  return (
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <aside className="booking-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-heading">
          <div>
            <small>BOOKING PREVIEW</small>
            <h2>Naledi Mokoena</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close bookings"><X size={20} /></button>
        </div>
        <div className="booking-summary">
          <CalendarDays size={22} />
          <div><span>Friday, 04 July 2026</span><strong>{selectedSlot}</strong></div>
        </div>
        <dl>
          <div><dt>Service</dt><dd>Haircut</dd></div>
          <div><dt>Duration</dt><dd>45 minutes</dd></div>
          <div><dt>Staff</dt><dd>Sello</dd></div>
          <div><dt>Status</dt><dd className="status-confirmed">Reserved</dd></div>
        </dl>
        <button className="primary-button full"><Check size={16} /> Confirm booking</button>
      </aside>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("14:30");
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState({ ai: false, label: "Checking connection" });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((response) => response.json())
      .then((data) => active && setHealth({ ai: data.ai, label: data.ai ? "OpenAI connected" : "Demo mode" }))
      .catch(() => active && setHealth({ ai: false, label: "API offline" }));
    return () => { active = false; };
  }, []);

  function chooseSlot(slot) {
    setSelectedSlot(slot);
    setInput(`${slot} works for me.`);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { id: Date.now(), role: "user", text, time: "now" };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to generate a reply.");
      if (data.source !== "openai") setHealth({ ai: false, label: "Demo fallback" });
      if (data.requestedSlot) setSelectedSlot(data.requestedSlot);
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: data.reply, time: data.source === "openai" ? "AI · now" : "Demo · now" }
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: "I’m having trouble connecting. Please try again in a moment.", time: "now" }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Bookly AI home">
          <span className="brand-icon"><MessageCircle size={23} /><Clock3 size={11} /></span>
          <span><strong>Bookly</strong> AI<small>WhatsApp AI Booking Assistant</small></span>
        </a>
        <div className="business-name">Sello’s Barber Studio</div>
        <div className={`connection ${health.ai ? "live" : ""}`}>
          <span /> {health.label}
        </div>
        <button className="icon-button settings" aria-label="Settings"><Settings2 size={19} /></button>
      </header>
      <main className="workspace" id="top">
        <ConversationList />
        <ChatPanel
          messages={messages}
          input={input}
          setInput={setInput}
          onSend={sendMessage}
          loading={loading}
          onOpenBookings={() => setDrawerOpen(true)}
        />
        <AvailabilityPanel selectedSlot={selectedSlot} setSelectedSlot={chooseSlot} />
      </main>
      <footer className="mobile-status">
        <span><UserRound size={15} /> Naledi Mokoena</span>
        <span><Clock3 size={15} /> {selectedSlot}</span>
      </footer>
      {drawerOpen ? <BookingDrawer onClose={() => setDrawerOpen(false)} selectedSlot={selectedSlot} /> : null}
    </div>
  );
}
