"use client";

import Link from "next/link";
import { lazy, Suspense, useState } from "react";
import { catalog, demoDescription, isReady, itemKey, sections, type CatalogDocProp, type CatalogItem } from "./catalog";
import { CatalogPreview } from "./catalog-preview";
import { defaultView, focus, useCatalogUI } from "./catalog-shell";
import { CatalogSource, smallButton } from "./catalog-source";
import { CatalogStatusControl } from "./catalog-status-control";
import { useCatalogTheme } from "./catalog-theme";
import { Icon } from "./icons";

const tab = `flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] text-muted hover:text-ink motion-safe:transition-colors aria-pressed:bg-surface aria-pressed:text-ink ${focus}`;

const HighlightedUsage = lazy(() => import("./catalog-highlight"));

const docSection = "mt-9 scroll-mt-6 border-t border-line pt-6";
const docHeading = "text-xl font-semibold tracking-tight";
const docList = "mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted";

function DocLines({ lines }: { lines: string[] }) {
  return (
    <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
      {lines.map((line, i) =>
        line.startsWith("- ") ? <li key={i} className="list-disc pl-1 marker:text-faint">{line.slice(2)}</li> : <p key={i}>{line}</p>,
      )}
    </div>
  );
}

function DocProps({ props }: { props: CatalogDocProp[] }) {
  return (
    <section className={docSection}>
      <h2 className={docHeading}>Props</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wide text-faint">
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Type</th>
              <th className="py-2 pr-4 font-medium">Default</th>
              <th className="py-2 font-medium">Description</th>
            </tr>
          </thead>
          <tbody>
            {props.map((prop) => (
              <tr key={prop.name} className="border-b border-line align-top">
                <td className="py-2 pr-4 font-mono text-[13px] text-ink">{prop.name}</td>
                <td className="py-2 pr-4 font-mono text-[13px] text-muted">{prop.type}</td>
                <td className="py-2 pr-4 font-mono text-[13px] text-muted">{prop.default}</td>
                <td className="py-2 text-muted">{prop.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CatalogDocs({ item }: { item: CatalogItem }) {
  const docs = item.docs;
  if (!docs) return null;
  const related = (docs.related ?? []).map((id) => catalog.find((entry) => entry.id === id)).filter(Boolean) as CatalogItem[];
  return (
    <>
      {docs.whenToUse?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>When to use</h2>
          <ul className={docList}>{docs.whenToUse.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </section>
      ) : null}
      {docs.whenNotToUse?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>When not to use</h2>
          <ul className={docList}>
            {docs.whenNotToUse.map((entry, i) => (
              <li key={i}>{entry.text}{entry.link && <> <Link href={entry.link.href} className={`text-ink underline underline-offset-4 ${focus}`}>{entry.link.label}</Link></>}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {docs.installation?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Installation</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">{docs.installation.map((line, i) => <li key={i}>{line}</li>)}</ol>
        </section>
      ) : null}
      {docs.usage ? (
        <section className={docSection}>
          <h2 className={docHeading}>Usage</h2>
          <pre className="catalog-code mt-3 overflow-auto bg-raised p-4 font-mono text-xs leading-relaxed"><code><Suspense fallback={docs.usage}><HighlightedUsage source={docs.usage} path="usage.tsx" /></Suspense></code></pre>
        </section>
      ) : null}
      {docs.props?.length ? <DocProps props={docs.props} /> : null}
      {docs.apiReference?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>API reference</h2>
          <ul className={docList}>{docs.apiReference.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </section>
      ) : null}
      {docs.accessibility?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Accessibility</h2>
          <ul className={docList}>{docs.accessibility.map((line, i) => <li key={i}>{line}</li>)}</ul>
          {docs.keyboard?.length ? (
            <>
              <h3 className="mt-5 text-base font-semibold tracking-tight">Keyboard</h3>
              <ul className={docList}>{docs.keyboard.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </>
          ) : null}
        </section>
      ) : docs.keyboard?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Keyboard</h2>
          <ul className={docList}>{docs.keyboard.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </section>
      ) : null}
      {docs.motion?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Motion</h2>
          <ul className={docList}>{docs.motion.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </section>
      ) : null}
      {docs.responsive?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Responsive</h2>
          <DocLines lines={docs.responsive} />
        </section>
      ) : null}
      {docs.notesForAi?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Notes for AI</h2>
          <ul className={docList}>{docs.notesForAi.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </section>
      ) : null}
      {docs.requirements?.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Requirements</h2>
          <ul className={docList}>{docs.requirements.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </section>
      ) : null}
      {related.length ? (
        <section className={docSection}>
          <h2 className={docHeading}>Related</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((entry) => <li key={entry.id}><Link href={`/${itemKey(entry)}`} className={`rounded-full border border-line px-3 py-1.5 text-[13px] text-muted hover:text-ink ${focus}`}>{entry.name}</Link></li>)}
          </ul>
        </section>
      ) : null}
    </>
  );
}

export function CatalogDetail({ item }: { item: CatalogItem }) {
  const [showCode, setShowCode] = useState(false);
  const [preview, setPreview] = useState(0);
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">();
  const { light } = useCatalogTheme();
  const activeTheme = previewTheme ?? (light ? "light" : "dark");
  const { saved, toggleSaved, setQuery, setView } = useCatalogUI();
  const group = sections.find((group) => group.id === item.section);
  const isSaved = saved.includes(itemKey(item));
  const demo = demoDescription(item);
  const free = item.access === "free";

  return (
    <div className="mx-auto max-w-[74rem] px-4 pt-6 pb-14 sm:px-10 lg:px-[60px] lg:pt-7">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-[13px] text-muted">
        <Link href="/components" onClick={() => { setQuery(""); setView({ ...defaultView, section: group?.id ?? "all" }); }} className={`rounded hover:text-ink ${focus}`}>{group?.name ?? "Library"}</Link>
        <Icon name="chevron" className="size-3" />
        <span aria-current="page" className="text-ink">{item.name}</span>
      </nav>
      <div className="flex flex-wrap items-center gap-3 motion-safe:animate-catalog-in"><h1 className="text-[28px] leading-[1.375] font-semibold tracking-tight sm:text-[32px]">{item.name}</h1><CatalogStatusControl item={item} variant="buttons" /></div>
      <p className="mt-2 max-w-[95ch] text-sm leading-6 text-muted sm:text-base">{item.description ?? demo ?? "This component has not been implemented locally yet."}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={isSaved} onClick={() => toggleSaved(item)} className={`${smallButton} border border-line aria-pressed:text-accent`}><Icon name="bookmark" className={`size-3.5 ${isSaved ? "fill-current" : ""}`} /> Save</button>
      </div>
      {item.sourceFiles ? <p className="mt-3 text-xs text-muted">To reuse this local React demo, copy all files from the Code tab into the same folder, then import <code>{item.name.replaceAll(" ", "")}</code> from <code>./{item.id}</code>.</p>
        : demo && <p className="mt-3 text-xs text-muted">This is a local Tailwind demo; there’s no downloadable source in the catalog.</p>}
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-2 sm:mt-7">
        <div role="group" aria-label="Item view" className="inline-flex items-center rounded-full bg-raised p-0.5">
          <button type="button" aria-pressed={!showCode} onClick={() => setShowCode(false)} className={tab}><Icon name="eye" className="size-3.5" /> Preview</button>
          {(free || item.sourceFiles) && <button type="button" aria-pressed={showCode} onClick={() => setShowCode(true)} className={tab}><Icon name="code" className="size-3.5" /> Code</button>}
        </div>
        {isReady(item) && !showCode && <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 px-2 text-[13px] text-muted sm:flex"><Icon name="palette" className="size-3.5" /> Style <span className="text-ink">Clean</span></span>
          <div role="group" aria-label="Preview theme" className="flex rounded-full bg-raised p-0.5">
            {(["light", "dark"] as const).map((theme) => <button key={theme} type="button" aria-label={`${theme === "light" ? "Light" : "Dark"} preview`} aria-pressed={activeTheme === theme} onClick={() => setPreviewTheme(theme)} className={`grid size-7 cursor-pointer place-items-center rounded-full text-muted aria-pressed:bg-line aria-pressed:text-ink ${focus}`}><Icon name={theme === "light" ? "sun" : "moon"} className="size-3.5" /></button>)}
          </div>
          <button type="button" onClick={() => setPreview(preview + 1)} className={smallButton}>Reset preview</button>
        </div>}
      </div>
      {showCode ? <div className="motion-safe:animate-catalog-in"><CatalogSource item={item} /></div> : <CatalogPreview key={preview} item={item} theme={previewTheme} />}
      <CatalogDocs item={item} />
      {free && (
        <section id="usage" className="mt-9 scroll-mt-6 border-t border-line pt-6">
          <h2 className="text-xl font-semibold tracking-tight">Installation</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
            <li>Copy the React component and Tailwind stylesheet from the <button type="button" onClick={() => { setShowCode(true); document.getElementById("catalog-main")?.scrollIntoView(); }} className={`cursor-pointer rounded text-ink underline underline-offset-4 ${focus}`}>Code view</button>.</li>
            <li>Import the stylesheet after <code className="text-ink">@import &quot;tailwindcss&quot;;</code> in your main CSS file.</li>
            <li>Import the React component and retain the <a href="/catalog/AFFECTUI-LICENSE.txt" className="text-ink underline underline-offset-4">MIT license notice</a>.</li>
          </ol>
        </section>
      )}
    </div>
  );
}
