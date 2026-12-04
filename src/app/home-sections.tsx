"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type Ref } from "react";
import { catalog, itemKey } from "./catalog";
import { useCatalogTheme } from "./catalog-theme";
import { copyText } from "./clipboard";
import { Icon } from "./icons";
import styles from "./(site)/home.module.css";

const github = "https://github.com/cavaldos/TavrixUI";
const navLinks = [["Components", "/components"], ["Blocks", "/#blocks"], ["Templates", "/#templates"], ["Docs", "/docs"], ["Support", "/#support"]] as const;
const installCommand = "npx shadcn add https://tavrixui.vercel.app/r/badge.json";

const menuIcon = <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6h16M4 12h16M4 18h16" /></svg>;

type HeaderProps = { menuTriggerRef?: Ref<HTMLButtonElement>; catalogMenuOpen?: boolean; onOpenCatalogMenu?: () => void; catalogIndex?: boolean };

export function HomeHeader({ menuTriggerRef, catalogMenuOpen, onOpenCatalogMenu, catalogIndex }: HeaderProps) {
  const library = Boolean(onOpenCatalogMenu);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = term ? catalog.filter((item) => `${item.name} ${itemKey(item)} ${item.description ?? ""}`.toLowerCase().includes(term)).slice(0, 8) : [];

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 62);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || dialog.current?.open) return;
      if (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      search.current?.click();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className={styles.header} data-compact={compact || undefined} data-library={library || undefined}>
      <div className={styles.navBar}>
        <Link href="/" className={styles.brand}><Icon name="logo" /> TavrixUI</Link>
        <nav className={styles.desktopNav} aria-label="Main navigation">
          {navLinks.map(([label, href]) => <Link key={label} href={href} aria-current={library && href === "/components" ? (catalogIndex ? "page" : "location") : undefined}>{label}</Link>)}
        </nav>
        <div className={styles.navActions}>
          <button ref={search} type="button" className={styles.searchTrigger} aria-label="Search the catalog" onClick={() => { setQuery(""); dialog.current?.showModal(); }}>
            <Icon name="search" /><span>Search</span><kbd>/</kbd>
          </button>
          <a href={github} className={styles.iconButton} aria-label="TavrixUI on GitHub"><Icon name="github" /></a>
          <Link href="/docs#installation" className={styles.installNav}>Installation</Link>
          <Link href="/#support" className={`${styles.button} ${styles.primary}`}>Support</Link>
          {onOpenCatalogMenu ? <button ref={menuTriggerRef} type="button" className={`${styles.iconButton} ${styles.catalogMenu}`} aria-label="Open catalog menu" aria-controls="catalog-sidebar" aria-expanded={catalogMenuOpen} onClick={onOpenCatalogMenu}>{menuIcon}</button> : <details ref={menu} className={styles.mobileNav}>
            <summary className={styles.iconButton} aria-label="Open navigation">{menuIcon}</summary>
            <nav aria-label="Mobile navigation">
              {navLinks.map(([label, href]) => <Link key={label} href={href} onClick={() => { if (menu.current) menu.current.open = false; }}>{label}</Link>)}
            </nav>
          </details>}
        </div>
      </div>
      <dialog ref={dialog} className={styles.searchDialog} aria-label="Search the catalog" onClose={() => search.current?.focus()}>
        <div className={styles.searchField}>
          <Icon name="search" />
          <input aria-label="Search components, blocks and screens" placeholder="Search components, blocks and screens…" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button type="button" className={styles.iconButton} aria-label="Close search" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        {results.length ? <ul className={styles.searchResults}>{results.map((item) => <li key={itemKey(item)}><Link href={`/${itemKey(item)}`} onClick={() => dialog.current?.close()}>{item.name}<span>{item.section}</span></Link></li>)}</ul> : <p className={styles.searchEmpty} role="status">{term ? "No matching items." : "Type to search the TavrixUI catalog."}</p>}
      </dialog>
    </header>
  );
}

export function HomeTheme() {
  const { light, setLight } = useCatalogTheme();
  return <button type="button" className={styles.themeButton} aria-label="Light theme" aria-pressed={light} title={light ? "Use dark theme" : "Use light theme"} onClick={() => setLight(!light)}><Icon name="palette" /></button>;
}

function CopyButton({ value, compact = false }: { value: string; compact?: boolean }) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <button type="button" aria-label="Copy to clipboard" title={status || "Copy to clipboard"} className={compact ? styles.iconButton : styles.button} onClick={async () => {
        const copied = await copyText(value);
        setStatus(copied ? "Copied" : "Could not copy");
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setStatus(""), 1800);
      }}><Icon name={status === "Copied" ? "check" : "copy"} />{!compact && (status || "Copy")}</button>
      <span className="sr-only" role="status">{status}</span>
    </>
  );
}

export function InstallCommand({ command = installCommand }: { command?: string }) {
  return <div className={styles.command}><span aria-hidden="true">$</span><code title={command}>{command}</code><CopyButton value={command} compact /></div>;
}

const methods = [
  { icon: "code", label: "Copy the code", detail: "Plain React and CSS. Paste it and go.", file: "components/ui/tavrix-status.tsx", code: `"use client";\n\nimport { Badge } from "@/components/ui/tavrixui/badge";\n\ntype RunStatus = "running" | "ready" | "failed";\n\nexport function TavrixStatus({ status }: { status: RunStatus }) {\n  if (status === "running") {\n    return <Badge tone="info" live>Running</Badge>;\n  }\n\n  if (status === "failed") {\n    return <Badge tone="danger" dot>Failed</Badge>;\n  }\n\n  return <Badge tone="success" dot>Ready</Badge>;\n}`, href: "/components/badge", link: "Open Badge" },
  { icon: "spark", label: "Paste a prompt", detail: "Your agent installs the file and wires the callbacks.", file: "Prompt for your coding agent", code: `Install Badge from the TavrixUI shadcn registry:\n\n${installCommand}\n\nUse it to show the run status in my existing UI.\nUse an info badge with a live dot for running,\na success badge for ready, and a danger badge for failed.`, href: "/docs#installation", link: "Read the installation guide" },
  { icon: "terminal", label: "Run the CLI", detail: "One shadcn command brings in the component and its styles.", file: "Terminal", code: installCommand, href: "/docs#installation", link: "Read the installation guide" },
  { icon: "agent", label: "Ask over MCP", detail: "Connect the shadcn MCP server and let your agent find items.", file: "Claude Code", code: `npx shadcn@latest mcp init --client claude\n\n# Then add @tavrixui to your shadcn registries.\n# Try asking: Find Badge in @tavrixui and add it to this project.`, href: "/docs#mcp", link: "Set up MCP" },
] as const;

export function WaysIn() {
  const [active, setActive] = useState(0);
  const method = methods[active];
  return (
    <div className={styles.ways}>
      <div className={styles.wayList} role="group" aria-label="Installation methods">
        {methods.map(({ icon, label, detail }, i) => <button key={label} type="button" aria-pressed={active === i} onClick={() => setActive(i)}><span className={styles.wayIcon}><Icon name={icon} /></span><span>{label}<small>{detail}</small></span></button>)}
      </div>
      <div className={styles.codeWell}>
        <div className={styles.codeWindow}>
          <div className={styles.codeHeader}><Icon name={method.icon} /><span>{method.file}</span><CopyButton key={method.label} value={method.code} /></div>
          <pre tabIndex={0} aria-label={method.label}><code>{method.code.split("\n").map((line, i) => <span className={styles.codeLine} key={i}><span aria-hidden="true">{i + 1}</span><span>{line || "\u00a0"}</span></span>)}</code></pre>
        </div>
        <Link href={method.href} className={styles.textLink}>{method.link} <Icon name="arrow" /></Link>
      </div>
    </div>
  );
}

export function AccessPlans({ freeCount, total }: { freeCount: number; total: number }) {
  const [showFree, setShowFree] = useState(true);
  const features = showFree ? [
    `${freeCount} components in the public registry`, "Install with a single shadcn command", "React source and styles included", "Use the shadcn registry from your editor", "Keep the included MIT notice",
  ] : [
    "Browse the complete catalog and live previews", "Pro code is not part of the public registry", "Star the repository to follow new releases", "Support maintenance through GitHub Sponsors",
  ];
  return (
    <div className={styles.plans}>
      <div className={styles.planCard}>
        <div className={styles.tabs} role="group" aria-label="Catalog access">
          <button type="button" aria-pressed={showFree} onClick={() => setShowFree(true)}>Free</button>
          <button type="button" aria-pressed={!showFree} onClick={() => setShowFree(false)}>Sponsor</button>
        </div>
        <div className={styles.price}>{showFree ? "$0" : total}</div>
        <p>{showFree ? "Free components · no account required" : "Items in the TavrixUI catalog"}</p>
        {showFree ? <Link href="/components" className={`${styles.button} ${styles.primary}`}>Browse components</Link> : <a href="https://github.com/sponsors/cavaldos" className={`${styles.button} ${styles.primary}`}>Sponsor on GitHub</a>}
        {!showFree && <p>Also on <a href="https://ko-fi.com/cavaldos">Ko-fi</a> or <a href="https://www.paypal.com/paypalme/nnkhanh29">PayPal</a>.</p>}
      </div>
      <div className={styles.planDetails}><p>{showFree ? "Included with Free" : "About the catalog"}</p><ul>{features.map((feature) => <li key={feature}><Icon name="check" />{feature}</li>)}</ul></div>
    </div>
  );
}
