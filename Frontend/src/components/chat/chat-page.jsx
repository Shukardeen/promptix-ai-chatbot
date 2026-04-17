import React from "react";
import { useForm } from "react-hook-form";
import {
  ChevronDown,
  LogOut,
  Menu,
  MessageSquarePlus,
  PanelLeft,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  Pencil,
  X,
  ArrowUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_MODE_KEY = "friend";

/* ─── Avatar ─────────────────────────────────────────── */
function Avatar({ role }) {
  return (
    <div
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        role === "assistant"
          ? "bg-[#cc785c] text-white"
          : "bg-[#2f2f2f] text-[#d4cfc9] border border-[#3a3a3a]"
      )}
      aria-hidden="true"
    >
      {role === "assistant" ? (
        <Sparkles className="h-3.5 w-3.5" />
      ) : (
        <span className="text-[10px]">U</span>
      )}
    </div>
  );
}

/* ─── Sidebar Item ────────────────────────────────────── */
function SidebarItem({ active, title, when, onSelect, onDelete }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group w-full rounded-lg px-3 py-2 text-left transition-colors",
        active
          ? "bg-[#2f2f2f] text-[#ece9e4]"
          : "text-[#a09890] hover:bg-[#252525] hover:text-[#d4cfc9]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-medium leading-tight">{title}</div>
          <div className="mt-0.5 text-[11px] text-[#6b6460]">{when}</div>
        </div>
        {onDelete && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Delete session"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onDelete(); }
            }}
            className="rounded p-1 text-[#6b6460] opacity-0 transition group-hover:opacity-100 hover:text-[#d4cfc9]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    </button>
  );
}

/* ─── Message ─────────────────────────────────────────── */
function Message({ role, content }) {
  return (
    <div className={cn("flex gap-3", role === "user" && "justify-end")}>
      {role === "assistant" && <Avatar role={role} />}
      <div
        className={cn(
          "max-w-[72%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed",
          role === "assistant"
            ? "bg-transparent text-[#ece9e4]"
            : "bg-[#2f2f2f] text-[#ece9e4] border border-[#3a3a3a]"
        )}
      >
        {content || (
          <span className="flex items-center gap-1 text-[#6b6460]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#cc785c] animate-pulse" />
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#cc785c] animate-pulse [animation-delay:150ms]" />
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#cc785c] animate-pulse [animation-delay:300ms]" />
          </span>
        )}
      </div>
      {role === "user" && <Avatar role={role} />}
    </div>
  );
}

/* ─── Welcome / Suggestions ───────────────────────────── */
function Suggestions() {
  const items = [
    { title: "Explain my project", desc: "Turn my idea into a clean proposal" },
    { title: "Design the chatbot UI", desc: "Sidebar + chat + composer layout" },
    { title: "Help with prompts", desc: "Create prompt templates for my bot" },
    { title: "Build a roadmap", desc: "Plan features for the next 4 weeks" },
  ];
  return (
    <div className="mx-auto w-full max-w-2xl px-4">
      <div className="mb-8 text-center">
        <div className="text-[22px] font-semibold tracking-tight text-[#ece9e4]">
          How can I help you today?
        </div>
        <div className="mt-1.5 text-[13px] text-[#7a7370]">
          Start a conversation below or pick a suggestion.
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((it) => (
          <button
            key={it.title}
            type="button"
            className="rounded-xl border border-[#2e2e2e] bg-[#1e1e1e] px-4 py-3.5 text-left transition-colors hover:border-[#3a3a3a] hover:bg-[#252525]"
          >
            <div className="text-[13px] font-medium text-[#d4cfc9]">{it.title}</div>
            <div className="mt-0.5 text-[12px] text-[#7a7370]">{it.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Main ChatPage ───────────────────────────────────── */
export function ChatPage({ user, onLogout }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  const [modes, setModes] = React.useState([]);
  const [activeModeKey, setActiveModeKey] = React.useState(DEFAULT_MODE_KEY);

  const [sessions, setSessions] = React.useState([]);
  const [selectedSessionId, setSelectedSessionId] = React.useState(null);

  const [messages, setMessages] = React.useState([]);

  const {
    register,
    handleSubmit,
    watch,
    reset: resetForm,
  } = useForm({ defaultValues: { message: "" } });
  const messageValue = watch("message");

  const [modeMenuOpen, setModeMenuOpen] = React.useState(false);
  const modeMenuRef = React.useRef(null);

  const [isSending, setIsSending] = React.useState(false);
  const [error, setError] = React.useState("");

  const hasMessages = messages.length > 0;
  const activeMode =
    modes.find((m) => m.key === activeModeKey) ?? {
      key: activeModeKey, name: activeModeKey, emoji: "", color: "", desc: "",
    };
  const activeSession = sessions.find((s) => s.sessionId === selectedSessionId) ?? null;

  const profileInitial = (() => {
    const raw = (user?.username ?? user?.email ?? "").trim();
    if (!raw) return "?";
    return raw.charAt(0).toUpperCase();
  })();

  const [isRenaming, setIsRenaming] = React.useState(false);
  const [renamingSessionId, setRenamingSessionId] = React.useState(null);

  const {
    register: registerRename,
    handleSubmit: handleSubmitRename,
    reset: resetRename,
    formState: { isSubmitting: isRenameSubmitting },
  } = useForm({ defaultValues: { title: "" } });

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (!modeMenuOpen) return;
      if (modeMenuRef.current && !modeMenuRef.current.contains(event.target)) {
        setModeMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [modeMenuOpen]);

  const formatWhen = (updatedAt) => {
    if (!updatedAt) return "";
    const d = new Date(updatedAt);
    const now = new Date();
    const diffDays = Math.floor((now - d) / (24 * 60 * 60 * 1000));
    if (diffDays <= 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  const loadMessages = async (sessionId) => {
    const res = await fetch(`/api/messages/${encodeURIComponent(sessionId)}`, { credentials: "include" });
    if (!res.ok) throw new Error((await res.text().catch(() => "")) || "Failed to load messages");
    const data = await res.json();
    setMessages((data.messages ?? []).map((m) => ({
      id: m._id ?? `${m.role}_${m.createdAt}`,
      role: m.role,
      content: m.content,
    })));
  };

  const refreshSessions = async () => {
    const res = await fetch("/api/sessions", { credentials: "include" });
    if (!res.ok) throw new Error((await res.text().catch(() => "")) || "Failed to load sessions");
    const data = await res.json();
    const list = data.sessions ?? [];
    setSessions(list);
    return list;
  };

  const createSession = async (modeKey) => {
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ mode: modeKey }),
    });
    if (!res.ok) throw new Error((await res.text().catch(() => "")) || "Failed to create session");
    const data = await res.json();
    return data.session?.sessionId ?? null;
  };

  React.useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      setError("");
      try {
        const modesRes = await fetch("/api/chat/modes", { credentials: "include" });
        if (!modesRes.ok) throw new Error((await modesRes.text().catch(() => "")) || "Failed to load modes");
        const modesData = await modesRes.json();
        const fetchedModes = modesData.modes ?? [];
        if (cancelled) return;
        setModes(fetchedModes);
        const defaultModeKey = fetchedModes.some((m) => m.key === DEFAULT_MODE_KEY)
          ? DEFAULT_MODE_KEY : fetchedModes[0]?.key ?? DEFAULT_MODE_KEY;
        setActiveModeKey(defaultModeKey);
        const list = await refreshSessions();
        if (cancelled) return;
        if (list.length > 0) {
          setSelectedSessionId(list[0].sessionId);
        } else {
          const newId = await createSession(defaultModeKey);
          if (cancelled) return;
          await refreshSessions();
          setSelectedSessionId(newId);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Failed to load chat");
      }
    }
    bootstrap();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!selectedSessionId) { setMessages([]); return; }
    let cancelled = false;
    async function run() {
      try { await loadMessages(selectedSessionId); }
      catch (err) { if (!cancelled) setError(err?.message || "Failed to load messages"); }
    }
    run();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSessionId]);

  const abortRef = React.useRef(null);

  const handleNewChat = async () => {
    setError("");
    try {
      const newId = await createSession(activeModeKey);
      setSelectedSessionId(newId);
      await refreshSessions();
    } catch (err) { setError(err?.message || "Failed to start new chat"); }
  };

  const handleDeleteSession = async (sessionIdToDelete) => {
    setError("");
    try {
      const res = await fetch(`/api/sessions/${encodeURIComponent(sessionIdToDelete)}`, {
        method: "DELETE", credentials: "include",
      });
      if (!res.ok) throw new Error((await res.text().catch(() => "")) || "Failed to delete session");
      const newList = await refreshSessions();
      if (selectedSessionId === sessionIdToDelete) setSelectedSessionId(newList[0]?.sessionId ?? null);
    } catch (err) { setError(err?.message || "Failed to delete session"); }
  };

  const handleRenameSession = async ({ title }) => {
    if (!renamingSessionId) return;
    setError("");
    try {
      const res = await fetch(`/api/sessions/${encodeURIComponent(renamingSessionId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error((await res.text().catch(() => "")) || "Failed to rename session");
      await refreshSessions();
      setIsRenaming(false);
      setRenamingSessionId(null);
    } catch (err) { setError(err?.message || "Failed to rename session"); }
  };

  const handleSend = async ({ message }) => {
    const text = message?.trim() ?? "";
    if (!text || isSending) return;
    setError("");
    setIsSending(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      let sessionId = selectedSessionId;
      if (!sessionId) {
        sessionId = await createSession(activeModeKey);
        setSelectedSessionId(sessionId);
        await refreshSessions();
      }
      const userMsgId = crypto.randomUUID?.() ?? `u_${Date.now()}`;
      const assistantMsgId = crypto.randomUUID?.() ?? `a_${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", content: text },
        { id: assistantMsgId, role: "assistant", content: "" },
      ]);
      resetForm({ message: "" });
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({ message: text, sessionId }),
      });
      if (!res.ok) throw new Error((await res.text().catch(() => "")) || "Chat request failed");
      if (!res.body) throw new Error("Streaming not supported in this browser");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedDone = false;
      while (!receivedDone) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          const dataLine = part.split("\n").find((l) => l.startsWith("data:"));
          if (!dataLine) continue;
          const jsonStr = dataLine.replace(/^data:\s*/, "").trim();
          if (!jsonStr) continue;
          let payload;
          try { payload = JSON.parse(jsonStr); } catch { continue; }
          if (payload?.text) {
            const chunkText = payload.text;
            setMessages((prev) =>
              prev.map((m) => m.id === assistantMsgId ? { ...m, content: m.content + chunkText } : m)
            );
          }
          if (payload?.done) { receivedDone = true; break; }
          if (payload?.error) throw new Error(payload.error);
        }
      }
      await loadMessages(sessionId);
      await refreshSessions();
    } catch (err) {
      if (!controller.signal.aborted) setError(err?.message || "Failed to send message");
    } finally {
      setIsSending(false);
      abortRef.current = null;
    }
  };

  React.useEffect(() => {
    return () => { abortRef.current?.abort?.(); };
  }, []);

  /* ── Keyboard: Ctrl+Enter or Enter to send ─────────── */
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(handleSend)();
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#1a1a1a] text-[#ece9e4]">

      {/* ── Mobile backdrop ───────────────────────────── */}
      {mobileSidebarOpen && (
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          aria-label="Close sidebar"
        />
      )}

      {/* ── Sidebar ───────────────────────────────────── */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full w-[260px] flex-col border-r border-[#2a2a2a] bg-[#171717] transition-transform md:static md:translate-x-0",
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-3 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#cc785c]">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-[14px] font-semibold text-[#ece9e4] tracking-tight">Promptix</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleNewChat}
              className="rounded-lg p-1.5 text-[#7a7370] transition-colors hover:bg-[#2a2a2a] hover:text-[#ece9e4]"
              title="New chat"
              aria-label="New chat"
            >
              <MessageSquarePlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="rounded-lg p-1.5 text-[#7a7370] transition-colors hover:bg-[#2a2a2a] hover:text-[#ece9e4] md:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-lg bg-[#212121] px-3 py-2">
            <Search className="h-3.5 w-3.5 text-[#5a5552] shrink-0" />
            <input
              className="w-full bg-transparent text-[13px] text-[#d4cfc9] placeholder:text-[#5a5552] outline-none"
              placeholder="Search chats…"
              readOnly
            />
          </div>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto px-2 py-1">
          <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#4a4744]">
            Recent
          </div>
          <div className="space-y-0.5">
            {sessions.map((s) => (
              <SidebarItem
                key={s.sessionId}
                active={s.sessionId === selectedSessionId}
                title={s.title}
                when={formatWhen(s.updatedAt)}
                onSelect={() => { setSelectedSessionId(s.sessionId); setMobileSidebarOpen(false); }}
                onDelete={() => handleDeleteSession(s.sessionId)}
              />
            ))}
          </div>
        </div>

        {/* User footer */}
        <div className="border-t border-[#2a2a2a] p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2f2f2f] border border-[#3a3a3a] text-[11px] font-semibold text-[#d4cfc9]">
              {profileInitial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-[#d4cfc9]">
                {user?.username ?? "Student"}
              </div>
              <div className="truncate text-[11px] text-[#5a5552]">{user?.email ?? ""}</div>
            </div>
            <button
              type="button"
              onClick={() => onLogout?.()}
              className="rounded-lg p-1.5 text-[#5a5552] transition-colors hover:bg-[#2a2a2a] hover:text-[#d4cfc9]"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main ──────────────────────────────────────── */}
      <main className="flex min-w-0 flex-1 flex-col">

        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-[#2a2a2a] px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-lg p-1.5 text-[#7a7370] transition-colors hover:bg-[#252525] hover:text-[#ece9e4] md:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Mode selector */}
            <button
              type="button"
              onClick={() => setModeMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-lg border border-[#2e2e2e] bg-[#212121] px-3 py-1.5 text-[13px] text-[#d4cfc9] transition-colors hover:border-[#3a3a3a] hover:bg-[#252525]"
            >
              <span>{activeMode.emoji ? `${activeMode.emoji} ${activeMode.name}` : activeMode.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#5a5552]" />
            </button>

            {/* Session title */}
            {activeSession && !isRenaming && (
              <div className="hidden items-center gap-1.5 sm:flex">
                <span className="max-w-[200px] truncate text-[13px] text-[#7a7370]">
                  {activeSession.title}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsRenaming(true);
                    setRenamingSessionId(activeSession.sessionId);
                    resetRename({ title: activeSession.title ?? "" });
                  }}
                  className="rounded p-1 text-[#4a4744] transition-colors hover:text-[#7a7370]"
                  aria-label="Rename chat"
                  title="Rename chat"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Rename inline form */}
            {isRenaming && renamingSessionId && (
              <form
                onSubmit={handleSubmitRename(handleRenameSession)}
                className="flex items-center gap-2 rounded-lg border border-[#2e2e2e] bg-[#212121] px-3 py-1.5"
              >
                <input
                  autoFocus
                  {...registerRename("title")}
                  placeholder="Chat title"
                  className="min-w-0 w-40 bg-transparent text-[13px] text-[#d4cfc9] placeholder:text-[#5a5552] outline-none"
                />
                <button
                  type="submit"
                  disabled={isRenameSubmitting}
                  className="text-[12px] font-medium text-[#cc785c] hover:text-[#d98b6c] disabled:opacity-50"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => { setIsRenaming(false); setRenamingSessionId(null); }}
                  className="text-[12px] text-[#5a5552] hover:text-[#7a7370]"
                >
                  Cancel
                </button>
              </form>
            )}
          </div>

          {/* Profile avatar */}
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2f2f2f] border border-[#3a3a3a] text-[11px] font-semibold text-[#d4cfc9]"
            aria-label="Profile"
          >
            {profileInitial}
          </div>
        </header>

        {/* Mode dropdown (absolute) */}
        {modeMenuOpen && (
          <div
            ref={modeMenuRef}
            className="absolute left-4 top-14 z-40 w-56 rounded-xl border border-[#2e2e2e] bg-[#1c1c1c] py-1 shadow-2xl md:left-[280px]"
          >
            {modes.map((mode) => (
              <button
                key={mode.key}
                type="button"
                onClick={() => { setActiveModeKey(mode.key); setModeMenuOpen(false); }}
                className={cn(
                  "flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors",
                  mode.key === activeModeKey
                    ? "bg-[#2a2a2a]"
                    : "hover:bg-[#222222]"
                )}
              >
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#cc785c]" />
                <span>
                  <span className="block text-[13px] font-medium text-[#ece9e4]">
                    {mode.emoji ? `${mode.emoji} ${mode.name}` : mode.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#6b6460]">{mode.desc}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Messages area */}
        <section className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
          {!hasMessages ? (
            <div className="flex h-full items-center justify-center">
              <Suggestions />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-2xl space-y-6">
              {/* Mode badge */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2e2e2e] bg-[#1e1e1e] px-2.5 py-1 text-[11px] text-[#7a7370]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#cc785c]" />
                  {activeMode.emoji ? `${activeMode.emoji} ${activeMode.name}` : activeMode.name}
                </span>
                {activeMode.desc && (
                  <span className="text-[11px] text-[#4a4744]">{activeMode.desc}</span>
                )}
              </div>
              {messages.map((m) => (
                <Message key={m.id} role={m.role} content={m.content} />
              ))}
            </div>
          )}
        </section>

        {/* Composer */}
        <footer className="border-t border-[#2a2a2a] px-4 py-4 md:px-6">
          <div className="mx-auto w-full max-w-2xl">
            <form
              onSubmit={handleSubmit(handleSend)}
              className="rounded-2xl border border-[#2e2e2e] bg-[#1e1e1e] px-4 py-3"
            >
              {/* Mode row */}
              <div ref={modeMenuRef} className="mb-2 flex items-center gap-2">
                <span className="text-[11px] text-[#4a4744] uppercase tracking-wide">Mode</span>
                <button
                  type="button"
                  onClick={() => setModeMenuOpen((o) => !o)}
                  className="flex items-center gap-1 rounded-full border border-[#2e2e2e] bg-[#252525] px-2.5 py-0.5 text-[11px] text-[#a09890] transition-colors hover:border-[#3a3a3a] hover:text-[#d4cfc9]"
                >
                  <span className="truncate max-w-28">
                    {activeMode.emoji ? `${activeMode.emoji} ${activeMode.name}` : activeMode.name}
                  </span>
                  <ChevronDown className="h-2.5 w-2.5" />
                </button>
              </div>

              {/* Textarea + actions */}
              <div className="flex items-end gap-3">
                <textarea
                  rows={1}
                  {...register("message")}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Promptix…"
                  className="max-h-36 min-h-10 flex-1 resize-none bg-transparent text-[14px] text-[#ece9e4] placeholder:text-[#4a4744] outline-none leading-relaxed"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2e2e2e] text-[#5a5552] transition-colors hover:border-[#3a3a3a] hover:text-[#a09890]"
                    aria-label="Attach"
                    title="Attach file"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="submit"
                    disabled={isSending || !messageValue?.trim()?.length}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                      messageValue?.trim()?.length
                        ? "bg-[#cc785c] text-white hover:bg-[#b86b51]"
                        : "bg-[#252525] text-[#4a4744]",
                      "disabled:cursor-not-allowed disabled:opacity-60"
                    )}
                    aria-label="Send"
                    title="Send"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </form>

            {/* Status line */}
            <div className="mt-2 text-center text-[11px] text-[#4a4744]">
              {error ? (
                <span className="text-red-400">{error}</span>
              ) : isSending ? (
                "Generating…"
              ) : (
                "Enter to send · Shift+Enter for new line"
              )}
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
