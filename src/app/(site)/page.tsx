import type { Metadata } from "next";
import Link from "next/link";
import { catalog, freeCount, itemKey } from "../catalog";
import { AccessPlans, HomeHeader, HomeTheme, InstallCommand, WaysIn } from "../home-sections";
import { HeroMosaic, HomeShowcase, ScreenShowcase } from "../home-showcase";
import { Icon } from "../icons";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: "TavrixUI — React components for AI agents",
  description: "Browse live React components, blocks and app screens for AI agents. Install free components from the TavrixUI shadcn registry.",
};

const github = "https://github.com/cavaldos/TavrixUI";
const faqs = [
  ["How do I add a component to my project?", "Open a free component’s page for its install command, or copy its React and CSS files. Follow the Installation guide to set up the registry first."],
  ["What does the code need?", "Start with a React and TypeScript project. Check the component’s page for any specific requirements and keep its styles with the source."],
  ["How do I use it with a coding agent?", "Configure the shadcn MCP server in your editor or give your agent the registry install command and describe where to use the component."],
  ["Can I try the Pro previews?", "Yes. You can browse the complete catalog and interact with its ready previews. Pro items are not distributed through the public registry."],
  ["Does it work in light and dark mode?", "Use the palette button to switch themes. The catalog and its previews follow your selection."],
  ["Do I need an account?", "No account is needed to browse the library or install components from the public registry."],
  ["Can I use free components for client work?", "Yes. Keep the MIT notice shipped with the free source files when you copy or redistribute them."],
  ["How can I support the project?", "Star the repository, report an issue on GitHub, or support maintenance through GitHub Sponsors."],
];

const highlights = [
  ["Run status with checkpoints you can revisit.", "Agent Checkpoints", "components/agent-checkpoints", "agent"],
  ["Queue work, assign owners and track what moves.", "Agent Tasks", "screens/agent-tasks", "grid"],
  ["Keep the customer’s context beside their work.", "Client Context", "blocks/client-context", "layers"],
  ["Let people decide exactly what an agent can do.", "Permission Request", "components/permission-request", "check"],
  ["Show an answer with its sources still attached.", "Cited Answer", "components/cited-answer", "chat"],
  ["Give an agent a place to start a conversation.", "Assistant Home", "screens/assistant-home", "screen"],
  ["Trace the cost and timing of an agent’s run.", "Cost Waterfall", "components/cost-waterfall", "activity"],
  ["See revenue and key metrics together.", "Metrics Dashboard", "blocks/metrics-dashboard", "grid"],
  ["Put your workspace’s apps in one place.", "App Directory", "blocks/app-directory", "layers"],
] as const;

const footer = [
  ["Product", [["Components", "/components"], ["Blocks", "#blocks"], ["Templates", "#templates"], ["Support", "#support"]]],
  ["Docs", [["Introduction", "/docs"], ["Installation", "/docs#installation"], ["MCP", "/docs#mcp"], ["Design system", "/design-system"]]],
  ["Project", [["GitHub", github], ["Issues", `${github}/issues`], ["License", "/catalog/AFFECTUI-LICENSE.txt"]]],
] as const;

export default function HomePage() {
  const total = catalog.length;
  return (
    <div className={styles.home}>
      <a className={styles.skip} href="#content">Skip to content</a>
      <HomeHeader />
      <HomeTheme />
      <main id="content">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <Link href="/components" className={styles.heroBadge}><span>{total} catalog items</span> Explore all <Icon name="arrow" /></Link>
            <h1 id="hero-title">TavrixUI components for AI agents</h1>
            <p>React components, blocks and templates: <Link href="#components">AI chat and agents</Link>, <Link href="#templates">dashboards and charts</Link>, and <Link href="#blocks">the UI around them</Link>. Paste the code or hand your agent the prompt.</p>
            <div className={styles.actions}>
              <Link href="/components" className={`${styles.button} ${styles.primary}`}>Browse components</Link>
              <Link href="#support" className={`${styles.button} ${styles.secondary} ${styles.heroSecondary}`}>Support TavrixUI</Link>
            </div>
            <InstallCommand />
          </div>
          <HeroMosaic />
        </section>

        <section aria-label="TavrixUI at a glance" className={`${styles.section} ${styles.statsSection}`}>
          <dl className={styles.stats}>
            {[ ["catalog items", total], ["free to use", freeCount], ["command to install", 1], ["written in", "TypeScript"] ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <p>Works with <Link href="/docs#mcp">Claude Code</Link>, <Link href="/docs#mcp">Cursor</Link>, <Link href="/docs#mcp">Codex</Link> and any <Link href="/docs#installation">shadcn</Link> project.</p>
        </section>

        <section id="components" className={styles.section} aria-labelledby="component-title">
          <header className={styles.intro}><h2 id="component-title">Browse by what you’re building</h2><p>Pick a group to see the pieces live, from agent runs and chat to the inputs, charts and checkout around them.</p></header>
          <HomeShowcase />
        </section>

        <section id="templates" className={`${styles.section} ${styles.templates}`} aria-labelledby="template-title">
          <header className={styles.intro}><h2 id="template-title">Assembled into real apps</h2><p>Five examples from the TavrixUI catalog. Pick an app and try its interactive preview.</p></header>
          <ScreenShowcase />
        </section>

        <section className={styles.section} aria-labelledby="ways-title">
          <header className={`${styles.intro} ${styles.introLeft}`}><h2 id="ways-title">Four ways in</h2><p>Copy it, prompt it, install it or ask for it. Choose the workflow that fits your project.</p></header>
          <WaysIn />
        </section>

        <section id="support" className={styles.section} aria-labelledby="support-title">
          <header className={styles.intro}><h2 id="support-title">Start free. Support the project.</h2><p>Install free pieces from the public registry. If they help, support TavrixUI on GitHub.</p></header>
          <AccessPlans freeCount={freeCount} total={total} />
        </section>

        <section id="blocks" className={styles.section} aria-labelledby="picks-title">
          <header className={styles.intro}><h2 id="picks-title">From the catalog</h2><p>Components, blocks and screens you can explore next.</p></header>
          <ul className={styles.highlights}>
            {highlights.map(([detail, name, key, icon]) => <li key={key}><Link href={`/${key}`} prefetch={false}><span>{detail}</span><Icon name="diagonal" className={styles.highlightArrow} /><span className={styles.highlightName}><i><Icon name={icon} /></i>{catalog.find((item) => itemKey(item) === key)?.name ?? name}</span></Link></li>)}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.faq}`} aria-labelledby="faq-title">
          <header className={`${styles.intro} ${styles.introLeft}`}><h2 id="faq-title">Before you start</h2><p>Anything else is in <Link href="/docs">the docs</Link>.</p></header>
          <div className={styles.accordion}>
            {faqs.map(([question, answer], index) => <details key={question} name="home-faq" open={index === 0}><summary>{question}<Icon name="down" /></summary><p>{answer}</p></details>)}
          </div>
        </section>

        <section className={`${styles.section} ${styles.ctaSection}`} aria-labelledby="cta-title">
          <div className={styles.cta}>
            <header className={styles.intro}><h2 id="cta-title">{total} catalog items. {freeCount} are free.</h2><p>Start with the free components today. No account needed.</p></header>
            <div className={styles.actions}><Link href="/components" className={`${styles.button} ${styles.primary}`}>Browse components</Link><Link href="/docs" className={`${styles.button} ${styles.secondary}`}>Read the docs</Link></div>
            <InstallCommand />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div><Link href="/" className={styles.brand}><Icon name="logo" /> TavrixUI</Link><p>Components for AI agents.</p></div>
          {footer.map(([title, links]) => <nav key={title} aria-label={title}><h2>{title}</h2><ul>{links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul></nav>)}
        </div>
        <p className={styles.copyright}>© TavrixUI</p>
        <div className={styles.wordmark} aria-hidden="true">TavrixUI</div>
      </footer>
    </div>
  );
}
