"use client";

import Link from "next/link";
import { useState } from "react";
import { catalog, itemKey } from "./catalog";
import { CatalogPreview } from "./catalog-preview";
import { Icon } from "./icons";
import styles from "./(site)/home.module.css";

const byKey = new Map(catalog.map((item) => [itemKey(item), item]));
const groups = [
  ["AI agents", "agent-monitor", "agent-graph", "agent-timing", "integration-settings", "agent-fleet", "cost-waterfall", "agent-tree", "agent-workbench"],
  ["AI chat", "chat-composer", "ai-answer", "thinking-state", "writing-assistant", "model-picker", "message-actions", "cited-answer", "tool-call-card"],
  ["Charts", "metering-chart", "breakdown-chart", "cost-waterfall", "latency-range", "agent-time-split", "agent-timing"],
  ["Data", "data-table", "tree-view", "decision-table", "agent-finder", "diff-timeline", "context-map"],
  ["Inputs", "text-field", "text-area", "date-picker", "dropzone", "form-field", "tag-input", "number-input", "time-picker"],
  ["Choice", "checkbox", "combobox", "segmented-control", "select", "rating", "switch", "toggle-group", "dropdown-menu"],
  ["Commerce", "blocks/invoice-credit", "billing-schedule", "blocks/revenue-chat", "blocks/kpi-board"],
  ["Finance", "billing-schedule", "cost-waterfall", "blocks/metrics-dashboard", "blocks/invoice-credit"],
  ["Effects", "motion/gradient-floor", "motion/gradient-text", "motion/grid-background", "motion/tilt-card", "motion/shimmer-loader", "motion/text-reveal", "motion/blur-crossfade", "motion/number-ticker"],
] as const;

function resolveItems(ids: readonly string[]) {
  return ids.flatMap((id) => byKey.get(id.includes("/") ? id : `components/${id}`) ?? []);
}

export function HomeShowcase() {
  const [group, setGroup] = useState(0);
  const [, ...ids] = groups[group];
  return (
    <>
      <div className={styles.tabRow}><div role="group" aria-label="Component categories" className={styles.tabs}>
        {groups.map(([name], index) => <button key={name} type="button" aria-pressed={group === index} onClick={() => setGroup(index)}>{name}</button>)}
      </div></div>
      <div className={styles.gallery} aria-label={`${groups[group][0]} previews`}>
        {resolveItems(ids).map((item) => <Link key={itemKey(item)} prefetch={false} className={styles.tile} href={`/${itemKey(item)}`}>
          <CatalogPreview item={item} thumbnail />
          <span className={styles.tileLabel}>{item.name} <small>{item.access === "free" ? "Free" : "Pro"}</small></span>
        </Link>)}
      </div>
      <div className={styles.actions}><Link href="/components" className={`${styles.button} ${styles.secondary}`}>Browse all {catalog.length} items <Icon name="arrow" /></Link></div>
    </>
  );
}

const mosaic = [
  ["agent-monitor", "tool-call-card"],
  ["illustrations/world-map", "breakdown-chart"],
  ["metering-chart", "agent-time-split"],
  ["reaction-bar", "palette", "badge"],
  ["chat-composer", "agent-fleet"],
] as const;

export function HeroMosaic() {
  return <div className={styles.mosaic} aria-hidden="true" inert>
    <div className={styles.mosaicGrid}>
      {mosaic.map((column) => <div className={styles.mosaicColumn} key={column[0]}>
        {column.map((id) => {
          if (id === "palette") return <div className={styles.paletteArt} key={id}><div /><div /><span>#2347D6</span><span>100%</span></div>;
          const [item] = resolveItems([id]);
          return item && <CatalogPreview item={item} key={id} thumbnail />;
        })}
      </div>)}
    </div>
  </div>;
}

const screens = [
  ["AI assistant", "assistant-home"], ["Agents", "agent-orchestration"], ["CRM", "crm"], ["Analytics", "analytics"], ["Commerce", "ai-chat-revenue"],
] as const;

export function ScreenShowcase() {
  const [index, setIndex] = useState(0);
  const screen = screens[index];
  const item = byKey.get(`screens/${screen[1]}`);
  return (
    <>
      <div className={styles.tabRow}><div role="group" aria-label="App examples" className={styles.tabs}>
        {screens.map(([name], i) => <button key={name} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{name}</button>)}
      </div></div>
      {item && <div className={styles.screenPreview} aria-label={`${screen[0]} live preview`}><CatalogPreview key={item.id} item={item} /></div>}
      {item && <div className={styles.actions}><Link href={`/${itemKey(item)}`} className={`${styles.button} ${styles.secondary}`}>View screen <Icon name="arrow" /></Link></div>}
    </>
  );
}
