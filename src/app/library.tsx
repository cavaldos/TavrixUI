"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { catalog, catalogGroups, demoDescription, isReady, itemKey, type CatalogItem } from "./catalog";
import { CatalogPreview } from "./catalog-preview";
import { defaultView, LibraryFilters, round, useCatalogUI } from "./catalog-shell";
import { CatalogSource, smallButton } from "./catalog-source";
import { CatalogStatusControl } from "./catalog-status-control";
import { Icon } from "./icons";
import styles from "./(catalog)/components/library.module.css";

export function filterLibraryItems(entries: CatalogItem[], view: typeof defaultView, saved: string[], term: string, descending: boolean) {
  const filtered = entries.filter((item) => (
    (view.access === "all" || view.access === item.access) && (view.status === "all" || isReady(item) === (view.status === "ready")) && (!view.bookmarked || saved.includes(itemKey(item))) && item.name.toLowerCase().includes(term)
  ));
  return descending ? filtered.reverse() : filtered;
}

export function Library() {
  const { view, setView, query, setQuery, saved } = useCatalogUI();
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [descending, setDescending] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const term = query.trim().toLowerCase();
  const groups = catalogGroups
    .filter((group) => view.section === "all" || view.section === group.id)
    .map((group) => ({ ...group, entries: filterLibraryItems(group.entries, view, saved, term, descending) }))
    .filter((group) => group.entries.length > 0);
  const count = groups.reduce((total, group) => total + group.entries.length, 0);

  function openCode(item: CatalogItem) {
    flushSync(() => setSelected(item));
    dialog.current?.showModal();
  }

  return (
    <div className={styles.library}>
      <div className={styles.heading}>
        <div>
          <h1>{view.bookmarked ? "Saved components" : "Components"}</h1>
          <p>{catalog.length} React components, blocks and screens, from AI chat to data tables. Browse for free, try live previews, and install available packages with shadcn.</p>
        </div>
        <label className={styles.sort}>
          <span className="sr-only">Sort catalog items</span>
          <select value={descending ? "desc" : "asc"} onChange={(event) => setDescending(event.target.value === "desc")}><option value="asc">Name: A–Z</option><option value="desc">Name: Z–A</option></select>
          <Icon name="down" />
        </label>
      </div>
      <div className="mb-8 lg:hidden">
        <label className={styles.mobileSearch}><Icon name="search" /><span className="sr-only">Search components</span><input type="search" value={query} placeholder="Search components" onChange={(event) => setQuery(event.target.value)} /></label>
        <div className="mt-4"><LibraryFilters /></div>
      </div>
      <span role="status" className="sr-only">{count} {count === 1 ? "item" : "items"}</span>
      {groups.length === 0 ? (
        <div className={styles.empty}>
          <p>{view.bookmarked && !saved.length ? "Save an item to find it here later." : "No items match these filters."}</p>
          <button type="button" onClick={() => { setQuery(""); setView(defaultView); }} className={`${smallButton} mt-4`}>Back to library</button>
        </div>
      ) : groups.map((group) => (
        <section key={group.id} aria-labelledby={`group-${group.id}`} className={styles.group}>
          <h2 id={`group-${group.id}`}>{group.name} <span>{group.entries.length}</span></h2>
          <ul className={styles.grid}>
            {group.entries.map((item) => <li key={itemKey(item)}><CatalogCard item={item} onCode={openCode} /></li>)}
          </ul>
        </section>
      ))}
      <dialog ref={dialog} aria-labelledby="item-title" onClose={() => setSelected(null)} className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-auto rounded-[18px] border border-line bg-surface p-5 text-ink shadow-2xl backdrop:bg-black/65 motion-safe:open:animate-catalog-in motion-safe:open:backdrop:animate-catalog-overlay">
        {selected && <><div className="mb-4 flex items-center justify-between gap-3"><h2 id="item-title" className="font-semibold">{selected.name}</h2><button type="button" aria-label="Close source" onClick={() => dialog.current?.close()} className={round}><Icon name="close" /></button></div><CatalogSource key={itemKey(selected)} item={selected} /></>}
      </dialog>
    </div>
  );
}

function CatalogCard({ item, onCode }: { item: CatalogItem; onCode: (item: CatalogItem) => void }) {
  const { saved, toggleSaved } = useCatalogUI();
  const id = itemKey(item);
  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <h3><Link prefetch={false} href={`/${id}`} className={styles.cardLink}>{item.name}</Link></h3>
        <div className={styles.cardTools}>
          <CatalogStatusControl item={item} />
          <button type="button" aria-pressed={saved.includes(id)} aria-label={`Save ${item.name}`} onClick={() => toggleSaved(item)} className={styles.cardButton}><Icon name="bookmark" /></button>
        </div>
      </div>
      <CatalogPreview item={item} thumbnail />
      <div className={styles.cardFooter}>
        <p>{item.description ?? demoDescription(item) ?? (isReady(item) ? "Preview available" : "Not implemented locally yet")}</p>
        {(item.access === "free" || item.sourceFiles) && <button type="button" onClick={() => onCode(item)} className={styles.cardButton} aria-label={`View code for ${item.name}`} aria-haspopup="dialog"><Icon name="code" /></button>}
      </div>
    </article>
  );
}
