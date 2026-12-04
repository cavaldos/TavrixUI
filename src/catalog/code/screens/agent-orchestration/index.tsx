"use client";

/* Agent / Orchestration — copied from affectui.com/screens/agent-orchestration.
 * One self-contained file: the affectUI workbench shell (sidebar + resizers),
 * the shared primitives (popover menu, empty state, skeletons, toasts), the
 * context-map treemap (ui-cmpc) and the orchestration screen itself — the
 * agent tree on a pan/zoom canvas, the run panel (trace / tokens & cost /
 * events), the agent panel (overview / tasks / context), run controls,
 * approvals and live simulation — with all sample data, behaviour and
 * animation timing from the original.
 * No react/jsx-runtime. */

import {
  createElement,
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import "./index.css";

/* The canvas and treemap architecture is upstream's by design: refs mirror the
 * latest view/layout state and are read (and synced) during render so every
 * repaint draws from one source of truth, while state changes trigger the
 * re-render. The react-hooks/refs rule rejects that pattern wholesale, so it
 * is disabled for this file. */
/* eslint-disable react-hooks/refs */

/* ---------------------------------------------------------------- icons -- */

type IconAttrs = Record<string, string | number>;
type IconDef = readonly (readonly [tag: string, attrs: IconAttrs])[];

function Icon({ icon, size = 16, stroke, className }: { icon: IconDef; size?: number; stroke?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={stroke ? "currentColor" : undefined}
      strokeWidth={stroke}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {icon.map(([tag, attrs], i) =>
        createElement(tag, {
          key: i,
          ...attrs,
          stroke: attrs.stroke ?? (stroke ? "currentColor" : undefined),
          strokeWidth: attrs.strokeWidth ?? (stroke ? String(stroke) : undefined),
        }),
      )}
    </svg>
  );
}

/* Hugeicons, verbatim from the site's icon chunks. */
const alert02: IconDef = [
  ["path", { d: "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27632 19.4342C1.4231 17.8684 2.58262 15.9582 4.90166 12.1376L6.82666 8.95705C8.02368 6.98471 8.6222 5.99854 9.49953 5.99854C10.3769 5.99854 10.9754 6.98471 12.1724 8.95705L14.0974 12.1376C16.4164 15.9582 17.576 17.8684 16.7227 19.4342C15.8695 21 13.5548 21 13.9248 21Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M9.99854 9.99902H13.502L11.9997 11.5013V14.0013", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M10.25 17.5H13.75", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const browser: IconDef = [
  ["path", { d: "M7 21H16.9999C19.3569 21 20.5354 21 21.2677 20.2678C22 19.5355 22 18.357 22 16C22 13.643 22 12.4645 21.2677 11.7322C20.5354 11 19.3569 11 17 11H6.99999C4.643 11 3.46451 11 2.73225 11.7322C2 12.4645 2 13.643 2 16C2 18.357 2 19.5355 2.73225 20.2678C3.46451 21 4.643 21 7 21Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M7.5 6C7.5 6 8.874 8.5 12 8.5C15.126 8.5 16.5 6 16.5 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M10 6C10 4.58579 10.8954 3.5 12 3.5C13.1046 3.5 14 4.58579 14 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M2 14.5H22", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const arrowDown01: IconDef = [
  ["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9.00005 6 9.00005", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const arrowRight01: IconDef = [
  ["path", { d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5811 9.00005 18 9.00005 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const sidebarLeft: IconDef = [
  ["path", { d: "M18 6L6.00081 17.9992M17.9992 18L6 6.00085", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const clock01: IconDef = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M12 7.5V12L14.5 13.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const code: IconDef = [
  ["path", { d: "M16 6.99998L19.0664 9.64296C20.3554 10.7541 21 11.3096 21 12C21 12.6904 20.3554 13.2459 19.0664 14.357L16 17", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M8 6.99998L4.93362 9.64296C3.64458 10.7541 3 11.3096 3 12C3 12.6904 3.64458 13.2459 4.93362 14.357L8 17", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const coins01: IconDef = [
  ["ellipse", { cx: "15.5", cy: "11", rx: "6.5", ry: "2", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M9 11C5.41643 11.0615 2.5 11.9252 2.5 13C2.5 13.7607 4.0413 14.4235 6.25 14.7541M2.5 17C2.5 18.0967 5.65 19 9.5 19C10.3906 19 11.24 18.9534 12 18.8693", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21.5 15C21.5 16.0967 18.35 17 14.5 17C10.65 17 7.5 16.0967 7.5 15M21.5 15V17C21.5 18.0967 18.35 19 14.5 19C13.7546 19 13.0393 18.9792 12.3629 18.941M7.5 15V17C7.5 18.0967 10.65 19 14.5 19", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21.5 11V19M2.5 13V17", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M9 6.5C9 7.88071 11.4624 9 14.5 9C15.8915 9 17.1586 8.74631 18.125 8.32794", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M9 6.5V8C9 8.41166 9.30786 8.79166 9.83333 9.12132", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M9 6.5C9 6.5 9.08959 5.40666 9.6 4.89725", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const copy01: IconDef = [
  ["path", { d: "M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5H15.5C18.7998 7.5 20.4497 7.5 21.4749 8.52513C22.5 9.55025 22.5 11.2002 22.5 14.5V15.5C22.5 18.7998 22.5 20.4497 21.4749 21.4749C20.4497 22.5 18.7998 22.5 15.5 22.5H14.5C11.2002 22.5 9.55025 22.5 8.52513 21.4749C7.5 20.4497 7.5 18.7998 7.5 15.5V14.5Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M16.5 4.5C16.3709 4.51181 16.2369 4.52222 16.0986 4.53169C14.7532 4.62271 13.0759 4.63609 10.9078 4.63793C8.73761 4.63978 7.05923 4.65362 5.71414 4.82017C4.3807 4.98608 3.48374 5.29369 2.88673 5.89304C2.29126 6.48834 1.98528 7.37298 1.8204 8.70241C1.65479 10.0441 1.64095 11.718 1.63911 13.8922C1.63753 15.7645 1.64756 17.2466 1.75423 18.4081", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const database: IconDef = [
  ["ellipse", { cx: "12", cy: "5", rx: "8", ry: "3", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M20 11.5C20 13.157 16.4183 14.5 12 14.5C7.58172 14.5 4 13.157 4 11.5", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M4 5V19C4 20.6569 7.58172 22 12 22C16.4183 22 20 20.6569 20 19V5", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M20 15.5C20 17.1569 16.4183 18.5 12 18.5C7.58172 18.5 4 17.1569 4 15.5", stroke: "currentColor", strokeWidth: "1.5" }],
];
const folderOpen: IconDef = [
  ["path", { d: "M8 7L16 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M2.5 12C2.5 9.19974 2.5 7.79961 3.04894 6.73005C3.54331 5.78924 4.30964 5.03382 5.23352 4.56686C6.27383 4.04163 7.64938 4.04932 10.3938 4.06471L12.6398 4.07744C14.1642 4.08229 15.8428 4.08757 17.5 4.11432C20.0195 4.15476 21.2792 4.17498 22.0344 4.95027C22.7895 5.72557 22.7895 6.95664 22.7895 9.41878V9.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M2.5 12C2.5 9.5 2.5 8.5 3.5 8.5C8 8.5 8 12 12.5 12C16.5 12 16.5 9.5 18.5 9.5C20.5 9.5 21 11 21.5 12C22.5 14.5 21.5 20.5 15 20.5C8.5 20.5 2.5 20 2.5 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const fitToScreen: IconDef = [
  ["path", { d: "M3 4V20", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21 4V20", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M7 12H9M15 12H17M9 12C9 10.5 10 9 12 9M9 12C9 13.5 10 15 12 15M15 12C15 10.5 14 9 12 9M15 12C15 13.5 14 15 12 15", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const gitCompare: IconDef = [
  ["path", { d: "M19 17L19 11C19 8.17157 19 6.75736 18.1213 5.87868C17.2426 5 15.8284 5 13 5H11", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M13.5 2.5L11 5L13.5 7.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M5 7L5 13C5 15.8284 5 17.2426 5.87868 18.1213C6.75736 19 8.17157 19 11 19H13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M10.5 21.5L13 19L10.5 16.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const globe02: IconDef = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M12 22C14.6667 19.2044 16 15.8737 16 12C16 8.12627 14.6667 4.79559 12 2C9.33333 4.79559 8 8.12627 8 12C8 15.8737 9.33333 19.2044 12 22Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M2.5 9H21.5M2.5 15L21.5 15", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const layers01: IconDef = [
  ["path", { d: "M8.64298 3.14559L6.93816 3.93362C4.31272 5.1471 3 5.75384 3 6.74278C3 7.73171 4.31272 8.33845 6.93816 9.55193L8.64298 10.34C10.2872 11.1028 11.1093 11.4842 12 11.4842C12.8907 11.4842 13.7128 11.1028 15.357 10.34L17.0618 9.55193C19.6873 8.33845 21 7.73171 21 6.74278C21 5.75384 19.6873 5.1471 17.0618 3.93362L15.357 3.14559C13.7128 2.38261 12.8907 2.00112 12 2.00112C11.1093 2.00112 10.2872 2.38261 8.64298 3.14559Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3 11.9999C3 12.9267 4.27717 13.4914 6.6918 14.5593L8.64298 15.4374C10.2872 16.1687 11.1093 16.5343 12 16.5343C12.8907 16.5343 13.7128 16.1687 15.357 15.4374L17.3082 14.5593C19.7228 13.4914 21 12.9267 21 11.9999", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3 17.0001C3 17.9269 4.27717 18.4915 6.6918 19.5594L8.64298 20.4376C10.2872 21.1688 11.1093 21.5343 12 21.5343C12.8907 21.5343 13.7128 21.1688 15.357 20.4376L17.3082 19.5594C19.7228 18.4915 21 17.9269 21 17.0001", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const location01: IconDef = [
  ["path", { d: "M13.6177 21.367C13.1841 21.773 12.6044 22 12 22C11.3956 22 10.8159 21.773 10.3823 21.367C6.71139 17.9247 2.6304 13.3085 4.29592 8.60766C5.05116 6.48999 6.62014 4.78549 8.63429 3.88317C10.6939 2.9653 13.3087 2.96544 15.3676 3.8833C17.3818 4.78568 18.9512 6.49023 19.7061 8.60766C21.3716 13.3085 17.2886 17.9247 13.6177 21.367Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M15.4142 10.4142C16.1953 9.63317 16.1953 8.36684 15.4142 7.58579C14.6332 6.80474 13.3668 6.80474 12.5858 7.58579C11.8047 8.36684 11.8047 9.63317 12.5858 10.4142C13.3668 11.1953 14.6332 11.1953 15.4142 10.4142Z", stroke: "currentColor", strokeWidth: "1.5" }],
];
const message01: IconDef = [
  ["path", { d: "M8.5 14.5H15.5M8.5 9.5H12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21.5 11.5C21.5 6.93939 17.4743 3.5 12 3.5C6.52576 3.5 2.5 6.93939 2.5 11.5C2.5 13.5966 3.37273 15.4994 4.82034 16.9558C4.6904 18.2535 4.27632 19.4945 3.45109 20.5497C3.15891 20.9239 3.41309 21.4834 3.88383 21.4431C6.01182 21.261 7.78996 20.4011 9.08243 19.5064C10.0207 19.7523 11.0206 19.8815 12.0465 19.8815C17.5207 19.8815 21.5 16.0606 21.5 11.5Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const minusSign: IconDef = [
  ["path", { d: "M20 12L4 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const note01: IconDef = [
  ["path", { d: "M16.5 2V5M7.5 2V5M12 2V5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M7 12H17M7 16H13.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M5.5 21H18.5C19.8893 21 20.584 21 21.0713 20.6799C21.4982 20.3999 21.7965 19.9661 21.9078 19.4765C22.0355 18.9146 21.8155 18.2279 21.3755 16.8545C21.2207 16.3718 21.1433 16.1305 21.1359 15.8924C21.1275 15.6229 21.1799 15.4347 21.3141 15.1978C21.4301 14.9924 21.6866 14.7359 22.1997 14.2228C22.6874 13.7351 23 13.0631 23 12.3173C23 11.5715 22.6874 10.8994 22.1997 10.4117C21.6866 9.89863 21.4301 9.6421 21.3141 9.43665C21.1799 9.19981 21.1275 9.01158 21.1359 8.74211C21.1433 8.50398 21.2207 8.26272 21.3755 7.78C21.8155 6.40661 22.0355 5.71992 21.9078 5.15804C21.7965 4.66845 21.4982 4.23462 21.0713 3.95465C20.584 3.63451 19.8893 3.63451 18.5 3.63451H5.5C4.11073 3.63451 3.4161 3.63451 2.92883 3.95465C2.50194 4.23462 2.20361 4.66845 2.09236 5.15804C1.96467 5.71992 2.18471 6.40661 2.62479 7.78C2.77956 8.26272 2.85694 8.50398 2.86437 8.74211C2.87273 9.01158 2.82036 9.19981 2.68619 9.43665C2.57019 9.6421 2.31367 9.89863 1.80061 10.4117C1.31288 10.8994 1.00024 11.5715 1.00024 12.3173C1.00024 13.0631 1.31288 13.7351 1.80061 14.2228C2.31367 14.7359 2.57019 14.9924 2.68619 15.1978C2.82036 15.4347 2.87273 15.6229 2.86437 15.8924C2.85694 16.1305 2.77956 16.3718 2.62479 16.8545C2.18471 18.2279 1.96467 18.9146 2.09236 19.4765C2.20361 19.9661 2.50194 20.3999 2.92883 20.6799C3.4161 21 4.11073 21 5.5 21Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const pause: IconDef = [
  ["path", { d: "M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z", stroke: "currentColor", strokeWidth: "1.5" }],
];
const playCircle: IconDef = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M13 8.5C13 8.5 9.5 10.7 9.5 12C9.5 13.3 13 15.5 13 15.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const play: IconDef = [
  ["path", { d: "M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5258 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5258 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const plusSign: IconDef = [
  ["path", { d: "M12 4V20M20 12H4", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const repeat: IconDef = [
  ["path", { d: "M16.3884 3L17.3913 3.97574C17.8393 4.41165 18.0283 4.98674 17.9967 5.55174M16.3884 3L17.3641 4.00287C18.7584 5.42285 19.5 7.21119 19.5 9M16.3884 3C18.142 3.09734 19.4027 3.53583 20.2843 4.41737C21.5 5.63303 21.5 7.58869 21.5 11.5V12.5C21.5 16.4113 21.5 18.367 20.2843 19.5826C19.0686 20.7983 17.113 20.7983 13.2017 20.7983H10.7983C6.88699 20.7983 4.93133 20.7983 3.71567 19.5826C2.5 18.367 2.5 16.4113 2.5 12.5V11.5C2.5 7.58869 2.5 5.63303 3.71567 4.41737C4.59721 3.53583 5.85788 3.09734 7.61151 3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M16.3884 3L13.8884 5.5M19.5 9L21.5 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const sparkles: IconDef = [
  ["path", { d: "M15 2L15.5387 4.39157C15.9957 6.42015 17.5798 8.00435 19.6084 8.46132L22 9L19.6084 9.53868C17.5798 9.99565 15.9957 11.5798 15.5387 13.6084L15 16L14.4613 13.6084C14.0043 11.5798 12.4202 9.99565 10.3916 9.53868L8 9L10.3916 8.46132C12.4202 8.00435 14.0043 6.42015 14.4613 4.39157L15 2Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M8.5 14.5L8.85911 16.1039C9.07955 17.0968 9.85322 17.8704 10.8461 18.0909L12.45 18.45L10.8461 18.8091C9.85322 19.0296 9.07955 19.8032 8.85911 20.7961L8.5 22.4L8.14089 20.7961C7.92045 19.8032 7.14678 19.0296 6.1539 18.8091L4.55 18.45L6.1539 18.0909C7.14678 17.8704 7.92045 17.0968 8.14089 16.1039L8.5 14.5Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const stop: IconDef = [
  ["path", { d: "M4 12C4 8.72077 4 7.08116 4.81382 5.91891C5.1149 5.45138 5.51017 5.05051 5.97453 4.74663C7.10746 4 8.73831 4 12 4C15.2617 4 16.8925 4 18.0255 4.74663C18.4898 5.05051 18.8851 5.45138 19.1862 5.91891C20 7.08116 20 8.72077 20 12C20 15.2792 20 16.9189 19.1862 18.0811C18.8851 18.5486 18.4898 18.9495 18.0255 19.2534C16.8925 20 15.2617 20 12 20C8.73831 20 7.10746 20 5.97453 19.2534C5.51017 18.9495 5.1149 18.5486 4.81382 18.0811C4 16.9189 4 15.2792 4 12Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M9.75 12H14.25", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const task01: IconDef = [
  ["path", { d: "M14.4961 2.00027H9.49609C8.66767 2.00027 7.99609 2.67184 7.99609 3.50027C7.99609 4.3287 8.66767 5.00027 9.49609 5.00027H14.4961C15.3245 5.00027 15.9961 4.3287 15.9961 3.50027C15.9961 2.67184 15.3245 2.00027 14.4961 2.00027Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M7.99609 3.50684C6.13383 3.51125 5.10965 3.5778 4.41805 4.21938C3.68237 4.89824 3.68237 5.99883 3.68237 8.2V16.8C3.68237 19.0012 3.68237 20.1018 4.41805 20.7806C5.15374 21.4595 6.33924 21.4595 8.71023 21.4595H15.2825C17.6535 21.4595 18.839 21.4595 19.5747 20.7806C20.3104 20.1018 20.3104 19.0012 20.3104 16.8V8.2C20.3104 5.99883 20.3104 4.89824 19.5747 4.21938C18.8831 3.5778 17.8589 3.51125 15.9961 3.50684", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M8.18237 12.5L9.68237 14L12.6824 10.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M15.1824 11.5H16.1824", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const tick02: IconDef = [
  ["path", { d: "M5 14L8.5 17.5L19 6.5", stroke: "currentColor", strokeWidth: "1.5" }],
];
const workflowSquare01: IconDef = [
  ["path", { d: "M6 5.5C6 4.56538 6 4.09808 6.20096 3.75C6.33261 3.52197 6.52197 3.33261 6.75 3.20096C7.09808 3 7.56538 3 8.5 3H10C10.9346 3 11.4019 3 11.75 3.20096C11.978 3.33261 12.1674 3.52197 12.299 3.75C12.5 4.09808 12.5 4.56538 12.5 5.5V7C12.5 7.93462 12.5 8.40192 12.299 8.75C12.1674 8.97803 11.978 9.16739 11.75 9.29904C11.4019 9.5 10.9346 9.5 10 9.5H8.5C7.56538 9.5 7.09808 9.5 6.75 9.29904C6.52197 9.16739 6.33261 8.97803 6.20096 8.75C6 8.40192 6 7.93462 6 7V5.5Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M11.5 17.5C11.5 16.5654 11.5 16.0981 11.701 15.75C11.8326 15.522 12.022 15.3326 12.25 15.201C12.5981 15 13.0654 15 14 15H15.5C16.4346 15 16.9019 15 17.25 15.201C17.478 15.3326 17.6674 15.522 17.799 15.75C18 16.0981 18 16.5654 18 17.5V19C18 19.9346 18 20.4019 17.799 20.75C17.6674 20.978 17.478 21.1674 17.25 21.299C16.9019 21.5 16.4346 21.5 15.5 21.5H14C13.0654 21.5 12.5981 21.5 12.25 21.299C12.022 21.1674 11.8326 20.978 11.701 20.75C11.5 20.4019 11.5 19.9346 11.5 19V17.5Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M13.5 6.5H15.5C16.9001 6.5 17.6001 6.5 18.135 6.77248C18.6054 7.01217 18.9878 7.39462 19.2275 7.86502C19.5 8.3999 19.5 9.09993 19.5 10.5C19.5 11.9001 19.5 12.6001 19.2275 13.135C18.9878 13.6054 18.6054 13.9878 18.135 14.2275C17.6001 14.5 16.9001 14.5 15.5 14.5H13.5C12.0999 14.5 11.3999 14.5 10.865 14.7725C10.3946 15.0122 10.0122 15.3946 9.77248 15.865C9.5 16.3999 9.5 17.0999 9.5 18.5C9.5 19.9001 9.5 20.6001 9.22748 21.135C8.98778 21.6054 8.60543 21.9878 8.13504 22.2275", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const users: IconDef = [
  ["path", { d: "M18.5 7C18.5 9.20914 16.7091 11 14.5 11C12.2909 11 10.5 9.20914 10.5 7C10.5 4.79086 12.2909 3 14.5 3C16.7091 3 18.5 4.79086 18.5 7Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M8 11C6.34315 11 5 9.65685 5 8C5 6.34315 6.34315 5 8 5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M14.5 14C9.8125 14 7 16.5 7 19C7 20.1046 7.83947 21 8.875 21H20.125C21.1605 21 22 20.1046 22 19C22 16.5 19.1875 14 14.5 14Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M4.5 13.5C3.5 14.2 2.5 15.4 2.5 17", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const traces: IconDef = [
  ["path", { d: "M7 17L7 13", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M12 17L12 7", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M17 17L17 11", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3 21L21 21", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const settings: IconDef = [
  ["path", { d: "M15.0003 12C15.0003 13.6569 13.6572 15 12.0003 15C10.3435 15 9.00031 13.6569 9.00031 12C9.00031 10.3431 10.3435 9 12.0003 9C13.6572 9 15.0003 10.3431 15.0003 12Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M19.9821 14.432L18.9785 14.8344C18.6545 14.9643 18.4224 15.2321 18.3087 15.5597C18.2655 15.683 18.2392 15.8104 18.2315 15.9402C18.2129 16.2852 18.3354 16.6344 18.5809 16.9016L19.2772 17.6633C19.7195 18.1475 19.9407 18.3896 19.9771 18.6487C20.009 18.8749 19.9483 19.1048 19.8094 19.285C19.6504 19.4913 19.3728 19.5947 18.8176 19.8015L18.1283 20.0583C17.4438 20.3149 17.1016 20.4432 16.769 20.4053C16.4767 20.372 16.206 20.2337 16.0072 20.0185C15.8192 19.8142 15.7326 19.5273 15.5594 18.9535L15.1946 17.7466", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M4.01817 14.432L5.02173 14.8344C5.34571 14.9643 5.57779 15.2321 5.69148 15.5597C5.73467 15.683 5.76095 15.8104 5.76869 15.9402C5.78727 16.2852 5.66476 16.6344 5.41931 16.9016L4.72297 17.6633C4.28072 18.1475 4.0596 18.3896 4.02318 18.6487C3.99129 18.8749 4.05205 19.1048 4.19093 19.285C4.34993 19.4913 4.62756 19.5947 5.18283 19.8015L5.87213 20.0583C6.55663 20.3149 6.89888 20.4432 7.23142 20.4053C7.52372 20.372 7.79446 20.2337 7.99323 20.0185C8.18124 19.8142 8.26787 19.5273 8.44103 18.9535L8.80583 17.7466", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const events: IconDef = [
  ["path", { d: "M11 6L21 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11 12L21 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11 18L21 18", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3.5 6L4.5 7L6.5 4.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3.5 17.5L4.5 18.5L6.5 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const citations: IconDef = [
  ["path", { d: "M3 21H21", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M4 18V10M8 18V10M12 18V10M16 18V10M20 18V10M2.5 9.5L11.29 3.20739C11.6911 2.91757 12.3089 2.91757 12.71 3.20739L21.5 9.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const projectIcon: IconDef = [
  ["path", { d: "M3 9C3 7.11438 3 6.17157 3.58579 5.58579C4.17157 5 5.11438 5 7 5H8.39275C9.07724 5 9.41949 5 9.73549 5.11314C10.1231 5.25235 10.4578 5.50807 10.6901 5.84365C10.875 6.11111 10.9583 6.45238 11.125 7.13478C11.2668 7.71561 11.3377 8.00603 11.5 8.21738C11.6652 8.43021 11.8864 8.59678 12.1388 8.6992C12.3961 8.80385 12.7087 8.81724 13.334 8.84402L16.5 9.05263C18.8969 9.05263 20.0953 9.05263 20.7486 9.76125C21.331 10.3942 21.2364 11.2006 21.0473 12.8133L20.6517 16.1867C20.3939 18.3634 20.265 19.4517 19.5299 20.1117C18.7948 20.7717 17.6606 20.7717 15.3922 20.7717H8.5C5.538 20.7717 4.057 20.7717 3.18824 19.8742C2.31945 18.9768 2.46115 17.5581 2.74455 14.7209L3 9Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M3 9.05C3 6.5 3 5.5 4 5C5 4.5 6.33945 4.77058 7.01849 5.74349C7.42434 6.32632 7.47651 7.4372 7.58086 9.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11.125 7.13478C11.2668 7.71561 11.3377 8.00603 11.5 8.21738C11.6652 8.43021 11.8864 8.59678 12.1388 8.6992", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3 9C3 7.11438 3 6.17157 3.58579 5.58579", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const knowledge: IconDef = [
  ["path", { d: "M6.88904 8.81857C5.84739 8.02264 5.19226 6.77421 5.19226 5.38434C5.19226 2.96801 7.15227 1.00766 9.56816 1.00766C11.5658 1.00766 13.2503 2.35312 13.7728 4.17779M18.6109 14.8496C20.0625 14.1003 21.0566 12.5777 21.0566 10.8236C21.0566 8.31235 19.0231 6.27755 16.5102 6.27755C14.2663 6.27755 12.4067 7.91229 12.0317 10.0475", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M8.47343 12.109C8.47343 9.59878 10.5065 7.56398 13.0195 7.56398C15.5325 7.56398 17.5656 9.59878 17.5656 12.109C17.5656 12.4041 17.5378 12.6932 17.4847 12.9728C19.2683 13.4842 20.5832 15.0847 20.5832 17.007C20.5832 18.9219 19.2976 20.5465 17.5328 21.0691C16.9418 21.2433 16.3221 21.1669 15.7071 21.1669H8.36471C5.85172 21.1669 3.81861 19.1321 3.81861 16.6218C3.81861 14.3537 5.43555 12.4624 7.57171 12.0496C7.68362 12.0291 7.75339 12.0182 7.86761 12.0051C8.02471 11.9872 8.47343 12.109 8.47343 12.109Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11.8779 10.5V18.5M11.8779 10.5L14.0134 12.5M11.8779 10.5L9.74243 12.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const agents: IconDef = users;
const chartsIcon: IconDef = [
  ["path", { d: "M21 21H10C6.70017 21 5.05025 21 4.02513 19.9749C3 18.9497 3 17.2998 3 14V3", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5", }],
  ["path", { d: "M13 10L13 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M18 13L18 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M8 13L8 20", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21 7.98693C19.16 7.98693 17.1922 8.24252 15.8771 6.49346C14.3798 4.50218 11.6202 4.50218 10.1229 6.49346C8.80782 8.24252 6.84003 7.98693 5 7.98693H3", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const downloadIcon: IconDef = [
  ["path", { d: "M2.99969 17.0002C2.99969 17.9302 2.99969 18.3952 3.10192 18.7767C3.37932 19.8119 4.18796 20.6206 5.22324 20.898C5.60474 21.0002 6.06972 21.0002 6.99969 21.0002L16.9997 21.0002C17.9297 21.0002 18.3947 21.0002 18.7762 20.898C19.8114 20.6206 20.6201 19.8119 20.8975 18.7767C20.9997 18.3952 20.9997 17.9302 20.9997 17.0002", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M16.4998 11.5002C16.4998 11.5002 13.1856 16.0002 11.9997 16.0002C10.8139 16.0002 7.49976 11.5002 7.49976 11.5002M11.9997 15.0002V3.00016", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];

/* Shell icons (same as the other screens). */
const chevronDown: IconDef = [
  ["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9.00005 6 9.00005", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const searchIcon: IconDef = [
  ["path", { d: "M17 17L21 21", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M19 11.5C19 15.6421 15.6421 19 11.5 19C7.35786 19 4 15.6421 4 11.5C4 7.35786 7.35786 4 11.5 4C15.6421 4 19 7.35786 19 11.5Z", stroke: "currentColor", strokeWidth: "1.5" }],
];
const panelIcon: IconDef = [
  ["path", { d: "M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M9.5 3L9.5 21", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M5 7H6M5 10H6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];

/* ------------------------------------------------- shared primitives -- */

function Skeleton({ width = "100%", height = 12, radius, className }: { width?: number | string; height?: number; radius?: number | string; className?: string }) {
  return <span className={"ui-sklc" + (className ? " " + className : "")} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

function Loading({ label = "Loading", className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div className={"ui-as-loading" + (className ? " " + className : "")} role="status" aria-busy="true" aria-label={label}>
      {children}
    </div>
  );
}

function EmptyState({ title, text, action, icon, bare }: { title: ReactNode; text?: ReactNode; action?: ReactNode; icon?: IconDef; bare?: boolean }) {
  return (
    <div className="ui-as-empty" data-bare={bare || undefined}>
      <div className="ui-estc" data-bare={bare || undefined}>
        {icon && (
          <span className="ui-estc__icon" aria-hidden="true">
            <Icon icon={icon} size={20} />
          </span>
        )}
        <p className="ui-estc__title">{title}</p>
        {text != null && text !== false && <p className="ui-estc__text">{text}</p>}
        {action && <div className="ui-estc__action">{action}</div>}
      </div>
    </div>
  );
}

/* Roving tabindex inside a tablist: arrows move, Home/End jump. */
function tablistKeys(event: ReactKeyboardEvent<HTMLElement>, ids: string[], value: string, onPick: (id: string) => void) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  const at = ids.indexOf(value);
  const next = step
    ? ids[(at + step + ids.length) % ids.length]
    : event.key === "Home"
      ? ids[0]
      : event.key === "End"
        ? ids[ids.length - 1]
        : undefined;
  if (next === undefined) return;
  event.preventDefault();
  onPick(next);
  const targets = [...event.currentTarget.querySelectorAll('[role="tab"], [role="radio"]')];
  (targets[ids.indexOf(next)] as HTMLElement | undefined)?.focus();
}

/* The affectUI spinner: an eight-spoke svg that the CSS spins. */
function Spinner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <line
          key={i}
          x1="8"
          y1="1.75"
          x2="8"
          y2="4.75"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity={1 - i * 0.11}
          transform={`rotate(${-i * 45} 8 8)`}
        />
      ))}
    </svg>
  );
}

/* The shell toast: one message at a time, auto-dismissed. */
function useToasts(): [ReactNode, (text: string) => void] {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const node = toast ? (
    <div className="ui-as-toast" role="status" key={toast.id}>
      <Icon icon={agents} size={14} />
      <span className="ui-as-toast__text">{toast.text}</span>
    </div>
  ) : null;
  return [node, (text: string) => setToast({ id: Date.now(), text })];
}

/* ----------------------------------------------- popover menu (ui-dmc) -- */
/* The affectUI dropdown-menu primitive: trigger render-prop, a popover panel
 * in the top layer, a menu list with a glow that follows the focus, typeahead
 * and full keyboard support. Copied from the site's compiled module. */

type MenuItem = {
  label: string;
  description?: string;
  icon?: IconDef;
  checked?: boolean;
  disabled?: boolean;
  divider?: boolean;
  danger?: boolean;
  onSelect?: () => void;
};

function MenuIcon({ icon }: { icon: IconDef }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true">
      {icon.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

function MenuTick() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="ui-dmc__tick" d="M5 14 8.5 17.5 19 6.5" pathLength={1} />
    </svg>
  );
}

const focusableMenuItems = (root: HTMLElement | null) =>
  root ? [...root.querySelectorAll<HTMLElement>(':scope > [role^="menuitem"]:not([aria-disabled="true"])')] : [];

const focusMenuItem = (item: HTMLElement | null | undefined) => {
  if (!item) return;
  item.focus({ preventScroll: true });
  item.scrollIntoView?.({ block: "nearest" });
};

const firstFocusableOutside = (root: HTMLElement | null, within: Element | null) => {
  if (!root) return null;
  const nodes = root.querySelectorAll<HTMLElement>("button, [href], input, [tabindex]");
  for (const node of nodes) if (!within?.contains(node)) return node;
  return null;
};

const refocusLater = (el: HTMLElement | null) =>
  window.setTimeout(() => {
    const active = document.activeElement;
    if (el?.isConnected && (!active || active === document.body)) el.focus({ preventScroll: true });
  });

const showPopover = (el: HTMLElement) => {
  if ("showPopover" in el && !el.matches(":popover-open")) el.showPopover();
};
const hidePopover = (el: HTMLElement) => {
  if ("hidePopover" in el && el.isConnected && el.matches(":popover-open")) el.hidePopover();
};

type RectLike = { width: number; height: number; left: number; right: number; top: number; bottom: number };
type Side = "top" | "bottom" | "left" | "right";
type Align = "start" | "end";

function placePopover(el: HTMLElement, trigger: RectLike, side: Side, align: Align, gap: number) {
  el.style.setProperty("--ui-dmc-trigger-w", `${Math.round(trigger.width)}px`);
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight;
  el.style.maxHeight = "";
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const room = {
    bottom: vh - trigger.bottom - gap - 8,
    top: trigger.top - gap - 8,
    right: vw - trigger.right - gap - 8,
    left: trigger.left - gap - 8,
  };
  const flip: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };
  let side2 = side;
  let align2 = align;
  let top: number;
  let left: number;
  const vertical = side2 === "top" || side2 === "bottom";
  if (room[side2] < (vertical ? h : w) && room[flip[side2]] > room[side2]) side2 = flip[side2];
  if (!vertical && room[side2] < w) {
    side2 = "bottom";
    top = trigger.bottom - 2;
    left = Math.min(Math.max(8, trigger.left + 16), vw - 8 - w);
    el.style.maxHeight = `${Math.max(120, vh - top - 8)}px`;
  } else if (side2 === "top" || side2 === "bottom") {
    const height = Math.min(h, Math.max(120, room[side2]));
    top = side2 === "bottom" ? trigger.bottom + gap : trigger.top - gap - height;
    left = align2 === "start" ? trigger.left : trigger.right - w;
    if (align2 === "start" && left + w > vw - 8 && trigger.right - w >= 8) {
      align2 = "end";
      left = trigger.right - w;
    } else if (align2 === "end" && left < 8 && trigger.left + w <= vw - 8) {
      align2 = "start";
      left = trigger.left;
    }
    left = Math.min(Math.max(8, left), vw - 8 - w);
    if (h > height) el.style.maxHeight = `${height}px`;
  } else {
    left = side2 === "right" ? trigger.right + gap : trigger.left - gap - w;
    top = align2 === "start" ? trigger.top : trigger.bottom - h;
    if (top + h > vh - 8) top = Math.max(8, vh - 8 - h);
    if (top < 8) top = 8;
    if (h > vh - 16) el.style.maxHeight = `${vh - 16}px`;
  }
  el.style.top = `${Math.round(top)}px`;
  el.style.left = `${Math.round(left)}px`;
  el.dataset.side = side2;
  el.dataset.align = align2;
}

function MenuList({ id, items, empty, labelledBy, label, onPick, onClose }: {
  id: string;
  items: MenuItem[];
  empty: string;
  labelledBy?: string;
  label?: string;
  onPick: () => void;
  onClose: (close: boolean) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [glow, setGlow] = useState<{ top: number; height: number; danger: boolean } | null>(null);
  const typeahead = useRef({ text: "", at: 0 });
  const typeaheadFind = (key: string) => {
    const now = Date.now();
    typeahead.current.text = now - typeahead.current.at > 700 ? key : typeahead.current.text + key;
    typeahead.current.at = now;
    const query = typeahead.current.text.toLowerCase();
    const rows = focusableMenuItems(listRef.current);
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const from = query.length === 1 ? at + 1 : Math.max(at, 0);
    for (let i = 0; i < rows.length; i++) {
      const row = rows[(from + i) % rows.length];
      if ((items[Number(row.dataset.index)]?.label ?? "").toLowerCase().startsWith(query)) return focusMenuItem(row);
    }
  };
  const pick = (index: number) => {
    const item = items[index];
    if (item && !item.disabled) {
      item.onSelect?.();
      onPick();
    }
  };
  const onMenuKeyDown = (event: React.KeyboardEvent) => {
    const rows = focusableMenuItems(listRef.current);
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const index = at >= 0 ? Number(rows[at].dataset.index) : -1;
    const move = (target: number) => {
      if (rows.length) focusMenuItem(rows[(target + rows.length) % rows.length]);
    };
    switch (event.key) {
      case "ArrowDown": return move(at + 1);
      case "ArrowUp": return move(at < 0 ? -1 : at - 1);
      case "Home":
      case "PageUp": return move(0);
      case "End":
      case "PageDown": return move(-1);
      case "Escape": return onClose(true);
      case "Enter":
      case " ": return (event.key === " " && Date.now() - typeahead.current.at < 700 ? typeaheadFind(" ") : pick(index));
      case "Tab": return onClose(true);
      default:
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) typeaheadFind(event.key);
    }
  };
  return (
    <div
      ref={listRef}
      id={id}
      className="ui-dmc__list"
      role="menu"
      aria-orientation="vertical"
      aria-labelledby={labelledBy}
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onMenuKeyDown}
      onFocus={(event) => {
        const target = event.target as HTMLElement;
        if (target === listRef.current || target.parentElement !== listRef.current) return setGlow(null);
        setGlow({ top: target.offsetTop, height: target.offsetHeight, danger: target.hasAttribute("data-danger") });
      }}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!next || next.parentElement !== listRef.current) setGlow(null);
      }}
      onPointerLeave={() => {
        if (listRef.current?.contains(document.activeElement) && document.activeElement !== listRef.current) listRef.current?.focus({ preventScroll: true });
      }}
    >
      {glow && (
        <span className="ui-dmc__glow" aria-hidden="true" data-danger={glow.danger || undefined} style={{ transform: `translateY(${glow.top}px)`, height: glow.height }} />
      )}
      {items.length === 0 && <span className="ui-dmc__empty">{empty}</span>}
      {items.map((item, index) => {
        const checkable = item.checked !== undefined;
        const role = checkable ? "menuitemradio" : "menuitem";
        return (
          <Fragment key={`${index}-${item.label}`}>
            {item.divider && index > 0 && <span className="ui-dmc__sep" role="separator" />}
            <div
              className="ui-dmc__item"
              role={role}
              tabIndex={-1}
              data-index={index}
              aria-checked={checkable ? !!item.checked : undefined}
              aria-disabled={item.disabled || undefined}
              data-danger={item.danger || undefined}
              onPointerDown={(event) => event.preventDefault()}
              onPointerMove={(event) => {
                const row = event.currentTarget;
                if (item.disabled) {
                  if (document.activeElement !== listRef.current) listRef.current?.focus({ preventScroll: true });
                  return;
                }
                if (document.activeElement !== row) row.focus({ preventScroll: true });
              }}
              onClick={() => pick(index)}
            >
              {item.icon && (
                <span className="ui-dmc__icon" aria-hidden="true">
                  <MenuIcon icon={item.icon} />
                </span>
              )}
              <span className="ui-dmc__label">
                <span className="ui-dmc__text" title={item.label}>{item.label}</span>
              </span>
              {checkable && (
                <span className="ui-dmc__check" aria-hidden="true">
                  {item.checked && <MenuTick />}
                </span>
              )}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}

function Popover({ trigger, items, align = "start", side = "bottom", title, open: openProp, defaultOpen = false, onOpenChange, menuClassName, width, empty = "Nothing here yet", className, "aria-label": ariaLabel }: {
  trigger: (props: { open: boolean; toggle: (event?: React.MouseEvent) => void; triggerProps: Record<string, unknown> }) => ReactNode;
  items: MenuItem[];
  align?: Align;
  side?: Side;
  title?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  menuClassName?: string;
  width?: number;
  empty?: string;
  className?: string;
  "aria-label"?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const triggerId = `${uid}-trigger`;
  const menuId = `${uid}-menu`;
  const titleId = `${uid}-title`;
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const rootRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusMode = useRef<"first" | "last" | "menu">("first");
  const menuItems = Array.isArray(items) ? items.filter(Boolean) : [];
  const setOpen = (next: boolean) => {
    if (next !== open) {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    }
  };
  const anchor = () => firstFocusableOutside(rootRef.current, panelRef.current);
  const close = (mode?: boolean | "now") => {
    if (mode === "now") anchor()?.focus({ preventScroll: true });
    setOpen(false);
    if (mode === true) refocusLater(anchor());
  };
  const toggle = (event?: React.MouseEvent) => {
    focusMode.current = event?.detail ? "menu" : "first";
    setOpen(!open);
  };
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    showPopover(panel);
    const place = () =>
      rootRef.current && placePopover(panel, rootRef.current.getBoundingClientRect(), side, align, 6);
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(panel);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      observer?.disconnect();
      hidePopover(panel);
    };
  }, [open, side, align]);
  useEffect(() => {
    if (!open) return;
    const list = panelRef.current?.querySelector<HTMLElement>(":scope > .ui-dmc__list");
    if (!list) return;
    if (focusMode.current === "menu") return list.focus({ preventScroll: true });
    const rows = focusableMenuItems(list);
    const checked = rows.find((row) => row.getAttribute("aria-checked") === "true");
    focusMenuItem((focusMode.current === "last" ? rows[rows.length - 1] : (checked ?? rows[0])) ?? list);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  });
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (open || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    if (panelRef.current?.contains(event.target as Node)) return;
    event.preventDefault();
    focusMode.current = event.key === "ArrowUp" ? "last" : "first";
    setOpen(true);
  };
  const onBlur = (event: React.FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (open && next && !rootRef.current?.contains(next)) close(false);
  };
  const triggerProps = {
    id: triggerId,
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": open ? menuId : undefined,
    onClick: toggle,
  };
  return (
    <span ref={rootRef} className={["ui-dmc", className].filter(Boolean).join(" ")} onKeyDown={onKeyDown} onBlur={onBlur}>
      {trigger({ open, toggle, triggerProps })}
      {open && (
        <div
          ref={panelRef}
          className={["ui-dmc__panel", menuClassName].filter(Boolean).join(" ")}
          popover="manual"
          data-side={side}
          data-align={align}
          style={width == null ? undefined : { width, maxWidth: "calc(100vw - 16px)" }}
        >
          {title && <span className="ui-dmc__title" id={titleId}>{title}</span>}
          <MenuList
            id={menuId}
            items={menuItems}
            empty={empty}
            labelledBy={title ? titleId : ariaLabel ? undefined : triggerId}
            label={title ? undefined : ariaLabel}
            onPick={() => close(true)}
            onClose={close}
          />
        </div>
      )}
    </span>
  );
}

/* The shell's menu wrapper: the popover with the workbench's menu chrome. */
function Menu({ trigger, items, align = "start", side = "bottom", title, className }: {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  items: MenuItem[];
  align?: Align;
  side?: Side;
  title?: string;
  className?: string;
}) {
  return (
    <Popover
      trigger={({ open, toggle }) => trigger({ open, toggle: () => toggle() })}
      items={items}
      align={align}
      side={side}
      title={title}
      className={["ui-as-anchor", className].filter(Boolean).join(" ")}
      menuClassName="ui-as-popover ui-as-menu"
    />
  );
}

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() : "";
};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const compactCount = (n: number) =>
  n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;

/* -------------------------------------------------- workbench shell -- */
/* The affectUI workbench app shell: sidebar with nav groups, workspace and
 * user headers, a search button and resizable rails. Copied from the site's
 * compiled module (the shell the orchestration screen renders inside). */

type SideItem = { label: string; icon: IconDef; count?: number };
type SideGroup = { label: string; items: SideItem[] };

function AppScreen({ children, active, nav, groups, workspace = "Acme", workspaceMeta, user = { name: "Alex Morgan" }, onNavigate, className }: {
  children: ReactNode;
  active?: string;
  nav?: SideItem[];
  groups?: SideGroup[];
  workspace?: string;
  workspaceMeta?: string;
  user?: { name: string; avatar?: string; email?: string };
  onNavigate?: (label: string) => void;
  className?: string;
  /** The shell accepts this (the screen passes false); the Clean shell shows no side cards. */
  sideCards?: boolean;
}) {
  const app = useRef<HTMLDivElement>(null);
  const sidebarWidth = { default: 272, min: 220, max: 380 };
  const [sideW, setSideW] = useState(sidebarWidth.default);
  const [narrow, setNarrow] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [resizing, setResizing] = useState(false);
  useLayoutEffect(() => {
    const node = app.current;
    if (!node) return;
    const measure = () => setNarrow(node.offsetWidth <= 768);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const workspaceName = workspace.trim() || "Workspace";
  const userName = user.name.trim();
  const drawerView = narrow && drawer ? "side" : null;
  const renderItem = (item: SideItem, i: number) => (
    <button key={`${i}-${item.label}`} type="button" className="ui-as-side__item" aria-current={active === item.label ? "page" : undefined} title={item.label} onClick={() => onNavigate?.(item.label)}>
      <Icon icon={item.icon} size={16} />
      <span className="ui-as-side__text" title={item.label}>{item.label}</span>
      {!!item.count && item.count > 0 && (
        <span className="ui-as-side__count" title={item.count.toLocaleString()}>{compactCount(item.count)}</span>
      )}
    </button>
  );
  return (
    <div
      ref={app}
      className={["ui-as", "ui-as-app", className].filter(Boolean).join(" ")}
      style={{ "--side-w": `${sideW}px` } as CSSProperties}
      data-drawer={(narrow && drawer) || undefined}
      data-resizing={resizing || undefined}
    >
      <button
        className="ui-as-icon-btn ui-as-side-open"
        type="button"
        aria-label="Open sidebar"
        tabIndex={drawerView ? 0 : -1}
        onClick={() => (narrow ? setDrawer(true) : setDrawer(false))}
      >
        <Icon icon={panelIcon} size={16} />
      </button>
      <div className="ui-as-scrim" aria-hidden="true" onClick={() => setDrawer(false)} />
      <aside className="ui-as-side" inert={(narrow && !drawer) ? true : undefined}>
        <header className="ui-as-side__head">
          <button type="button" className="ui-as-side__workspace" aria-haspopup="menu" aria-expanded={false} title={`${workspaceName} · ${workspaceMeta ?? ""}`}>
            <span className="ui-as-side__logo">{initials(workspaceName)}</span>
            <span className="ui-as-side__name" title={workspaceName}>{workspaceName}</span>
            <Icon icon={chevronDown} size={13} />
          </button>
          <span className="ui-as-side__tools">
            <button
              className="ui-as-icon-btn"
              type="button"
              aria-label={narrow ? "Close sidebar" : "Collapse sidebar"}
              onClick={() => setDrawer(false)}
            >
              <Icon icon={panelIcon} size={16} />
            </button>
          </span>
        </header>
        <button className="ui-as-side__search" type="button" aria-keyshortcuts="Meta+K" aria-haspopup="dialog" aria-expanded={false}>
          <Icon icon={searchIcon} size={15} />
          <span>Search…</span>
          <kbd>⌘K</kbd>
        </button>
        <nav className="ui-as-side__nav" aria-label="Main menu">
          <div className="ui-as-side__group">{(nav ?? []).map(renderItem)}</div>
          {(groups ?? []).map((group, i) => (
            <div key={`${i}-${group.label}`} className="ui-as-side__group">
              <span className="ui-as-side__label">{group.label}</span>
              {group.items.map(renderItem)}
            </div>
          ))}
        </nav>
        <div className="ui-as-side__foot">
          <button type="button" className="ui-as-user" aria-haspopup="menu" aria-expanded={false} aria-label={userName}>
            <span className="ui-as-user__initials">{initials(userName)}</span>
            <span className="ui-as-user__name" title={userName}>{userName}</span>
            <Icon icon={chevronDown} size={13} />
          </button>
        </div>
      </aside>
      {!narrow && (
        <div
          className="ui-as-resizer"
          data-edge="left"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          aria-valuenow={sideW}
          aria-valuemin={sidebarWidth.min}
          aria-valuemax={sidebarWidth.max}
          tabIndex={0}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const node = app.current;
            const scale = node && node.offsetWidth ? node.getBoundingClientRect().width / node.offsetWidth : 1;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.preventDefault();
            setResizing(true);
            const move = (moveEvent: PointerEvent) => setSideW(clamp(Math.round(sideW + (moveEvent.clientX - event.clientX) / (scale || 1)), sidebarWidth.min, sidebarWidth.max));
            const end = () => {
              setResizing(false);
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", end);
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", end);
          }}
          onDoubleClick={() => setSideW(sidebarWidth.min)}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 48 : 16;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              setSideW(clamp(sideW + (event.key === "ArrowRight" ? step : -step), sidebarWidth.min, sidebarWidth.max));
            }
            if (event.key === "Home") setSideW(sidebarWidth.min);
            if (event.key === "End") setSideW(sidebarWidth.max);
          }}
        />
      )}
      <main className="ui-as-main" inert={drawerView === "side" ? true : undefined}>
        {children}
      </main>
    </div>
  );
}

/* ------------------------------------------------ screen: orchestration -- */

type AgentStatus = "queued" | "running" | "waiting" | "done" | "failed" | "stopped";
type AgentTask = { task: string; tool?: string; result: string; tokens: number; ms: number; status?: "running" | "failed" };
type AgentRate = { tokens: number; cost: number };
type Agent = {
  id: string;
  parent?: string;
  name: string;
  role: string;
  task: string;
  model: string;
  maker?: "anthropic" | "openai" | "google";
  tools?: string[];
  status: AgentStatus;
  start?: number;
  end?: number;
  tokensIn?: number;
  tokensOut?: number;
  tokensCached?: number;
  cost?: number;
  rate?: AgentRate;
  tasks?: AgentTask[];
  ask?: string;
  error?: string;
  retryOf?: string;
  context?: { limit: number; blocks: ContextBlock[] };
  /** An optional custom mark (ReactNode) that replaces the maker logo. */
  mark?: ReactNode;
};
type AgentTool = { id: string; label: string; icon: IconDef };
type RunEvent = { id: string; at: number; agent: string; type: "start" | "handoff" | "tool" | "approval" | "error" | "retry" | "done"; text: string };
type Span = {
  id: string;
  agent: string;
  name: string;
  kind: "agent" | "llm" | "tool";
  start: number;
  end?: number;
  status: "running" | "waiting" | "done" | "failed";
  detail?: string;
};
type ContextBlock = { id: string; label: string; kind: string; tokens: number; detail?: string; icon?: ReactNode; items?: { label: string; icon?: ReactNode }[] };
type Live = { tokensIn: number; tokensOut: number; tokensCached: number; cost: number; ms: number | undefined; counted: boolean; priced: boolean };

export type AgentOrchestrationLabels = {
  start?: string;
  pause?: string;
  resume?: string;
  stop?: string;
  restart?: string;
};

export type AgentOrchestrationProps = {
  workspace?: string;
  project?: string;
  runId?: string;
  agents?: Agent[];
  tools?: AgentTool[];
  spans?: Span[];
  events?: RunEvent[];
  elapsed?: number;
  live?: boolean;
  defaultTab?: string;
  onSelect?: (agent: Agent | null) => void;
  onResolve?: (agent: Agent, decision: "approve" | "reject") => void;
  onRunControl?: (action: "start" | "pause" | "resume" | "stop" | "restart") => void;
  labels?: AgentOrchestrationLabels;
  loading?: boolean;
  empty?: boolean;
  user?: { name: string; avatar?: string; email?: string };
  onNavigate?: (label: string) => void;
  className?: string;
};

/* ----------------------------------------------------------- formatters -- */

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const fmt = (value: number) => {
  const v = Number.isFinite(value) ? Math.max(0, value) : 0;
  return v >= 999950 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(1)}K` : `${Math.round(v)}`;
};
const money = (value: number) =>
  Number.isFinite(value)
    ? value > 0 && value < 0.005
      ? `<$0.01`
      : `$${value < 100 ? value.toFixed(2) : numberFormat.format(Math.round(value))}`
    : `–`;
const msLabel = (value: number) => {
  if (!Number.isFinite(value) || value < 0) return `–`;
  if (value < 1e3) return `${Math.round(value)}ms`;
  if (value < 1e4) return `${(value / 1e3).toFixed(1)}s`;
  const s = Math.round(value / 1e3);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${Math.floor(h / 24)}d ${h % 24}h`;
};
const clock = (value: number) => {
  const s = Math.max(0, Math.floor(value / 1e3));
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${m}:${ss}` : `${m}:${ss}`;
};
const initial = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? "";
const reducedMotion = () =>
  typeof window < "u" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const isLive = (status: AgentStatus) => status === "running" || status === "waiting";

/* Live values: agents with a rate keep counting while the run runs. */
const liveOf = (agent: Agent, now: number, elapsed: number): Live => {
  const running = agent.status === "running" && agent.rate ? Math.max(0, now - elapsed) / 1e3 : 0;
  const tokens = running * (agent.rate?.tokens ?? 0);
  return {
    tokensIn: (agent.tokensIn ?? 0) + Math.round(tokens * 0.78),
    tokensOut: (agent.tokensOut ?? 0) + Math.round(tokens * 0.22),
    tokensCached: agent.tokensCached ?? 0,
    cost: (agent.cost ?? 0) + running * (agent.rate?.cost ?? 0),
    ms: agent.start === undefined ? undefined : Math.max(0, (agent.end ?? now) - agent.start),
    counted: agent.tokensIn !== undefined || agent.tokensOut !== undefined || !!agent.rate?.tokens,
    priced: agent.cost !== undefined || !!agent.rate?.cost,
  };
};

const STATUS_LABELS: Record<AgentStatus, string> = {
  queued: "Queued",
  running: "Running",
  waiting: "Needs you",
  done: "Done",
  failed: "Failed",
  stopped: "Stopped",
};

/* Build the trace spans for one agent: the run bar plus its LLM and tool
 * calls, stretched to fill the gap between the logged steps. */
const spansOf = (agent: Agent, tools: AgentTool[], now: number): Span[] => {
  if (agent.start === undefined) return [];
  const run: Span = {
    id: `${agent.id}:run`,
    agent: agent.id,
    name: agent.name,
    kind: "agent",
    start: agent.start,
    end: isLive(agent.status) ? undefined : agent.end,
    status:
      agent.status === "failed"
        ? "failed"
        : agent.status === "running"
          ? "running"
          : agent.status === "waiting"
            ? "waiting"
            : "done",
    detail: agent.model,
  };
  const rows = agent.tasks ?? [];
  const parts: { kind: "llm" | "tool"; ms: number; row: AgentTask; open: boolean }[] = [];
  for (const row of rows) {
    const open = row.status === "running";
    parts.push({ kind: "llm", ms: 300 + row.tokens * 0.12, row, open: open && !row.tool });
    if (row.tool) parts.push({ kind: "tool", ms: row.ms || 200, row, open });
  }
  const closed = parts.filter((part) => !part.open);
  const sum = closed.reduce((acc, part) => acc + part.ms + 80, 200);
  const end = agent.end ?? Math.max(agent.start + 1e3, now);
  const slack =
    end - agent.start - (parts.some((part) => part.open) ? 1200 : 300);
  const scale = sum > slack ? Math.max(0.05, slack / sum) : 1;
  const llmSum = closed.reduce((acc, part) => acc + (part.kind === "llm" ? part.ms : 0), 0);
  const stretch = sum < slack && llmSum ? 1 + (slack - sum) / llmSum : 1;
  let at = agent.start + 200 * scale;
  const spans: Span[] = [run];
  parts.forEach((part, index) => {
    const name =
      part.kind === "llm"
        ? agent.model
        : (tools.find((tool) => tool.id === part.row.tool)?.label ?? part.row.tool ?? "Tool");
    const failed = part.row.status === "failed" && part.kind === "tool";
    if (part.open) {
      spans.push({
        id: `${agent.id}:${index}`,
        agent: agent.id,
        name,
        kind: part.kind,
        start: Math.min(at, now - 600),
        status: isLive(agent.status) ? "running" : agent.status === "failed" ? "failed" : "done",
        end: isLive(agent.status) ? undefined : agent.end,
        detail: part.row.task,
      });
      return;
    }
    const ms = part.ms * scale * (part.kind === "llm" ? stretch : 1);
    spans.push({
      id: `${agent.id}:${index}`,
      agent: agent.id,
      name,
      kind: part.kind,
      start: at,
      end: at + ms,
      status: failed ? "failed" : "done",
      detail:
        part.kind === "llm"
          ? `${fmt(part.row.tokens)} ${Math.round(part.row.tokens) === 1 ? "token" : "tokens"}`
          : part.row.task,
    });
    at += ms + 80 * scale;
  });
  return spans;
};

/* Build the context blocks for one agent from its tools and results. */
const contextOf = (agent: Agent, tools: AgentTool[]): { limit: number; blocks: ContextBlock[] } => {
  if (agent.context) return agent.context;
  const results = (agent.tasks ?? []).filter((task) => task.result);
  const tools2 = (agent.tools ?? [])
    .map((id) => tools.find((tool) => tool.id === id))
    .filter((tool): tool is AgentTool => !!tool);
  const head: ContextBlock[] = [
    { id: "system", label: "System prompt", kind: "system", tokens: 2400, detail: "Role, rules and output format" },
    {
      id: "tools",
      label: "Tools",
      kind: "tools",
      tokens: 900 + tools2.length * 640,
      detail: `${tools2.length} tools`,
      items: tools2.map((tool) => ({ label: tool.label, icon: <Icon icon={tool.icon} size={12} /> })),
    },
    {
      id: "brief",
      label: agent.parent ? "Handoff brief" : "Brief",
      kind: "memory",
      tokens: agent.parent ? 1900 : 3200,
      detail: agent.task,
    },
  ];
  const tail: ContextBlock[] = [
    ...results.map((task, i) => ({
      id: `r${i}`,
      label: task.result,
      kind: "result",
      tokens: task.tokens,
      detail: task.task,
    })),
    {
      id: "chat",
      label: "Conversation",
      kind: "chat",
      tokens: Math.max(1200, Math.round((agent.tokensIn ?? 0) * 0.2)),
      detail: "Its turns so far",
    },
  ];
  const headSum = head.reduce((acc, block) => acc + block.tokens, 0);
  const target = Math.min(120320, Math.max(headSum + 4e3, Math.round((agent.tokensIn ?? 0) * 0.85)));
  const tailSum = tail.reduce((acc, block) => acc + block.tokens, 0);
  const scale = Math.max(0, target - headSum) / Math.max(1, tailSum);
  const scaled = tail.map((block) => ({ ...block, tokens: Math.max(300, Math.round(block.tokens * scale)) }));
  const over = headSum + scaled.reduce((acc, block) => acc + block.tokens, 0) - 122880;
  if (over > 0) {
    const factor = 1 - over / scaled.reduce((acc, block) => acc + block.tokens, 0);
    scaled.forEach((block) => (block.tokens = Math.max(1, Math.floor(block.tokens * factor))));
  }
  return { limit: 128e3, blocks: [...head, ...scaled] };
};

/* ---------------------------------------------------------- demo data -- */
/* The sample run from the site: an orchestrator writing a market report with
 * research, analysis, writing and review branches — including a failed agent
 * and its retry, and an approval the Writer waits on. */

const ELAPSED = 94e3;

const TOOLS: AgentTool[] = [
  { id: "web", label: "Web search", icon: globe02 },
  { id: "browse", label: "Browser", icon: browser },
  { id: "filings", label: "Filings API", icon: folderOpen },
  { id: "sql", label: "SQL", icon: database },
  { id: "python", label: "Python", icon: code },
  { id: "charts", label: "Charts", icon: chartsIcon },
  { id: "docs", label: "Docs", icon: note01 },
  { id: "cite", label: "Citations", icon: citations },
  { id: "handoff", label: "Handoff", icon: workflowSquare01 },
  { id: "slack", label: "Slack", icon: message01 },
];

const AGENTS: Agent[] = [
  {
    id: "orch",
    name: "Orchestrator",
    role: "Orchestrator",
    task: "Write the Q4 market report on European e-bike makers",
    model: "Opus 5.5",
    maker: "anthropic",
    tools: ["handoff", "docs", "slack"],
    status: "running",
    start: 0,
    tokensIn: 38400,
    tokensOut: 6200,
    tokensCached: 22100,
    cost: 0.62,
    rate: { tokens: 90, cost: 0.0011 },
    tasks: [
      { task: "Split the brief into five parts", tool: "docs", result: "5 parts, 1 owner each", tokens: 4100, ms: 900 },
      { task: "Start the Researcher", tool: "handoff", result: "Brief handed over", tokens: 1200, ms: 140 },
      { task: "Start the Data analyst", tool: "handoff", result: "Brief handed over", tokens: 1100, ms: 160 },
      { task: "Start the Writer with the findings", tool: "handoff", result: "Brief handed over", tokens: 6800, ms: 180 },
      { task: "Start the Fact-checker", tool: "handoff", result: "58 claims to check", tokens: 3900, ms: 150 },
      { task: "Post progress to #market-research", tool: "slack", result: "Waiting on checks", tokens: 900, ms: 420, status: "running" },
    ],
  },
  {
    id: "research",
    parent: "orch",
    name: "Researcher",
    role: "Research",
    task: "Find what each maker sold, at what price, and why",
    model: "Sonnet 5.5",
    maker: "anthropic",
    tools: ["docs", "web"],
    status: "done",
    start: 1200,
    end: 41800,
    tokensIn: 52300,
    tokensOut: 7900,
    tokensCached: 18400,
    cost: 0.27,
    tasks: [
      { task: "Plan three research tracks", tool: "docs", result: "Search, filings, competitors", tokens: 2600, ms: 600 },
      { task: "Merge what the trackers found", tool: "docs", result: "1 findings doc, 41 sources", tokens: 14200, ms: 1800 },
      { task: "Flag the weakest sources", result: "6 sources marked low", tokens: 3100, ms: 0 },
    ],
  },
  {
    id: "search",
    parent: "research",
    name: "Web search",
    role: "Research",
    task: "Find 2025 sales figures for the twelve largest makers",
    model: "Gemini 3.8 Flash",
    maker: "google",
    tools: ["web"],
    status: "done",
    start: 2400,
    end: 14600,
    tokensIn: 21800,
    tokensOut: 2100,
    tokensCached: 4e3,
    cost: 0.02,
    tasks: [
      { task: "Search sales figures 2025", tool: "web", result: "48 results", tokens: 3200, ms: 1400 },
      { task: "Search unit sales by country", tool: "web", result: "31 results", tokens: 2900, ms: 1200 },
      { task: "Rank the 18 best sources", result: "18 sources kept", tokens: 4400, ms: 0 },
    ],
  },
  {
    id: "reader",
    parent: "search",
    name: "Page reader",
    role: "Research",
    task: "Read the 18 best sources in full and pull the numbers",
    model: "Gemini 3.8 Flash",
    maker: "google",
    tools: ["browse"],
    status: "done",
    start: 6100,
    end: 13200,
    tokensIn: 64200,
    tokensOut: 3300,
    tokensCached: 0,
    cost: 0.04,
    tasks: [
      { task: "Read 9 trade press articles", tool: "browse", result: "9 pages, 27 figures", tokens: 28e3, ms: 2200 },
      { task: "Read 9 maker press releases", tool: "browse", result: "9 pages, 19 figures", tokens: 31500, ms: 2400 },
    ],
  },
  {
    id: "competitors",
    parent: "research",
    name: "Competitor scan",
    role: "Research",
    task: "Compare price, range and channels across nine makers",
    model: "GPT-6 Mini",
    maker: "openai",
    tools: ["web", "browse"],
    status: "done",
    start: 3e3,
    end: 38500,
    tokensIn: 33600,
    tokensOut: 5400,
    tokensCached: 9200,
    cost: 0.05,
    tasks: [
      { task: "List the nine makers' ranges", tool: "web", result: "9 ranges, 112 models", tokens: 6200, ms: 2100 },
      { task: "Compare sales channels", tool: "browse", result: "D2C 41%, dealers 59%", tokens: 8800, ms: 3400 },
      { task: "Build the comparison table", result: "9 × 6 table", tokens: 5100, ms: 0 },
    ],
  },
  {
    id: "pricing",
    parent: "competitors",
    name: "Pricing scraper",
    role: "Research",
    task: "Collect list prices for 64 models from the makers' shops",
    model: "Gemini 3.8 Flash",
    maker: "google",
    tools: ["browse", "python"],
    status: "done",
    start: 5200,
    end: 21700,
    tokensIn: 41900,
    tokensOut: 2600,
    tokensCached: 0,
    cost: 0.03,
    tasks: [
      { task: "Open 9 online shops", tool: "browse", result: "9 shops reached", tokens: 9400, ms: 3100 },
      { task: "Read 64 product pages", tool: "browse", result: "64 prices, 3 missing", tokens: 26700, ms: 6200 },
      { task: "Convert to euros", tool: "python", result: "Median €3,290", tokens: 1800, ms: 600 },
    ],
  },
  {
    id: "analyst",
    parent: "orch",
    name: "Data analyst",
    role: "Analysis",
    task: "Size the market and model its growth up to 2028",
    model: "GPT-6 Sol",
    maker: "openai",
    tools: ["sql", "python", "docs"],
    status: "done",
    start: 12800,
    end: 71400,
    tokensIn: 47100,
    tokensOut: 8600,
    tokensCached: 20300,
    cost: 0.31,
    tasks: [
      { task: "Load the research into tables", tool: "sql", result: "4 tables, 1,284 rows", tokens: 5200, ms: 1300 },
      { task: "Fit the growth model", tool: "python", result: "CAGR 9.4% to 2028", tokens: 9900, ms: 4800 },
      { task: "Write up the method", tool: "docs", result: "1 page, 3 caveats", tokens: 4300, ms: 700 },
    ],
  },
  {
    id: "filings",
    parent: "analyst",
    name: "Filings reader",
    role: "Analysis",
    task: "Pull revenue and margins from seven annual reports",
    model: "Sonnet 5.5",
    maker: "anthropic",
    tools: ["filings", "python"],
    status: "done",
    start: 13500,
    end: 33e3,
    tokensIn: 88400,
    tokensOut: 4100,
    tokensCached: 12e3,
    cost: 0.19,
    tasks: [
      { task: "Fetch 7 annual reports", tool: "filings", result: "7 PDFs, 1,912 pages", tokens: 3100, ms: 2600 },
      { task: "Extract revenue and margins", tool: "python", result: "7 × 5 figures", tokens: 61e3, ms: 5900 },
      { task: "Check the totals add up", tool: "python", result: "All 7 reconcile", tokens: 4800, ms: 900 },
    ],
  },
  {
    id: "sizing",
    parent: "analyst",
    name: "Market sizing",
    role: "Analysis",
    task: "Estimate the 2025 market size for each country",
    model: "GPT-6 Mini",
    maker: "openai",
    tools: ["sql", "python"],
    status: "done",
    start: 34100,
    end: 58900,
    tokensIn: 26700,
    tokensOut: 3800,
    tokensCached: 8800,
    cost: 0.04,
    tasks: [
      { task: "Join sales with prices", tool: "sql", result: "14 countries", tokens: 4100, ms: 1100 },
      { task: "Estimate the missing countries", tool: "python", result: "3 estimated", tokens: 6600, ms: 3900 },
      { task: "Sum the market", tool: "python", result: "€11.8B in 2025", tokens: 2900, ms: 400 },
    ],
  },
  {
    id: "charts",
    parent: "analyst",
    name: "Chart builder",
    role: "Analysis",
    task: "Draw the six charts for the report",
    model: "Sonnet 5.5",
    maker: "anthropic",
    tools: ["charts", "python"],
    status: "done",
    start: 59400,
    end: 70200,
    tokensIn: 14300,
    tokensOut: 5200,
    tokensCached: 6100,
    cost: 0.08,
    tasks: [
      { task: "Market size by country", tool: "charts", result: "Bar chart", tokens: 3600, ms: 1200 },
      { task: "Growth to 2028", tool: "charts", result: "Line chart", tokens: 3100, ms: 1100 },
      { task: "Price bands", tool: "charts", result: "4 more charts", tokens: 7400, ms: 2600 },
    ],
  },
  {
    id: "writer",
    parent: "orch",
    name: "Writer",
    role: "Writing",
    task: "Draft the report from the findings and the charts",
    model: "Opus 5.5",
    maker: "anthropic",
    tools: ["docs", "handoff", "cite"],
    status: "waiting",
    start: 44e3,
    tokensIn: 29800,
    tokensOut: 3900,
    tokensCached: 15600,
    cost: 0.34,
    ask: "Quote two paywalled analyst reports in section 3? Both are licensed for internal use only.",
    tasks: [
      { task: "Read the findings doc", tool: "docs", result: "41 sources, 6 low", tokens: 16400, ms: 900 },
      { task: "Agree the outline", tool: "handoff", result: "6 sections approved", tokens: 2800, ms: 300 },
    ],
  },
  {
    id: "outline",
    parent: "writer",
    name: "Outline",
    role: "Writing",
    task: "Outline six sections and the executive summary",
    model: "Sonnet 5.5",
    maker: "anthropic",
    tools: ["docs"],
    status: "done",
    start: 44600,
    end: 52300,
    tokensIn: 12100,
    tokensOut: 2400,
    tokensCached: 6e3,
    cost: 0.05,
    tasks: [
      { task: "Draft the outline", tool: "docs", result: "6 sections, 22 points", tokens: 5900, ms: 1200 },
      { task: "Write the summary bullets", tool: "docs", result: "5 bullets", tokens: 3100, ms: 700 },
    ],
  },
  {
    id: "drafter",
    parent: "writer",
    name: "Section drafter",
    role: "Writing",
    task: "Write sections 1–6 with a citation for every number",
    model: "Sonnet 5.5",
    maker: "anthropic",
    tools: ["docs", "cite"],
    status: "queued",
  },
  {
    id: "checker",
    parent: "orch",
    name: "Fact-checker",
    role: "Review",
    task: "Check every number and quote in the findings",
    model: "Sonnet 5.5",
    maker: "anthropic",
    tools: ["docs", "handoff", "cite"],
    status: "running",
    start: 72e3,
    tokensIn: 18200,
    tokensOut: 1900,
    tokensCached: 9700,
    cost: 0.09,
    rate: { tokens: 60, cost: 4e-4 },
    tasks: [
      { task: "List the claims to check", tool: "docs", result: "58 claims", tokens: 6100, ms: 700 },
      { task: "Split them into batches", result: "1 batch of 58", tokens: 1400, ms: 0 },
      { task: "Wait for the claim checks", tool: "handoff", result: "", tokens: 300, ms: 0, status: "running" },
    ],
  },
  {
    id: "claims",
    parent: "checker",
    name: "Claim check",
    role: "Review",
    task: "Check 58 claims against their sources",
    model: "GPT-6 Mini",
    maker: "openai",
    tools: ["web", "filings"],
    status: "failed",
    start: 73100,
    end: 81600,
    tokensIn: 22400,
    tokensOut: 2600,
    tokensCached: 0,
    cost: 0.03,
    error: "Rate limited by the Filings API after 41 of 58 claims (HTTP 429)",
    tasks: [
      { task: "Check claims 1–20", tool: "web", result: "20 confirmed", tokens: 7800, ms: 2100 },
      { task: "Check claims 21–41", tool: "filings", result: "19 confirmed, 2 off", tokens: 8900, ms: 2600 },
      { task: "Check claims 42–58", tool: "filings", result: "HTTP 429", tokens: 1200, ms: 900, status: "failed" },
    ],
  },
  {
    id: "retry",
    parent: "checker",
    name: "Claim check · retry",
    role: "Review",
    task: "Check the 17 claims that are left, with backoff",
    model: "GPT-6 Mini",
    maker: "openai",
    tools: ["web", "filings", "cite"],
    status: "running",
    retryOf: "claims",
    start: 83e3,
    tokensIn: 6900,
    tokensOut: 800,
    tokensCached: 4100,
    cost: 0.01,
    rate: { tokens: 140, cost: 2e-4 },
    tasks: [
      { task: "Check claims 42–50", tool: "filings", result: "9 confirmed", tokens: 3900, ms: 3200 },
      { task: "Check claims 51–58", tool: "filings", result: "", tokens: 1800, ms: 0, status: "running" },
    ],
  },
  {
    id: "reviewer",
    parent: "orch",
    name: "Reviewer",
    role: "Review",
    task: "Read the draft end to end and sign it off",
    model: "Opus 5.5",
    maker: "anthropic",
    tools: ["docs"],
    status: "queued",
  },
];

const EVENTS: RunEvent[] = [
  { id: "e1", at: 0, agent: "orch", type: "start", text: "Run started from the brief “Q4 market report”" },
  { id: "e2", at: 1200, agent: "orch", type: "handoff", text: "Handed research to Researcher" },
  { id: "e3", at: 2400, agent: "research", type: "handoff", text: "Started Web search and Competitor scan" },
  { id: "e4", at: 5200, agent: "competitors", type: "handoff", text: "Started Pricing scraper for 64 models" },
  { id: "e5", at: 6100, agent: "search", type: "handoff", text: "Started Page reader on 18 sources" },
  { id: "e6", at: 12800, agent: "orch", type: "handoff", text: "Handed the numbers to Data analyst" },
  { id: "e7", at: 13500, agent: "filings", type: "tool", text: "Filings API · fetched 7 annual reports" },
  { id: "e8", at: 21700, agent: "pricing", type: "done", text: "64 prices collected, 3 missing" },
  { id: "e9", at: 33e3, agent: "filings", type: "done", text: "Revenue and margins for 7 makers" },
  { id: "e10", at: 41800, agent: "research", type: "done", text: "Findings doc ready – 41 sources" },
  { id: "e11", at: 44e3, agent: "orch", type: "handoff", text: "Handed the findings to Writer" },
  { id: "e12", at: 52300, agent: "outline", type: "done", text: "Outline with 6 sections" },
  { id: "e13", at: 58900, agent: "sizing", type: "done", text: "Market size €11.8B in 2025" },
  { id: "e14", at: 61400, agent: "writer", type: "approval", text: "Asks to quote two paywalled reports" },
  { id: "e15", at: 70200, agent: "charts", type: "done", text: "6 charts drawn" },
  { id: "e16", at: 72e3, agent: "orch", type: "handoff", text: "Handed 58 claims to Fact-checker" },
  { id: "e17", at: 78300, agent: "claims", type: "tool", text: "Filings API · 2 claims are off by more than 5%" },
  { id: "e18", at: 81600, agent: "claims", type: "error", text: "HTTP 429 – rate limited after 41 of 58 claims" },
  { id: "e19", at: 83e3, agent: "checker", type: "retry", text: "Retrying the 17 claims that are left, with backoff" },
  { id: "e20", at: 90100, agent: "retry", type: "tool", text: "Filings API · claims 42–50 confirmed" },
  { id: "e21", at: 99e3, agent: "retry", type: "tool", text: "Filings API · claims 51–54 confirmed" },
  { id: "e22", at: 106e3, agent: "orch", type: "tool", text: "Slack · posted progress to #market-research" },
  { id: "e23", at: 114e3, agent: "retry", type: "tool", text: "Filings API · claims 55–58 confirmed" },
];

/* ---------------------------------------------------- the agent tree -- */

const CARD_W = 240;
const CARD_H = 110;
const GAP_Y = 26;
const INDENT = 28;
const GAP_X = 20;
const ROW_GAP = 150;
const CORNER = 10;

/* Lay the agent tree out: the root centered on top, children indented under
 * their parent, orthogonal links with rounded corners. Returns positions,
 * link paths and the overall size. */
const layoutTree = (agents: Agent[]) => {
  const pos = new Map<string, { x: number; y: number; depth: number }>();
  const links: { id: string; from: string; to: string; d: string; dot: [number, number] }[] = [];
  const kidsOf = (id: string) => agents.filter((agent) => agent.parent === id);
  const root = agents.find((agent) => !agent.parent || !agents.some((agent2) => agent2.id === agent.parent));
  if (!root) return { pos, links, w: 0, h: 0 };
  const depthOf = (id: string): number => Math.max(0, ...kidsOf(id).map((kid) => depthOf(kid.id) + 1));
  const roots = kidsOf(root.id);
  let x = 0;
  let height = CARD_H;
  const walk = (agent: Agent, px: number, py: number, depth: number): number => {
    pos.set(agent.id, { x: px, y: py, depth });
    let y = py;
    for (const kid of kidsOf(agent.id)) {
      y += ROW_GAP;
      const kx = px + INDENT;
      const lx = px + 18;
      const ky = py + CARD_H;
      const ky2 = y + 24;
      links.push({
        id: `${agent.id}>${kid.id}`,
        from: agent.id,
        to: kid.id,
        d: `M${lx} ${ky}V${ky2 - CORNER}Q${lx} ${ky2} ${lx + CORNER} ${ky2}H${kx}`,
        dot: [lx, ky],
      });
      y = walk(kid, kx, y, depth + 1);
    }
    return y;
  };
  for (const kid of roots) {
    const bottom = walk(kid, x, 182, 1);
    height = Math.max(height, bottom + CARD_H);
    x += CARD_W + INDENT * depthOf(kid.id) + GAP_X;
  }
  const w = Math.max(CARD_W, x - GAP_X);
  const rootX = Math.round((w - CARD_W) / 2);
  pos.set(root.id, { x: rootX, y: 0, depth: 0 });
  const rootCx = rootX + CARD_W / 2;
  const rootBottom = CARD_H;
  for (const kid of roots) {
    const kidPos = pos.get(kid.id);
    if (!kidPos) continue;
    const kidCx = kidPos.x + CARD_W / 2;
    const dx = kidCx - rootCx;
    const sx = Math.sign(dx);
    const c1 = Math.min(CORNER, Math.abs(dx) / 2, (kidPos.y - 131) / 2);
    const c2 = Math.min(CORNER, Math.abs(dx) / 2 - c1, 21 / 2);
    const d =
      Math.abs(dx) < 12
        ? `M${rootCx} ${rootBottom}V${kidPos.y}`
        : `M${rootCx} ${rootBottom}V${131 - c2}Q${rootCx} 131 ${rootCx + sx * c2} 131H${kidCx - sx * c1}Q${kidCx} 131 ${kidCx} ${131 + c1}V${kidPos.y}`;
    links.push({ id: `${root.id}>${kid.id}`, from: root.id, to: kid.id, d, dot: [rootCx, rootBottom] });
  }
  return { pos, links, w, h: height };
};

/* ------------------------------------------------- small shared bits -- */

function StatusIcon({ status }: { status: AgentStatus }) {
  if (status === "running") return <Spinner className="ui-ao-spin" />;
  if (status === "done") return <Icon icon={tick02} size={11} stroke={2.4} />;
  if (status === "failed") return <Icon icon={alert02} size={11} stroke={2.2} />;
  if (status === "waiting") return <Icon icon={clock01} size={11} stroke={2.2} />;
  if (status === "stopped")
    return (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="2.4" />
      </svg>
    );
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" strokeDasharray="3 3.3" />
    </svg>
  );
}

function StatusChip({ status }: { status: AgentStatus }) {
  return (
    <span className="ui-ao-chip" data-status={status}>
      <StatusIcon status={status} />
      {STATUS_LABELS[status]}
    </span>
  );
}

function ProgressRing({ value }: { value: number }) {
  const circumference = 2 * Math.PI * 2;
  return (
    <svg className="ui-ao-progress" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="7"
        cy="7"
        r={2}
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeDasharray={`${circumference * clamp(value, 0, 1)} ${circumference}`}
        transform="rotate(-90 7 7)"
      />
    </svg>
  );
}

/* The maker mark: the provider logo, or the first letter. */
function AgentMark({ agent }: { agent: Agent }) {
  const gid = "ui-ao-g" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  if (agent.mark) return <>{agent.mark}</>;
  if (agent.maker === "anthropic")
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <g stroke="#D97757" strokeWidth="1.9" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i * Math.PI) / 4 + 0.2;
            const radius = i % 2 ? 5.6 : 6.6;
            return (
              <path
                key={i}
                d={`M${8 + Math.cos(angle) * 1.6} ${8 + Math.sin(angle) * 1.6}L${8 + Math.cos(angle) * radius} ${8 + Math.sin(angle) * radius}`}
              />
            );
          })}
        </g>
      </svg>
    );
  if (agent.maker === "openai")
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="ui-ao-mark-ink">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <rect
            key={angle}
            x="6.1"
            y="1.7"
            width="3.8"
            height="7.2"
            rx="1.9"
            stroke="currentColor"
            strokeWidth="1.15"
            transform={`rotate(${angle} 8 8)`}
          />
        ))}
      </svg>
    );
  if (agent.maker === "google")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1C7DFF" />
            <stop offset="0.52" stopColor="#1C69FF" />
            <stop offset="1" stopColor="#B04DFF" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${gid})`}
          d="M12 0q0 2.49.96 4.68.93 2.19 2.55 3.81a12.3 12.3 0 0 0 3.81 2.58Q21.51 12 24 12q-2.49 0-4.68.96-2.19.93-3.81 2.55t-2.55 3.81Q12 21.51 12 24q0-2.49-.93-4.68a12.3 12.3 0 0 0-2.58-3.81 12.3 12.3 0 0 0-3.81-2.55Q2.49 12 0 12q2.49 0 4.68-.93a12.3 12.3 0 0 0 3.81-2.58 12.3 12.3 0 0 0 2.58-3.81Q12 2.49 12 0"
        />
      </svg>
    );
  return <span className="ui-ao-mark-text">{initial(agent.name) || "A"}</span>;
}

/* The agent tree links: one svg with the lines (and one with the joint
 * dots). A link is muted when its target has not started, and faded when it
 * sits outside the selected branch. */
const isMuted = (agent: Agent | undefined) => !agent || agent.status === "queued" || agent.status === "stopped";

function Links({ links, agents, kept, paused, part, still }: {
  links: ReturnType<typeof layoutTree>["links"];
  agents: Map<string, Agent>;
  kept: Set<string> | null;
  paused: boolean;
  part: "lines" | "dots";
  still?: boolean;
}) {
  const muted = (agent: Agent | undefined) => still || isMuted(agent);
  const dots = new Map<string, { at: [number, number]; muted: boolean; faded: boolean }>();
  for (const link of links) {
    const targetMuted = muted(agents.get(link.to));
    const key = link.dot.join(",");
    const seen = dots.get(key);
    const faded = !!kept && !kept.has(link.from);
    dots.set(key, { at: link.dot, muted: seen ? seen.muted && targetMuted : targetMuted, faded: seen ? seen.faded && faded : faded });
  }
  const sorted = [...links].sort((a, b) => Number(muted(agents.get(b.to))) - Number(muted(agents.get(a.to))));
  if (part === "dots")
    return (
      <svg className="ui-ao-links ui-ao-links--dots" aria-hidden="true">
        {[...dots.values()].map((dot) => (
          <circle
            key={dot.at.join(",")}
            className="ui-ao-dot"
            cx={dot.at[0]}
            cy={dot.at[1]}
            r={3.5}
            data-muted={dot.muted || undefined}
            data-faded={dot.faded || undefined}
          />
        ))}
      </svg>
    );
  return (
    <svg className="ui-ao-links" aria-hidden="true">
      {sorted.map((link) => {
        const target = agents.get(link.to);
        const faded = !!kept && !kept.has(link.to);
        return (
          <g key={link.id} data-muted={muted(target) || undefined} data-faded={faded || undefined}>
            <path className="ui-ao-link" d={link.d} />
            {!still && target?.status === "running" && !paused && <FlowLine d={link.d} seed={link.id.length} />}
          </g>
        );
      })}
    </svg>
  );
}

/* The flow animation on a running link: a gradient dash that travels the
 * path once every 2.15s, drawn with a rAF loop. */
const FLOW_MS = 1500;

function FlowLine({ d, seed }: { d: string; seed: number }) {
  const pathRef = useRef<SVGPathElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);
  const id = "ui-ao-flow" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  useEffect(() => {
    const path = pathRef.current;
    const grad = gradRef.current;
    if (!path || !grad || reducedMotion()) return;
    const total = path.getTotalLength();
    if (!total) return;
    const tail = Math.min(160, total * 0.55);
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const start = performance.now() - ((seed * 137) % 2150);
    let raf = 0;
    const step = (now: number) => {
      const at = (now - start) % 2150;
      const t = Math.min(at / FLOW_MS, 1);
      const dist = ease(t) * (total + tail);
      const from = Math.max(0, dist - tail);
      const to = Math.min(dist, total);
      if (t >= 1 || from >= total) path.setAttribute("stroke-dasharray", `0 ${total}`);
      else {
        path.setAttribute("stroke-dasharray", `0 ${from} ${Math.max(0, to - from)} ${total}`);
        const p1 = path.getPointAtLength(from);
        const p2 = path.getPointAtLength(to);
        grad.setAttribute("x1", `${p1.x}`);
        grad.setAttribute("y1", `${p1.y}`);
        grad.setAttribute("x2", `${p2.x + 0.01}`);
        grad.setAttribute("y2", `${p2.y + 0.01}`);
      }
      raf = requestAnimationFrame(step);
    };
    path.setAttribute("stroke-dasharray", `0 ${total}`);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [d, seed]);
  return (
    <g className="ui-ao-flow">
      <defs>
        <linearGradient ref={gradRef} id={id} gradientUnits="userSpaceOnUse">
          <stop offset="0%" className="ui-ao-flow__stop" stopOpacity={0} />
          <stop offset="100%" className="ui-ao-flow__stop" stopOpacity={1} />
        </linearGradient>
      </defs>
      <path ref={pathRef} className="ui-ao-flow__line" d={d} stroke={`url(#${id})`} />
    </g>
  );
}

/* The canvas toolbar: locate the next running agent, fit, zoom. */
function Toolbar({ zoom, onLocate, onFit, onZoom, onZoomReset }: {
  zoom: number;
  onLocate: () => void;
  onFit: () => void;
  onZoom: (factor: number) => void;
  onZoomReset: () => void;
}) {
  const button = (label: string, icon: IconDef, onClick: () => void, keys?: string) => (
    <button
      type="button"
      className="ui-ao-tb__btn"
      aria-label={label}
      aria-keyshortcuts={keys}
      data-tip={keys ? `${label}  ${keys}` : label}
      onClick={onClick}
    >
      <Icon icon={icon} size={16} />
    </button>
  );
  return (
    <div
      className="ui-ao-tb"
      role="toolbar"
      aria-label="Canvas"
      onKeyDown={(event) => {
        const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")].filter((b) => b.offsetParent !== null);
        const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next =
          event.key === "ArrowRight"
            ? buttons[(at + 1) % buttons.length]
            : event.key === "ArrowLeft"
              ? buttons[(at - 1 + buttons.length) % buttons.length]
              : event.key === "Home"
                ? buttons[0]
                : event.key === "End"
                  ? buttons[buttons.length - 1]
                  : undefined;
        if (!next || at < 0) return;
        event.preventDefault();
        next.focus();
      }}
    >
      {button("Go to the next running agent", location01, onLocate)}
      <span className="ui-ao-tb__sep" aria-hidden="true" />
      {button("Fit to view", fitToScreen, onFit, "⇧1")}
      {button("Zoom out", minusSign, () => onZoom(1 / 1.2), "-")}
      <button
        type="button"
        className="ui-ao-tb__zoom"
        aria-label={`Zoom ${Math.round(zoom * 100)}%, reset to 100%`}
        data-tip="Reset to 100%"
        onClick={onZoomReset}
      >
        {Math.round(zoom * 100)}%
      </button>
      {button("Zoom in", plusSign, () => onZoom(1.2), "+")}
    </div>
  );
}

/* The breadcrumb bar: project menu + run menu, with a Live/Paused badge. */
function RunPath({ project, run, state, idle, onPick }: {
  project: string;
  run: string;
  state: "running" | "paused" | "stopped";
  idle: boolean;
  onPick: (text: string) => void;
}) {
  const [projectName, setProjectName] = useState(project);
  /* eslint-disable react/display-name -- the curried render-prop component, upstream pattern */
  const crumb = (label: ReactNode, title: string, ariaLabel: string, badge?: ReactNode) =>
    ({ open, toggle }: { open: boolean; toggle: () => void }) => (
      <button
        type="button"
        className="ui-ao-crumb"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        title={title}
        onClick={toggle}
      >
        {label}
        {badge}
        <Icon icon={arrowDown01} size={12} />
      </button>
    );
  const projectItems: MenuItem[] = [
    ...[project, "Support triage", "Code review"].map((name) => ({
      label: name,
      icon: projectIcon,
      checked: name === projectName,
      onSelect: () => setProjectName(name),
    })),
    { label: "New project", icon: plusSign, divider: true, onSelect: () => onPick("Create a project here") },
    { label: "Project settings", icon: settings, onSelect: () => onPick("Open project settings here") },
  ];
  const stateLabel = idle ? "Not started" : state === "running" ? "Live" : state === "paused" ? "Paused" : "Stopped";
  const runItems: MenuItem[] = [
    { label: run, description: idle ? "Not started yet" : `${stateLabel} · started 09:41`, icon: playCircle, checked: true },
    { label: "run_7d10e4", description: "Yesterday · Done in 4m 12s", icon: playCircle, onSelect: () => onPick("Open run_7d10e4 here") },
    { label: "run_6b92a1", description: "Nov 3 · Failed", icon: playCircle, onSelect: () => onPick("Open run_6b92a1 here") },
    { label: "Compare runs", icon: gitCompare, divider: true, onSelect: () => onPick("Compare two runs here") },
    { label: "Copy run ID", icon: copy01, onSelect: () => onPick(`${run} copied`) },
    { label: "Download trace", icon: downloadIcon, onSelect: () => onPick("trace.json downloaded") },
  ];
  return (
    <nav className="ui-ao-path" aria-label="Run path">
      <Menu
        items={projectItems}
        trigger={crumb(
          <span className="ui-ao-crumb__text" dir="auto">{projectName}</span>,
          projectName,
          `Project ${projectName}`,
        )}
      />
      <i aria-hidden="true">/</i>
      <Menu
        items={runItems}
        trigger={crumb(
          <span className="ui-ao-crumb__text ui-ao-crumb__mono">{run}</span>,
          run,
          `Run ${run}, ${stateLabel}`,
          <span className="ui-ao-env">{stateLabel}</span>,
        )}
      />
    </nav>
  );
}

/* A card on the canvas: role tab above, mark + name + status chip, the task
 * line, and a well with tools, model and cost. */
function AgentCard({ agent, setSize, posInSet, parentOf, x, y, depth, tools, live, branch, parent, selected, faded, tabStop, onKeyDown, onFocus }: {
  agent: Agent;
  setSize: number;
  posInSet: number;
  parentOf: boolean;
  x: number;
  y: number;
  depth: number;
  tools: AgentTool[];
  live: Live | undefined;
  branch: number | undefined;
  parent: string | undefined;
  selected: boolean;
  faded: boolean;
  tabStop: boolean;
  onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  onFocus: (visible: boolean) => void;
}) {
  const used = (agent.tools ?? [])
    .map((id) => tools.find((tool) => tool.id === id))
    .filter((tool): tool is AgentTool => !!tool);
  const shown = used.length > 4 ? used.slice(0, 3) : used;
  const cost = branch ?? live?.cost;
  return (
    <div
      className="ui-ao-card"
      data-agent={agent.id}
      data-status={agent.status}
      data-selected={selected || undefined}
      data-faded={faded || undefined}
      style={{ left: x, top: y }}
      tabIndex={tabStop ? 0 : -1}
      role="treeitem"
      aria-level={depth + 1}
      aria-setsize={setSize}
      aria-posinset={posInSet}
      aria-expanded={parentOf || undefined}
      aria-selected={!!selected}
      aria-label={`${agent.name}, ${agent.role}, ${STATUS_LABELS[agent.status]}${parent ? `, started by ${parent}` : ""}`}
      aria-keyshortcuts="Enter ArrowUp ArrowDown ArrowLeft ArrowRight Home End Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight"
      onKeyDown={onKeyDown}
      onFocus={(event) =>
        event.target === event.currentTarget && onFocus(event.currentTarget.matches(":focus-visible"))
      }
    >
      <span className="ui-ao-card__role" aria-hidden="true" title={agent.retryOf ? `${agent.role} · retry` : agent.role} dir="auto">
        {agent.retryOf ? `${agent.role} · retry` : agent.role}
      </span>
      <span className="ui-ao-card__head">
        <span className="ui-ao-mark" aria-hidden="true">
          <AgentMark agent={agent} />
        </span>
        <b title={agent.name} dir="auto">{agent.name}</b>
        <StatusChip status={agent.status} />
      </span>
      <span className="ui-ao-card__task" title={agent.task} dir="auto">
        {agent.task}
      </span>
      <span className="ui-ao-card__well">
        {shown.length > 0 && (
          <span className="ui-ao-tools" title={used.map((tool) => tool.label).join(", ")}>
            {shown.map((tool) => (
              <span key={tool.id} className="ui-ao-tool">
                <Icon icon={tool.icon} size={11} />
              </span>
            ))}
            {used.length > 4 && (
              <span className="ui-ao-tool ui-ao-tool--more">
                +{used.length - 3}
              </span>
            )}
          </span>
        )}
        <span className="ui-ao-card__model" title={`Model: ${agent.model}`}>
          {agent.model}
        </span>
        <span className="ui-ao-card__cost" title={branch === undefined ? undefined : "This branch, with its sub-agents"}>
          <span className="ui-ao-num">
            {agent.status === "queued" || (branch === undefined && !live?.priced) ? "–" : money(cost ?? NaN)}
          </span>
          {live?.ms !== undefined && (
            <span className="ui-ao-card__time">
              {" · "}
              {msLabel(live.ms)}
            </span>
          )}
        </span>
      </span>
    </div>
  );
}

/* The loading skeleton of a card, with deterministic sizes per seed. */
const SKEL_NAME = [112, 88, 128, 96, 104, 80, 120, 92];
const SKEL_TASK = [176, 148, 192, 160, 132, 184, 156, 168];
const SKEL_ROLE = [72, 56, 84, 64, 60, 76, 68, 52];

function SkeletonCard({ x, y, seed }: { x: number; y: number; seed: number }) {
  const at = seed % 8;
  return (
    <div className="ui-ao-card" data-skel="" style={{ left: x, top: y }}>
      <span className="ui-ao-card__role ui-ao-skel-role">
        <Skeleton width={SKEL_ROLE[at]} height={20} radius="var(--aui-radius-sm, 5px)" />
      </span>
      <span className="ui-ao-card__head">
        <Skeleton width={24} height={24} radius={7} />
        <b className="ui-ao-skel-line">
          <Skeleton width={SKEL_NAME[at]} height={10} />
        </b>
        <Skeleton width={58} height={20} radius="var(--aui-radius-sm, 5px)" />
      </span>
      <span className="ui-ao-card__task ui-ao-skel-line">
        <Skeleton width={SKEL_TASK[at]} height={8} />
      </span>
      <span className="ui-ao-card__well">
        <Skeleton width={20} height={20} radius={5} />
        <span className="ui-ao-card__model ui-ao-skel-line">
          <Skeleton width={[64, 80, 72][at % 3]} height={8} />
        </span>
        <Skeleton width={[60, 44, 52][at % 3]} height={8} />
      </span>
    </div>
  );
}

/* ----------------------------------------------------- the run panel -- */

const RUN_TABS = ["Trace", "Tokens & cost", "Events"];
const RUN_TAB_ICONS: Record<string, IconDef> = { Trace: layers01, "Tokens & cost": coins01, Events: events };
const RUN_TAB_IDS: Record<string, string> = { Trace: "trace", "Tokens & cost": "tokens", Events: "events" };

function RunPanel({ height, folded, maxHeight, tab, narrow, order, agents, lives, spans, events, now, paused, totals, done, picked, openId, loading, onTab, onFold, onResize, onResizing, onPick }: {
  height: number;
  folded: boolean;
  maxHeight: number;
  tab: string;
  narrow: boolean;
  order: Agent[];
  agents: Map<string, Agent>;
  lives: Map<string, Live>;
  spans: Span[];
  events: RunEvent[];
  now: number;
  paused: boolean;
  totals: { tIn: number; tOut: number; tCached: number; cost: number };
  done: number;
  picked: Set<string> | null;
  openId: string | null;
  loading: boolean;
  onTab: (tab: string) => void;
  onFold: () => void;
  onResize: (height: number) => void;
  onResizing: (resizing: boolean) => void;
  onPick: (id: string) => void;
}) {
  const drag = useRef<{ y: number; h: number; scale: number } | null>(null);
  const max = Math.max(160, maxHeight);
  const agentCount = agents.size;
  const errors = loading ? 0 : events.filter((event) => event.type === "error").length;
  return (
    <section className="ui-ao-run" data-folded={folded || undefined} aria-label="Run">
      {!folded && (
        <div
          className="ui-ao-run__grip"
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize run panel"
          aria-valuenow={Math.round(height)}
          aria-valuemin={160}
          aria-valuemax={Math.round(max)}
          tabIndex={0}
          onPointerDown={(event) => {
            const node = event.currentTarget;
            node.setPointerCapture(event.pointerId);
            drag.current = {
              y: event.clientY,
              h: height,
              scale: node.getBoundingClientRect().width / node.offsetWidth || 1,
            };
            onResizing(true);
          }}
          onPointerMove={(event) => {
            const state = drag.current;
            if (state) onResize(clamp(state.h - (event.clientY - state.y) / state.scale, 160, max));
          }}
          onPointerUp={() => {
            drag.current = null;
            onResizing(false);
          }}
          onPointerCancel={() => {
            drag.current = null;
            onResizing(false);
          }}
          onDoubleClick={() => onResize(256)}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 64 : 16;
            if (event.key === "ArrowUp") onResize(clamp(height + step, 160, max));
            else if (event.key === "ArrowDown") onResize(clamp(height - step, 160, max));
            else if (event.key === "Home") onResize(160);
            else if (event.key === "End") onResize(max);
            else return;
            event.preventDefault();
          }}
        />
      )}
      <header className="ui-ao-run__head">
        <div
          className="ui-ao-tabs"
          role="tablist"
          aria-label="Run details"
          onKeyDown={(event) => tablistKeys(event, RUN_TABS, tab, onTab)}
        >
          {RUN_TABS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={`ui-ao-tab-${RUN_TAB_IDS[name]}`}
              aria-selected={!folded && tab === name}
              aria-controls={folded ? undefined : "ui-ao-run-body"}
              aria-label={
                name === "Events" && errors > 0
                  ? `${name}, ${errors} ${errors === 1 ? "error" : "errors"}`
                  : narrow
                    ? name
                    : undefined
              }
              tabIndex={tab === name ? 0 : -1}
              onClick={() => onTab(name)}
            >
              <Icon icon={RUN_TAB_ICONS[name]} size={14} />
              <span>{name}</span>
              {name === "Events" && errors > 0 && (
                <span className="ui-ao-tabs__count">{numberFormat.format(errors)}</span>
              )}
            </button>
          ))}
        </div>
        {loading ? (
          <Loading label="Loading the run summary" className="ui-ao-sum">
            <div data-skel="">
              <span className="ui-ao-skel-dd">
                <Skeleton width={14} height={14} radius="50%" />
                <Skeleton width={28} height={8} />
              </span>
            </div>
            <div className="ui-ao-sum__time" data-skel="">
              <span className="ui-ao-skel-dd">
                <Icon icon={clock01} size={13} />
                <Skeleton width={38} height={8} />
              </span>
            </div>
            <div className="ui-ao-sum__tokens" data-skel="">
              <span className="ui-ao-skel-dd">
                <Icon icon={sparkles} size={13} />
                <Skeleton width={40} height={8} />
              </span>
            </div>
            <div data-skel="">
              <span className="ui-ao-skel-dd">
                <Skeleton width={40} height={8} />
              </span>
            </div>
          </Loading>
        ) : (
          <dl className="ui-ao-sum" aria-label="Run summary">
            <div title={`${done}/${agentCount} agents done`}>
              <dt className="ui-ao-sr">Agents done</dt>
              <dd>
                <ProgressRing value={agentCount ? done / agentCount : 0} />
                <span className="ui-ao-num">
                  {done}/{agentCount}
                </span>
              </dd>
            </div>
            <div className="ui-ao-sum__time" title={paused ? "Paused" : "Elapsed"}>
              <dt className="ui-ao-sr">Elapsed</dt>
              <dd>
                <Icon icon={clock01} size={13} />
                <span className="ui-ao-num">{clock(now)}</span>
              </dd>
            </div>
            <div
              className="ui-ao-sum__tokens"
              title={`${numberFormat.format(totals.tIn)} in · ${numberFormat.format(totals.tOut)} out · ${numberFormat.format(totals.tCached)} cached`}
            >
              <dt className="ui-ao-sr">Tokens</dt>
              <dd>
                <Icon icon={sparkles} size={13} />
                <span className="ui-ao-num">{fmt(totals.tIn + totals.tOut)}</span>
              </dd>
            </div>
            <div title="Cost so far">
              <dt className="ui-ao-sr">Cost</dt>
              <dd>
                <span className="ui-ao-num ui-ao-sum__cost">{money(totals.cost)}</span>
              </dd>
            </div>
          </dl>
        )}
        <button
          type="button"
          className="ui-as-icon-btn ui-ao-run__fold"
          aria-label={folded ? "Show run panel" : "Fold run panel"}
          aria-expanded={!folded}
          onClick={onFold}
        >
          <Icon icon={arrowDown01} size={15} />
        </button>
      </header>
      {!folded && (
        <div
          className="ui-ao-run__body"
          id="ui-ao-run-body"
          role="tabpanel"
          aria-labelledby={`ui-ao-tab-${RUN_TAB_IDS[tab]}`}
          data-picking={picked ? "" : undefined}
        >
          {loading ? (
            <SkeletonRows tab={tab} order={order} />
          ) : !order.length && tab !== "Events" ? (
            <EmptyState
              bare
              title="No agents yet"
              text={
                tab === "Trace"
                  ? "Every LLM and tool call shows up here as a bar once the run starts."
                  : "Tokens and cost per agent show up here once the run starts."
              }
            />
          ) : tab === "Trace" ? (
            <TraceView order={order} spans={spans} now={now} picked={picked} openId={openId} narrow={narrow} onPick={onPick} />
          ) : tab === "Tokens & cost" ? (
            <CostView order={order} lives={lives} agents={agents} totals={totals} picked={picked} onPick={onPick} />
          ) : (
            <EventsView events={events} agents={agents} picked={picked} onPick={onPick} />
          )}
        </div>
      )}
    </section>
  );
}

/* The loading skeleton of the run panel body, per tab. */
const SKEL2_NAME = [128, 96, 112, 84, 140, 104, 92, 120];
const SKEL2_BARS: [number, number][] = [
  [0, 96],
  [2, 34],
  [4, 52],
  [10, 28],
  [18, 46],
  [24, 30],
  [36, 42],
  [48, 24],
];
const SKEL2_TEXT = [260, 200, 236, 180, 248, 212, 192, 224];

function SkeletonRows({ tab, order }: { tab: string; order: Agent[] }) {
  const levels = new Map<string, number>();
  order.forEach((agent) => levels.set(agent.id, agent.parent ? (levels.get(agent.parent) ?? 0) + 1 : 0));
  const levelStyle = (agent: Agent) => ({ "--level": Math.min(levels.get(agent.id) ?? 0, 6) }) as CSSProperties;
  if (tab === "Events")
    return (
      <Loading label="Loading events" className="ui-ao-events">
        {SKEL2_TEXT.map((width, i) => (
          <div key={i} className="ui-ao-event" data-skel="">
            <Skeleton width={36} height={8} />
            <Skeleton width={14} height={14} radius={4} />
            <Skeleton width={SKEL2_NAME[i] - 24} height={10} className="ui-ao-skel-who" />
            <Skeleton width={width} height={10} />
            <Skeleton
              width={[52, 40, 60, 44][i % 4]}
              height={16}
              radius="calc(var(--aui-radius-sm, 5px) - 1px)"
              className="ui-ao-skel-tag"
            />
          </div>
        ))}
      </Loading>
    );
  if (tab === "Tokens & cost")
    return (
      <table className="ui-ao-cost" aria-label="Tokens and cost per agent" aria-busy="true">
        <thead>
          <tr>
            <th scope="col">Agent</th>
            <th scope="col" className="ui-ao-cost__model">Model</th>
            <th scope="col" data-num={true}>Input</th>
            <th scope="col" data-num={true}>Output</th>
            <th scope="col" data-num={true} className="ui-ao-cost__cached">Cached</th>
            <th scope="col" data-num={true}>Cost</th>
            <th scope="col" className="ui-ao-cost__share">
              <span className="ui-ao-sr">Share of the cost</span>
            </th>
            <th scope="col" data-num={true} className="ui-ao-cost__branch">Branch</th>
          </tr>
        </thead>
        <tbody>
          {order.map((agent) => {
            const at = order.indexOf(agent) % 8;
            const cell = (width: number) => (
              <span className="ui-ao-skel-cell" data-num="">
                <Skeleton width={width} height={10} />
              </span>
            );
            return (
              <tr key={agent.id} data-skel="">
                <th scope="row">
                  <span className="ui-ao-cost__agent" style={levelStyle(agent)}>
                    <Skeleton width={20} height={20} radius={6} />
                    <Skeleton width={SKEL2_NAME[at]} height={10} />
                  </span>
                </th>
                <td className="ui-ao-cost__model">
                  <span className="ui-ao-skel-cell">
                    <Skeleton width={[64, 80, 72][at % 3]} height={10} />
                  </span>
                </td>
                <td data-num={true}>{cell(36)}</td>
                <td data-num={true}>{cell(32)}</td>
                <td data-num={true} className="ui-ao-cost__cached">{cell(36)}</td>
                <td data-num={true}>{cell(40)}</td>
                <td className="ui-ao-cost__share">
                  <Skeleton width={`${[64, 28, 44, 16, 52, 36, 22, 40][at]}%`} height={6} radius={3} />
                </td>
                <td data-num={true} className="ui-ao-cost__branch" />
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  return (
    <div className="ui-ao-trace" style={{ "--range": 100 } as CSSProperties}>
      <div className="ui-ao-trace__axis" aria-hidden="true">
        <span>Agent · call</span>
        <span className="ui-ao-trace__ticks" />
        <span />
      </div>
      <Loading label="Loading the trace" className="ui-ao-trace__rows">
        {order.map((agent, i) => {
          const at = i % 8;
          const [left, width] = SKEL2_BARS[at];
          return (
            <div key={agent.id} className="ui-ao-trace__row" data-skel="" style={levelStyle(agent)}>
              <span className="ui-ao-trace__name">
                <span className="ui-ao-trace__chev" />
                <Skeleton width={20} height={20} radius={6} className="ui-ao-skel-mark" />
                <Skeleton width={SKEL2_NAME[at]} height={10} />
              </span>
              <span className="ui-ao-trace__track">
                <span className="ui-ao-skel-bar" style={{ left: `${left}%`, width: `${width}%` }}>
                  <Skeleton height={10} radius={4} />
                </span>
              </span>
              <span className="ui-ao-trace__len ui-ao-skel-len">
                <Skeleton width={[32, 24, 28][at % 3]} height={8} />
              </span>
            </div>
          );
        })}
      </Loading>
    </div>
  );
}

/* --------------------------------------------------- the trace tab -- */

const HOUR = 3600;
/* Nice axis ticks, in ms. */
const TICKS_LARGE = [10, 15, 20, 30, 45, 60, 90, 120, 180, 300, 450, 600, 900, 1200, 1800, 3600, 7200, 10800, 14400, 21600, 28800, 43200, 64800, 86400, 129600, 172800, 259200, 604800].map((s) => s * 1e3);
const TICKS_SMALL = [2, 3, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 21600, 43200, 86400].map((s) => s * 1e3);
const niceMax = (value: number) =>
  TICKS_LARGE.find((tick) => tick >= value * 1.06) ?? Math.ceil((value * 1.06) / (24 * HOUR * 1e3)) * 24 * HOUR * 1e3;
const tickLabel = (value: number) => {
  const s = Math.round(value / 1e3);
  if (s < 60) return `${s}s`;
  if (s < HOUR) return s % 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s / 60}m`;
  const m = Math.round(s / 60) % 60;
  return m ? `${Math.floor(s / HOUR)}h ${m}m` : `${s / HOUR}h`;
};

function TraceView({ order, spans, now, picked, openId, narrow, onPick }: {
  order: Agent[];
  spans: Span[];
  now: number;
  picked: Set<string> | null;
  openId: string | null;
  narrow: boolean;
  onPick: (id: string) => void;
}) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const ticksRef = useRef<HTMLSpanElement>(null);
  const [ticksWidth, setTicksWidth] = useState(0);
  useLayoutEffect(() => {
    const node = ticksRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setTicksWidth(node.offsetWidth));
    observer.observe(node);
    setTicksWidth(node.offsetWidth);
    return () => observer.disconnect();
  }, []);
  const lanes = narrow ? 4 : ticksWidth ? clamp(Math.floor(ticksWidth / 88), 2, 8) : 8;
  const range = niceMax(now);
  const step =
    TICKS_SMALL.find((tick) => range / tick <= lanes) ??
    Math.ceil(range / lanes / (24 * HOUR * 1e3)) * 24 * HOUR * 1e3;
  const ticks = Array.from({ length: Math.floor(range / step) + 1 }, (_, i) => i * step);
  const isOpen = (agent: Agent) => openMap[agent.id] ?? agent.id === openId;
  const byAgent = useMemo(() => {
    const map = new Map<string, Span[]>();
    spans.forEach((span) => map.set(span.agent, [...(map.get(span.agent) ?? []), span]));
    return map;
  }, [spans]);
  const levels = useMemo(() => {
    const map = new Map<string, number>();
    order.forEach((agent) => map.set(agent.id, agent.parent ? (map.get(agent.parent) ?? 0) + 1 : 0));
    return map;
  }, [order]);
  const rows: { key: string; agent: Agent; own?: Span; span?: Span; level: number }[] = [];
  order.forEach((agent) => {
    const spans2 = byAgent.get(agent.id) ?? [];
    const own = spans2.find((span) => span.kind === "agent");
    rows.push({ key: agent.id, agent, own, level: levels.get(agent.id) ?? 0 });
    if (isOpen(agent))
      spans2
        .filter((span) => span.kind !== "agent")
        .forEach((span) => rows.push({ key: span.id, agent, span, level: (levels.get(agent.id) ?? 0) + 1 }));
  });
  const activeKey = activeRow && rows.some((row) => row.key === activeRow) ? activeRow : rows[0]?.key;
  useEffect(() => {
    if (!openId) return;
    const body = rowsRef.current?.closest(".ui-ao-run__body");
    const row = rowsRef.current?.querySelector(`[data-row="${openId}"]`);
    if (!body || !row) return;
    const top = (row as HTMLElement).offsetTop - 34;
    if (top < body.scrollTop || top + 80 > body.scrollTop + body.clientHeight)
      body.scrollTo({ top: Math.max(0, top - 8), behavior: reducedMotion() ? "auto" : "smooth" });
  }, [openId]);
  const spanLabel = (span: Span | undefined) => (span ? msLabel((span.end ?? now) - span.start) : "");
  const bar = (span: Span | undefined, calls?: Span[]) => {
    if (!span) return null;
    const end = span.end ?? now;
    const span2 = Math.max(1, end - span.start);
    return (
      <span
        className="ui-ao-bar"
        data-kind={span.kind}
        data-status={span.status}
        style={{ "--s": Math.max(0, span.start), "--d": Math.max(0, end - span.start) } as CSSProperties}
      >
        {calls?.map((call) => (
          <i
            key={call.id}
            className="ui-ao-bar__call"
            data-kind={call.kind}
            data-status={call.status}
            style={{
              left: `${((call.start - span.start) / span2) * 100}%`,
              width: `${((Math.max(0, Math.min(call.end ?? now, end) - call.start) / span2) * 100)}%`,
            }}
          />
        ))}
      </span>
    );
  };
  return (
    <div className="ui-ao-trace" style={{ "--range": range } as CSSProperties}>
      <div className="ui-ao-trace__axis" aria-hidden="true">
        <span>Agent · call</span>
        <span ref={ticksRef} className="ui-ao-trace__ticks">
          {ticks
            .filter((tick) => tick < range || ticks.length < 3)
            .map((tick) => (
              <span key={tick} style={{ "--v": tick } as CSSProperties}>{tickLabel(tick)}</span>
            ))}
        </span>
        <span />
      </div>
      <div
        ref={rowsRef}
        className="ui-ao-trace__rows"
        role="tree"
        aria-label="Trace"
        onKeyDown={(event) => {
          const node = (document.activeElement as HTMLElement | null)?.closest("[data-row]");
          const row = rows.find((row2) => row2.key === node?.getAttribute("data-row"));
          const focus = (key: string | undefined) =>
            key && (rowsRef.current?.querySelector(`[data-row="${CSS.escape(key)}"]`) as HTMLElement | null)?.focus();
          if (row && !row.span && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
            event.preventDefault();
            const count = (byAgent.get(row.agent.id)?.length ?? 1) - 1;
            const expandable = isOpen(row.agent) && count > 0;
            if (event.key === "ArrowRight") {
              if (expandable) focus(rows[rows.indexOf(row) + 1]?.key);
              else if (count) setOpenMap((map) => ({ ...map, [row.agent.id]: true }));
            } else if (expandable) {
              setOpenMap((map) => ({ ...map, [row.agent.id]: false }));
            } else focus(row.agent.parent);
            return;
          }
          if (row?.span && event.key === "ArrowLeft") {
            event.preventDefault();
            focus(row.agent.id);
            return;
          }
          if (row && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onPick(row.agent.id);
            return;
          }
          const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
          if (!step) return;
          const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]")];
          const at = buttons.indexOf(document.activeElement as HTMLElement);
          const next = buttons[clamp(at + step, 0, buttons.length - 1)];
          if (next) {
            event.preventDefault();
            next.focus();
          }
        }}
      >
        <span className="ui-ao-trace__grid" aria-hidden="true">
          {ticks.map((tick) => (
            <i key={tick} style={{ "--v": tick } as CSSProperties} />
          ))}
          <b className="ui-ao-trace__now" style={{ "--v": now } as CSSProperties} />
        </span>
        {rows.map((row) => {
          const visible = !picked || picked.has(row.agent.id);
          const span = row.span ?? row.own;
          const open = !row.span && isOpen(row.agent);
          const kidCount = (byAgent.get(row.agent.id)?.length ?? 1) - 1;
          return (
            <div
              key={row.key}
              className="ui-ao-trace__row"
              data-row={row.key}
              data-span={row.span ? "" : undefined}
              data-faded={!visible || undefined}
              data-open={row.agent.id === openId || undefined}
              role="treeitem"
              aria-level={row.level + 1}
              aria-expanded={row.span || !kidCount ? undefined : open}
              aria-selected={row.span ? undefined : row.agent.id === openId}
              aria-label={
                row.span
                  ? `${row.span.name}, ${row.span.kind === "llm" ? "LLM call" : "tool call"}, ${row.span.status === "running" ? "running" : spanLabel(row.span)}${row.span.detail ? `, ${row.span.detail}` : ""}`
                  : `${row.agent.name}, ${STATUS_LABELS[row.agent.status]}${span ? `, ${spanLabel(span)}` : ""}`
              }
              tabIndex={activeKey === row.key ? 0 : -1}
              style={{ "--level": Math.min(row.level, 6) } as CSSProperties}
              onFocus={() => setActiveRow(row.key)}
              onClick={() => onPick(row.agent.id)}
            >
              <span className="ui-ao-trace__name">
                {!row.span &&
                  (kidCount > 0 ? (
                    <button
                      type="button"
                      className="ui-ao-trace__chev"
                      tabIndex={-1}
                      aria-hidden="true"
                      data-open={open || undefined}
                      onClick={(event) => {
                        event.stopPropagation();
                        setOpenMap((map) => ({ ...map, [row.agent.id]: !open }));
                      }}
                    >
                      <Icon icon={arrowRight01} size={11} stroke={2.2} />
                    </button>
                  ) : (
                    <span className="ui-ao-trace__chev" aria-hidden="true" />
                  ))}
                {row.span ? (
                  <span className="ui-ao-swatch" data-kind={row.span.kind} data-status={row.span.status} aria-hidden="true" />
                ) : (
                  <span className="ui-ao-mark ui-ao-mark--small" aria-hidden="true">
                    <AgentMark agent={row.agent} />
                  </span>
                )}
                <span className="ui-ao-trace__title" dir="auto" title={row.span ? row.span.name : row.agent.name}>
                  {row.span ? row.span.name : row.agent.name}
                </span>
                {row.span?.detail && (
                  <span className="ui-ao-trace__detail" title={row.span.detail} dir="auto">
                    {row.span.detail}
                  </span>
                )}
                {!row.span && row.agent.status !== "done" && (
                  <span className="ui-ao-trace__state" data-status={row.agent.status} title={STATUS_LABELS[row.agent.status]}>
                    <StatusIcon status={row.agent.status} />
                  </span>
                )}
              </span>
              <span className="ui-ao-trace__track">{bar(span, !row.span && !open ? byAgent.get(row.agent.id)?.slice(1) : undefined)}</span>
              <span className="ui-ao-trace__len ui-ao-num">
                {row.agent.status === "queued" ? "Queued" : spanLabel(span)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------ the tokens & cost -- */

function CostView({ order, lives, agents, totals, picked, onPick }: {
  order: Agent[];
  lives: Map<string, Live>;
  agents: Map<string, Agent>;
  totals: { tIn: number; tOut: number; tCached: number; cost: number };
  picked: Set<string> | null;
  onPick: (id: string) => void;
}) {
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const levels = new Map<string, number>();
  order.forEach((agent) => levels.set(agent.id, agent.parent ? (levels.get(agent.parent) ?? 0) + 1 : 0));
  const branchCost = (id: string): number =>
    (lives.get(id)?.cost ?? 0) + order.filter((agent) => agent.parent === id).reduce((acc, agent) => acc + branchCost(agent.id), 0);
  const maxCost = Math.max(1e-4, ...order.map((agent) => lives.get(agent.id)?.cost ?? 0));
  const activeKey = activeRow && agents.has(activeRow) ? activeRow : order[0]?.id;
  return (
    <table className="ui-ao-cost" aria-label="Tokens and cost per agent">
      <thead>
        <tr>
          <th scope="col">Agent</th>
          <th scope="col" className="ui-ao-cost__model">Model</th>
          <th scope="col" data-num={true}>Input</th>
          <th scope="col" data-num={true}>Output</th>
          <th scope="col" data-num={true} className="ui-ao-cost__cached">Cached</th>
          <th scope="col" data-num={true}>Cost</th>
          <th scope="col" className="ui-ao-cost__share">
            <span className="ui-ao-sr">Share of the cost</span>
          </th>
          <th scope="col" data-num={true} className="ui-ao-cost__branch">Branch</th>
        </tr>
      </thead>
      <tbody
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") return;
          const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("tr[tabindex]")];
          const at = rows.indexOf(document.activeElement as HTMLElement);
          const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
          if (!step) return;
          const next = rows[clamp(at + step, 0, rows.length - 1)];
          if (next) {
            event.preventDefault();
            next.focus();
          }
        }}
      >
        {order.map((agent) => {
          const live = lives.get(agent.id) ?? { tokensIn: 0, tokensOut: 0, tokensCached: 0, cost: 0, ms: undefined, counted: false, priced: false };
          const hasKids = order.some((agent2) => agent2.parent === agent.id);
          const faded = (picked && !picked.has(agent.id)) || undefined;
          return (
            <tr
              key={agent.id}
              data-faded={faded}
              tabIndex={activeKey === agent.id ? 0 : -1}
              aria-label={`${agent.name}: ${numberFormat.format(live.tokensIn)} input, ${numberFormat.format(live.tokensOut)} output, ${numberFormat.format(live.tokensCached)} cached tokens, ${money(live.cost)}${hasKids ? `, branch ${money(branchCost(agent.id))}` : ""}`}
              onFocus={() => setActiveRow(agent.id)}
              onClick={() => onPick(agent.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onPick(agent.id);
                }
              }}
            >
              <th scope="row">
                <span className="ui-ao-cost__agent" style={{ "--level": Math.min(levels.get(agent.id) ?? 0, 6) } as CSSProperties}>
                  <span className="ui-ao-mark ui-ao-mark--small" aria-hidden="true">
                    <AgentMark agent={agent} />
                  </span>
                  <span className="ui-ao-cost__name" dir="auto" title={agent.name}>
                    {agent.name}
                  </span>
                </span>
              </th>
              <td className="ui-ao-cost__model" title={agent.model}>{agent.model}</td>
              <td data-num={true}>{agent.status === "queued" || !live.counted ? "–" : fmt(live.tokensIn)}</td>
              <td data-num={true}>{agent.status === "queued" || !live.counted ? "–" : fmt(live.tokensOut)}</td>
              <td data-num={true} className="ui-ao-cost__cached">
                {agent.status === "queued" || !live.counted ? "–" : fmt(live.tokensCached)}
              </td>
              <td data-num={true} data-strong={true}>
                {agent.status === "queued" || !live.priced ? "–" : money(live.cost)}
              </td>
              <td className="ui-ao-cost__share" aria-hidden="true">
                <span className="ui-ao-cost__bar">
                  <i style={{ width: `${(live.cost / maxCost) * 100}%` }} />
                </span>
              </td>
              <td data-num={true} className="ui-ao-cost__branch">{hasKids ? money(branchCost(agent.id)) : ""}</td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Run</th>
          <td className="ui-ao-cost__model" />
          <td data-num={true}>{fmt(totals.tIn)}</td>
          <td data-num={true}>{fmt(totals.tOut)}</td>
          <td data-num={true} className="ui-ao-cost__cached">{fmt(totals.tCached)}</td>
          <td data-num={true} data-strong={true}>{money(totals.cost)}</td>
          <td className="ui-ao-cost__share" />
          <td data-num={true} className="ui-ao-cost__branch" />
        </tr>
      </tfoot>
    </table>
  );
}

/* ------------------------------------------------------ the events -- */

const EVENT_ICONS: Record<RunEvent["type"], IconDef> = {
  start: play,
  handoff: workflowSquare01,
  tool: task01,
  approval: clock01,
  error: alert02,
  retry: repeat,
  done: tick02,
};
const EVENT_LABELS: Record<RunEvent["type"], string> = {
  start: "Start",
  handoff: "Handoff",
  tool: "Tool call",
  approval: "Approval",
  error: "Error",
  retry: "Retry",
  done: "Done",
};

function EventsView({ events, agents, picked, onPick }: {
  events: RunEvent[];
  agents: Map<string, Agent>;
  picked: Set<string> | null;
  onPick: (id: string) => void;
}) {
  const [activeRow, setActiveRow] = useState<string | null>(null);
  if (!events.length)
    return (
      <EmptyState bare title="Nothing yet" text="Handoffs, tool calls and errors show up here as the run goes." />
    );
  const activeKey = activeRow && events.some((event) => event.id === activeRow) ? activeRow : events[0].id;
  return (
    <ol
      className="ui-ao-events"
      aria-label="Events, newest first"
      onKeyDown={(event) => {
        const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("button[data-event]")];
        const at = rows.indexOf(document.activeElement as HTMLElement);
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        const next = rows[clamp(at + step, 0, rows.length - 1)];
        if (next) {
          event.preventDefault();
          next.focus();
        }
      }}
    >
      {events.map((event) => {
        const agent = agents.get(event.agent);
        return (
          <li key={event.id} data-faded={(picked && !picked.has(event.agent)) || undefined}>
            <button
              type="button"
              data-event={event.id}
              className="ui-ao-event"
              data-type={event.type}
              aria-label={`${clock(event.at)}, ${agent?.name ?? "Run"}, ${EVENT_LABELS[event.type]}: ${event.text}`}
              tabIndex={activeKey === event.id ? 0 : -1}
              onFocus={() => setActiveRow(event.id)}
              onClick={() => agent && onPick(agent.id)}
            >
              <span className="ui-ao-event__at ui-ao-num">{clock(event.at)}</span>
              <Icon icon={EVENT_ICONS[event.type]} size={14} />
              <span className="ui-ao-event__who" dir="auto" title={agent?.name}>
                {agent?.name ?? "Run"}
              </span>
              <span className="ui-ao-event__text" dir="auto" title={event.text}>
                {event.text}
              </span>
              <span className="ui-ao-tag" data-type={event.type}>
                {EVENT_LABELS[event.type]}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------- the agent panel -- */

const PANEL_TABS = ["Overview", "Tasks", "Context"];

function AgentPanel({ agent, live, branch, parent, kids, retry, retryOf, tools, sheet, panelRef, onPick, onResolve, onClose }: {
  agent: Agent;
  live: Live;
  branch: number | undefined;
  parent: Agent | undefined;
  kids: Agent[];
  retry: Agent | undefined;
  retryOf: Agent | undefined;
  tools: AgentTool[];
  sheet: boolean;
  panelRef: React.RefObject<HTMLDivElement | null>;
  onPick: (id: string) => void;
  onResolve: (decision: "approve" | "reject") => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState("Overview");
  const tasks = agent.tasks ?? [];
  const toolRows = [
    ...new Set([...(agent.tools ?? []), ...tasks.flatMap((task) => (task.tool ? [task.tool] : []))]),
  ]
    .map((id) => ({
      tool: tools.find((tool) => tool.id === id),
      id,
      calls: tasks.filter((task) => task.tool === id).length,
    }))
    .sort((a, b) => b.calls - a.calls);
  const context = useMemo(() => contextOf(agent, tools), [agent, tools]);
  const resolve = (decision: "approve" | "reject") => {
    onResolve(decision);
    requestAnimationFrame(() =>
      (panelRef.current?.querySelector('[role="tab"][aria-selected="true"]') as HTMLElement | null)?.focus(),
    );
  };
  const agentRow = (row: Agent, meta?: string) => (
    <li key={row.id}>
      <button
        type="button"
        className="ui-ao-row"
        aria-label={`${row.name}, ${meta ?? row.model}, ${STATUS_LABELS[row.status]}`}
        onClick={() => onPick(row.id)}
      >
        <span className="ui-ao-mark ui-ao-mark--small" aria-hidden="true">
          <AgentMark agent={row} />
        </span>
        <span className="ui-ao-row__name" dir="auto" title={row.name}>{row.name}</span>
        <span className="ui-ao-row__meta">{meta ?? row.model}</span>
        <StatusChip status={row.status} />
      </button>
    </li>
  );
  return (
    <aside
      ref={panelRef}
      className="ui-ao-panel"
      data-sheet={sheet || undefined}
      tabIndex={-1}
      aria-labelledby="ui-ao-panel-title"
      role={sheet ? "dialog" : "region"}
      aria-modal={sheet || undefined}
      onKeyDown={
        sheet
          ? (event) => {
              if (event.key !== "Tab") return;
              const focusable = [
                ...event.currentTarget.querySelectorAll<HTMLElement>(
                  'button:not(:disabled), input, textarea, [tabindex]:not([tabindex="-1"])',
                ),
              ].filter((el) => el.offsetParent !== null);
              if (!focusable.length) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
              }
            }
          : undefined
      }
    >
      <header className="ui-ao-panel__head">
        <span className="ui-ao-mark ui-ao-mark--big" aria-hidden="true">
          <AgentMark agent={agent} />
        </span>
        <span className="ui-ao-panel__title">
          <b id="ui-ao-panel-title" title={agent.name} dir="auto">{agent.name}</b>
          <small title={[agent.model, agent.role].filter(Boolean).join(" · ")}>
            {[agent.model, agent.role].filter(Boolean).join(" · ")}
          </small>
        </span>
        <StatusChip status={agent.status} />
        <button
          type="button"
          className="ui-as-icon-btn"
          aria-label="Close agent panel"
          aria-keyshortcuts="Escape"
          onClick={onClose}
        >
          <Icon icon={sidebarLeft} size={15} />
        </button>
      </header>
      <div
        className="ui-ao-panel__tabs"
        role="tablist"
        aria-label={`${agent.name} details`}
        onKeyDown={(event) => tablistKeys(event, PANEL_TABS, tab, setTab)}
      >
        {PANEL_TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`ui-ao-ptab-${name}`}
            aria-selected={tab === name}
            aria-controls="ui-ao-panel-body"
            tabIndex={tab === name ? 0 : -1}
            onClick={() => setTab(name)}
          >
            {name}
            {name === "Tasks" && tasks.length > 0 && (
              <span className="ui-ao-panel__count">{tasks.length}</span>
            )}
          </button>
        ))}
      </div>
      <div
        className="ui-ao-panel__body"
        id="ui-ao-panel-body"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`ui-ao-ptab-${tab}`}
        data-tab={tab}
      >
        {tab === "Overview" && (
          <>
            <p className="ui-ao-panel__task" dir="auto">{agent.task}</p>
            {agent.status === "waiting" && agent.ask && (
              <div className="ui-ao-note" role="group" aria-label="Waiting for your answer">
                <span className="ui-ao-note__text">
                  <Icon icon={clock01} size={14} />
                  <span dir="auto">{agent.ask}</span>
                </span>
                <span className="ui-ao-note__actions">
                  <button type="button" className="ui-ao-btn" onClick={() => resolve("reject")}>
                    Reject
                  </button>
                  <button type="button" className="ui-ao-btn ui-ao-btn--primary" onClick={() => resolve("approve")}>
                    <Icon icon={tick02} size={14} />
                    Approve
                  </button>
                </span>
              </div>
            )}
            {agent.error && (
              <div className="ui-ao-note" data-tone="error">
                <span className="ui-ao-note__text">
                  <Icon icon={alert02} size={14} />
                  <span dir="auto">{agent.error}</span>
                </span>
                {retry && (
                  <button type="button" className="ui-ao-link-btn" onClick={() => onPick(retry.id)}>
                    Retried as {retry.name}
                    <Icon icon={arrowRight01} size={12} />
                  </button>
                )}
              </div>
            )}
            <dl className="ui-ao-stats">
              <div>
                <dt>Time</dt>
                <dd className="ui-ao-num">{live.ms === undefined ? "–" : msLabel(live.ms)}</dd>
              </div>
              <div
                title={`${numberFormat.format(live.tokensIn)} in · ${numberFormat.format(live.tokensOut)} out · ${numberFormat.format(live.tokensCached)} cached`}
              >
                <dt>Tokens</dt>
                <dd className="ui-ao-num">
                  {agent.status === "queued" || !live.counted ? "–" : fmt(live.tokensIn + live.tokensOut)}
                </dd>
              </div>
              <div>
                <dt>Cost</dt>
                <dd className="ui-ao-num">
                  {agent.status === "queued" || !live.priced ? "–" : money(live.cost)}
                </dd>
              </div>
              {branch === undefined ? (
                <div>
                  <dt>Cached</dt>
                  <dd className="ui-ao-num">
                    {agent.status === "queued" || !live.counted ? "–" : fmt(live.tokensCached)}
                  </dd>
                </div>
              ) : (
                <div title="The agent and everything it started">
                  <dt>Branch</dt>
                  <dd className="ui-ao-num">{money(branch)}</dd>
                </div>
              )}
            </dl>
            {toolRows.length > 0 && (
              <section className="ui-ao-section">
                <h3 className="ui-ao-label">Tools</h3>
                <ul className="ui-ao-list">
                  {toolRows.map((row) => (
                    <li key={row.id} className="ui-ao-row" data-static={true}>
                      <span className="ui-ao-tool ui-ao-tool--row" aria-hidden="true">
                        {row.tool ? <Icon icon={row.tool.icon} size={12} /> : null}
                      </span>
                      <span className="ui-ao-row__name">{row.tool?.label ?? row.id}</span>
                      <span className="ui-ao-row__meta ui-ao-num">
                        {row.calls === 0 ? "Not used" : row.calls === 1 ? "1 call" : `${row.calls} calls`}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {kids.length > 0 && (
              <section className="ui-ao-section">
                <h3 className="ui-ao-label">
                  Sub-agents{" "}
                  <span className="ui-ao-num">
                    {kids.filter((kid) => kid.status === "done").length}/{kids.length}
                  </span>
                </h3>
                <ul className="ui-ao-list">{kids.map((kid) => agentRow(kid))}</ul>
              </section>
            )}
            {(parent || retryOf) && (
              <section className="ui-ao-section">
                <h3 className="ui-ao-label">{retryOf ? "Retries" : "Started by"}</h3>
                <ul className="ui-ao-list">{retryOf ? agentRow(retryOf, "Attempt 1") : parent && agentRow(parent)}</ul>
              </section>
            )}
          </>
        )}
        {tab === "Tasks" &&
          (tasks.length ? (
            <TasksList rows={tasks} tools={tools} name={agent.name} />
          ) : (
            <EmptyState
              bare
              title="No tasks yet"
              text={agent.status === "queued" ? "It starts once the agent before it is done." : "Completed tasks show up here."}
            />
          ))}
        {tab === "Context" && (
          <ContextMap
            blocks={context.blocks}
            limit={context.limit}
            model={agent.model}
            modelIcon={<AgentMark agent={agent} />}
          />
        )}
      </div>
    </aside>
  );
}

function TasksList({ rows, tools, name }: { rows: AgentTask[]; tools: AgentTool[]; name: string }) {
  const done = rows.filter((row) => (row.status ?? "done") === "done").length;
  return (
    <section className="ui-ao-section">
      <h3 className="ui-ao-label">
        Tasks{" "}
        <span className="ui-ao-num">
          {done}/{rows.length}
        </span>
      </h3>
      <ul className="ui-ao-todo" aria-label={`Tasks of ${name}`}>
        {rows.map((row, i) => {
          const status = row.status ?? "done";
          const tool = tools.find((tool2) => tool2.id === row.tool);
          return (
            <li key={i} className="ui-ao-todo__item" data-status={status}>
              <span
                className="ui-ao-todo__check"
                role="img"
                aria-label={status === "done" ? "Done" : status === "running" ? "In progress" : "Failed"}
              >
                {status === "running" ? (
                  <Spinner className="ui-ao-spin" />
                ) : (
                  <Icon icon={status === "failed" ? alert02 : tick02} size={10} stroke={2.6} />
                )}
              </span>
              <span className="ui-ao-todo__body">
                <span className="ui-ao-todo__task" title={row.task} dir="auto">
                  {row.task}
                </span>
                <span className="ui-ao-todo__meta">
                  {tool && (
                    <>
                      <Icon icon={tool.icon} size={12} />
                      <span className="ui-ao-todo__tool">{tool.label}</span>
                      <i aria-hidden="true">·</i>
                    </>
                  )}
                  <span
                    className="ui-ao-todo__result"
                    title={status === "running" ? undefined : row.result || undefined}
                    dir="auto"
                  >
                    {status === "running" ? "Working on it…" : row.result || "–"}
                  </span>
                </span>
              </span>
              <span className="ui-ao-todo__nums ui-ao-num">
                <span>{fmt(row.tokens)}</span>
                <span>{status === "running" ? "…" : row.ms ? msLabel(row.ms) : "–"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ------------------------------------------------- context map (ui-cmpc) -- */
/* The context-window treemap from the site's context-map component: blocks
 * sized by tokens in a squarified treemap, sizes animated with a rAF loop,
 * a pinned tooltip, and a compaction compare. Copied verbatim. */

type CtxBlock = {
  id: string;
  label: string;
  kind: string;
  tokens: number;
  detail?: string;
  icon?: ReactNode;
  items?: { label: string; icon?: ReactNode }[];
};

type Rect = { x: number; y: number; w: number; h: number };

/* The nearest scrollable ancestor's rect, for tooltip clamping. */
const clipRect = (el: HTMLElement) => {
  let parent = el.parentElement;
  while (parent && parent !== document.body && getComputedStyle(parent).overflow === "visible") parent = parent.parentElement;
  return parent && parent !== document.body
    ? parent.getBoundingClientRect()
    : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
};

const FATE_SUFFIX: Record<string, string> = { kept: "· kept", summarized: "· summarized", dropped: "· dropped" };
const CheckMark = () => (
  <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="m2.5 6.3 2.3 2.2 4.7-5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CrossMark = () => (
  <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="m3.2 3.2 5.6 5.6M8.8 3.2 3.2 8.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
const CompressMark = () => (
  <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M6 1.5v3.2M4.4 3.3 6 4.9l1.6-1.6M6 10.5V7.3M4.4 8.7 6 7.1l1.6 1.6M2 6h8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const FATE_ICONS: Record<string, () => ReactNode> = { kept: CheckMark, summarized: CompressMark, dropped: CrossMark };
const KIND_LABELS: Record<string, string> = {
  system: "System prompt",
  tools: "Tools",
  memory: "Memory",
  file: "File",
  chat: "Chat",
  result: "Tool result",
  summary: "Summary",
};
const FREE_ID = "__free";
const fmtK = (value: number) => {
  const v = Number.isFinite(value) ? Math.max(0, value) : 0;
  return v >= 999500
    ? `${(v / 1e6).toFixed(v >= 995e4 ? 0 : 1).replace(/\.0$/, "")}M`
    : v >= 1e5
      ? `${Math.round(v / 1e3)}k`
      : v >= 1e3
        ? `${(v / 1e3).toFixed(1).replace(/\.0$/, "")}k`
        : String(Math.round(v));
};
const positive = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value > 0;

/* De-duplicate ids, fill in labels and clamp tokens. */
const normalizeBlocks = (blocks: unknown): CtxBlock[] => {
  const seen = new Map<string, number>();
  return (Array.isArray(blocks) ? blocks : []).filter(Boolean).map((raw) => {
    const block = raw as Record<string, unknown>;
    const id = String(block.id);
    const at = (seen.get(id) ?? 0) + 1;
    seen.set(id, at);
    const kind = typeof block.kind === "string" && block.kind in KIND_LABELS ? block.kind : "file";
    return {
      ...(raw as CtxBlock),
      id: at > 1 ? `${id}#${at}` : id,
      kind,
      label: String(block.label ?? "").trim() || KIND_LABELS[kind],
      tokens: Number.isFinite(block.tokens) ? Math.max(0, block.tokens as number) : 0,
    };
  });
};

const hideOnError = (event: React.SyntheticEvent) => {
  (event.currentTarget as HTMLElement).style.display = "none";
};

const MAX_ITEMS = 12;

/* Squarified treemap: split the list around half the total, recurse. */
const squarify = (items: { id: string; value: number }[], rect: Rect, out: Map<string, Rect>) => {
  if (!items.length) return;
  if (items.length === 1) {
    out.set(items[0].id, rect);
    return;
  }
  const total = items.reduce((acc, item) => acc + item.value, 0) || 1;
  let sum = 0;
  let split = 1;
  for (let i = 0; i < items.length - 1 && ((sum += items[i].value), (split = i + 1), !(sum >= total / 2)); i++);
  const fraction = items.slice(0, split).reduce((acc, item) => acc + item.value, 0) / total;
  if (rect.w >= rect.h) {
    const w = rect.w * fraction;
    squarify(items.slice(0, split), { x: rect.x, y: rect.y, w, h: rect.h }, out);
    squarify(items.slice(split), { x: rect.x + w, y: rect.y, w: rect.w - w, h: rect.h }, out);
  } else {
    const h = rect.h * fraction;
    squarify(items.slice(0, split), { x: rect.x, y: rect.y, w: rect.w, h }, out);
    squarify(items.slice(split), { x: rect.x, y: rect.y + h, w: rect.w, h: rect.h - h }, out);
  }
};

function Roll({ k, children }: { k: string; children: ReactNode }) {
  const prev = useRef({ k, node: children });
  const [out, setOut] = useState<{ k: string; node: ReactNode } | null>(null);
  if (prev.current.k !== k) {
    const old = prev.current;
    prev.current = { k, node: children };
    setOut(old);
  } else prev.current.node = children;
  useEffect(() => {
    if (!out) return;
    const timer = window.setTimeout(() => setOut(null), 360);
    return () => window.clearTimeout(timer);
  }, [out]);
  return (
    <span className="ui-cmpc__roll">
      {out && (
        <span key={`out-${out.k}`} className="ui-cmpc__roll-out" aria-hidden="true">
          {out.node}
        </span>
      )}
      <span key={k} className="ui-cmpc__roll-in" data-rolling={out ? "" : undefined}>
        {children}
      </span>
    </span>
  );
}

function Fates({ compaction, after }: { compaction: { before: CtxBlock[]; summarized?: string[]; dropped?: string[]; summary?: string } | null; after: CtxBlock[] }) {
  if (!compaction)
    return (
      <div className="ui-cmpc__fates-row">
        <Roll k="none">
          <p className="ui-cmpc__fates ui-cmpc__fates--none">Not compacted yet – once it is, compare before and after here.</p>
        </Roll>
      </div>
    );
  const sum = (blocks: CtxBlock[]) => blocks.reduce((acc, block) => acc + Math.max(0, block.tokens), 0);
  const fateOf = (block: CtxBlock) =>
    compaction.summarized?.includes(block.id) ? "summarized" : compaction.dropped?.includes(block.id) ? "dropped" : "kept";
  const kept = compaction.before.filter((block) => fateOf(block) === "kept");
  const summarized = compaction.before.filter((block) => fateOf(block) === "summarized");
  const dropped = compaction.before.filter((block) => fateOf(block) === "dropped");
  const summary = after.find((block) => block.id === compaction.summary);
  return (
    <div className="ui-cmpc__fates-row">
      <Roll k="done">
        <p className="ui-cmpc__fates">
          <b>
            {fmtK(sum(compaction.before))} → {fmtK(sum(after))}
          </b>
          <span className="ui-cmpc__fate" data-fate="kept">
            {kept.length} kept · {fmtK(sum(kept))}
          </span>
          {summarized.length > 0 && (
            <span className="ui-cmpc__fate" data-fate="summarized">
              {summarized.length} summarized · {fmtK(sum(summarized))}
              {summary && <> into {fmtK(summary.tokens)}</>}
            </span>
          )}
          {dropped.length > 0 && (
            <span className="ui-cmpc__fate" data-fate="dropped">
              {dropped.length} dropped · {fmtK(sum(dropped))}
            </span>
          )}
        </p>
      </Roll>
    </div>
  );
}

type CtxAgent = { id: string; name: string; model?: string; limit?: number; icon?: ReactNode };
type CtxCompaction = { before: CtxBlock[]; summarized?: string[]; dropped?: string[]; summary?: string };

function ContextMap({
  blocks,
  limit,
  model,
  modelIcon,
  agents,
  agent,
  onAgentChange,
  compaction,
  view,
  onViewChange,
  status,
  onSelect,
  title = "Context",
  className,
}: {
  blocks: CtxBlock[];
  limit?: number;
  model?: string;
  modelIcon?: ReactNode;
  agents?: CtxAgent[];
  agent?: string;
  onAgentChange?: (id: string) => void;
  compaction?: CtxCompaction;
  view?: string;
  onViewChange?: (view: string) => void;
  status?: string;
  onSelect?: (block: CtxBlock | null) => void;
  title?: string;
  className?: string;
}) {
  const titleId = useId();
  const agentList = agents?.filter((agent2, i, list) => agent2 && list.findIndex((other) => other?.id === agent2.id) === i);
  const activeAgent = agentList?.find((agent2) => agent2.id === agent) ?? agentList?.[0];
  const blocks2 = normalizeBlocks(blocks);
  const beforeBlocks = normalizeBlocks(compaction?.before);
  const [menuOpen, setMenuOpen] = useState(false);
  const pickRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menuOpen || !menu) return;
    menu.style.left = "0px";
    const overflow =
      (menu.parentElement ?? menu).getBoundingClientRect().left + menu.offsetWidth - (clipRect(menu).right - 8);
    if (overflow > 0) menu.style.left = `${-overflow}px`;
  }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (event: PointerEvent) => !pickRef.current?.contains(event.target as Node) && setMenuOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);
  const areaRef = useRef<HTMLDivElement>(null);
  const [areaSize, setAreaSize] = useState({ w: 0, h: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  useEffect(() => {
    if (!pinned) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setPinned(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pinned]);
  const [localView, setLocalView] = useState("after");
  const view2 = compaction ? (view ?? localView) : "after";
  const setView = (next: string) => {
    setLocalView(next);
    onViewChange?.(next);
  };
  // A new compaction resets the compare view — upstream behavior.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLocalView("after"), [compaction]);
  const fateOf = (id: string) =>
    compaction?.summarized?.includes(id) ? "summarized" : compaction?.dropped?.includes(id) ? "dropped" : "kept";
  const blocks3 = view2 === "before" && compaction ? beforeBlocks : blocks2;
  const tipRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = areaRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setAreaSize({ w: node.clientWidth, h: node.clientHeight }));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const total = blocks3.reduce((acc, block) => acc + block.tokens, 0);
  const limitValue = activeAgent?.limit ?? limit;
  const cap =
    typeof limitValue === "number" && Number.isFinite(limitValue) && limitValue > 0 ? limitValue : Math.max(1, total);
  const free = Math.max(0, cap - total);
  const ratio = total / cap;
  const level = ratio >= 0.95 ? "full" : ratio >= 0.8 ? "high" : undefined;
  const byId = useRef(new Map<string, CtxBlock>());
  for (const block of blocks3) byId.current.set(block.id, block);
  // Keep inserted blocks in insertion order across renders so the treemap
  // animates from the previous layout instead of jumping.
  const orderRef = useRef<string[]>([]);
  const ids = blocks3.filter((block) => block.tokens > 0).map((block) => block.id);
  {
    const prev = [...orderRef.current];
    ids.forEach((id, index) => {
      if (prev.includes(id)) return;
      const before = ids
        .slice(0, index)
        .reverse()
        .find((id2) => prev.includes(id2));
      prev.splice(before ? prev.indexOf(before) + 1 : 0, 0, id);
    });
    orderRef.current = prev;
  }
  const targets = new Map<string, number>([
    ...orderRef.current.map((id) => [id, Math.max(0, blocks3.find((block) => block.id === id)?.tokens ?? 0)] as const),
    [FREE_ID, free],
  ]);
  const sizesRef = useRef(new Map<string, number>());
  const [, bump] = useState(0);
  const clockRef = useRef(0);
  useEffect(() => {
    let raf = 0;
    const step = (now: number) => {
      const dt = clockRef.current ? Math.min(64, Math.max(0, now - clockRef.current)) : 16;
      clockRef.current = now;
      const factor = 1 - Math.exp(-dt / 110);
      let moved = false;
      let changed = false;
      for (const [id, target] of targets) {
        const current = sizesRef.current.get(id) ?? 0;
        const next = Math.abs(target - current) < 1 ? target : current + (target - current) * factor;
        if (next !== target) moved = true;
        if (next !== current) changed = true;
        sizesRef.current.set(id, next);
      }
      for (const id of [...sizesRef.current.keys()])
        if (targets.has(id)) {
          if (id !== FREE_ID && (targets.get(id) ?? 0) === 0 && (sizesRef.current.get(id) ?? 0) === 0 && orderRef.current.includes(id)) {
            orderRef.current = orderRef.current.filter((id2) => id2 !== id);
            changed = true;
          }
        } else {
          sizesRef.current.delete(id);
          changed = true;
        }
      if (changed) bump((n) => n + 1);
      if (moved) raf = requestAnimationFrame(step);
      else clockRef.current = 0;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });
  const tiles = [...orderRef.current, FREE_ID]
    .map((id) => ({ id, value: sizesRef.current.get(id) ?? 0 }))
    .filter((tile) => tile.value > 0.5);
  const rects = new Map<string, Rect>();
  if (areaSize.w && areaSize.h) squarify(tiles, { x: 3, y: 3, w: areaSize.w - 6, h: areaSize.h - 6 }, rects);
  if (pinned && !orderRef.current.includes(pinned)) setPinned(null);
  const shown = hovered && hovered !== FREE_ID ? hovered : pinned;
  const tipBlock = shown ? (byId.current.get(shown) ?? null) : null;
  useLayoutEffect(() => {
    const tip = tipRef.current;
    const area = areaRef.current;
    const rect = shown ? rects.get(shown) : undefined;
    if (!tip || !area || !rect) return;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const areaRect = area.getBoundingClientRect();
    const clip = clipRect(area);
    const bounds = {
      l: clip.left - areaRect.left + 8,
      t: clip.top - areaRect.top + 8,
      r: clip.right - areaRect.left - 8,
      b: clip.bottom - areaRect.top - 8,
    };
    const left = Math.max(bounds.l, Math.min(rect.x + rect.w / 2 - w / 2, bounds.r - w));
    const above = rect.y - h - 8;
    const below = rect.y + rect.h + 8;
    const top = above >= bounds.t ? above : below + h <= bounds.b ? below : Math.max(bounds.t, Math.min(rect.y + 8, bounds.b - h));
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  });
  return (
    <div className={["ui-cmpc", className].filter(Boolean).join(" ")}>
      <header className="ui-cmpc__bar">
        <span className="ui-cmpc__mark">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="1.8" y="1.8" width="7" height="12.4" rx="1.6" fill="currentColor" />
            <rect x="10" y="1.8" width="4.2" height="6" rx="1.4" fill="currentColor" opacity="0.6" />
            <rect x="10" y="9" width="4.2" height="5.2" rx="1.4" fill="currentColor" opacity="0.3" />
          </svg>
        </span>
        <span className="ui-cmpc__title" id={titleId} title={title}>
          {title}
        </span>
        {activeAgent ? (
          <span className="ui-cmpc__pick" ref={pickRef}>
            <button
              type="button"
              className="ui-cmpc__who ui-cmpc__agent"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title={activeAgent.name}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {activeAgent.icon && (
                <span className="ui-cmpc__logo" aria-hidden="true" onErrorCapture={hideOnError}>
                  {activeAgent.icon}
                </span>
              )}
              <span className="ui-cmpc__model">{activeAgent.name}</span>
              {positive(activeAgent.limit) && <span className="ui-cmpc__limit">{fmtK(cap)}</span>}
              <svg className="ui-cmpc__chev" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="m3.5 4.75 2.5 2.5 2.5-2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {menuOpen && (
              <span ref={menuRef} className="ui-cmpc__menu" role="menu">
                {agentList!.map((agent2) => (
                  <button
                    key={agent2.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={agent2.id === activeAgent.id}
                    className="ui-cmpc__option"
                    onClick={() => {
                      setMenuOpen(false);
                      if (agent2.id !== activeAgent.id) onAgentChange?.(agent2.id);
                    }}
                  >
                    <span className="ui-cmpc__logo" aria-hidden="true" onErrorCapture={hideOnError}>
                      {agent2.icon}
                    </span>
                    <span className="ui-cmpc__option-text" title={[agent2.name, agent2.model].filter(Boolean).join(" · ")}>
                      <span className="ui-cmpc__option-name">{agent2.name}</span>
                      {agent2.model && <span className="ui-cmpc__option-model">{agent2.model}</span>}
                    </span>
                    {positive(agent2.limit) && <span className="ui-cmpc__limit">{fmtK(agent2.limit!)}</span>}
                  </button>
                ))}
              </span>
            )}
          </span>
        ) : (model || modelIcon) && (
          <span className="ui-cmpc__who" title={model}>
            {modelIcon && (
              <span className="ui-cmpc__logo" aria-hidden="true" onErrorCapture={hideOnError}>
                {modelIcon}
              </span>
            )}
            {model && <span className="ui-cmpc__model">{model}</span>}
            {positive(limitValue) && <span className="ui-cmpc__limit">{fmtK(cap)}</span>}
          </span>
        )}
        {status && (
          <span className="ui-cmpc__status" title={status} key={status}>
            <Spinner className="ui-cmpc__spin" />
            <span className="ui-cmpc__status-text">{status}</span>
          </span>
        )}
        <span className="ui-cmpc__sum">
          {compaction && (
            <span className="ui-cmpc__compare" role="group" aria-label="Compaction">
              {["before", "after"].map((name) => (
                <button key={name} type="button" aria-pressed={view2 === name} onClick={() => setView(name)}>
                  {name === "before" ? "Before" : "After"}
                </button>
              ))}
            </span>
          )}
          <span>
            <b className="ui-cmpc__used">{fmtK(total)}</b> / {fmtK(cap)}
          </span>
          <span className="ui-cmpc__pct" data-level={level}>
            {Math.round(ratio * 100)}%
          </span>
        </span>
      </header>
      <div ref={areaRef} className="ui-cmpc__area" role="list" aria-labelledby={titleId} onMouseLeave={() => setHovered(null)}>
        {tiles.map((tile) => {
          const rect = rects.get(tile.id);
          if (!rect) return null;
          const block = byId.current.get(tile.id);
          const free = tile.id === FREE_ID;
          const showName = rect.w >= 54 && rect.h >= 28;
          const showTokens = showName && rect.h >= 44;
          const showKind = showTokens && rect.w >= 120;
          return (
            <div
              key={tile.id}
              role="listitem"
              className="ui-cmpc__tile"
              data-kind={free ? "free" : block?.kind}
              data-fate={free || !compaction ? undefined : view2 === "before" ? (beforeBlocks.some((block) => block.id === tile.id) ? fateOf(tile.id) : undefined) : tile.id === compaction.summary ? "summary" : undefined}
              data-dim={hovered && hovered !== tile.id ? "" : undefined}
              style={{ "--x": `${rect.x}px`, "--y": `${rect.y}px`, "--w": `${rect.w}px`, "--h": `${rect.h}px` } as CSSProperties}
              aria-label={free ? `Free – ${fmtK(tile.value)} tokens` : `${block?.label}, ${KIND_LABELS[block!.kind]} – ${fmtK(tile.value)} tokens`}
              onMouseEnter={() => setHovered(tile.id)}
              data-pinned={pinned === tile.id ? "" : undefined}
              onClick={() => {
                if (free) return onSelect?.(null);
                setPinned((current) => (current === tile.id ? null : tile.id));
                onSelect?.(block ?? null);
              }}
            >
              {view2 === "before" && beforeBlocks.some((block) => block.id === tile.id) && fateOf(tile.id) === "summarized" && rect.w >= 40 && rect.h >= 28 && (
                <span className="ui-cmpc__badge" title="Summarized – click for more" aria-hidden="true">
                  <CompressMark />
                </span>
              )}
              <span className="ui-cmpc__label" aria-hidden="true">
                <span className="ui-cmpc__name" data-show={showName ? "" : undefined}>
                  {block?.icon && !free && (
                    <span className="ui-cmpc__icon" onErrorCapture={hideOnError}>
                      {block.icon}
                    </span>
                  )}
                  {free ? "Free" : block?.label}
                </span>
                <span className="ui-cmpc__tokens" data-show={showTokens ? "" : undefined}>
                  {fmtK(targets.get(tile.id) || tile.value)}
                  {!free && block && (
                    <span className="ui-cmpc__kind" data-show={showKind ? "" : undefined}>
                      {" "}
                      {view2 === "before" && beforeBlocks.some((block) => block.id === tile.id) ? (
                        <Roll k={fateOf(tile.id)}>
                          <span data-fate={fateOf(tile.id)}>{FATE_SUFFIX[fateOf(tile.id)]}</span>
                        </Roll>
                      ) : (
                        <Roll k="kind">
                          <span>· {KIND_LABELS[block.kind]}</span>
                        </Roll>
                      )}
                    </span>
                  )}
                </span>
              </span>
            </div>
          );
        })}
        {tipBlock && (
          <div key={tipBlock.id} ref={tipRef} className="ui-cmpc__tip" role="tooltip">
            <span className="ui-cmpc__tip-head">
              {tipBlock.icon ? (
                <span className="ui-cmpc__logo" aria-hidden="true" onErrorCapture={hideOnError}>
                  {tipBlock.icon}
                </span>
              ) : (
                <span className="ui-cmpc__swatch" data-kind={tipBlock.kind} aria-hidden="true" />
              )}
              <span className="ui-cmpc__tip-name">{tipBlock.label}</span>
            </span>
            <span className="ui-cmpc__tip-meta">
              {KIND_LABELS[tipBlock.kind]} · {fmtK(tipBlock.tokens)} tokens ·{" "}
              {(Math.round((tipBlock.tokens / cap) * 1e3) / 10).toLocaleString("en-US")}%
            </span>
            {tipBlock.detail && <span className="ui-cmpc__tip-detail">{tipBlock.detail}</span>}
            {compaction && view2 === "before" && beforeBlocks.some((block) => block.id === tipBlock.id) && (
              <span className="ui-cmpc__tip-fate" data-fate={fateOf(tipBlock.id)}>
                {(() => {
                  const Icon2 = FATE_ICONS[fateOf(tipBlock.id)];
                  return <Icon2 />;
                })()}
                {fateOf(tipBlock.id) === "summarized"
                  ? "Folded into the summary"
                  : fateOf(tipBlock.id) === "dropped"
                    ? "Dropped when it compacted"
                    : "Kept as it was"}
              </span>
            )}
            {compaction && view2 === "after" && tipBlock.id === compaction.summary && (
              <span className="ui-cmpc__tip-fate" data-fate="summary">
                <CompressMark />
                {(() => {
                  const sources = beforeBlocks.filter((block) => compaction.summarized?.includes(block.id));
                  return `From ${sources.length.toLocaleString("en-US")} ${sources.length === 1 ? "block" : "blocks"}, ${fmtK(sources.reduce((acc, block) => acc + block.tokens, 0))} before`;
                })()}
              </span>
            )}
            {Array.isArray(tipBlock.items) && tipBlock.items.length > 0 && (
              <ul className="ui-cmpc__tip-items">
                {tipBlock.items
                  .slice(0, tipBlock.items.length > MAX_ITEMS ? 11 : MAX_ITEMS)
                  .map((item, i) => (
                    <li key={i}>
                      {item?.icon && (
                        <span className="ui-cmpc__logo" aria-hidden="true" onErrorCapture={hideOnError}>
                          {item.icon}
                        </span>
                      )}
                      <span className="ui-cmpc__tip-item">{item?.label}</span>
                    </li>
                  ))}
                {tipBlock.items.length > MAX_ITEMS && (
                  <li className="ui-cmpc__tip-more">
                    +{(tipBlock.items.length - MAX_ITEMS + 1).toLocaleString("en-US")} more
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
      </div>
      {compaction !== undefined && <Fates compaction={compaction && { ...compaction, before: beforeBlocks }} after={blocks2} />}
    </div>
  );
}

/* --------------------------------------------------------- the screen -- */

const NAV: SideItem[] = [
  { label: "Orchestrations", icon: workflowSquare01 },
  { label: "Runs", icon: playCircle, count: 3 },
  { label: "Agents", icon: agents },
  { label: "Traces", icon: traces },
  { label: "Datasets", icon: database },
];
const NAV_GROUPS: SideGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Knowledge", icon: knowledge },
      { label: "Settings", icon: settings },
    ],
  },
];

/* The dot-grid spacing: 20px per unit, doubled while it would dip under 16. */
const gridSize = (zoom: number) => {
  let size = 20 * zoom;
  while (size < 16) size *= 2;
  return size;
};

const isFormTarget = (target: EventTarget | null): target is HTMLElement =>
  target instanceof HTMLElement && !!target.closest("input, textarea, select, [contenteditable], .ui-as-popover");

export function AgentOrchestration({
  workspace = "Northwind",
  project = "Market research",
  runId = "run_8f3a2c",
  agents = AGENTS,
  tools = TOOLS,
  spans,
  events = EVENTS,
  elapsed = ELAPSED,
  live = true,
  defaultTab = "Trace",
  onSelect,
  onResolve,
  onRunControl,
  labels = {},
  loading = false,
  empty = false,
  user,
  onNavigate,
  className,
}: AgentOrchestrationProps) {
  const idle = empty && !loading;
  const [dismissed, setDismissed] = useState(false);
  const empty2 = idle && !dismissed;
  const [agentsState, setAgentsState] = useState<Agent[]>(() => (empty2 ? [] : agents));
  const [now, setNow] = useState(() => (empty2 ? 0 : elapsed));
  const [runState, setRunState] = useState<"running" | "paused" | "stopped" | null>(live ? "running" : "paused");
  const [extraEvents, setExtraEvents] = useState<RunEvent[]>([]);
  const [view, setView] = useState({ x: 80, y: 80, k: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [viewport, setViewport] = useState({ w: 0, h: 0, root: 0 });
  const [narrow, setNarrow] = useState(false);
  const [panning, setPanning] = useState(false);
  const [following, setFollowing] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelH, setPanelH] = useState(256);
  const [folded, setFolded] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [tab, setTab] = useState(defaultTab);
  const [toasts, pushToast] = useToasts();
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const panelBoxRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<{ type: "pan" | "pinch"; sx?: number; sy?: number; d?: number; mx?: number; my?: number; view: { x: number; y: number; k: number }; moved?: boolean; card?: string } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const interacted = useRef(false);
  const layoutKey = useRef("");
  const narrowRef = useRef(false);
  const panelWRef = useRef(false);
  const focusReturn = useRef<HTMLElement | null>(null);
  const controlsFocus = useRef(false);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const [idleState, setIdleState] = useState(idle);
  if (idleState !== idle) {
    // The empty state takes over (or hands back): reset the run in one render.
    setIdleState(idle);
    setDismissed(false);
    setAgentsState(idle ? [] : agents);
    setExtraEvents([]);
    setNow(idle ? 0 : elapsed);
    setRunState(live ? "running" : "paused");
    setSelectedId(null);
    setFocusId(null);
  }
  useEffect(() => {
    if (runState !== "running" || loading || empty2) return;
    const timer = window.setInterval(() => setNow((value) => value + 1e3), 1e3);
    return () => window.clearInterval(timer);
  }, [runState, loading, empty2]);
  const wasLoading = useRef(loading);
  useEffect(() => {
    if (wasLoading.current && !loading) {
      setAgentsState(empty2 ? [] : agents);
      setExtraEvents([]);
      setNow(empty2 ? 0 : elapsed);
    }
    wasLoading.current = loading;
  }, [loading, agents, elapsed, empty2]);
  const agents2 = loading && !agentsState.length ? AGENTS : agentsState;
  const { pos, links, w, h } = useMemo(() => layoutTree(agents2), [agents2]);
  const agentsById = useMemo(() => new Map(agentsState.map((agent) => [agent.id, agent])), [agentsState]);
  const kidsOf = (id: string) => agentsState.filter((agent) => agent.parent === id);
  const descendants = (id: string): Agent[] => [agentsById.get(id), ...kidsOf(id).flatMap((kid) => descendants(kid.id))].filter((agent): agent is Agent => Boolean(agent));
  const lives = useMemo(() => new Map(agentsState.map((agent) => [agent.id, liveOf(agent, now, elapsed)])), [agentsState, now, elapsed]);
  const branchCost = (id: string) => descendants(id).reduce((acc, agent) => acc + (lives.get(agent.id)?.cost ?? 0), 0);
  const spans2 = useMemo(() => (empty2 ? [] : (spans ?? agentsState.flatMap((agent) => spansOf(agent, tools, elapsed)))), [empty2, spans, agentsState, tools, elapsed]);
  const events2 = useMemo(
    () => [...(empty2 ? [] : events), ...extraEvents].filter((event) => event.at <= now).sort((a, b) => b.at - a.at),
    [empty2, events, extraEvents, now],
  );
  const order = useMemo(() => {
    const list: Agent[] = [];
    const ids = new Set(agents2.map((agent) => agent.id));
    const walk = (agent: Agent) => {
      list.push(agent);
      agents2.filter((kid) => kid.parent === agent.id).forEach(walk);
    };
    agents2.filter((agent) => !agent.parent || !ids.has(agent.parent)).forEach(walk);
    return list;
  }, [agents2]);
  const doneCount = agentsState.filter((agent) => agent.status === "done").length;
  const totals = useMemo(() => {
    let tIn = 0;
    let tOut = 0;
    let tCached = 0;
    let cost = 0;
    lives.forEach((live2) => {
      tIn += live2.tokensIn;
      tOut += live2.tokensOut;
      tCached += live2.tokensCached;
      cost += live2.cost;
    });
    return { tIn, tOut, tCached, cost };
  }, [lives]);
  useLayoutEffect(() => {
    const root = rootRef.current;
    const vp = viewportRef.current;
    if (!root || !vp) return;
    const measure = () => {
      const next = root.offsetWidth < 640;
      if (next !== narrowRef.current) {
        narrowRef.current = next;
        setNarrow(next);
        if (next) setPanelH((h2) => Math.min(h2, 232));
      }
      setViewport({ w: vp.offsetWidth, h: vp.offsetHeight, root: root.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(vp);
    return () => observer.disconnect();
  }, []);
  const screenScale = () => {
    const vp = viewportRef.current;
    return (vp && vp.getBoundingClientRect().width / vp.offsetWidth) || 1;
  };
  const toWorld = (x: number, y: number) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    const scale = screenScale();
    return rect ? { x: (x - rect.left) / scale, y: (y - rect.top) / scale } : { x: 0, y: 0 };
  };
  const focusAgent = (id: string) =>
    requestAnimationFrame(() =>
      (rootRef.current?.querySelector(`[data-agent="${id}"]`) as HTMLElement | null)?.focus({ preventScroll: true }),
    );
  const fit = (initial = false, withPanel = !!selectedId) => {
    const vw = viewportRef.current?.offsetWidth ?? viewport.w;
    const vh = viewportRef.current?.offsetHeight ?? viewport.h;
    if (!vw || !vh || !w) return;
    const side = !narrow && withPanel ? 408 : 16;
    const availW = Math.max(80, vw - 16 - side - 32);
    const availH = Math.max(80, vh - 64 - 64);
    const worldW = w;
    const worldH = h + GAP_Y;
    const k = clamp(Math.min(availW / worldW, availH / worldH), initial ? (narrow ? 0.6 : 0.7) : narrow ? 0.4 : 0.25, 1);
    const overflowX = worldW * k > availW;
    const overflowY = worldH * k > availH;
    setView({
      x: overflowX ? 32 + availW / 2 - (worldW / 2) * k : 32 + (availW - worldW * k) / 2,
      y: (overflowY ? 64 : 64 + (availH - worldH * k) / 2) + GAP_Y * k,
      k,
    });
  };
  useLayoutEffect(() => {
    if (!viewport.w || !w) return;
    const key = `${w}x${h}`;
    if (layoutKey.current !== key) {
      layoutKey.current = key;
      fit(true);
    }
  });
  const zoomAt = (at: { x: number; y: number }, factor: number) =>
    setView((view2) => {
      const k = clamp(view2.k * factor, 0.25, 2);
      return {
        k,
        x: at.x - (at.x - view2.x) * (k / view2.k),
        y: at.y - (at.y - view2.y) * (k / view2.k),
      };
    });
  const zoomCenter = (factor: number) => zoomAt({ x: viewport.w / 2, y: viewport.h / 2 }, factor);
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const rect = vp.getBoundingClientRect();
        const scale = rect.width / vp.offsetWidth || 1;
        zoomAt({ x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale }, Math.exp(-event.deltaY * 0.01));
        return;
      }
      const doc = document.scrollingElement;
      if (!interacted.current && doc && doc.scrollHeight > doc.clientHeight + 1) return;
      event.preventDefault();
      setView((view2) => ({ ...view2, x: view2.x - event.deltaX, y: view2.y - event.deltaY }));
    };
    const onLeave = () => (interacted.current = false);
    vp.addEventListener("wheel", onWheel, { passive: false });
    vp.addEventListener("pointerleave", onLeave);
    return () => {
      vp.removeEventListener("wheel", onWheel);
      vp.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  const follow = (id: string, withPanel = !!selectedId, flash = false) => {
    const at = pos.get(id);
    if (!at) return;
    const view2 = viewRef.current;
    const x = at.x * view2.k + view2.x;
    const y = (at.y - GAP_Y) * view2.k + view2.y;
    const maxX = viewport.w - (!narrow && withPanel ? 416 : 20);
    let x2 = view2.x;
    let y2 = view2.y;
    if (x < 20) x2 += 20 - x;
    else if (x + CARD_W * view2.k > maxX) x2 -= x + CARD_W * view2.k - maxX;
    if (y < 60) y2 += 60 - y;
    else if (y + 136 * view2.k > viewport.h - 64) y2 -= y + 136 * view2.k - (viewport.h - 64);
    if (x2 !== view2.x || y2 !== view2.y) {
      if (flash) {
        setFollowing(true);
        window.setTimeout(() => setFollowing(false), 650);
      }
      setView({ ...view2, x: x2, y: y2 });
    }
  };
  const select = (id: string, keyboard = false) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !panelBoxRef.current?.contains(active)) focusReturn.current = active;
    setSelectedId(id);
    setFocusId(id);
    panelWRef.current = keyboard || narrow;
    onSelect?.(agentsById.get(id) ?? null);
    follow(id, true, true);
  };
  const deselect = () => {
    const previous = selectedId;
    const fromPanel = !!panelBoxRef.current?.contains(document.activeElement);
    const fallback = focusReturn.current;
    focusReturn.current = null;
    setSelectedId(null);
    onSelect?.(null);
    if (previous && (fromPanel || narrow)) {
      if (fallback?.isConnected && !fallback.closest("[data-agent]")) requestAnimationFrame(() => fallback.focus({ preventScroll: true }));
      else focusAgent(previous);
    }
  };
  useEffect(() => {
    if (selectedId && panelWRef.current) panelBoxRef.current?.focus({ preventScroll: true });
    panelWRef.current = false;
  }, [selectedId]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector(".ui-as-cmd, .ui-as-popover")) return;
      if (selectedId) {
        event.preventDefault();
        deselect();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    if (controlsFocus.current) controlsRef.current?.querySelector("button")?.focus();
    controlsFocus.current = false;
  }, [runState]);
  const run = (action: "start" | "pause" | "resume" | "stop" | "restart") => {
    controlsFocus.current = !!controlsRef.current?.contains(document.activeElement);
    onRunControl?.(action);
    if (action === "start") {
      setDismissed(true);
      setAgentsState(agents);
      setExtraEvents([]);
      setNow(elapsed);
      setRunState("running");
      pushToast(`Run started – ${runId}`);
    } else if (action === "pause") {
      setRunState("paused");
      pushToast("Run paused – agents finish their current call, then wait");
    } else if (action === "resume") {
      setRunState("running");
      pushToast("Run resumed");
    } else if (action === "stop") {
      setRunState("stopped");
      setAgentsState((list) =>
        list.map((agent) =>
          isLive(agent.status)
            ? { ...agent, status: "stopped", end: now }
            : agent.status === "queued"
              ? { ...agent, status: "stopped" }
              : agent,
        ),
      );
      setExtraEvents((list) => [
        ...list,
        { id: `x${Date.now()}`, at: now, agent: order[0]?.id ?? "", type: "error", text: "Run stopped by you" },
      ]);
      pushToast("Run stopped");
    } else {
      setAgentsState(agents);
      setExtraEvents([]);
      setNow(elapsed);
      setRunState("running");
      pushToast(`Run again – ${runId}`);
    }
  };
  const resolve = (agent: Agent, decision: "approve" | "reject") => {
    onResolve?.(agent, decision);
    setAgentsState((list) =>
      list.map((item) =>
        item.id === agent.id
          ? decision === "approve"
            ? { ...item, status: "running", ask: undefined, rate: item.rate ?? { tokens: 80, cost: 0.0012 } }
            : { ...item, status: "stopped", end: now, ask: undefined }
          : item,
      ),
    );
    setExtraEvents((list) => [
      ...list,
      {
        id: `x${Date.now()}`,
        at: now,
        agent: agent.id,
        type: "approval",
        text: decision === "approve" ? "Approved by you – both reports may be quoted" : "Rejected by you – the branch stops",
      },
    ]);
    pushToast(decision === "approve" ? `${agent.name} goes on` : `${agent.name} stopped`);
  };
  const onPointerDown = (event: React.PointerEvent) => {
    interacted.current = true;
    const target = event.target as HTMLElement;
    if (target.closest("button, input, textarea")) return;
    const at = toWorld(event.clientX, event.clientY);
    pointers.current.set(event.pointerId, at);
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gestureRef.current = {
        type: "pinch",
        d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        view: viewRef.current,
      };
      return;
    }
    if (event.button !== 0 && event.button !== 1) return;
    const card = target.closest("[data-agent]")?.getAttribute("data-agent") ?? undefined;
    gestureRef.current = { type: "pan", sx: event.clientX, sy: event.clientY, view: viewRef.current, moved: false, card };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, toWorld(event.clientX, event.clientY));
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (gesture.type === "pinch") {
      const [a, b] = [...pointers.current.values()];
      if (!a || !b) return;
      const k = clamp((gesture.view.k * Math.hypot(a.x - b.x, a.y - b.y)) / (gesture.d || 1), 0.25, 2);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      setView({
        k,
        x: mx - ((gesture.mx ?? 0) - gesture.view.x) * (k / gesture.view.k),
        y: my - ((gesture.my ?? 0) - gesture.view.y) * (k / gesture.view.k),
      });
      return;
    }
    const scale = screenScale();
    const dx = (event.clientX - (gesture.sx ?? 0)) / scale;
    const dy = (event.clientY - (gesture.sy ?? 0)) / scale;
    if (!gesture.moved && Math.hypot(dx, dy) < 4) return;
    gesture.moved = true;
    setPanning(true);
    setView({ ...gesture.view, x: gesture.view.x + dx, y: gesture.view.y + dy });
  };
  const onPointerUp = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    const gesture = gestureRef.current;
    gestureRef.current = null;
    setPanning(false);
    if (gesture?.type === "pinch") {
      const rest = [...pointers.current.entries()][0];
      if (rest) pointers.current.delete(rest[0]);
      return;
    }
    if (gesture && !gesture.moved && event.type !== "pointercancel") {
      if (gesture.card) select(gesture.card);
      else if (selectedId) deselect();
    }
  };
  const tabStopId = focusId && agentsById.has(focusId) ? focusId : order[0]?.id;
  const nextInTree = (id: string, key: string): string | undefined => {
    if (key === "Home") return order[0]?.id;
    if (key === "End") return order[order.length - 1]?.id;
    const agent = agentsById.get(id);
    if (!agent) return;
    const parent = agent.parent && agentsById.has(agent.parent) ? agent.parent : undefined;
    if (key === "ArrowUp") return parent;
    if (key === "ArrowDown") return kidsOf(id)[0]?.id ?? nearestIn(id, key);
    const siblings = parent ? kidsOf(parent) : order.filter((agent2) => !agent2.parent || !agentsById.has(agent2.parent!));
    return siblings[siblings.findIndex((agent2) => agent2.id === id) + (key === "ArrowLeft" ? -1 : 1)]?.id ?? nearestIn(id, key);
  };
  const nearestIn = (id: string, key: string): string | undefined => {
    const from = pos.get(id);
    if (!from) return;
    const dir = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[key];
    if (!dir) return;
    let best: { id: string; score: number } | null = null;
    for (const [id2, at] of pos) {
      if (id2 === id) continue;
      const dx = at.x - from.x;
      const dy = at.y - from.y;
      const along = dx * dir[0] + dy * dir[1];
      const across = Math.abs(dx * dir[1] + dy * dir[0]);
      if (along <= 4) continue;
      const score = along + across * 2.2;
      if (!best || score < best.score) best = { id: id2, score };
    }
    return best?.id;
  };
  const cardKeyDown = (event: ReactKeyboardEvent, agent: Agent) => {
    if (event.target !== event.currentTarget || event.altKey) return;
    const key = event.key;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      select(agent.id, true);
    } else if (key.startsWith("Arrow") || key === "Home" || key === "End") {
      event.preventDefault();
      const next = nextInTree(agent.id, key);
      if (next) {
        setFocusId(next);
        focusAgent(next);
        if (selectedId) select(next);
      }
    }
  };
  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (isFormTarget(event.target) || event.metaKey || event.ctrlKey || !viewportRef.current?.contains(event.target as Node)) return;
    const key = event.key;
    const pan = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
    if (event.altKey) {
      if (!pan) return;
      event.preventDefault();
      const step = event.shiftKey ? 240 : 80;
      setView((view2) => ({ ...view2, x: view2.x + pan[0] * step, y: view2.y + pan[1] * step }));
      return;
    }
    if (key === "+" || key === "=") zoomCenter(1.2);
    else if (key === "-") zoomCenter(1 / 1.2);
    else if (key === "!" || (key === "1" && event.shiftKey)) fit();
    else return;
    event.preventDefault();
  };
  const locate = () => {
    if (loading) return;
    const running = order.filter((agent) => agent.status === "running" || agent.status === "waiting");
    if (!running.length) return pushToast("Nothing is running");
    const next = running[(running.findIndex((agent) => agent.id === focusId) + 1) % running.length];
    setFocusId(next.id);
    follow(next.id, !!selectedId, true);
    focusAgent(next.id);
  };
  const selected = selectedId ? agentsById.get(selectedId) : undefined;
  const pickedSet = selected ? new Set(descendants(selected.id).map((agent) => agent.id)) : null;
  const sheet = narrow && !!selected;
  const paused = runState !== "running";
  const runHeight = folded ? 44 : panelH;
  return (
    <AppScreen
      active="Orchestrations"
      nav={NAV}
      groups={NAV_GROUPS}
      workspace={workspace}
      workspaceMeta="Team · 12 members"
      sideCards={false}
      user={user}
      onNavigate={onNavigate}
      className={className}
    >
      <div
        ref={rootRef}
        className="ui-ao"
        data-narrow={narrow || undefined}
        data-resizing={resizing || undefined}
        data-paused={paused || undefined}
        style={{ "--run-h": `${runHeight}px` } as CSSProperties}
        onKeyDown={onKeyDown}
      >
        <div className="ui-ao__area" data-panel={(selected && !narrow) || undefined}>
          <div className="ui-ao-top">
            <RunPath project={project} run={runId} state={runState ?? "stopped"} idle={empty2} onPick={pushToast} />
            <div ref={controlsRef} className="ui-ao-controls" role="group" aria-label="Run controls">
              {empty2 ? (
                <button type="button" className="ui-ao-btn ui-ao-btn--start" aria-label={labels.start ?? "Start run"} title={labels.start ?? "Start run"} onClick={() => run("start")}>
                  <Icon icon={play} size={14} />
                  <span>{labels.start ?? "Start run"}</span>
                </button>
              ) : runState === "stopped" ? (
                <button type="button" className="ui-ao-btn ui-ao-btn--start" aria-label={labels.restart ?? "Run again"} title={labels.restart ?? "Run again"} onClick={() => run("restart")}>
                  <Icon icon={repeat} size={14} />
                  <span>{labels.restart ?? "Run again"}</span>
                </button>
              ) : (
                <>
                  {runState === "paused" ? (
                    <button type="button" className="ui-ao-btn ui-ao-btn--start" aria-label={labels.resume ?? "Resume"} title={labels.resume ?? "Resume"} onClick={() => run("resume")}>
                      <Icon icon={play} size={14} />
                      <span>{labels.resume ?? "Resume"}</span>
                    </button>
                  ) : (
                    <button type="button" className="ui-ao-btn" aria-label={labels.pause ?? "Pause run"} title={labels.pause ?? "Pause run"} onClick={() => run("pause")}>
                      <Icon icon={pause} size={14} />
                      <span>{labels.pause ?? "Pause run"}</span>
                    </button>
                  )}
                  <button type="button" className="ui-ao-btn" aria-label={labels.stop ?? "Stop"} title={labels.stop ?? "Stop"} onClick={() => run("stop")}>
                    <Icon icon={stop} size={14} />
                    <span>{labels.stop ?? "Stop"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
          <div
            ref={viewportRef}
            className="ui-ao-vp"
            tabIndex={-1}
            role="group"
            aria-label="Agent tree"
            aria-roledescription="canvas"
            data-panning={panning || undefined}
            data-follow={following || undefined}
            style={{
              backgroundSize: `${gridSize(view.k)}px ${gridSize(view.k)}px`,
              backgroundPosition: `${view.x}px ${view.y}px`,
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onScroll={(event) => {
              event.currentTarget.scrollLeft = 0;
              event.currentTarget.scrollTop = 0;
            }}
          >
            <div className="ui-ao-world" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
              {loading ? (
                <>
                  <Links links={links} agents={agentsById} kept={null} paused={true} part="lines" still={true} />
                  <Loading label="Loading the run" className="ui-ao-cards">
                    {order.map((agent, i) => {
                      const at = pos.get(agent.id);
                      return at ? <SkeletonCard key={agent.id} x={at.x} y={at.y} seed={i} /> : null;
                    })}
                  </Loading>
                  <Links links={links} agents={agentsById} kept={null} paused={true} part="dots" still={true} />
                </>
              ) : (
                <>
                  <Links links={links} agents={agentsById} kept={pickedSet} paused={paused} part="lines" />
                  <div role="tree" aria-label="Agents" className="ui-ao-cards">
                    {order.map((agent) => {
                      const at = pos.get(agent.id);
                      if (!at) return null;
                      const kids = kidsOf(agent.id);
                      const siblings = agent.parent && agentsById.has(agent.parent) ? kidsOf(agent.parent) : order.filter((agent2) => !agent2.parent || !agentsById.has(agent2.parent!));
                      return (
                        <AgentCard
                          key={agent.id}
                          agent={agent}
                          setSize={siblings.length}
                          posInSet={siblings.indexOf(agent) + 1}
                          parentOf={kids.length > 0}
                          x={at.x}
                          y={at.y}
                          depth={at.depth}
                          tools={tools}
                          live={lives.get(agent.id)}
                          branch={kids.length ? branchCost(agent.id) : undefined}
                          parent={agent.parent ? agentsById.get(agent.parent)?.name : undefined}
                          selected={selectedId === agent.id}
                          faded={!!pickedSet && !pickedSet.has(agent.id)}
                          tabStop={tabStopId === agent.id}
                          onKeyDown={(event) => cardKeyDown(event, agent)}
                          onFocus={(visible) => {
                            setFocusId(agent.id);
                            if (visible) follow(agent.id);
                          }}
                        />
                      );
                    })}
                  </div>
                  <Links links={links} agents={agentsById} kept={pickedSet} paused={paused} part="dots" />
                </>
              )}
            </div>
            {!loading && agentsState.length === 0 && (
              <div className="ui-ao-empty">
                {empty2 ? (
                  <EmptyState
                    bare
                    icon={playCircle}
                    title="Start the run"
                    text="The orchestrator and every agent it starts show up here as the run goes."
                    action={
                      <button type="button" className="ui-ao-btn ui-ao-btn--start" onClick={() => run("start")}>
                        <Icon icon={play} size={14} />
                        {labels.start ?? "Start run"}
                      </button>
                    }
                  />
                ) : (
                  <EmptyState bare title="No agents yet" text="The run starts with its orchestrator – the agents it starts show up here." />
                )}
              </div>
            )}
          </div>
          <Toolbar zoom={view.k} onLocate={locate} onFit={() => fit()} onZoom={zoomCenter} onZoomReset={() => zoomAt({ x: viewport.w / 2, y: viewport.h / 2 }, 1 / view.k)} />
          {toasts}
        </div>
        <RunPanel
          height={panelH}
          folded={folded}
          maxHeight={Math.max(180, viewport.root - 220)}
          tab={tab}
          narrow={narrow}
          order={order}
          agents={agentsById}
          lives={lives}
          spans={spans2}
          events={events2}
          now={now}
          paused={paused}
          totals={totals}
          done={doneCount}
          picked={pickedSet}
          openId={selectedId}
          loading={loading}
          onTab={(next) => {
            setTab(next);
            setFolded(false);
          }}
          onFold={() => setFolded((value) => !value)}
          onResize={setPanelH}
          onResizing={setResizing}
          onPick={(id) => select(id)}
        />
        {sheet && <div className="ui-ao-scrim" aria-hidden="true" onClick={deselect} />}
        {selected && (
          <AgentPanel
            key={selected.id}
            panelRef={panelBoxRef}
            agent={selected}
            live={lives.get(selected.id)!}
            branch={kidsOf(selected.id).length ? branchCost(selected.id) : undefined}
            parent={selected.parent ? agentsById.get(selected.parent) : undefined}
            kids={kidsOf(selected.id)}
            retry={agentsState.find((agent) => agent.retryOf === selected.id)}
            retryOf={selected.retryOf ? agentsById.get(selected.retryOf) : undefined}
            tools={tools}
            sheet={sheet}
            onPick={(id) => select(id, true)}
            onResolve={(decision) => resolve(selected, decision)}
            onClose={deselect}
          />
        )}
      </div>
    </AppScreen>
  );
}

export default function AgentOrchestrationDemo() {
  return <AgentOrchestration />;
}
