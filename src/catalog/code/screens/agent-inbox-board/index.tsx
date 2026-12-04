"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import "./index.css";

/*
 * Agent / Inbox Board — every background task your agents work on, as a board:
 * Needs you (waiting + failed), Running, Done (done + stopped). Cards open on the
 * right to approve, retry or open; the card shows its new state in place, then
 * glides to its new column (FLIP). Same clean style as the Agent Inbox component.
 */

export type InboxBoardStatus = "waiting" | "failed" | "running" | "done" | "stopped";
export type InboxBoardStep = { label: string; time?: string };
export type InboxBoardTask = { id: string; title: string; description?: string; agent: string; status: InboxBoardStatus; startedAt?: number; elapsed?: number; sources?: number; tools?: number; steps?: InboxBoardStep[] };
export type InboxBoardAgent = { id: string; name: string; color?: string };
export type InboxBoardView = "board" | "list";
export type AgentInboxBoardProps = {
  tasks?: InboxBoardTask[];
  agents?: InboxBoardAgent[];
  defaultView?: InboxBoardView;
  defaultOpen?: string | null;
  onApprove?: (task: InboxBoardTask) => void;
  onReject?: (task: InboxBoardTask) => void;
  onRetry?: (task: InboxBoardTask) => void;
  onOpen?: (task: InboxBoardTask) => void;
  onCreate?: (task: { title: string; agent: string }) => void;
  onNavigate?: (label: string) => void;
  loading?: boolean;
  empty?: boolean;
  className?: string;
};

type LaneId = "needs" | "running" | "done";
const LANES: { id: LaneId; label: string }[] = [
  { id: "needs", label: "Needs you" },
  { id: "running", label: "Running" },
  { id: "done", label: "Done" },
];
const TABS: { id: LaneId | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "needs", label: "Needs you" },
  { id: "running", label: "Running" },
  { id: "done", label: "Done" },
];
const NAV: [string[], string][] = [
  [["M3.5 4.5h9v6.5h-5l-2.5 2.5v-2.5h-1.5z"], "Thread"],
  [["M3.5 10V6l1.5-2.5h6L12.5 6v4z", "M3.5 8.5h3l.7 1.2h1.6l.7-1.2h3"], "Inbox"],
  [["M3.2 4.4l.9.9 1.6-1.6", "M3.2 8.6l.9.9 1.6-1.6", "M8.3 4.3h4.4", "M8.3 8.5h4.4", "M8.3 12.3h4.4"], "Tasks"],
  [["M5.2 5.2h5.6v5.6H5.2z", "M7 3v2.2M9 3v2.2M7 10.8V13M9 10.8V13M3 7h2.2M3 9h2.2M10.8 7H13M10.8 9H13"], "Memory"],
  [["M3.5 5.5h9V13h-9z", "M3.5 7.8h9", "M5.7 3.5v2M10.3 3.5v2"], "Schedules"],
  [["M2.5 9h2.7l1.6-5 2.4 8 1.6-3h2.7"], "Activity"],
  [["M13 9A5 5 0 1 0 8 13.4", "M8 8l2.6-2.6"], "Usage"],
  [["M8 2.8l4.2 1.6v3.1c0 2.5-1.7 4.4-4.2 5.7-2.5-1.3-4.2-3.2-4.2-5.7V4.4z"], "Permissions"],
  [["M8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z", "M8 2.6v1.8M8 11.6v1.8M3.7 5l1.5.9M10.8 10.1l1.5.9M3.7 11l1.5-.9M10.8 5.9l1.5-.9"], "Settings"],
];

const now = Date.now();
const minute = 60_000;
const sampleAgents: InboxBoardAgent[] = [
  { id: "builder", name: "Builder", color: "#0190fe" },
  { id: "writer", name: "Writer", color: "#ee3e9e" },
  { id: "ops", name: "Ops", color: "#13b3a0" },
  { id: "support", name: "Support", color: "#83878f" },
  { id: "reviewer", name: "Reviewer", color: "#a651f0" },
];
const sampleTasks: InboxBoardTask[] = [
  { id: "migrate", title: "Migrate the users table", description: "Split users into accounts and profiles on Postgres 17. The dry run on staging passed with no errors.", agent: "builder", status: "waiting", startedAt: now - 9 * minute, tools: 14, sources: 6, steps: [{ label: "Read the schema and 14 migrations", time: "8m ago" }, { label: "Wrote migration 0042_split_users", time: "6m ago" }, { label: "Dry run on staging – no errors", time: "4m ago" }, { label: "Wants to run it on production", time: "just now" }] },
  { id: "reply-northwind", title: "Reply to the Northwind renewal", description: "Read the contract and the last three emails, then drafted a reply that raises the price by 8%.", agent: "writer", status: "waiting", startedAt: now - 22 * minute, tools: 3, sources: 4, steps: [{ label: "Read the contract and last emails", time: "20m ago" }, { label: "Drafted the reply", time: "18m ago" }, { label: "Wants to send it to Priya Shah", time: "16m ago" }] },
  { id: "invoice-lumen", title: "Invoice the November overage", description: "Pulled the usage report, built invoice INV-2211 for €214.80 and addressed it to Lumen Studio.", agent: "ops", status: "waiting", startedAt: now - 64 * minute, tools: 9, sources: 3, steps: [{ label: "Pulled the usage report", time: "1h ago" }, { label: "Built the invoice", time: "55m ago" }, { label: "Wants to email it to Lumen Studio", time: "51m ago" }] },
  { id: "webhooks", title: "Retry the failed billing webhooks", description: "Found 37 webhooks that failed last night and is replaying them one by one.", agent: "builder", status: "running", startedAt: now - 7 * minute, tools: 22, sources: 2, steps: [{ label: "Found 37 failed webhooks", time: "6m ago" }, { label: "Replayed 21 with success", time: "3m ago" }, { label: "Replaying the rest", time: "just now" }] },
  { id: "tickets", title: "Tag this week's support tickets", description: "Reading 128 new tickets and tagging them by theme so the weekly digest can group them.", agent: "support", status: "running", startedAt: now - 41 * minute, tools: 11, sources: 128, steps: [{ label: "Read 128 new tickets", time: "38m ago" }, { label: "Tagged 96 tickets", time: "12m ago" }, { label: "Reading the rest", time: "just now" }] },
  { id: "release-notes", title: "Draft the week 46 release notes", description: "Collected the merged pull requests and is writing the highlights.", agent: "writer", status: "running", startedAt: now - 12 * minute, tools: 6, sources: 31, steps: [{ label: "Collected 31 merged pull requests", time: "9m ago" }, { label: "Writing the highlights", time: "just now" }] },
  { id: "crm", title: "Clean up CRM contacts", description: "Matched 1,312 likely duplicates, then the merge hit the HubSpot API rate limit.", agent: "ops", status: "failed", startedAt: now - 3 * 60 * minute, elapsed: 161_000, tools: 6, sources: 18, steps: [{ label: "Loaded 18,240 contacts", time: "2h ago" }, { label: "Matched 1,312 duplicates", time: "40m ago" }, { label: "Merged 240, then rate-limited", time: "26m ago" }] },
  { id: "staging", title: "Sync the staging deploy", description: "Ran the deploy script, but migration 0041 conflicts with the users table.", agent: "builder", status: "failed", startedAt: now - 3 * 60 * minute, elapsed: 48_000, tools: 4, steps: [{ label: "Pulled the latest main", time: "3h ago" }, { label: "Ran the deploy script", time: "3h ago" }, { label: "Migration 0041 failed", time: "3h ago" }] },
  { id: "staging-link", title: "Post the staging link in #platform", description: "Found the latest staging URL and posted it.", agent: "reviewer", status: "done", elapsed: 210_000, tools: 2, steps: [{ label: "Found the latest staging URL", time: "1h ago" }, { label: "Posted it in #platform", time: "1h ago" }] },
  { id: "refund", title: "Refund Hannah Kim €38", description: "Charged twice on November 18. Refund issued to the original card.", agent: "ops", status: "done", elapsed: 41_000, tools: 5, steps: [{ label: "Found the duplicate charge", time: "2h ago" }, { label: "Issued the refund", time: "2h ago" }] },
  { id: "reminder", title: "Send the invoice reminder to Lumen Studio", description: "Drafted the reminder, but you stopped the run before it went out.", agent: "writer", status: "stopped", startedAt: now - 29 * 60 * minute, elapsed: 8_000, tools: 1, steps: [{ label: "Drafted the reminder", time: "yesterday" }, { label: "You stopped the run", time: "yesterday" }] },
];

const STATUS_WORD: Record<InboxBoardStatus, string> = { waiting: "Waiting for you", running: "Running", done: "Done", failed: "Failed", stopped: "Stopped" };
const laneOf = (status: InboxBoardStatus): LaneId => (status === "waiting" || status === "failed" ? "needs" : status === "running" ? "running" : "done");
const isLive = (status: InboxBoardStatus) => status === "running" || status === "waiting";
const pad = (value: number) => String(value).padStart(2, "0");
const formatDuration = (value: number) => { const seconds = Math.max(0, Math.floor(value / 1000)); if (seconds < 60) return `${seconds}s`; const minutes = Math.floor(seconds / 60); if (minutes < 60) return `${minutes}m ${pad(seconds % 60)}s`; const hours = Math.floor(minutes / 60); return hours < 24 ? `${hours}h ${pad(minutes % 60)}m` : `${Math.floor(hours / 24)}d ${hours % 24}h`; };
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const EASE = "cubic-bezier(0.32, 0.72, 0.24, 1)";
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Spark() { return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.2c.4 2.9 1.9 4.4 4.8 4.8-2.9.4-4.4 1.9-4.8 4.8C6.6 7.9 5.1 6.4 2.2 6 5.1 5.6 6.6 4.1 7 1.2Z" fill="currentColor" /><circle cx="11.6" cy="11.4" r="1.1" fill="currentColor" opacity="0.55" /></svg>; }
function StateIcon({ status }: { status: InboxBoardStatus }) {
  return <span className="aib-state-icon" data-status={status} aria-hidden="true">
    {status === "running" && <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.6" /><path d="M6 1.4a4.6 4.6 0 0 1 4.6 4.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>}
    {status === "waiting" && <svg width="12" height="12" viewBox="0 0 12 12"><path d="M6 1.6 11 10.2H1L6 1.6Z" fill="currentColor" /></svg>}
    {status === "done" && <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="3.4" fill="currentColor" /></svg>}
    {status === "stopped" && <svg width="12" height="12" viewBox="0 0 12 12"><rect x="2.4" y="2.4" width="7.2" height="7.2" rx="1.6" fill="currentColor" /></svg>}
    {status === "failed" && <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.8" fill="currentColor" /><path d="M6 3.6v2.8M6 8.3v.1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>}
  </span>;
}
function MetaIcon({ kind }: { kind: "tools" | "sources" }) {
  return kind === "tools"
    ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M7.6 1.6a2.6 2.6 0 0 0-2.4 3.5L1.7 8.6a1.1 1.1 0 0 0 1.6 1.6l3.5-3.5a2.6 2.6 0 0 0 3.5-2.4l-1.5 1.1-1.5-.4-.4-1.5 1.1-1.5c-.1 0-.3-.4-.4-.4Z" {...ICON} strokeWidth={1.2} /></svg>
    : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="5.2" cy="5.2" r="3.3" {...ICON} strokeWidth={1.2} /><path d="m7.7 7.7 2.6 2.6" {...ICON} strokeWidth={1.2} /></svg>;
}
function ViewIcon({ mode }: { mode: InboxBoardView }) {
  return mode === "board"
    ? <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><rect x="1.8" y="2.2" width="3.2" height="9.6" rx="1" {...ICON} strokeWidth={1.2} /><rect x="8.9" y="2.2" width="3.2" height="6.4" rx="1" {...ICON} strokeWidth={1.2} /></svg>
    : <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.2 3.6h9.6M2.2 7h9.6M2.2 10.4h9.6" {...ICON} strokeWidth={1.2} /></svg>;
}
function Mark({ agent, big }: { agent?: InboxBoardAgent; big?: boolean }) {
  if (!agent) return null;
  return <span className={big ? "aib-mark big" : "aib-mark"} style={{ background: agent.color ?? "#83878f" }} aria-hidden="true">{agent.name.slice(0, 1)}</span>;
}

export default function AgentInboxBoard({ tasks = sampleTasks, agents = sampleAgents, defaultView = "board", defaultOpen = "migrate", onApprove, onReject, onRetry, onOpen, onCreate, onNavigate, loading = false, empty = false, className = "" }: AgentInboxBoardProps) {
  const [view, setView] = useState<InboxBoardView>(defaultView);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const [agentFilter, setAgentFilter] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [composer, setComposer] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftAgent, setDraftAgent] = useState(agents[0]?.id ?? "");
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [overrides, setOverrides] = useState<Record<string, Partial<InboxBoardTask>>>({});
  const [created, setCreated] = useState<InboxBoardTask[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const items = useMemo(() => (empty ? [] : [...tasks, ...created]).map(task => ({ ...task, ...overrides[task.id] })), [tasks, created, overrides, empty]);
  const agentOf = (id: string) => agents.find(agent => agent.id === id);
  const live = items.some(task => isLive(task.status));
  const [clock, setClock] = useState(now);
  useEffect(() => { if (!live) return; const timer = setInterval(() => setClock(Date.now()), 1000); return () => clearInterval(timer); }, [live]);
  const since = (task: (typeof items)[number]) => (isLive(task.status) && typeof task.startedAt === "number" ? formatDuration(clock - task.startedAt) : undefined);

  // Show the new status in place before the card travels to its new column.
  const [placed, setPlaced] = useState<Record<string, LaneId>>(() => Object.fromEntries(items.map(task => [task.id, laneOf(task.status)])));
  const signature = items.map(task => `${task.id}:${laneOf(task.status)}`).join("|");
  useEffect(() => {
    if (!items.some(task => placed[task.id] !== laneOf(task.status))) return;
    const id = window.setTimeout(() => setPlaced(Object.fromEntries(items.map(task => [task.id, laneOf(task.status)]))), reducedMotion() ? 0 : 900);
    return () => window.clearTimeout(id);
  }, [signature]); // eslint-disable-line react-hooks/exhaustive-deps
  const laneFor = (task: (typeof items)[number]) => placed[task.id] ?? laneOf(task.status);

  // FLIP — the card glides from its old column to its new one.
  const cards = useRef(new Map<string, HTMLLIElement>());
  const before = useRef(new Map<string, DOMRect>());
  const flipSignature = signature + view;
  const lastSignature = useRef(flipSignature);
  /* eslint-disable react-hooks/refs -- FLIP reads the previous layout during render, before React mutates the DOM */
  if (root.current && lastSignature.current !== flipSignature) before.current = new Map([...cards.current].map(([id, node]) => [id, node.getBoundingClientRect()]));
  /* eslint-enable react-hooks/refs */
  useLayoutEffect(() => {
    if (lastSignature.current === flipSignature) return;
    lastSignature.current = flipSignature;
    if (reducedMotion()) return;
    for (const [id, node] of cards.current) {
      const previous = before.current.get(id);
      if (!previous) { node.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: EASE }); continue; }
      const next = node.getBoundingClientRect();
      const dx = previous.left - next.left, dy = previous.top - next.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      node.animate([{ transform: `translate(${dx}px, ${dy}px)`, zIndex: 2 }, { transform: "none", zIndex: 2 }], { duration: 560, easing: EASE });
    }
  }, [flipSignature]);

  const visible = items.filter(task => (tab === "all" || laneFor(task) === tab) && (!agentFilter || task.agent === agentFilter));
  const apply = (task: (typeof items)[number], status: InboxBoardStatus, step: string, callback?: (task: InboxBoardTask) => void) => {
    if (callback) return callback(task);
    setOverrides(current => ({ ...current, [task.id]: { status, startedAt: clock, steps: [...(task.steps ?? []), { label: step, time: "just now" }] } }));
  };
  const start = () => {
    const title = draft.trim();
    if (!title) return;
    onCreate?.({ title, agent: draftAgent });
    const task: InboxBoardTask = { id: `new-${clock}`, title, agent: draftAgent, status: "running", startedAt: clock, steps: [{ label: "Started from New task", time: "just now" }] };
    setCreated(list => [...list, task]);
    setDraft(""); setComposer(false); setOpen(task.id);
  };
  const closeOverlays = () => { setMenu(false); if (composer) setComposer(false); else if (open) { setOpen(null); document.querySelector<HTMLButtonElement>(`[data-card="${open}"]`)?.focus({ preventScroll: true }); } };
  const onKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      if (event.key === "Escape") closeOverlays();
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) start();
      return;
    }
    if (event.key === "Escape") { closeOverlays(); return; }
    // Enter opens the focused card on the right (the card is a button, so the key press clicks it).
    if (event.key === "j" || event.key === "k") {
      event.preventDefault();
      const buttons = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".aib-card-main") ?? []);
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      buttons[index < 0 ? 0 : event.key === "j" ? index + 1 : index - 1]?.focus();
    }
    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !target.closest('[role="radiogroup"]')) setView(event.key === "ArrowRight" ? "list" : "board");
  };
  const rover = (count: number) => (event: KeyboardEvent<HTMLButtonElement>, index: number, pick: () => void) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    pick();
    const next = (index + (event.key === "ArrowRight" ? 1 : count - 1)) % count;
    const sibling = event.currentTarget.parentElement?.children[next];
    if (sibling instanceof HTMLElement) sibling.focus();
  };

  const needsCount = items.filter(task => laneFor(task) === "needs").length;
  const runningCount = items.filter(task => laneFor(task) === "running").length;
  const openTask = items.find(task => task.id === open);
  const stateWord = (task: (typeof items)[number]) => task.status === "done" && task.elapsed !== undefined ? `Done in ${formatDuration(task.elapsed)}` : STATUS_WORD[task.status];

  const renderCard = (task: (typeof items)[number]) => (
    <li key={task.id} ref={node => { if (node) cards.current.set(task.id, node); else cards.current.delete(task.id); }} className="aib-card" data-status={task.status} data-open={open === task.id ? "" : undefined}>
      <button type="button" className="aib-card-main" data-card={task.id} aria-current={open === task.id ? "true" : undefined} aria-label={`${task.title}, ${stateWord(task)}, ${agentOf(task.agent)?.name ?? task.agent}`} onClick={() => setOpen(task.id)}>
        <span className="aib-title-row"><span className="aib-spark"><Spark /></span><span className="aib-title" title={task.title}>{task.title}</span></span>
        {task.description && <span className="aib-desc">{task.description}</span>}
        <span className="aib-foot">
          <span className="aib-state" data-status={task.status}>
            <StateIcon status={task.status} />
            <span className="aib-state-word">{stateWord(task)}</span>
            {since(task) && <span className="aib-time">{since(task)}</span>}
          </span>
          <span className="aib-meta">
            <span title={agentOf(task.agent)?.name}><Mark agent={agentOf(task.agent)} /></span>
            {task.sources !== undefined && <span title={`Sources read: ${task.sources}`}><MetaIcon kind="sources" />{compact.format(task.sources)}</span>}
            {task.tools !== undefined && <span title={`Tool calls: ${task.tools}`}><MetaIcon kind="tools" />{compact.format(task.tools)}</span>}
          </span>
        </span>
      </button>
    </li>
  );

  return <div ref={root} className={["aib-screen", className].filter(Boolean).join(" ")} data-view={view} onKeyDown={onKeys}>
    <aside className="aib-sidebar">
      <button type="button" className="aib-workspace" onClick={() => onNavigate?.("Workspace")}><span className="aib-workspace-tile" aria-hidden="true">F</span>Fieldwork<span className="aib-caret" aria-hidden="true">⌄</span></button>
      <nav aria-label="Main menu">{NAV.map(([paths, label]) => <button key={label} type="button" className={label === "Inbox" ? "active" : ""} aria-current={label === "Inbox" ? "page" : undefined} onClick={() => onNavigate?.(label)}><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">{paths.map(d => <path key={d} d={d} {...ICON} />)}</svg>{label}{label === "Inbox" && needsCount > 0 && <small>{needsCount}</small>}</button>)}</nav>
      <button type="button" className="aib-profile" onClick={() => onNavigate?.("Profile")}><span aria-hidden="true">AM</span>Alex Morgan</button>
    </aside>

    <main className="aib-main" aria-busy={loading}>
      <header className="aib-bar">
        <div className="aib-tabs" role="radiogroup" aria-label="Show">
          {TABS.map((entry, index) => <button key={entry.id} type="button" role="radio" aria-checked={tab === entry.id} tabIndex={tab === entry.id ? 0 : -1} className="aib-tab" onClick={() => setTab(entry.id)} onKeyDown={event => rover(TABS.length)(event, index, () => setTab(entry.id))}>{entry.label} <span>{entry.id === "all" ? items.length : items.filter(task => laneFor(task) === entry.id).length}</span></button>)}
        </div>
        <div className="aib-bar-right">
          <div className="aib-pop-anchor">
            <button type="button" className="aib-filter" aria-haspopup="true" aria-expanded={menu} onClick={() => setMenu(value => !value)}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 2.5h9l-3.5 4v3l-2 1v-4z" {...ICON} strokeWidth={1.2} /></svg>Agents</button>
            {menu && <div className="aib-menu" role="menu" aria-label="Filter by agent">
              <button type="button" role="menuitemradio" aria-checked={!agentFilter} onClick={() => { setAgentFilter(null); setMenu(false); }}>All agents{!agentFilter && <span aria-hidden="true">✓</span>}</button>
              {agents.map(agent => <button key={agent.id} type="button" role="menuitemradio" aria-checked={agentFilter === agent.id} onClick={() => { setAgentFilter(agent.id); setMenu(false); }}><Mark agent={agent} />{agent.name}{agentFilter === agent.id && <span aria-hidden="true">✓</span>}</button>)}
            </div>}
          </div>
          <div className="aib-views" role="radiogroup" aria-label="Layout">
            {(["board", "list"] as const).map((mode, index) => <button key={mode} type="button" role="radio" aria-checked={view === mode} tabIndex={view === mode ? 0 : -1} title={mode === "board" ? "Board" : "List"} className="aib-view" onClick={() => setView(mode)} onKeyDown={event => rover(2)(event, index, () => setView(mode))}><ViewIcon mode={mode} /></button>)}
          </div>
          <div className="aib-pop-anchor">
            <button type="button" className="aib-new" aria-haspopup="true" aria-expanded={composer} onClick={() => setComposer(value => !value)}><span aria-hidden="true">+</span><span className="aib-new-word">New task</span></button>
            {composer && <div className="aib-composer" role="dialog" aria-label="New task">
              <label className="aib-composer-label" htmlFor="aib-draft">What should it do?</label>
              <textarea id="aib-draft" value={draft} onChange={event => setDraft(event.target.value)} placeholder="e.g. Reply to the design thread" rows={2} autoFocus />
              <div className="aib-composer-agents">{agents.map(agent => <button key={agent.id} type="button" aria-pressed={draftAgent === agent.id} className={draftAgent === agent.id ? "picked" : ""} onClick={() => setDraftAgent(agent.id)}><Mark agent={agent} />{agent.name}</button>)}</div>
              <button type="button" className="aib-btn primary" disabled={!draft.trim()} onClick={start}>Start<kbd>⌘↵</kbd></button>
            </div>}
          </div>
        </div>
      </header>

      {loading ? <div className="aib-lanes">{LANES.map(lane => <section key={lane.id} className="aib-lane" aria-label={lane.label}><header className="aib-lane-head"><span className="aib-lane-spark" aria-hidden="true"><Spark /></span><span className="aib-lane-name">{lane.label}</span></header><ul className="aib-cards">{Array.from({ length: 3 }, (_, index) => <li key={index} className="aib-skeleton" style={{ height: 64 + index * 18 }} />)}</ul></section>)}</div>
        : !items.length ? <div className="aib-empty"><p>Nothing to work on right now.</p><button type="button" className="aib-btn" onClick={() => setComposer(true)}>New task</button></div>
          : <div className="aib-lanes">{LANES.map(lane => {
            const laneTasks = visible.filter(task => laneFor(task) === lane.id);
            return <section key={lane.id} className="aib-lane" aria-label={`${lane.label}, ${laneTasks.length}`}>
              <header className="aib-lane-head"><span className="aib-lane-spark" aria-hidden="true"><Spark /></span><span className="aib-lane-name">{lane.label}</span><span className="aib-count">{laneTasks.length}</span></header>
              <ul className="aib-cards">{laneTasks.map(renderCard)}{!laneTasks.length && <li className="aib-lane-empty">Nothing here</li>}</ul>
            </section>;
          })}</div>}
    </main>

    <aside className="aib-detail" aria-label="Task">
      {loading ? <div className="aib-detail-body"><div className="aib-gray" style={{ width: "62%", height: 16 }} /><div className="aib-gray" style={{ width: "88%", height: 12 }} /><div className="aib-gray" style={{ width: "75%", height: 12 }} /><div className="aib-gray" style={{ width: "80%", height: 12 }} /><div className="aib-gray" style={{ width: "44%", height: 12 }} /></div>
        : openTask ? <>
          <header className="aib-detail-head"><span className="aib-chip" data-status={openTask.status}><StateIcon status={openTask.status} />{stateWord(openTask)}{since(openTask) && ` · ${since(openTask)}`}</span><button type="button" onClick={closeOverlays} aria-label="Close task">×</button></header>
          <div className="aib-detail-body" key={openTask.id}>
            <h2 className="aib-detail-title"><Mark agent={agentOf(openTask.agent)} big />{openTask.title}</h2>
            {openTask.description && <p className="aib-detail-desc">{openTask.description}</p>}
            <dl className="aib-facts">
              <div><dt>Agent</dt><dd>{agentOf(openTask.agent)?.name ?? openTask.agent}</dd></div>
              {openTask.tools !== undefined && <div><dt>Tools</dt><dd>{openTask.tools} calls</dd></div>}
              {openTask.sources !== undefined && <div><dt>Sources</dt><dd>{openTask.sources} read</dd></div>}
              <div><dt>{isLive(openTask.status) ? "Started" : openTask.status === "failed" ? "Stopped after" : "Took"}</dt><dd>{isLive(openTask.status) && openTask.startedAt !== undefined ? formatDuration(clock - openTask.startedAt) : openTask.elapsed !== undefined ? formatDuration(openTask.elapsed) : "—"}</dd></div>
            </dl>
            {openTask.steps?.length ? <><h3 className="aib-detail-heading">Steps</h3><ol className="aib-steps">{openTask.steps.map((step, index) => <li key={index} data-last={index === openTask.steps!.length - 1 ? "" : undefined}><span>{step.label}</span>{step.time && <time>{step.time}</time>}</li>)}</ol></> : null}
            <div className="aib-actions">
              {openTask.status === "waiting" && <>
                <button type="button" className="aib-btn" onClick={() => apply(openTask, "failed", "You rejected the request", onReject)}>Reject</button>
                <button type="button" className="aib-btn primary" onClick={() => apply(openTask, "running", "You approved – continuing", onApprove)}>Approve</button>
              </>}
              {openTask.status === "failed" && <button type="button" className="aib-btn primary" onClick={() => apply(openTask, "running", "Retrying", onRetry)}>Retry</button>}
              {(openTask.status === "running" || openTask.status === "done" || openTask.status === "stopped") && <button type="button" className="aib-btn" onClick={() => onOpen?.(openTask)}>Open</button>}
            </div>
          </div>
        </> : <div className="aib-detail-empty">Select a task to see it here</div>}
    </aside>

    <span className="aib-sr" aria-live="polite">{needsCount === 1 ? "1 task needs" : `${needsCount} tasks need`} you, {runningCount} running</span>
  </div>;
}
