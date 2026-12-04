"use client";

/* Agent / Memory — copied from affectui.com/screens/agent-memory.
 * One self-contained file: the affectUI workbench shell (sidebar + resizable
 * panel + work-area tabs), the shared primitives (popover menu, empty state,
 * skeletons) and the memory screen itself — memories grouped by project in a
 * tree, the detail panel, remember / search / keep / forget with undo — with
 * all sample data, behaviour and animation timing from the original.
 * No react/jsx-runtime. */

import {
  createElement,
  Fragment,
  memo,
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
      focusable="false"
      aria-hidden="true"
      className={className}
    >
      {icon.map(([tag, attrs], i) =>
        createElement(tag, { key: i, ...(stroke ? { ...attrs, strokeWidth: stroke } : attrs) }),
      )}
    </svg>
  );
}

/* Hugeicons geometry, copied from the affectUI icon chunks (24x24, stroke 1.5). */
const addIcon = [
  ["path", { d: "M12.001 5.00003V19.002", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M19.002 12.002L4.99998 12.002", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const chevronDown = [
  ["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const arrowRight = [
  ["path", { d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const brain = [
  ["path", { d: "M4.22222 21.9948V18.4451C4.22222 17.1737 3.88927 16.5128 3.23482 15.4078C2.4503 14.0833 2 12.5375 2 10.8866C2 5.97866 5.97969 2 10.8889 2C15.7981 2 19.7778 5.97866 19.7778 10.8866C19.7778 11.4663 19.7778 11.7562 19.802 11.9187C19.8598 12.3072 20.0411 12.6414 20.2194 12.9873L22 16.4407L20.6006 17.1402C20.195 17.3429 19.9923 17.4443 19.851 17.6314C19.7097 17.8184 19.67 18.0296 19.5904 18.4519L19.5826 18.4931C19.4004 19.4606 19.1993 20.5286 18.6329 21.2024C18.4329 21.4403 18.1853 21.6336 17.9059 21.7699C17.4447 21.9948 16.8777 21.9948 15.7437 21.9948C15.219 21.9948 14.6928 22.0069 14.1682 21.9942C12.9247 21.9639 12 20.9184 12 19.7044", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.388 10.5315C13.9617 10.5315 13.5729 10.3702 13.2784 10.1048M14.388 10.5315C14.388 11.6774 13.7241 12.7658 12.4461 12.7658C11.1681 12.7658 10.5043 13.8541 10.5043 15M14.388 10.5315C16.5373 10.5315 16.5373 7.18017 14.388 7.18017C14.1927 7.18017 14.0053 7.21403 13.8312 7.27624C13.9362 4.77819 10.3349 4.1 9.51923 6.44018M10.5043 8.29729C10.5043 7.52323 10.1133 6.8411 9.51923 6.44018M9.51923 6.44018C7.66742 5.19034 5.19883 7.4331 6.37324 9.43277C4.40226 9.72827 4.61299 12.7658 6.6205 12.7658C7.18344 12.7658 7.68111 12.4844 7.98234 12.0538", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const trash = [
  ["path", { d: "M19.5 5.5L18.8803 15.5251C18.7219 18.0864 18.6428 19.3671 18.0008 20.2879C17.6833 20.7431 17.2747 21.1273 16.8007 21.416C15.8421 22 14.559 22 11.9927 22C9.42312 22 8.1383 22 7.17905 21.4149C6.7048 21.1257 6.296 20.7408 5.97868 20.2848C5.33688 19.3626 5.25945 18.0801 5.10461 15.5152L4.5 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 5.5H21M16.0557 5.5L15.3731 4.09173C14.9196 3.15626 14.6928 2.68852 14.3017 2.39681C14.215 2.3321 14.1231 2.27454 14.027 2.2247C13.5939 2 13.0741 2 12.0345 2C10.9688 2 10.436 2 9.99568 2.23412C9.8981 2.28601 9.80498 2.3459 9.71729 2.41317C9.32164 2.7167 9.10063 3.20155 8.65861 4.17126L8.05292 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M9.5 16.5L9.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.5 16.5L14.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
] as const;

const fileIcon = [
  ["path", { d: "M8 17H16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M8 13H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const folder = [
  ["path", { d: "M8 7H16.75C18.8567 7 19.91 7 20.6667 7.50559C20.9943 7.72447 21.2755 8.00572 21.4944 8.33329C22 9.08996 22 10.1433 22 12.25C22 15.7612 22 17.5167 21.1573 18.7779C20.7926 19.3238 20.3238 19.7926 19.7779 20.1573C18.5167 21 16.7612 21 13.25 21H12C7.28595 21 4.92893 21 3.46447 19.5355C2 18.0711 2 15.714 2 11V7.94427C2 6.1278 2 5.21956 2.38032 4.53806C2.65142 4.05227 3.05227 3.65142 3.53806 3.38032C4.21956 3 5.1278 3 6.94427 3C8.10802 3 8.6899 3 9.19926 3.19101C10.3622 3.62712 10.8418 4.68358 11.3666 5.73313L12 7", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
] as const;

const inboxIcon = [
  ["path", { d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const message = [
  ["path", { d: "M8.5 14.5H15.5M8.5 9.5H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const searchIcon = [
  ["path", { d: "M17 17L21 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const sparkles = [
  ["path", { d: "M15 2L15.5387 4.39157C15.9957 6.42015 17.5798 8.00431 19.6084 8.46127L22 9L19.6084 9.53873C17.5798 9.99569 15.9957 11.5798 15.5387 13.6084L15 16L14.4613 13.6084C14.0043 11.5798 12.4202 9.99569 10.3916 9.53873L8 9L10.3916 8.46127C12.4201 8.00431 14.0043 6.42015 14.4613 4.39158L15 2Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M7 12L7.38481 13.7083C7.71121 15.1572 8.84275 16.2888 10.2917 16.6152L12 17L10.2917 17.3848C8.84275 17.7112 7.71121 18.8427 7.38481 20.2917L7 22L6.61519 20.2917C6.28879 18.8427 5.15725 17.7112 3.70827 17.3848L2 17L3.70827 16.6152C5.15725 16.2888 6.28879 15.1573 6.61519 13.7083L7 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const tick = [
  ["path", { d: "M5 14L8.5 17.5L19 6.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const tasks = [
  ["path", { d: "M11 6L21 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M11 12L21 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M11 18L21 18", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 7.39286C3 7.39286 4 8.04466 4.5 9C4.5 9 6 5.25 8 4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 18.3929C3 18.3929 4 19.0447 4.5 20C4.5 20 6 16.25 8 15", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;

const settings = [
  ["path", { d: "M21.3175 7.14139L20.8239 6.28479C20.4506 5.63696 20.264 5.31305 19.9464 5.18388C19.6288 5.05472 19.2696 5.15664 18.5513 5.36048L17.3311 5.70418C16.8725 5.80994 16.3913 5.74994 15.9726 5.53479L15.6357 5.34042C15.2766 5.11043 15.0004 4.77133 14.8475 4.37274L14.5136 3.37536C14.294 2.71534 14.1842 2.38533 13.9228 2.19657C13.6615 2.00781 13.3143 2.00781 12.6199 2.00781H11.5051C10.8108 2.00781 10.4636 2.00781 10.2022 2.19657C9.94085 2.38533 9.83106 2.71534 9.61149 3.37536L9.27753 4.37274C9.12465 4.77133 8.84845 5.11043 8.48937 5.34042L8.15249 5.53479C7.73374 5.74994 7.25259 5.80994 6.79398 5.70418L5.57375 5.36048C4.85541 5.15664 4.49625 5.05472 4.17867 5.18388C3.86109 5.31305 3.67445 5.63696 3.30115 6.28479L2.80757 7.14139C2.45766 7.74864 2.2827 8.05227 2.31666 8.37549C2.35061 8.69871 2.58483 8.95918 3.05326 9.48012L4.0843 10.6328C4.3363 10.9518 4.51521 11.5078 4.51521 12.0077C4.51521 12.5078 4.33636 13.0636 4.08433 13.3827L3.05326 14.5354C2.58483 15.0564 2.35062 15.3168 2.31666 15.6401C2.2827 15.9633 2.45766 16.2669 2.80757 16.8741L3.30114 17.7307C3.67443 18.3785 3.86109 18.7025 4.17867 18.8316C4.49625 18.9608 4.85542 18.8589 5.57377 18.655L6.79394 18.3113C7.25263 18.2055 7.73387 18.2656 8.15267 18.4808L8.4895 18.6752C8.84851 18.9052 9.12464 19.2442 9.2775 19.6428L9.61149 20.6403C9.83106 21.3003 9.94085 21.6303 10.2022 21.8191C10.4636 22.0078 10.8108 22.0078 11.5051 22.0078H12.6199C13.3143 22.0078 13.6615 22.0078 13.9228 21.8191C14.1842 21.6303 14.294 21.3003 14.5136 20.6403L14.8476 19.6428C15.0004 19.2442 15.2765 18.9052 15.6356 18.6752L15.9724 18.4808C16.3912 18.2656 16.8724 18.2055 17.3311 18.3113L18.5513 18.655C19.2696 18.8589 19.6288 18.9608 19.9464 18.8316C20.264 18.7025 20.4506 18.3785 20.8239 17.7307L21.3175 16.8741C21.6674 16.2669 21.8423 15.9633 21.8084 15.6401C21.7744 15.3168 21.5402 15.0564 21.0718 14.5354L20.0407 13.3827C19.7887 13.0636 19.6098 12.5078 19.6098 12.0077C19.6098 11.5078 19.7888 10.9518 20.0407 10.6328L21.0718 9.48012C21.5402 8.95918 21.7744 8.69871 21.8084 8.37549C21.8423 8.05227 21.6674 7.74864 21.3175 7.14139Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M15.5195 12C15.5195 13.933 13.9525 15.5 12.0195 15.5C10.0865 15.5 8.51953 13.933 8.51953 12C8.51953 10.067 10.0865 8.5 12.0195 8.5C13.9525 8.5 15.5195 10.067 15.5195 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
] as const;

const globe = [
  ["path", { d: "M12.5 19L12.5 22", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M10.5 22H14.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["circle", { cx: "7", cy: "7", r: "7", transform: "matrix(-1 0 0 1 20.5 2)", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M8.5 4C9.15431 4.0385 9.49236 4.35899 10.0735 4.97301C11.1231 6.08206 12.1727 6.1746 12.8724 5.80492C13.922 5.2504 13.04 4.35221 14.2719 3.86409C15.0748 3.54595 15.1868 2.68026 14.7399 2", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M20 10C18.5 10 18.2338 11.2468 17 11C14.5 10.5 13.7916 11.0589 13.7916 12.2511C13.7916 13.4432 13.7916 13.4432 13.2717 14.3373C12.9335 14.9189 12.8153 15.5004 13.4894 16", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M6.5 2C4.64864 3.79995 3.5 6.3082 3.5 9.08251C3.5 14.5598 7.97715 19 13.5 19C16.2255 19 18.6962 17.9187 20.5 16.165", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
] as const;

const userIcon = [
  ["path", { d: "M20 21C20 18.7328 20 17.5992 19.5929 16.7097C19.1649 15.7746 18.4287 15.0144 17.5071 14.5558C16.6305 14.1196 15.5 14 13.2263 14.0051L10.7728 14C8.49999 14 7.39496 14.1069 6.52924 14.528C5.57859 14.9904 4.82688 15.7651 4.39412 16.7284C4.00001 17.6057 4.00001 18.7371 4 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
] as const;


/* ------------------------------------------------------------ formatting -- */

const numberFormat = new Intl.NumberFormat("en");
const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const fullDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });
const compactNumber = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

const minutesAgo = (minutes: number) => Date.now() - minutes * 60_000;
const DAY_MIN = 1440;

const shortAgo = (at: number, now: number) => {
  const minutes = Math.max(0, Math.round((now - at) / 60_000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours}h` : `${Math.round(hours / 24)}d`;
};
const timeAgo = (at: number, now: number) => {
  const minutes = Math.max(0, Math.round((now - at) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return relativeFormat.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return relativeFormat.format(-hours, "hour");
  const days = Math.round(hours / 24);
  if (days < 28) return relativeFormat.format(-days, "day");
  return new Date(at).getFullYear() === new Date(now).getFullYear() ? shortDate.format(at) : fullDate.format(at);
};
const usesLabel = (uses: number) => (uses === 1 ? "once" : uses === 2 ? "twice" : `${numberFormat.format(uses)} times`);
const isEditableTarget = (target: EventTarget | null): target is HTMLElement =>
  !!target && (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target as HTMLElement).isContentEditable);
const quietFocus = (el: HTMLElement | null) => {
  if (!el) return;
  el.setAttribute("data-quiet", "");
  el.addEventListener("blur", () => el.removeAttribute("data-quiet"), { once: true });
  el.focus({ preventScroll: true });
};

/* ----------------------------------------------------------------- types -- */

export type MemorySource = { kind: "thread" | "decision" | "told" | "file"; at: number; quote?: string; question?: string; file?: string };
export type MemoryUse = { task: string; how: string; at: number };
export type AgentMemory = { id: string; text: string; project?: string; source: MemorySource; uses?: number; usedAt?: number; usedIn?: MemoryUse[]; review?: boolean };
export type AgentMemoryLabels = {
  memory: string; saved: string; review: string; reviewShort: string; aboutYou: string; everywhere: string;
  remember: string; placeholder: string; search: string; keep: string; dontKeep: string; forget: string;
  forgotten: string; kept: string; dropped: string; remembered: string; undo: string; appliesTo: string;
  learned: string; used: string; cameFrom: string; usedIn: string; notUsed: string; open: string;
  reviewNote: string; noMemory: string; noMemoryText: string; emptySaved: string; emptySavedText: string;
  emptyReview: string; emptyReviewText: string; noMatch: string; noMatchText: string; clear: string;
  writeFirst: string; empty: string;
};
export type AgentMemoryProps = {
  memories?: AgentMemory[];
  projects?: string[];
  defaultTab?: "saved" | "review";
  defaultSelected?: string | null;
  inboxCount?: number;
  onSelect?: (id: string) => void;
  onCreate?: (memory: AgentMemory) => void;
  onChange?: (memory: AgentMemory) => void;
  onForget?: (id: string) => void;
  onRestore?: (memory: AgentMemory, index: number) => void;
  onKeep?: (id: string) => void;
  onOpenSource?: (memory: AgentMemory) => void;
  onNavigate?: (label: string) => void;
  workspace?: string;
  labels?: Partial<AgentMemoryLabels>;
  user?: { name: string; avatar?: string; email?: string };
  loading?: boolean;
  empty?: boolean;
  className?: string;
};

const ABOUT_KEY = "@about";
const TONES = ["blue", "green", "orange", "teal", "amber", "pink"];
const toneOf = (project: string | undefined, projects: string[]) =>
  project ? `var(--am-c-${TONES[Math.max(0, projects.indexOf(project)) % TONES.length]})` : "var(--am-c-purple)";
const gKey = (key: string) => `g:${key}`;
const mKey = (key: string) => `m:${key}`;

const SHEEN_MS = 1600;
const TOAST_MS = 5000;
const EMPTY_MEMORIES: AgentMemory[] = [];
const SKEL_ROWS = [5, 3, 2];
const SKEL_HEADS = [64, 80, 56];
const SKEL_TEXTS = [264, 212, 296, 180, 236, 248, 196, 284, 220, 172];
const SKEL_META = [56, 72, 48, 64, 56, 72, 60, 48, 68, 52];

const SOURCE_ICONS: Record<MemorySource["kind"], IconDef> = { thread: message, decision: inboxIcon, told: userIcon, file: fileIcon };
const sourceLabel = (source: MemorySource) =>
  source.kind === "thread" ? "Thread" : source.kind === "decision" ? "Decision" : source.kind === "told" ? "You" : (source.file ?? "File");
const sourceFrom = (source: MemorySource) =>
  source.kind === "thread"
    ? "From the Thread"
    : source.kind === "decision"
      ? "From a decision"
      : source.kind === "told"
        ? "You told it"
        : `From ${source.file ?? "a file"}`;

const DEFAULT_LABELS: AgentMemoryLabels = {
  memory: "Memory",
  saved: "Saved",
  review: "To review",
  reviewShort: "Review",
  aboutYou: "About you",
  everywhere: "Everywhere",
  remember: "Remember",
  placeholder: "Tell it something to remember…",
  search: "Search memory",
  keep: "Keep",
  dontKeep: "Don't keep",
  forget: "Forget",
  forgotten: "Forgotten",
  kept: "Kept – it uses this from now on",
  dropped: "Not kept",
  remembered: "Remembered",
  undo: "Undo",
  appliesTo: "Applies to",
  learned: "Learned",
  used: "Used",
  cameFrom: "Where it came from",
  usedIn: "Where it was used",
  notUsed: "Not used yet",
  open: "Open",
  reviewNote: "It picked this up on its own and won't use it until you keep it",
  noMemory: "Nothing open",
  noMemoryText: "Pick a memory on the left to see where it came from and where it was used.",
  emptySaved: "Nothing remembered yet",
  emptySavedText: "What you tell it, decide in the Inbox or say in the Thread shows up here.",
  emptyReview: "Nothing to review",
  emptyReviewText: "What it picks up on its own waits here for your OK before it uses it.",
  noMatch: "No memory matches",
  noMatchText: "Try other words – or clear the search.",
  clear: "Clear search",
  writeFirst: "Write what it should remember first",
  empty: "Nothing here",
};

/* ------------------------------------------------------------ sample data -- */
/* Copied from the affectUI agent-memory demo (ids, copy, timestamps). */

const DEMO_MEMORIES: AgentMemory[] = [
  {
    id: "short",
    text: "Lead with the decision, then the reasons – three lines or fewer",
    source: { kind: "thread", at: minutesAgo(9 * DAY_MIN), quote: "Just tell me what you'd pick first. I'll ask for the why if I need it." },
    uses: 34,
    usedAt: minutesAgo(26),
    usedIn: [
      { task: "API migration", how: "Asked about the v1 end date in two lines", at: minutesAgo(26) },
      { task: "Ingest pipeline", how: "Put the recommended queue first", at: minutesAgo(180) },
      { task: "Weekly update", how: "Opened the summary with what needs Northwind's answer", at: minutesAgo(1480) },
    ],
  },
  {
    id: "vienna",
    text: "Works from Vienna – times in CET, nothing booked before 9:00",
    source: { kind: "told", at: minutesAgo(21 * DAY_MIN), quote: "Remember that I'm in Vienna, and keep my mornings free until nine." },
    uses: 12,
    usedAt: minutesAgo(300),
    usedIn: [
      { task: "Weekly update", how: "Scheduled it for Monday 9:00 CET", at: minutesAgo(300) },
      { task: "Onboarding emails", how: "Proposed the review call for 10:30", at: minutesAgo(2 * DAY_MIN) },
    ],
  },
  {
    id: "friday",
    text: "Nothing goes out to clients on a Friday afternoon",
    source: { kind: "decision", at: minutesAgo(16 * DAY_MIN), question: "Send the weekly update to Northwind now?", quote: "Not on a Friday afternoon – Monday at 9:00." },
    uses: 6,
    usedAt: minutesAgo(3060),
    usedIn: [
      { task: "Weekly update", how: "Held it until Monday 9:00", at: minutesAgo(3060) },
      { task: "Client dashboard", how: "Moved the launch email to Monday", at: minutesAgo(9 * DAY_MIN) },
    ],
  },
  {
    id: "euro",
    text: "Prices in euros with the sign after the number: 1 240 €",
    source: { kind: "file", at: minutesAgo(30 * DAY_MIN), file: "writing-style.md", quote: "Amounts: euros, a thin space for thousands, the sign after the number." },
    uses: 9,
    usedAt: minutesAgo(1560),
    usedIn: [
      { task: "Pricing page", how: "Wrote the three plans as 19 €, 49 € and 1 240 €", at: minutesAgo(1560) },
    ],
  },
  {
    id: "british",
    text: "Writes in British English – colour, organise, analyse",
    source: { kind: "told", at: minutesAgo(40 * DAY_MIN), quote: "British spelling please, everywhere." },
    uses: 21,
    usedAt: minutesAgo(70),
    usedIn: [
      { task: "Onboarding emails", how: "Spelled it 'personalise' in the second email", at: minutesAgo(70) },
    ],
  },
  {
    id: "priya",
    text: "Priya Shah signs off on anything that reaches Northwind's customers",
    project: "Northwind",
    source: { kind: "thread", at: minutesAgo(12 * DAY_MIN), quote: "Anything their customers will see goes past Priya first." },
    uses: 8,
    usedAt: minutesAgo(42),
    usedIn: [
      { task: "Onboarding emails", how: "Added Priya as the reviewer of all three emails", at: minutesAgo(42) },
      { task: "Client dashboard", how: "Sent her the empty states before they shipped", at: minutesAgo(4 * DAY_MIN) },
    ],
  },
  {
    id: "events",
    text: "Order events are JSON with a version field",
    project: "Northwind",
    source: { kind: "decision", at: minutesAgo(4200), question: "Which format for the events?", quote: "JSON with a version field." },
    uses: 5,
    usedAt: minutesAgo(240),
    usedIn: [
      { task: "Ingest pipeline", how: "Wrote the event schema with a version field", at: minutesAgo(240) },
    ],
  },
  {
    id: "morning",
    text: "Their team opens the dashboard at 8:30 – the numbers are ready by 8:00",
    project: "Northwind",
    source: { kind: "thread", at: minutesAgo(8 * DAY_MIN), quote: "They all look at it first thing, around half eight." },
    uses: 3,
    usedAt: minutesAgo(3 * DAY_MIN),
    usedIn: [
      { task: "Client dashboard", how: "Set the nightly refresh to finish at 7:45", at: minutesAgo(3 * DAY_MIN) },
    ],
  },
  {
    id: "tests",
    text: "Staging gets a deploy only once every test passes – no skipping, not even for a hotfix",
    project: "Platform",
    source: { kind: "told", at: minutesAgo(25 * DAY_MIN), quote: "Never deploy with a red test. Not even a hotfix." },
    uses: 14,
    usedAt: minutesAgo(6),
    usedIn: [
      { task: "Billing webhooks", how: "Waited for all 48 tests before deploying", at: minutesAgo(6) },
      { task: "API migration", how: "Fixed a flaky test before shipping v2", at: minutesAgo(11 * DAY_MIN) },
    ],
  },
  {
    id: "v1",
    text: "Two clients still call API v1 – write to them before anything changes",
    project: "Platform",
    source: { kind: "file", at: minutesAgo(6 * DAY_MIN), file: "v1-traffic.csv" },
    uses: 2,
    usedAt: minutesAgo(190),
    usedIn: [
      { task: "API migration", how: "Drafted a note to both before asking about the end date", at: minutesAgo(190) },
    ],
  },
  {
    id: "decimal",
    text: "Scores show one decimal – 87.4, never 87.38",
    project: "Evalkit",
    source: { kind: "decision", at: minutesAgo(5 * DAY_MIN), question: "How many decimals for the scores?", quote: "One. Nobody reads the second." },
    uses: 4,
    usedAt: minutesAgo(2 * DAY_MIN),
    usedIn: [
      { task: "Eval report", how: "Rounded the table to one decimal", at: minutesAgo(2 * DAY_MIN) },
    ],
  },
  {
    id: "ping",
    text: "Wants a line in the Thread whenever staging is up",
    project: "Platform",
    review: true,
    source: { kind: "thread", at: minutesAgo(35), quote: "Can you ping me here when staging is up?" },
  },
  {
    id: "tom",
    text: "Priya is away until Nov 17 – her questions go to Tom Becker meanwhile",
    project: "Northwind",
    review: true,
    source: { kind: "thread", at: minutesAgo(180), quote: "Priya's out for two weeks, Tom covers for her." },
  },
];

/* The demo keeps working: every few seconds a memory gets used again. */
const DEMO_USE_BEATS = [
  { id: "tests", task: "Billing webhooks", how: "Waited for the last test before deploying" },
  { id: "short", task: "Ingest pipeline", how: "Asked about the queue in two lines" },
  { id: "priya", task: "Onboarding emails", how: "Sent the third email to Priya first" },
  { id: "british", task: "Onboarding emails", how: "Wrote 'organise' in the third email" },
  { id: "friday", task: "Weekly update", how: "Kept it for Monday 9:00" },
  { id: "events", task: "Ingest pipeline", how: "Added the version to the replay format" },
];

/* ------------------------------------------------------------ primitives -- */

const compactCount = (n: number) =>
  n < 1000 ? numberFormat.format(n) : compactNumber.format(n);

function Skeleton({ width = "100%", height = 12, radius, className }: { width?: number | string; height?: number; radius?: number | string; className?: string }) {
  return <span className={["ui-sklc", className].filter(Boolean).join(" ")} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

function Loading({ label = "Loading", className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div className={["ui-as-loading", className].filter(Boolean).join(" ")} role="status" aria-busy="true" aria-label={label}>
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

/* Roving tabindex inside a tablist/radiogroup: arrows move, Home/End jump. */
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

/* ----------------------------------------------- popover menu (ui-dmc) -- */
/* The affectUI dropdown-menu primitive: trigger render-prop, a popover panel
 * in the top layer, a menu list with a glow that follows the focus, typeahead
 * and full keyboard support. Copied from the site's compiled module. */

type MenuItem = {
  label: string;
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
      {/* The trigger render-prop receives closures that touch refs (focus mode, anchor) — upstream pattern. */}
      {/* eslint-disable-next-line react-hooks/refs */}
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

const panelIcon = [
  ["path", { d: "M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M9.5 3L9.5 21", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M5 7H6M5 10H6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const closeIcon = [
  ["path", { d: "M18 6 6 18M6 6l12 12", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }] as const,
];

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() : "";
};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ------------------------------------------- shared work area (tabs) -- */

type WorkTab = { key: string; page: string };
type WorkTabConfig = { id: string; title: string; icon?: IconDef; label?: ReactNode; count?: number; content: ReactNode };
type WorkAreaState = {
  uid: string;
  tabs: WorkTab[];
  active: string | null;
  reveal: number;
  page: (id: string) => WorkTabConfig | undefined;
  newTab: false;
  select: (key: string) => void;
  close: (key: string) => void;
  reset: () => void;
};
type WorkArea = {
  show: (pageId: string) => void;
  state: WorkAreaState;
};

function useWorkArea({ tabs = [], defaultTabs }: { tabs?: WorkTabConfig[]; defaultTabs?: string[] }): WorkArea {
  const uid = useId().replace(/:/g, "");
  const [workTabs, setWorkTabs] = useState<{ tabs: WorkTab[]; active: string | null }>(() => {
    const start = (defaultTabs ?? tabs.map(tab => tab.id)).flatMap(id => {
      const tab = tabs.find(tab => tab.id === id);
      return tab ? [{ key: `p:${tab.id}`, page: tab.id }] : [];
    });
    return { tabs: start, active: start[0]?.key ?? null };
  });
  const [reveal, bumpReveal] = useState(0);
  return {
    show: pageId => {
      const key = `p:${pageId}`;
      setWorkTabs(state => ({
        tabs: state.tabs.some(tab => tab.key === key) ? state.tabs : [...state.tabs, { key, page: pageId }],
        active: key,
      }));
      bumpReveal(n => n + 1);
    },
    state: {
      uid,
      tabs: workTabs.tabs,
      active: workTabs.tabs.some(tab => tab.key === workTabs.active) ? workTabs.active : (workTabs.tabs[0]?.key ?? null),
      reveal,
      page: (id: string) => tabs.find(tab => tab.id === id),
      newTab: false,
      select: key => setWorkTabs(state => ({ ...state, active: key })),
      close: key =>
        setWorkTabs(state => {
          const at = state.tabs.findIndex(tab => tab.key === key);
          if (at < 0) return state;
          const rest = state.tabs.filter(tab => tab.key !== key);
          return { tabs: rest, active: state.active === key ? (rest[Math.min(at, rest.length - 1)]?.key ?? null) : state.active };
        }),
      reset: () =>
        setWorkTabs(() => {
          const start = (defaultTabs ?? tabs.map(tab => tab.id)).flatMap(id => {
            const tab = tabs.find(tab => tab.id === id);
            return tab ? [{ key: `p:${tab.id}`, page: tab.id }] : [];
          });
          return { tabs: start, active: start[0]?.key ?? null };
        }),
    },
  };
}

const isWorkArea = (value: unknown): value is WorkArea => !!value && typeof value === "object" && "state" in (value as object) && "show" in (value as object);

function tabMeta(state: WorkAreaState, tab: WorkTab): { title: string; label?: ReactNode; glyph: ReactNode; count?: number } {
  const page = state.page(tab.page);
  return { title: page?.title ?? tab.page, label: page?.label, glyph: <Icon icon={page?.icon ?? panelIcon} size={14} />, count: page?.count };
}

function PanelTabBar({ ws, label }: { ws: WorkArea; label: string }) {
  const state = ws.state;
  const scroller = useRef<HTMLDivElement>(null);
  const keys = state.tabs.map(tab => tab.key);
  const active = state.active ?? "";
  const focusTab = (key: string) => window.setTimeout(() => (scroller.current?.querySelector(`[data-tab="${CSS.escape(key)}"]`) as HTMLElement | null)?.focus({ preventScroll: true }));
  const closeTab = (key: string, refocus: boolean) => {
    const at = keys.indexOf(key);
    const rest = keys.filter(k => k !== key);
    const next = key === active ? rest[Math.min(at, rest.length - 1)] : active;
    state.close(key);
    if (refocus && next) focusTab(next);
  };
  useEffect(() => {
    const node = scroller.current;
    const tab = node?.querySelector(`[data-tab="${CSS.escape(active)}"]`);
    if (!node || !tab) return;
    const rect = tab.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    if (rect.left < box.left) node.scrollLeft -= box.left - rect.left + 8;
    else if (rect.right > box.right - 16) node.scrollLeft += rect.right - box.right + 24;
  }, [active, keys.length]);
  return (
    <div className="ui-asw-bar">
      <div ref={scroller} className="ui-asw-ptabs" role="tablist" aria-label={label}
        onKeyDown={event => {
          const key = (document.activeElement as HTMLElement | null)?.dataset.tab ?? active;
          if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); closeTab(key, true); return; }
          tablistKeys(event, keys, key, id => { state.select(id); focusTab(id); });
        }}
      >
        {state.tabs.map((tab, i) => {
          const meta = tabMeta(state, tab);
          const on = tab.key === active;
          return (
            <span key={tab.key} className="ui-asw-ptab-wrap" data-on={on || undefined}>
              <button
                type="button"
                role="tab"
                id={`${state.uid}-tab-${i}`}
                aria-controls={on ? `${state.uid}-pane-${i}` : undefined}
                className="ui-asw-ptab"
                data-tab={tab.key}
                aria-selected={on}
                aria-keyshortcuts="Delete"
                tabIndex={on ? 0 : -1}
                title={meta.title}
                onClick={() => state.select(tab.key)}
              >
                {meta.glyph}
                <span className="ui-asw-ptab__name" dir="auto">{meta.label ?? meta.title}</span>
                {!!meta.count && <span className="ui-asw-ptab__count">{compactCount(meta.count)}</span>}
              </button>
              <button type="button" className="ui-asw-ptab__close" tabIndex={-1} aria-label={`Close ${meta.title}`} onClick={() => closeTab(tab.key, false)}>
                <Icon icon={closeIcon} size={10} stroke={2.2} />
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function WorkPanes({ ws }: { ws: WorkArea }) {
  const state = ws.state;
  return (
    <>
      {state.tabs.map((tab, i) => {
        const active = tab.key === state.active;
        if (!active) return null;
        return (
          <div key={tab.key} className="ui-asw-pane" role="tabpanel" id={`${state.uid}-pane-${i}`} aria-labelledby={`${state.uid}-tab-${i}`}>
            {state.page(tab.page)?.content}
          </div>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------- resizer -- */

function Resizer({ edge, label, value, min, max, onChange, onDrag, root }: {
  edge: "left" | "right";
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (width: number) => void;
  onDrag: (dragging: boolean) => void;
  root: React.RefObject<HTMLDivElement | null>;
}) {
  const drag = useRef<{ x: number; width: number; scale: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const sign = edge === "left" ? 1 : -1;
  const start = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    const node = root.current;
    const scale = node && node.offsetWidth ? node.getBoundingClientRect().width / node.offsetWidth : 1;
    drag.current = { x: event.clientX, width: value, scale: scale || 1 };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
    setDragging(true);
    onDrag(true);
  };
  const move = (event: React.PointerEvent) => {
    const state = drag.current;
    if (!state) return;
    onChange(clamp(Math.round(state.width + ((event.clientX - state.x) / state.scale) * sign), min, max));
  };
  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    onDrag(false);
  };
  return (
    <div
      className="ui-as-resizer"
      data-edge={edge}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-dragging={dragging || undefined}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onDoubleClick={() => onChange(min)}
      onKeyDown={event => {
        const step = event.shiftKey ? 48 : 16;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          onChange(clamp(value + (event.key === "ArrowRight" ? step : -step) * sign, min, max));
        }
        if (event.key === "Home") onChange(min);
        if (event.key === "End") onChange(max);
      }}
    />
  );
}

/* ------------------------------------------------- workbench app shell -- */

type SideItem = { label: string; icon: IconDef; count?: number };
type SideGroup = { label: string; items: SideItem[] };

function AppScreen({ children, active, nav, groups, workspace = "Acme", workspaceMeta, user = { name: "Alex Morgan" }, workArea, panelTitle = "Workspace", panelWidth, onNavigate, className }: {
  children: ReactNode;
  active?: string;
  nav?: SideItem[];
  groups?: SideGroup[];
  workspace?: string;
  workspaceMeta?: string;
  user?: { name: string; avatar?: string; email?: string };
  workArea?: WorkArea | ReactNode;
  panelTitle?: string;
  panelWidth?: { default?: number; min?: number; max?: number };
  onNavigate?: (label: string) => void;
  className?: string;
}) {
  const app = useRef<HTMLDivElement>(null);
  const sidebarWidth = { default: 272, min: 220, max: 380 };
  const panelBox = { default: 360, min: 280, max: 560, ...panelWidth };
  const [sideW, setSideW] = useState(sidebarWidth.default);
  const [scale, setScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const area = isWorkArea(workArea) ? workArea : null;
  const ws = useMemo(
    () => (area ? area : workArea ? null : null),
    [area, workArea],
  );
  const wsState = area?.state ?? null;
  const tabCount = wsState?.tabs.length ?? 0;
  const tabCountRef = useRef(tabCount);
  useEffect(() => {
    // The panel closes when the last tab closes; the open button restores it.
    const prev = tabCountRef.current;
    tabCountRef.current = tabCount;
    if (area && prev > 0 && tabCount === 0) setPanelOpen(false);
  }, [area, tabCount]);
  useLayoutEffect(() => {
    const node = app.current;
    if (!node) return;
    const measure = () => {
      setScale(Math.max(1, node.offsetWidth / 1280));
      const next = node.offsetWidth <= 768;
      setNarrow(prev => {
        if (next !== prev && next) setPanelOpen(false);
        return next;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // A tab opened or shown elsewhere (show()) brings the panel back — upstream behavior.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (wsState?.reveal) setPanelOpen(true);
  }, [wsState?.reveal]);
  const panelSize = { min: panelBox.min, default: Math.round(panelBox.default * scale), max: Math.round(panelBox.max * scale) };
  const [panelDragW, setPanelDragW] = useState<number | null>(null);
  const panelCurrent = Math.min(panelSize.max, Math.max(panelSize.min, panelDragW ?? panelSize.default));
  const workspaceName = workspace.trim() || "Workspace";
  const userName = user.name.trim();
  const drawerView = narrow && drawer ? (wsState ? (panelOpen ? "panel" : "side") : "side") : null;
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
      style={{ "--side-w": `${sideW}px`, "--panel-w": `${panelCurrent}px` } as CSSProperties}
      data-drawer={(narrow && drawer) || undefined}
      data-panel={wsState ? (panelOpen ? "open" : "closed") : undefined}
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
      {wsState && (
        <button
          className="ui-as-icon-btn ui-as-panel-open"
          type="button"
          aria-label={`Open ${panelTitle.toLowerCase()}`}
          tabIndex={panelOpen ? -1 : 0}
          onClick={() => {
            if (wsState.tabs.length === 0) wsState.reset();
            setPanelOpen(true);
          }}
        >
          <Icon icon={panelIcon} size={16} />
        </button>
      )}
      <div className="ui-as-scrim" aria-hidden="true" onClick={() => setDrawer(false)} />
      <aside className="ui-as-side" inert={(narrow && !drawer) || drawerView === "panel" ? true : undefined}>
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
        <Resizer edge="left" label="Resize sidebar" value={sideW} min={sidebarWidth.min} max={sidebarWidth.max} onChange={setSideW} onDrag={setResizing} root={app} />
      )}
      <main className="ui-as-main" inert={drawerView === "side" || drawerView === "panel" ? true : undefined}>
        {children}
      </main>
      {wsState && panelOpen && !narrow && (
        <Resizer edge="right" label={`Resize ${panelTitle.toLowerCase()}`} value={panelCurrent} min={panelSize.min} max={panelSize.max} onChange={setPanelDragW} onDrag={setResizing} root={app} />
      )}
      {wsState && (
        <aside className="ui-as-panel" aria-label={panelTitle} data-ws="" inert={!panelOpen || drawerView === "side" ? true : undefined}>
          <header className="ui-as-panel__head">
            <PanelTabBar ws={ws as WorkArea} label={panelTitle} />
            <button className="ui-as-icon-btn" type="button" aria-label={`Close ${panelTitle.toLowerCase()}`} onClick={() => setPanelOpen(false)}>
              <Icon icon={closeIcon} size={16} />
            </button>
          </header>
          <div className="ui-as-panel__body">
            <WorkPanes ws={ws as WorkArea} />
          </div>
        </aside>
      )}
    </div>
  );
}

/* ------------------------------------------------------- memory screen -- */

const autoSize = (el: HTMLTextAreaElement, max = 168) => {
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, max)}px`;
};

function ScopePicker({ project, projects, labels, compact, onPick }: {
  project?: string;
  projects: string[];
  labels: AgentMemoryLabels;
  compact?: boolean;
  onPick: (project: string | undefined) => void;
}) {
  const current = project ?? labels.everywhere;
  return (
    <Menu
      align="end"
      title={labels.appliesTo}
      className="ui-am-scope"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          className={`ui-am-btn ui-am-btn--quiet${compact ? "" : " ui-am-scope__btn"}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`${labels.appliesTo}: ${current}`}
          onClick={toggle}
        >
          <span className="ui-am-scope__icon" style={{ color: project ? toneOf(project, projects) : undefined }}>
            <Icon icon={project ? folder : globe} size={14} />
          </span>
          <span className="ui-am-scope__name">{current}</span>
          <Icon icon={chevronDown} size={12} />
        </button>
      )}
      items={[
        { label: labels.everywhere, icon: globe, checked: !project, onSelect: () => onPick(undefined) },
        ...projects.map((name, i) => ({
          label: name,
          icon: folder,
          checked: name === project,
          divider: i === 0,
          onSelect: () => onPick(name),
        })),
      ]}
    />
  );
}

function NewMemory({ inputRef, value, project, projects, labels, onChange, onProject, onCreate, onClose }: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  project: string | undefined;
  projects: string[];
  labels: AgentMemoryLabels;
  onChange: (text: string) => void;
  onProject: (project: string | undefined) => void;
  onCreate: () => void;
  onClose: () => void;
}) {
  return (
    <div className="ui-am-new" role="group" aria-label={labels.remember}>
      <span className="ui-am-glyph ui-am-new__glyph" aria-hidden="true">
        <Icon icon={userIcon} size={14} />
      </span>
      <textarea
        ref={inputRef}
        className="ui-am-new__input"
        rows={1}
        value={value}
        placeholder={labels.placeholder}
        aria-label={labels.placeholder}
        aria-describedby="ui-am-new-hint"
        dir="auto"
        onChange={event => {
          onChange(event.target.value);
          autoSize(event.currentTarget);
        }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onCreate();
            event.currentTarget.style.height = "";
          } else if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      />
      <span id="ui-am-new-hint" className="ui-am-sr">
        Enter remembers it, Shift+Enter starts a new line
      </span>
      <ScopePicker project={project} projects={projects} labels={labels} compact onPick={onProject} />
      <button type="button" className="ui-am-btn ui-am-btn--dark" aria-disabled={!value.trim() || undefined} onClick={onCreate}>
        {labels.remember}
      </button>
    </div>
  );
}

function MemoryGroupHead({ name, about, tone, gkey, count, open, tabStop, pos, size, onToggle, onFocus }: {
  name: string;
  about: boolean;
  tone: string;
  gkey: string;
  count: number;
  open: boolean;
  tabStop: boolean;
  pos: number;
  size: number;
  onToggle: () => void;
  onFocus: () => void;
}) {
  return (
    <div
      role="treeitem"
      className="ui-am-ghead"
      data-key={gKey(gkey)}
      aria-level={1}
      aria-expanded={open}
      aria-posinset={pos}
      aria-setsize={size}
      aria-label={`${name}, ${count === 1 ? "1 memory" : `${numberFormat.format(count)} memories`}`}
      tabIndex={tabStop ? 0 : -1}
      style={{ "--am-tone": tone } as CSSProperties}
      onClick={onToggle}
      onFocus={onFocus}
    >
      <span className="ui-am-ghead__icon" aria-hidden="true">
        <Icon icon={about ? userIcon : folder} size={14} />
      </span>
      <span className="ui-am-ghead__name" dir="auto" title={name}>{name}</span>
      <span className="ui-am-num ui-am-ghead__count" aria-hidden="true">{numberFormat.format(count)}</span>
      <span className="ui-am-ghead__chev" aria-hidden="true">
        <Icon icon={chevronDown} size={14} />
      </span>
    </div>
  );
}

const MemoryRow = memo(function MemoryRow({ memory, now, labels, selected, tabStop, recalled, fresh, leaving, pos, size, acts }: {
  memory: AgentMemory;
  now: number;
  labels: AgentMemoryLabels;
  selected: boolean;
  tabStop: boolean;
  recalled: boolean;
  fresh: boolean;
  leaving: boolean;
  pos: number;
  size: number;
  acts: { open: (id: string) => void; keep: (id: string) => void; drop: (id: string) => void; focus: (id: string) => void };
}) {
  const uses = memory.uses ?? 0;
  const label = [
    memory.text,
    memory.review ? labels.review : "",
    sourceFrom(memory.source),
    memory.review
      ? ""
      : uses
        ? `used ${usesLabel(uses)}${memory.usedAt ? `, last ${timeAgo(memory.usedAt, now)}` : ""}`
        : labels.notUsed.toLowerCase(),
  ].filter(Boolean).join(", ");
  return (
    <div
      role="treeitem"
      className="ui-am-row"
      data-key={mKey(memory.id)}
      data-recalled={recalled || undefined}
      data-fresh={fresh || undefined}
      data-leaving={leaving || undefined}
      data-review={memory.review || undefined}
      aria-level={2}
      aria-posinset={pos}
      aria-setsize={size}
      aria-selected={selected}
      aria-label={label}
      tabIndex={tabStop ? 0 : -1}
      onClick={() => acts.open(memory.id)}
      onFocus={() => acts.focus(memory.id)}
    >
      <span className="ui-am-glyph" aria-hidden="true">
        <Icon icon={memory.review ? sparkles : SOURCE_ICONS[memory.source.kind]} size={14} />
      </span>
      <span className="ui-am-row__text" dir="auto" title={memory.text}>{memory.text}</span>
      {memory.review ? (
        <span className="ui-am-row__acts" aria-hidden="true">
          <span
            className="ui-am-btn ui-am-btn--quiet ui-am-btn--sm"
            onClick={event => { event.stopPropagation(); acts.drop(memory.id); }}
          >
            {labels.dontKeep}
          </span>
          <span
            className="ui-am-btn ui-am-btn--sm"
            onClick={event => { event.stopPropagation(); acts.keep(memory.id); }}
          >
            {labels.keep}
          </span>
        </span>
      ) : (
        <>
          <span className="ui-am-row__source" aria-hidden="true" dir="auto" title={sourceLabel(memory.source)}>
            {sourceLabel(memory.source)}
          </span>
          <span className="ui-am-num ui-am-row__uses" aria-hidden="true">
            {uses > 0 && <span>{uses < 1000 ? numberFormat.format(uses) : compactNumber.format(uses)}×</span>}
          </span>
          <span className="ui-am-num ui-am-row__time" aria-hidden="true">
            {memory.usedAt ? shortAgo(memory.usedAt, now) : ""}
          </span>
        </>
      )}
    </div>
  );
});

function MemoryPanel({ memory, projects, now, labels, onChange, onForget, onKeep, onOpenSource }: {
  memory: AgentMemory;
  projects: string[];
  now: number;
  labels: AgentMemoryLabels;
  onChange: (memory: AgentMemory) => void;
  onForget: () => void;
  onKeep: () => void;
  onOpenSource: () => void;
}) {
  const [text, setText] = useState(memory.text);
  // Sync the textarea when the memory changes — upstream behavior.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setText(memory.text), [memory.text]);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (areaRef.current) autoSize(areaRef.current, 400);
  }, [text]);
  useEffect(() => {
    const el = areaRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.width - width) < 1) return;
      width = entry.contentRect.width;
      autoSize(el, 400);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const commit = () => {
    const next = text.trim();
    if (!next) return setText(memory.text);
    if (next !== memory.text) onChange({ ...memory, text: next });
  };
  const uses = memory.uses ?? 0;
  const usesShown = (memory.usedIn ?? []).slice(0, 4);
  const source = memory.source;
  return (
    <div className="ui-am-panel" aria-label={`Memory: ${memory.text}`}>
      {memory.review && (
        <p className="ui-am-note">
          <Icon icon={sparkles} size={14} />
          <span>{labels.reviewNote}</span>
        </p>
      )}
      <textarea
        ref={areaRef}
        className="ui-am-panel__text"
        rows={1}
        value={text}
        aria-label="What it remembers"
        dir="auto"
        onChange={event => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.blur();
          } else if (event.key === "Escape") {
            event.preventDefault();
            setText(memory.text);
            window.requestAnimationFrame(() => areaRef.current?.blur());
          }
        }}
      />
      <dl className="ui-am-props">
        <div>
          <dt>{labels.appliesTo}</dt>
          <dd>
            <ScopePicker
              project={memory.project}
              projects={projects}
              labels={labels}
              onPick={project => onChange({ ...memory, project })}
            />
          </dd>
        </div>
        <div>
          <dt>{labels.learned}</dt>
          <dd>
            <Icon icon={SOURCE_ICONS[source.kind]} size={14} />
            <span dir="auto" title={sourceFrom(source)}>{sourceFrom(source)}</span>
            <span className="ui-am-faint">· {timeAgo(source.at, now)}</span>
          </dd>
        </div>
        {!memory.review && (
          <div>
            <dt>{labels.used}</dt>
            <dd>
              <span>{uses ? usesLabel(uses) : labels.notUsed}</span>
              {uses > 0 && memory.usedAt && (
                <span className="ui-am-faint">· last {timeAgo(memory.usedAt, now)}</span>
              )}
            </dd>
          </div>
        )}
      </dl>
      {(source.quote || source.question || source.file) && (
        <section className="ui-am-section" aria-label={labels.cameFrom}>
          <h3 className="ui-am-label">{labels.cameFrom}</h3>
          <figure className="ui-am-quote">
            {source.question && <p className="ui-am-quote__q" dir="auto">{source.question}</p>}
            {source.quote && <blockquote className="ui-am-quote__text" dir="auto">{source.quote}</blockquote>}
            <figcaption className="ui-am-quote__foot">
              <Icon icon={SOURCE_ICONS[source.kind]} size={13} />
              <span dir="auto">
                {source.kind === "file"
                  ? (source.file ?? "File")
                  : source.kind === "decision"
                    ? "You, in the Inbox"
                    : source.kind === "told"
                      ? "You, to the agent"
                      : "You, in the Thread"}
              </span>
              <span className="ui-am-faint">· {timeAgo(source.at, now)}</span>
              {source.kind !== "told" && (
                <button type="button" className="ui-am-link" onClick={onOpenSource}>
                  <span>{labels.open}</span>
                  <Icon icon={arrowRight} size={12} />
                </button>
              )}
            </figcaption>
          </figure>
        </section>
      )}
      {!memory.review && (
        <section className="ui-am-section" aria-label={labels.usedIn}>
          <h3 className="ui-am-label">
            {labels.usedIn}{" "}
            {usesShown.length > 0 && <span className="ui-am-num ui-am-faint">{usesShown.length}</span>}
          </h3>
          {usesShown.length ? (
            <ul className="ui-am-uses">
              {usesShown.map(use => (
                <li key={use.task + use.at}>
                  <span className="ui-am-uses__mark" aria-hidden="true">
                    <Icon icon={tasks} size={13} />
                  </span>
                  <span className="ui-am-uses__text">
                    <span className="ui-am-uses__task" dir="auto" title={use.task}>{use.task}</span>
                    <span className="ui-am-uses__how" dir="auto" title={use.how}>{use.how} · {timeAgo(use.at, now)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ui-am-faint ui-am-panel__none">{labels.notUsed}</p>
          )}
        </section>
      )}
      <div className="ui-am-panel__acts">
        {memory.review ? (
          <>
            <button type="button" className="ui-am-btn ui-am-btn--quiet" onClick={onForget}>
              {labels.dontKeep}
            </button>
            <button type="button" className="ui-am-btn ui-am-btn--dark" onClick={onKeep}>
              <Icon icon={tick} size={14} />
              <span>{labels.keep}</span>
            </button>
          </>
        ) : (
          <button type="button" className="ui-am-btn ui-am-btn--quiet ui-am-btn--danger" aria-keyshortcuts="Delete" onClick={onForget}>
            <Icon icon={trash} size={14} />
            <span>{labels.forget}</span>
          </button>
        )}
      </div>
    </div>
  );
}

function UndoToast({ text, labels, onUndo }: { text: string; labels: AgentMemoryLabels; onUndo: () => void }) {
  return (
    <div className="ui-am-undo" role="group" aria-label={text}>
      <Icon icon={tick} size={14} />
      <span className="ui-am-undo__text">{text}</span>
      <button type="button" className="ui-am-undo__btn" onClick={onUndo}>
        {labels.undo}
      </button>
    </div>
  );
}

function AgentMemory({
  workspace = "Fieldwork",
  memories = DEMO_MEMORIES,
  projects,
  defaultTab = "saved",
  defaultSelected = "friday",
  inboxCount = 5,
  onSelect,
  onCreate,
  onChange,
  onForget,
  onRestore,
  onKeep,
  onOpenSource,
  labels,
  loading,
  empty = false,
  onNavigate,
  ...rest
}: AgentMemoryProps) {
  const L = useMemo(() => ({ ...DEFAULT_LABELS, ...labels }), [labels]);
  const list = empty && !loading ? EMPTY_MEMORIES : memories;
  const [items, setItems] = useState(list);
  const [recalled, setRecalled] = useState<string[]>([]);
  const prevRef = useRef(list);
  useEffect(() => {
    // A memory whose usedAt moved forward flashes its "recalled" sheen once.
    const prev = new Map(prevRef.current.map(item => [item.id, item.usedAt ?? 0]));
    prevRef.current = list;
    const fresh = list
      .filter(item => prev.has(item.id) && (item.usedAt ?? 0) > (prev.get(item.id) ?? 0))
      .map(item => item.id);
    // Sync state with the prop and flash moved usedAt — upstream behavior.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(list);
    if (fresh.length) {
      setRecalled(prev => [...new Set([...prev, ...fresh])]);
      window.setTimeout(() => setRecalled(prev => prev.filter(id => !fresh.includes(id))), SHEEN_MS);
    }
  }, [list]);
  const [tab, setTab] = useState<"saved" | "review">(defaultTab);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelected);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftProject, setDraftProject] = useState<string | undefined>(undefined);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ memory: AgentMemory; index: number; text: string; kept?: boolean } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [live, setLive] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const newInputRef = useRef<HTMLTextAreaElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const newBtnRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    // Keyboard focus rings only while the keyboard is in use (data-kb).
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (
        (["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(key) ||
          ((key === "j" || key === "k") && !isEditableTarget(document.activeElement))) &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        rootRef.current?.setAttribute("data-kb", "");
      }
    };
    const onPointer = () => rootRef.current?.removeAttribute("data-kb");
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock refreshes when a recall lands
    if (recalled.length) setNow(Date.now());
  }, [recalled]);
  useEffect(() => {
    if (!freshId) return;
    const timer = window.setTimeout(() => setFreshId(null), 460);
    return () => window.clearTimeout(timer);
  }, [freshId]);
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const allProjects = useMemo(() => {
    const list = [...(projects ?? [])];
    for (const item of items) if (item.project && !list.includes(item.project)) list.push(item.project);
    return list;
  }, [projects, items]); // projects prop + ones found on memories
  const query = search.trim().toLowerCase();
  const visible = items.filter(
    item =>
      (tab === "review" ? item.review : !item.review) &&
      (!query || item.text.toLowerCase().includes(query) || (item.project ?? "").toLowerCase().includes(query)),
  );
  const groups = [ABOUT_KEY, ...allProjects]
    .map(key => ({
      key,
      name: key === ABOUT_KEY ? L.aboutYou : key,
      items: visible.filter(item => (item.project ?? ABOUT_KEY) === key),
    }))
    .filter(group => group.items.length > 0);
  const keys = groups.flatMap(group => [gKey(group.key), ...(collapsed.includes(group.key) ? [] : group.items.map(item => mKey(item.id)))]);
  const focus = focusKey && keys.includes(focusKey) ? focusKey : selectedId && keys.includes(mKey(selectedId)) ? mKey(selectedId) : (keys[0] ?? null);
  const selected = items.find(item => item.id === selectedId) ?? null;
  const savedCount = items.filter(item => !item.review).length;
  const reviewCount = items.length - savedCount;

  const announce = (text: string) => {
    setLive("");
    window.setTimeout(() => setLive(text), 30);
  };
  const focusKey2 = (key: string) => {
    setFocusKey(key);
    const node = treeRef.current?.querySelector(`[data-key="${CSS.escape(key)}"]`);
    if (node) (node as HTMLElement).focus({ preventScroll: false });
    else pendingFocus.current = key;
  };
  useEffect(() => {
    const key = pendingFocus.current;
    if (!key) return;
    pendingFocus.current = null;
    (treeRef.current?.querySelector(`[data-key="${CSS.escape(key)}"]`) as HTMLElement | null)?.focus({ preventScroll: false });
  });

  const changeMemory = (memory: AgentMemory) => {
    setItems(items => items.map(item => (item.id === memory.id ? memory : item)));
    onChange?.(memory);
  };
  const removeMemory = (id: string, kind: "forget" | "drop") => {
    const index = items.findIndex(item => item.id === id);
    const memory = items[index];
    if (!memory || leavingId) return;
    const at = keys.indexOf(mKey(id));
    const nextKey =
      keys.slice(at + 1).find(key => key.startsWith("m:")) ??
      keys
        .slice(0, at)
        .reverse()
        .find(key => key.startsWith("m:"));
    const hadFocus = !!treeRef.current?.contains(document.activeElement);
    setLeavingId(id);
    window.setTimeout(
      () => {
        setLeavingId(null);
        setItems(items => items.filter(item => item.id !== id));
        if (selectedId === id) setSelectedId(nextKey ? nextKey.slice(2) : null);
        if (nextKey && hadFocus) focusKey2(nextKey);
        else setFocusKey(nextKey ?? null);
        onForget?.(id);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300,
    );
    const text = kind === "forget" ? L.forgotten : L.dropped;
    setUndo({ memory, index, text });
    announce(`${text}: ${memory.text}`);
  };
  const undoRemove = () => {
    if (!undo) return;
    const { memory, index } = undo;
    setItems(items => (items.some(item => item.id === memory.id) ? items : [...items.slice(0, index), memory, ...items.slice(index)]));
    setFreshId(memory.id);
    setUndo(null);
    setSelectedId(memory.id);
    setTab(memory.review ? "review" : "saved");
    announce(`Back: ${memory.text}`);
    onRestore?.(memory, index);
  };
  const keepMemory = (id: string) => {
    const memory = items.find(item => item.id === id);
    if (!memory) return;
    setItems(items => items.map(item => (item.id === id ? { ...item, review: false } : item)));
    announce(L.kept);
    const at = keys.indexOf(mKey(id));
    const nextKey =
      keys.slice(at + 1).find(key => key.startsWith("m:")) ??
      keys
        .slice(0, at)
        .reverse()
        .find(key => key.startsWith("m:"));
    if (tab === "review") {
      setSelectedId(nextKey ? nextKey.slice(2) : id);
      if (nextKey) setFocusKey(nextKey);
    }
    setUndo({ memory, index: items.indexOf(memory), text: L.kept, kept: true });
    onKeep?.(id);
  };
  const undoKeep = () => {
    if (!undo) return;
    const memory = { ...(items.find(item => item.id === undo.memory.id) ?? undo.memory), review: true };
    setItems(items => items.map(item => (item.id === memory.id ? memory : item)));
    setUndo(null);
    announce(`Back to review: ${memory.text}`);
    onChange?.(memory);
  };

  const work = useWorkArea({
    tabs: [
      {
        id: "memory",
        title: (!loading && selected?.text) || L.memory,
        icon: brain,
        content: loading ? (
          <Loading className="ui-am-panel">
            <span className="ui-am-skel-lines">
              <span className="ui-am-skel-line" style={{ height: 22 }}>
                <Skeleton width="92%" height={12} />
              </span>
              <span className="ui-am-skel-line" style={{ height: 22 }}>
                <Skeleton width="48%" height={12} />
              </span>
            </span>
            <div className="ui-am-props">
              {[96, 168, 104].map((width, i) => (
                <div key={i}>
                  <Skeleton width={48} height={8} />
                  <Skeleton width={width} height={10} />
                </div>
              ))}
            </div>
            <div className="ui-am-section">
              <span className="ui-am-skel-line" style={{ height: 16 }}>
                <Skeleton width={72} height={8} />
              </span>
              <div className="ui-am-quote">
                <span className="ui-am-skel-line" style={{ height: 16 }}>
                  <Skeleton width="76%" height={8} />
                </span>
                <span className="ui-am-skel-line">
                  <Skeleton width="64%" height={10} />
                </span>
                <span className="ui-am-skel-line" style={{ height: 28 }}>
                  <Skeleton width={120} height={8} />
                </span>
              </div>
            </div>
            <div className="ui-am-section">
              <span className="ui-am-skel-line" style={{ height: 16 }}>
                <Skeleton width={56} height={8} />
              </span>
              <ul className="ui-am-uses">
                {[[128, 196], [104, 168]].map(([a, b], i) => (
                  <li key={i}>
                    <Skeleton width={14} height={14} radius={4} />
                    <span className="ui-am-uses__text">
                      <span className="ui-am-skel-line">
                        <Skeleton width={a} height={10} />
                      </span>
                      <span className="ui-am-skel-line" style={{ height: 16 }}>
                        <Skeleton width={b} height={8} />
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Loading>
        ) : selected ? (
          <MemoryPanel
            key={selected.id}
            memory={selected}
            projects={allProjects}
            now={now}
            labels={L}
            onChange={changeMemory}
            onForget={() => removeMemory(selected.id, selected.review ? "drop" : "forget")}
            onKeep={() => keepMemory(selected.id)}
            onOpenSource={() =>
              onOpenSource
                ? onOpenSource(selected)
                : onNavigate?.(selected.source.kind === "decision" ? "Agent Inbox" : "Thread")
            }
          />
        ) : (
          <div className="ui-am-panel ui-am-panel--empty">
            <EmptyState bare title={L.noMemory} text={L.noMemoryText} />
          </div>
        ),
      },
    ],
    defaultTabs: ["memory"],
  });

  const moveFocus = (delta: number) => {
    if (!keys.length) return;
    const at = focus ? keys.indexOf(focus) : -1;
    const next = keys[Math.min(keys.length - 1, Math.max(0, at + delta))];
    if (next) focusKey2(next);
  };
  const openMemory = (id: string) => {
    setSelectedId(id);
    setFocusKey(mKey(id));
    work.show("memory");
    onSelect?.(id);
  };
  const toggleGroup = (key: string, open: boolean) => {
    setCollapsed(collapsed => (open ? (collapsed.includes(key) ? collapsed : [...collapsed, key]) : collapsed.filter(k => k !== key)));
    if (open && focus?.startsWith("m:") && (items.find(item => mKey(item.id) === focus)?.project ?? ABOUT_KEY) === key) focusKey2(gKey(key));
  };
  const switchTab = (tab: "saved" | "review") => {
    setTab(tab);
    setFocusKey(null);
  };
  const openCompose = () => {
    if (tab !== "saved") switchTab("saved");
    if (draftProject === undefined && selected?.project) setDraftProject(selected.project);
    setComposing(true);
    window.requestAnimationFrame(() => newInputRef.current?.focus());
  };
  const closeCompose = (focusBack = true) => {
    setComposing(false);
    setDraft("");
    if (focusBack) window.requestAnimationFrame(() => quietFocus(newBtnRef.current));
  };
  const createMemory = () => {
    const text = draft.trim();
    if (!text) {
      announce(L.writeFirst);
      newInputRef.current?.focus();
      return;
    }
    const memory: AgentMemory = {
      id: `mem-${Date.now().toString(36)}`,
      text,
      project: draftProject || undefined,
      source: { kind: "told", at: Date.now(), quote: text },
      uses: 0,
    };
    setItems(items => {
      const at = items.findIndex(item => (item.project ?? ABOUT_KEY) === (memory.project ?? ABOUT_KEY));
      return at < 0 ? [...items, memory] : [...items.slice(0, at), memory, ...items.slice(at)];
    });
    setCollapsed(collapsed => collapsed.filter(key => key !== (memory.project ?? ABOUT_KEY)));
    setSearch("");
    setFreshId(memory.id);
    setSelectedId(memory.id);
    setFocusKey(mKey(memory.id));
    setDraft("");
    newInputRef.current?.focus();
    onCreate?.(memory);
    announce(`${L.remembered}: ${text}`);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
    const target = document.activeElement;
    if (
      (target && target !== document.body && !rootRef.current?.contains(target)) ||
      isEditableTarget(target) ||
      target?.closest(".ui-as-popover") ||
      (loading && ["j", "k", "J", "K", "ArrowDown", "ArrowUp"].includes(event.key))
    )
      return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const inTree = !!treeRef.current?.contains(target);
    if (key === "Escape" && composing) return (event.preventDefault(), closeCompose());
    if (key === "n") return (event.preventDefault(), openCompose());
    if (key === "/") return (event.preventDefault(), searchRef.current?.focus());
    if (key === "j" || key === "k" || ((key === "ArrowDown" || key === "ArrowUp") && (!target || target === document.body)))
      return (
        event.preventDefault(),
        !inTree && focus ? focusKey2(focus) : moveFocus(key === "j" || key === "ArrowDown" ? 1 : -1)
      );
  };
  const onKeyRef = useRef(onKey);
  useEffect(() => {
    onKeyRef.current = onKey;
  });
  useEffect(() => {
    const handler = (event: KeyboardEvent) => onKeyRef.current(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const onTreeKeyDown = (event: React.KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = (event.target as HTMLElement).closest("[data-key]")?.getAttribute("data-key");
    if (!key) return;
    const isGroup = key.startsWith("g:");
    const id = key.slice(2);
    const run = (fn: () => void) => {
      event.preventDefault();
      fn();
    };
    switch (event.key) {
      case "ArrowDown": return run(() => moveFocus(1));
      case "ArrowUp": return run(() => moveFocus(-1));
      case "Home": return run(() => keys[0] && focusKey2(keys[0]));
      case "End": return run(() => keys.length && focusKey2(keys[keys.length - 1]));
      case "ArrowRight":
        return isGroup ? run(() => (collapsed.includes(id) ? toggleGroup(id, false) : moveFocus(1))) : undefined;
      case "ArrowLeft":
        return run(isGroup ? () => toggleGroup(id, true) : () => focusKey2(gKey(items.find(item => item.id === id)?.project ?? ABOUT_KEY)));
      case "Enter":
      case " ":
        return run(() => (isGroup ? toggleGroup(id, !collapsed.includes(id)) : openMemory(id)));
      case "Delete":
      case "Backspace":
        return isGroup ? undefined : run(() => removeMemory(id, tab === "review" ? "drop" : "forget"));
    }
  };
  const actsRef = useRef({
    open: openMemory,
    keep: keepMemory,
    drop: (id: string) => removeMemory(id, "drop"),
    focus: (id: string) => setFocusKey(mKey(id)),
  });
  useEffect(() => {
    actsRef.current = { open: openMemory, keep: keepMemory, drop: (id: string) => removeMemory(id, "drop"), focus: (id: string) => setFocusKey(mKey(id)) };
  });
  const acts = useMemo(
    () => ({
      open: (id: string) => actsRef.current.open(id),
      keep: (id: string) => actsRef.current.keep(id),
      drop: (id: string) => actsRef.current.drop(id),
      focus: (id: string) => actsRef.current.focus(id),
    }),
    [],
  );

  const tabs = ["saved", "review"] as const;
  const emptyList = visible.length === 0;
  return (
    <AppScreen
      active="Memory"
      nav={[
        { label: "Thread", icon: message },
        { label: "Inbox", icon: inboxIcon, count: inboxCount || undefined },
        { label: "Tasks", icon: tasks },
        { label: "Memory", icon: brain },
      ]}
      groups={[{ label: "Workspace", items: [{ label: "Settings", icon: settings }] }]}
      workspace={workspace}
      workspaceMeta="Pro · Personal"
      workArea={work}
      panelTitle={L.memory}
      panelWidth={{ default: 380, min: 300, max: 520 }}
      onNavigate={onNavigate}
      {...rest}
    >
      <div ref={rootRef} className="ui-am">
        <header className="ui-am-head">
          <h1 className="ui-am-title">
            {L.memory}
            {!loading && (
              <span
                className="ui-am-num ui-am-title__count"
                aria-label={`${numberFormat.format(savedCount)} ${L.saved}`.toLowerCase()}
              >
                {numberFormat.format(savedCount)}
              </span>
            )}
          </h1>
          <div className="ui-am-seg" role="tablist" aria-label="Show" onKeyDown={event => tablistKeys(event, [...tabs], tab, id => switchTab(id as "saved" | "review"))}>
            {tabs.map(tabId =>
              tabId === "saved" ? (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  id={`ui-am-tab-${tabId}`}
                  aria-selected={tab === tabId}
                  aria-controls="ui-am-list"
                  tabIndex={tab === tabId ? 0 : -1}
                  onClick={() => switchTab(tabId)}
                >
                  {L.saved}
                </button>
              ) : (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  id={`ui-am-tab-${tabId}`}
                  aria-selected={tab === tabId}
                  aria-controls="ui-am-list"
                  tabIndex={tab === tabId ? 0 : -1}
                  onClick={() => switchTab(tabId)}
                >
                  <span className="ui-am-seg__long">{L.review}</span>
                  <span className="ui-am-seg__short">{L.reviewShort}</span>
                  {tabId === "review" && !loading && reviewCount > 0 && (
                    <span key={reviewCount} className="ui-am-badge ui-am-num">
                      <span aria-hidden="true">{numberFormat.format(reviewCount)}</span>
                      <span className="ui-am-sr">, {numberFormat.format(reviewCount)} waiting</span>
                    </span>
                  )}
                </button>
              ),
            )}
          </div>
          <label className="ui-am-search">
            <Icon icon={searchIcon} size={14} />
            <input
              ref={searchRef}
              type="search"
              value={search}
              placeholder={L.search}
              aria-label={L.search}
              aria-keyshortcuts="/"
              aria-controls="ui-am-list"
              dir="auto"
              onChange={event => {
                setSearch(event.target.value);
                setFocusKey(null);
              }}
              onKeyDown={event => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  if (search) setSearch("");
                  else event.currentTarget.blur();
                } else if (event.key === "ArrowDown" && !loading && keys.length) {
                  event.preventDefault();
                  focusKey2(keys.find(key => key.startsWith("m:")) ?? keys[0]);
                }
              }}
            />
          </label>
          <button
            ref={newBtnRef}
            type="button"
            className="ui-am-btn ui-am-head__new"
            aria-label={L.remember}
            aria-keyshortcuts="N"
            aria-expanded={composing}
            onClick={() => (composing ? newInputRef.current?.focus() : openCompose())}
          >
            <Icon icon={addIcon} size={14} />
            <span>{L.remember}</span>
          </button>
        </header>
        {composing && (
          <NewMemory
            inputRef={newInputRef}
            value={draft}
            project={draftProject}
            projects={allProjects}
            labels={L}
            onChange={setDraft}
            onProject={project => {
              setDraftProject(project);
              window.setTimeout(() => newInputRef.current?.focus(), 0);
            }}
            onCreate={createMemory}
            onClose={() => closeCompose()}
          />
        )}
        <div className="ui-am-scroll">
          {loading ? (
            <Loading className="ui-am-tree">
              {SKEL_ROWS.map((count, g) => (
                <div key={g} className="ui-am-group">
                  <div className="ui-am-ghead" data-skel="">
                    <span className="ui-am-ghead__icon">
                      <Skeleton width={14} height={14} radius={4} />
                    </span>
                    <Skeleton width={SKEL_HEADS[g]} height={8} />
                    <span className="ui-am-ghead__chev" />
                  </div>
                  {Array.from({ length: count }, (_, i) => {
                    const at = SKEL_ROWS.slice(0, g).reduce((sum, n) => sum + n, 0) + i;
                    return (
                      <div key={i} className="ui-am-row" data-skel="">
                        <span className="ui-am-glyph">
                          <Skeleton width={14} height={14} radius={4} />
                        </span>
                        <span className="ui-am-skel-text">
                          <Skeleton width={SKEL_TEXTS[at % SKEL_TEXTS.length]} height={10} />
                        </span>
                        <span className="ui-am-row__source ui-am-skel-cell">
                          <Skeleton width={SKEL_META[at % SKEL_META.length]} height={8} />
                        </span>
                        <span className="ui-am-row__uses ui-am-skel-cell">
                          <Skeleton width={18} height={8} />
                        </span>
                        <span className="ui-am-row__time ui-am-skel-cell">
                          <Skeleton width={20} height={8} />
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </Loading>
          ) : emptyList ? (
            <div id="ui-am-list" className="ui-am-center" role="tabpanel" aria-labelledby={`ui-am-tab-${tab}`}>
              <EmptyState
                bare
                icon={query ? searchIcon : tab === "saved" ? brain : tasks}
                title={query ? L.noMatch : tab === "saved" ? L.emptySaved : L.emptyReview}
                text={query ? L.noMatchText : tab === "saved" ? L.emptySavedText : L.emptyReviewText}
                action={
                  query ? (
                    <button type="button" className="ui-am-btn" onClick={() => setSearch("")}>
                      {L.clear}
                    </button>
                  ) : tab === "saved" ? (
                    <button type="button" className="ui-am-btn" onClick={openCompose}>
                      <Icon icon={addIcon} size={14} />
                      <span>{L.remember}</span>
                    </button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div ref={treeRef} id="ui-am-list" className="ui-am-tree" role="tree" aria-labelledby={`ui-am-tab-${tab}`} onKeyDown={onTreeKeyDown}>
              {groups.map((group, g) => {
                const open = !collapsed.includes(group.key);
                return (
                  <div key={group.key} className="ui-am-group" role="none">
                    <MemoryGroupHead
                      name={group.name}
                      about={group.key === ABOUT_KEY}
                      tone={toneOf(group.key === ABOUT_KEY ? undefined : group.key, allProjects)}
                      gkey={group.key}
                      count={group.items.length}
                      open={open}
                      tabStop={focus === gKey(group.key)}
                      pos={g + 1}
                      size={groups.length}
                      onToggle={() => {
                        setFocusKey(gKey(group.key));
                        toggleGroup(group.key, open);
                      }}
                      onFocus={() => setFocusKey(gKey(group.key))}
                    />
                    {open &&
                      group.items.map((item, i) => (
                        <MemoryRow
                          key={item.id}
                          memory={item}
                          now={now}
                          labels={L}
                          selected={item.id === selectedId}
                          tabStop={focus === mKey(item.id)}
                          recalled={recalled.includes(item.id)}
                          fresh={item.id === freshId}
                          leaving={item.id === leavingId}
                          pos={i + 1}
                          size={group.items.length}
                          acts={acts}
                        />
                      ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {undo && <UndoToast key={undo.memory.id + undo.text} text={undo.text} labels={L} onUndo={undo.kept ? undoKeep : undoRemove} />}
        <p className="ui-am-sr" role="status" aria-live="polite">
          {live}
        </p>
      </div>
    </AppScreen>
  );
}

/* ------------------------------------------------------------- the demo -- */

const navigateLabel = (label: string) => (label === "Inbox" ? "Agent Inbox" : label);

export default function AgentMemoryDemo() {
  const [memories, setMemories] = useState(DEMO_MEMORIES);
  useEffect(() => {
    let at = 0;
    const timer = window.setInterval(() => {
      const beat = DEMO_USE_BEATS[at++ % DEMO_USE_BEATS.length];
      const now = Date.now();
      setMemories(memories =>
        memories.map(item =>
          item.id === beat.id
            ? {
                ...item,
                uses: (item.uses ?? 0) + 1,
                usedAt: now,
                usedIn: [{ task: beat.task, how: beat.how, at: now }, ...(item.usedIn ?? [])],
              }
            : item,
        ),
      );
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <AgentMemory
      memories={memories}
      onNavigate={navigateLabel}
      onChange={memory => setMemories(all => all.map(item => (item.id === memory.id ? memory : item)))}
      onForget={id => setMemories(all => all.filter(item => item.id !== id))}
      onRestore={(memory, index) =>
        setMemories(all => (all.some(item => item.id === memory.id) ? all : [...all.slice(0, index), memory, ...all.slice(index)]))
      }
      onKeep={id => setMemories(all => all.map(item => (item.id === id ? { ...item, review: false } : item)))}
      onCreate={memory => setMemories(all => [memory, ...all])}
    />
  );
}
