"use client";

/* Agent / Run detail — copied from affectui.com/screens/agent-run-detail.
 * One self-contained file: the affectUI workbench shell (sidebar + resizable
 * panel with work-area tabs), the shared primitives (empty state, skeletons,
 * toasts) and the run-detail screen itself — a run header with live stats,
 * the step timeline on one time axis (thinking / tool calls / sub-agents /
 * failures), the step panel with input and output, j/k keyboard navigation
 * and a live simulation — with all sample data, behaviour and animation
 * timing from the original.
 * No react/jsx-runtime. */

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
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
const aiMagic: IconDef = [
  ["path", { d: "M13.427 8.08396C12.8007 5.84272 12.3226 4 11.0004 4C9.67824 4 9.19964 5.84274 8.5731 8.08399C8.31853 8.99465 8.19125 9.44998 7.82042 9.82077C7.4496 10.1916 6.99434 10.3188 6.08381 10.5732C3.84273 11.1995 2 11.6775 2 13C2 14.3225 3.84273 14.8005 6.08381 15.4268C6.99434 15.6812 7.4496 15.8084 7.82042 16.1792C8.19125 16.55 8.31853 17.0054 8.5731 17.916C9.19964 20.1573 9.67824 22 11.0004 22C12.3226 22 12.8007 20.1573 13.427 17.916C13.6815 17.0054 13.8087 16.5501 14.1795 16.1793C14.5504 15.8085 15.0056 15.6812 15.9162 15.4268C18.1573 14.8005 20 14.3225 20 13C20 11.6775 18.1573 11.1995 15.9162 10.5732C15.0056 10.3188 14.5504 10.1915 14.1795 9.8207C13.8087 9.44986 13.6815 8.99456 13.427 8.08396Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M19.5 2.9375V4.5M19.5 4.5V6.0625M19.5 4.5H18.25M19.5 4.5H20.75M22 4.5L21.548 4.34934C20.8497 4.11658 20.5006 4.00019 20.2502 3.74981C19.9998 3.49942 19.8834 3.15027 19.6507 2.45198L19.5 2L19.3493 2.45198C19.1166 3.15027 19.0002 3.49942 18.7498 3.74981C18.4994 4.00019 18.1503 4.11658 17.452 4.34934L17 4.5L17.452 4.65066C18.1503 4.88342 18.4994 4.99981 18.7498 5.25019C19.0002 5.50058 19.1166 5.84973 19.3493 6.54802L19.5 7L19.6507 6.54802C19.8834 5.84973 19.9998 5.50058 20.2502 5.25019C20.5006 4.99981 20.8497 4.88342 21.548 4.65066L22 4.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const brain02: IconDef = [
  ["path", { d: "M4.22222 21.9948V18.4451C4.22222 17.1737 3.88927 16.5128 3.23482 15.4078C2.4503 14.0833 2 12.5375 2 10.8866C2 5.97866 5.97969 2 10.8889 2C15.7981 2 19.7778 5.97866 19.7778 10.8866C19.7778 11.4663 19.7778 11.7562 19.802 11.9187C19.8598 12.3072 20.0411 12.6414 20.2194 12.9873L22 16.4407L20.6006 17.1402C20.195 17.3429 19.9923 17.4443 19.851 17.6314C19.7097 17.8184 19.67 18.0296 19.5904 18.4519L19.5826 18.4931C19.4004 19.4606 19.1993 20.5286 18.6329 21.2024C18.4329 21.4403 18.1853 21.6336 17.9059 21.7699C17.4447 21.9948 16.8777 21.9948 15.7437 21.9948C15.219 21.9948 14.6928 22.0069 14.1682 21.9942C12.9247 21.9639 12 20.9184 12 19.7044", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M14.388 10.5315C13.9617 10.5315 13.5729 10.3702 13.2784 10.1048M14.388 10.5315C14.388 11.6774 13.7241 12.7658 12.4461 12.7658C11.1681 12.7658 10.5043 13.8541 10.5043 15M14.388 10.5315C16.5373 10.5315 16.5373 7.18017 14.388 7.18017C14.1927 7.18017 14.0053 7.21403 13.8312 7.27624C13.9362 4.77819 10.3349 4.1 9.51923 6.44018M10.5043 8.29729C10.5043 7.52323 10.1133 6.8411 9.51923 6.44018M9.51923 6.44018C7.66742 5.19034 5.19883 7.4331 6.37324 9.43277C4.40226 9.72827 4.61299 12.7658 6.6205 12.7658C7.18344 12.7658 7.68111 12.4844 7.98234 12.0538", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const calendar03: IconDef = [
  ["path", { d: "M16 2V6M8 2V6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3 10H21", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.25 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.25 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.63807 13.75 16.75 13.8619 16.75 14ZM16.75 18C16.75 18.1381 16.6381 18.25 16.5 18.25C16.3619 18.25 16.25 18.1381 16.25 18C16.25 17.8619 16.3619 17.75 16.5 17.75C16.63807 17.75 16.75 17.8619 16.75 18Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const database01: IconDef = [
  ["path", { d: "M3 12C3 7.75736 3 5.63604 4.31802 4.31802C5.63604 3 7.75736 3 12 3C16.2426 3 18.364 3 19.682 4.31802C21 5.63604 21 7.75736 21 12C21 16.2426 21 18.364 19.682 19.682C18.364 21 16.2426 21 12 21C7.75736 21 5.63604 21 4.31802 19.682C3 18.364 3 16.2426 3 12Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M3 12H21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11 7.5L17 7.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M7.125 7.5H7M7.25 7.5C7.25 7.63807 7.13807 7.75 7 7.75C6.86193 7.75 6.75 7.63807 6.75 7.5C6.75 7.36193 6.86193 7.25 7 7.25C7.13807 7.25 7.25 7.36193 7.25 7.5Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11 16.5L17 16.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M7.125 16.5H7M7.25 16.5C7.25 16.6381 7.13807 16.75 7 16.75C6.86193 16.75 6.75 16.6381 6.75 16.5C6.75 16.3619 6.86193 16.25 7 16.25C7.13807 16.25 7.25 16.36193 7.25 16.5Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const inbox: IconDef = [
  ["path", { d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const shield01: IconDef = [
  ["path", { d: "M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const wrench01: IconDef = [
  ["path", { d: "M20.3584 13.3567C19.1689 14.546 16.9308 14.4998 13.4992 14.4998C11.2914 14.4998 9.50138 12.7071 9.50024 10.4993C9.50024 7.07001 9.454 4.83065 10.6435 3.64138C11.8329 2.45212 12.3583 2.50027 17.6274 2.50027C18.1366 2.49809 18.3929 3.11389 18.0329 3.47394L15.3199 6.18714C14.6313 6.87582 14.6294 7.99233 15.3181 8.68092C16.0068 9.36952 17.1234 9.36959 17.8122 8.68109L20.5259 5.96855C20.886 5.60859 21.5019 5.86483 21.4997 6.37395C21.4997 11.6422 21.5479 12.1675 20.3584 13.3567Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M13.5 14.5L7.32842 20.6716C6.22386 21.7761 4.433 21.7761 3.32843 20.6716C2.22386 19.567 2.22386 17.7761 3.32843 16.6716L9.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M5.50896 18.5H5.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2" }],
];
const copy01: IconDef = [
  ["path", { d: "M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5H15.5C18.7998 7.5 20.4497 7.5 21.4749 8.52513C22.5 9.55025 22.5 11.2002 22.5 14.5V15.5C22.5 18.7998 22.5 20.4497 21.4749 21.4749C20.4497 22.5 18.7998 22.5 15.5 22.5H14.5C11.2002 22.5 9.55025 22.5 8.52513 21.4749C7.5 20.4497 7.5 18.7998 7.5 15.5V14.5Z", stroke: "currentColor", strokeWidth: "1.5" }],
  ["path", { d: "M16.5 4.5C16.3709 4.51181 16.2369 4.52222 16.0986 4.53169C14.7532 4.62271 13.0759 4.63609 10.9078 4.63793C8.73761 4.63978 7.05923 4.65362 5.71414 4.82017C4.3807 4.98608 3.48374 5.29369 2.88673 5.89304C2.29126 6.48834 1.98528 7.37298 1.8204 8.70241C1.65479 10.0441 1.64095 11.718 1.63911 13.8922C1.63753 15.7645 1.64756 17.2466 1.75423 18.4081", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
const message01: IconDef = [
  ["path", { d: "M8.5 14.5H15.5M8.5 9.5H12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M21.5 11.5C21.5 6.93939 17.4743 3.5 12 3.5C6.52576 3.5 2.5 6.93939 2.5 11.5C2.5 13.5966 3.37273 15.4994 4.82034 16.9558C4.6904 18.2535 4.27632 19.4945 3.45109 20.5497C3.15891 20.9239 3.41309 21.4834 3.88383 21.4431C6.01182 21.261 7.78996 20.4011 9.08243 19.5064C10.0207 19.7523 11.0206 19.8815 12.0465 19.8815C17.5207 19.8815 21.5 16.0606 21.5 11.5Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const repeat: IconDef = [
  ["path", { d: "M16.3884 3L17.3913 3.97574C17.8393 4.41165 18.0283 4.98674 17.9967 5.55174M16.3884 3L17.3641 4.00287C18.7584 5.42285 19.5 7.21119 19.5 9M16.3884 3C18.142 3.09734 19.4027 3.53583 20.2843 4.41737C21.5 5.63303 21.5 7.58869 21.5 11.5V12.5C21.5 16.4113 21.5 18.367 20.2843 19.5826C19.0686 20.7983 17.113 20.7983 13.2017 20.7983H10.7983C6.88699 20.7983 4.93133 20.7983 3.71567 19.5826C2.5 18.367 2.5 16.4113 2.5 12.5V11.5C2.5 7.58869 2.5 5.63303 3.71567 4.41737C4.59721 3.53583 5.85788 3.09734 7.61151 3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M16.3884 3L13.8884 5.5M19.5 9L21.5 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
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
const usageIcon: IconDef = [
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
const tasksIcon: IconDef = [
  ["path", { d: "M11 6L21 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11 12L21 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M11 18L21 18", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3.5 6L4.5 7L6.5 4.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M3.5 17.5L4.5 18.5L6.5 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
];
const users: IconDef = [
  ["path", { d: "M18.5 7C18.5 9.20914 16.7091 11 14.5 11C12.2909 11 10.5 9.20914 10.5 7C10.5 4.79086 12.2909 3 14.5 3C16.7091 3 18.5 4.79086 18.5 7Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M8 11C6.34315 11 5 9.65685 5 8C5 6.34315 6.34315 5 8 5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M14.5 14C9.8125 14 7 16.5 7 19C7 20.1046 7.83947 21 8.875 21H20.125C21.1605 21 22 20.1046 22 19C22 16.5 19.1875 14 14.5 14Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M4.5 13.5C3.5 14.2 2.5 15.4 2.5 17", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }],
];
/* The "thinking" mark for LLM steps, from the site's chunk. */
const llmIcon: IconDef = [
  ["path", { d: "M12 4.49988C12 3.11917 10.8807 1.99988 9.5 1.99988C8.11929 1.99988 7 3.11917 7 4.49988C5.34315 4.49988 4 5.84303 4 7.49988C4 8.06854 4.15822 8.60025 4.43304 9.05338C3.04727 9.31843 2 10.5369 2 11.9999C2 13.4629 3.04727 14.6813 4.43304 14.9464C4.15822 15.3995 4 15.9312 4 16.4999C4 18.1568 5.34315 19.4999 7 19.4999C7 20.8806 8.11929 21.9999 9.5 21.9999C10.8807 21.9999 12 20.8806 12 19.4999", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M12 19.4999C12 20.8806 13.1193 21.9999 14.5 21.9999C15.8807 21.9999 17 20.8806 17 19.4999C18.6569 19.4999 20 18.1568 20 16.4999C20 15.9312 19.8418 15.3995 19.567 14.9464C20.9527 14.6813 22 13.4629 22 11.9999C22 10.5369 20.9527 9.31843 19.567 9.05338C19.8418 8.60025 20 8.06854 20 7.49988C20 5.84303 18.6569 4.49988 17 4.49988C17 3.11917 15.8807 1.99988 14.5 1.99988C13.1193 1.99988 12 3.11917 12 4.49988", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }],
  ["path", { d: "M10.487 7.00085V8.97987M7 10.5012H9.05198M15.0231 10.5012H17.075M15.0231 13.4745H17.075M7 13.4745H9.05198M10.487 15.0201V16.9991M13.5125 15.0201V16.9991M13.5017 7.00085V8.97987M10.052 14.9684H14.0231C14.5753 14.9684 15.0231 14.5207 15.0231 13.9684V9.97987C15.0231 9.42759 14.5753 8.97987 14.0231 8.97987H10.052C9.49969 8.97987 9.05198 9.42759 9.05198 9.97987V13.9684C9.05198 14.5207 9.49969 14.9684 10.052 14.9684Z", stroke: "currentColor", strokeWidth: "1.5" }],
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
const closeIcon: IconDef = [
  ["path", { d: "M18 6 6 18M6 6l12 12", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }],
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
      <Icon icon={users} size={14} />
      <span className="ui-as-toast__text">{toast.text}</span>
    </div>
  ) : null;
  return [node, (text: string) => setToast({ id: Date.now(), text })];
}

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() : "";
};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const compactCount = (n: number) =>
  n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;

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
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          const next = keys[(keys.indexOf(key) + step + keys.length) % keys.length];
          state.select(next);
          focusTab(next);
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
            <PanelTabBar ws={area as WorkArea} label={panelTitle} />
            <button className="ui-as-icon-btn" type="button" aria-label={`Close ${panelTitle.toLowerCase()}`} onClick={() => setPanelOpen(false)}>
              <Icon icon={closeIcon} size={16} />
            </button>
          </header>
          <div className="ui-as-panel__body">
            <WorkPanes ws={area as WorkArea} />
          </div>
        </aside>
      )}
    </div>
  );
}

/* -------------------------------------------------- screen: run detail -- */

type StepKind = "llm" | "tool" | "agent";
type StepTokens = { in: number; out: number };
type RunStep = {
  id: string;
  label: string;
  kind: StepKind;
  app?: string;
  agent?: { id: string; color: string };
  start: number;
  duration?: number;
  tokens?: StepTokens;
  cost?: number;
  depth?: number;
  failed?: boolean;
  error?: string;
  input?: string;
  output?: string;
};
type RunAgent = { id: string; name: string; color: string };
type Run = {
  id: string;
  title: string;
  agent: RunAgent;
  model: string;
  startedAt: number;
  total?: number;
  steps: RunStep[];
};

export type AgentRunDetailProps = {
  workspace?: string;
  run?: Run;
  elapsed?: number;
  defaultOpen?: string;
  onRerun?: () => void;
  onStop?: () => void;
  loading?: boolean;
  empty?: boolean;
  user?: { name: string; avatar?: string; email?: string };
  onNavigate?: (label: string) => void;
  className?: string;
};

const KIND_LABELS: Record<StepKind, string> = { llm: "Thinking", tool: "Tool call", agent: "Sub-agent" };

const numberFormat = new Intl.NumberFormat("en");
const compactFormat = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pad2 = (value: number) => String(value).padStart(2, "0");
const durShort = (value: number) => {
  if (value < 0.1 && value > 0) return `<0.1s`;
  if (value < 10) return `${value.toFixed(1)}s`;
  const s = Math.round(value);
  return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${pad2(s % 60)}s` : `${Math.floor(s / 3600)}h ${pad2(Math.floor((s % 3600) / 60))}m`;
};
const durTick = (value: number) =>
  value < 60
    ? `${+value.toFixed(1)}s`
    : value < 3600
      ? value % 60
        ? `${Math.floor(value / 60)}m ${Math.round(value % 60)}s`
        : `${value / 60}m`
      : value % 3600
        ? `${Math.floor(value / 3600)}h ${Math.round((value % 3600) / 60)}m`
        : `${value / 3600}h`;
const timeHM = (at: number) =>
  new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const isFormTarget = (target: EventTarget | null): target is HTMLElement =>
  !!target && (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target as HTMLElement).isContentEditable);

/* Nice axis steps, in seconds. */
const TICK_STEPS = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400];
const niceStep = (span: number) => TICK_STEPS.find((step) => step >= span / 6) ?? Math.ceil(span / 6 / 86400) * 86400;

/* The mark's 3x3 dot pattern, hashed from the id so every agent keeps its
 * own pattern; the animation staggers per cell. */
const MARK_DELAYS = [0, 120, 240, 120, 240, 360, 240, 360, 480];
const hashPattern = (id: string): number[] => {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  for (let round = 0; round < 64; round++) {
    const bits = (hash >> (round % 26)) & 63;
    const cells = [0, 1, 2].flatMap((row) => {
      const a = (bits >> (row * 2)) & 1;
      return [a, (bits >> (row * 2 + 1)) & 1, a];
    });
    if (cells.filter(Boolean).length >= 5) return cells;
    hash = (hash * 1103515245 + 12345) >>> 0;
  }
  return [1, 0, 1, 0, 1, 0, 1, 0, 1];
};

function Mark({ id, color, busy }: { id: string; color?: string; busy?: boolean }) {
  return (
    <span
      className="ui-ard-mark"
      data-busy={busy || undefined}
      style={color ? ({ "--ard-mark": color } as CSSProperties) : undefined}
      aria-hidden="true"
    >
      {hashPattern(id).map((on, i) => (
        <i key={i} data-on={on ? "" : undefined} style={{ animationDelay: `${MARK_DELAYS[i]}ms` }} />
      ))}
    </span>
  );
}

/* App logos, verbatim from the site's chunk. */
const APP_LOGOS: Record<string, () => ReactNode> = {
  GitHub: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  ),
  Slack: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#E01E5A" d="M5.04 15.17a2.53 2.53 0 0 1-2.52 2.52A2.53 2.53 0 0 1 0 15.17a2.53 2.53 0 0 1 2.52-2.53h2.52zm1.27 0a2.53 2.53 0 0 1 2.53-2.53 2.53 2.53 0 0 1 2.52 2.53v6.31A2.53 2.53 0 0 1 8.84 24a2.53 2.53 0 0 1-2.53-2.52z" />
      <path fill="#36C5F0" d="M8.84 5.04a2.53 2.53 0 0 1-2.53-2.52A2.53 2.53 0 0 1 8.84 0a2.53 2.53 0 0 1 2.52 2.52v2.52zm0 1.27a2.53 2.53 0 0 1 2.52 2.53 2.53 2.53 0 0 1-2.52 2.52H2.52A2.53 2.53 0 0 1 0 8.84a2.53 2.53 0 0 1 2.52-2.53z" />
      <path fill="#2EB67D" d="M18.96 8.84a2.53 2.53 0 0 1 2.52-2.53A2.53 2.53 0 0 1 24 8.84a2.53 2.53 0 0 1-2.52 2.52h-2.52zm-1.27 0a2.53 2.53 0 0 1-2.53 2.52 2.53 2.53 0 0 1-2.52-2.52V2.52A2.53 2.53 0 0 1 15.16 0a2.53 2.53 0 0 1 2.53 2.52z" />
      <path fill="#ECB22E" d="M15.16 18.96a2.53 2.53 0 0 1 2.53 2.52A2.53 2.53 0 0 1 15.16 24a2.53 2.53 0 0 1-2.52-2.52v-2.52zm0-1.27a2.53 2.53 0 0 1-2.52-2.53 2.53 2.53 0 0 1 2.52-2.52h6.32A2.53 2.53 0 0 1 24 15.16a2.53 2.53 0 0 1-2.52 2.53z" />
    </svg>
  ),
  Postgres: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#336791" />
      <path fill="#fff" d="M7.2 6.5h5.1c2.3 0 3.9 1.4 3.9 3.5s-1.6 3.6-3.9 3.6H9.6v3.9H7.2zm2.4 2.1v2.9h2.5c1 0 1.7-.6 1.7-1.5s-.7-1.4-1.7-1.4z" />
    </svg>
  ),
};

/* The tile at the start of a row: the agent's mark, the app's logo, or an
 * icon for the kind. */
function Tile({ step, running }: { step: RunStep; running?: boolean }) {
  if (step.kind === "agent" && step.agent)
    return (
      <span className="ui-ard-tile">
        <Mark id={step.agent.id} color={step.agent.color} busy={running} />
      </span>
    );
  const Logo = step.app ? APP_LOGOS[step.app] : undefined;
  return (
    <span className="ui-ard-tile" data-kind={step.kind}>
      {Logo ? (
        <Logo />
      ) : (
        <Icon icon={step.kind === "llm" ? llmIcon : step.app ? database01 : wrench01} size={12} />
      )}
    </span>
  );
}

/* The demo run from the site: migrating a users table, with a failed dry run
 * and its retry, two sub-agent checks and an approval at the end. */
const demoRun = (startedAt: number = Date.now()): Run => ({
  id: "run_8f2c",
  title: "Migrate users table",
  agent: { id: "builder", name: "Builder", color: "#0190fe" },
  model: "Opus 5.5",
  startedAt,
  total: 59.6,
  steps: [
    {
      id: "plan",
      label: "Plan the migration",
      kind: "llm",
      start: 0,
      duration: 3.2,
      tokens: { in: 4210, out: 612 },
      cost: 0.09,
      input: "Split the users table into accounts and profiles on Postgres 17. Nothing may be lost, and the app has to keep working during the move.",
      output: "1. Read the schema and the last migrations\n2. Write migration 0042_split_users\n3. Open a pull request and let Reviewer check it\n4. Dry run on staging, post the result",
    },
    { id: "schema", label: "Read the schema", kind: "tool", app: "GitHub", start: 3.2, duration: 1.4, cost: 0, input: "GET db/schema.sql", output: "users: 31 columns · 48,210 rows · 6 indexes" },
    { id: "migrations", label: "Read 14 migrations", kind: "tool", app: "GitHub", start: 4.6, duration: 3.2, cost: 0, input: "GET db/migrations/0028…0041", output: "14 files · last one added users.timezone (0041)" },
    {
      id: "write",
      label: "Write migration 0042",
      kind: "llm",
      start: 7.8,
      duration: 6.3,
      tokens: { in: 18640, out: 2104 },
      cost: 0.41,
      input: "Write 0042_split_users with an up and a down step. Copy in batches of 5,000 and keep a view named users for old reads.",
      output: "CREATE TABLE accounts (…);\nCREATE TABLE profiles (…);\nINSERT INTO accounts SELECT … LIMIT 5000;\nCREATE VIEW users AS SELECT … ;",
    },
    { id: "pr", label: "Open pull request #491", kind: "tool", app: "GitHub", start: 14.1, duration: 0.9, cost: 0, input: "POST /pulls · base main · head builder/split-users", output: "#491 opened · 3 files changed" },
    {
      id: "review",
      label: "Reviewer checks the diff",
      kind: "agent",
      agent: { id: "reviewer", color: "#a651f0" },
      start: 15,
      duration: 7.4,
      tokens: { in: 9820, out: 940 },
      cost: 0.12,
      input: "Review #491 – bugs and data loss first.",
      output: "Approved with one note: add an index on profiles.account_id.",
    },
    { id: "tests", label: "Run the test suite", kind: "tool", app: "GitHub", depth: 1, start: 15.6, duration: 5.2, cost: 0, input: "Actions · ci.yml", output: "214 passed · 0 failed" },
    {
      id: "comment",
      label: "Write the review",
      kind: "llm",
      depth: 1,
      start: 20.8,
      duration: 1.6,
      tokens: { in: 3400, out: 380 },
      cost: 0.03,
      input: "Summarise the review for #491.",
      output: "Looks good. Add an index on profiles.account_id before this runs on production.",
    },
    { id: "dry1", label: "Dry run on staging", kind: "tool", app: "Postgres", start: 22.4, duration: 1.6, failed: true, error: "Lock timeout – another job held users for 30s", input: "BEGIN; RUN 0042 ON staging; ROLLBACK;", output: "" },
    { id: "dry2", label: "Dry run on staging · retry", kind: "tool", app: "Postgres", start: 24, duration: 9.6, cost: 0, input: "BEGIN; RUN 0042 ON staging; ROLLBACK;", output: "48,210 rows copied · 0 lost · 9.4s · rolled back" },
    {
      id: "index",
      label: "Add the missing index",
      kind: "llm",
      start: 33.6,
      duration: 2.5,
      tokens: { in: 6120, out: 410 },
      cost: 0.11,
      input: "Reviewer asked for an index on profiles.account_id – add it to 0042.",
      output: "CREATE INDEX profiles_account_id_idx ON profiles (account_id);",
    },
    { id: "update", label: "Update pull request #491", kind: "tool", app: "GitHub", start: 36.1, duration: 0.9, cost: 0, input: "PUSH builder/split-users · 1 file", output: "#491 updated · 4 files changed" },
    { id: "retest", label: "Run the test suite again", kind: "tool", app: "GitHub", start: 37, duration: 5.4, cost: 0, input: "Actions · ci.yml", output: "216 passed · 0 failed" },
    {
      id: "guard",
      label: "Guard checks the data rules",
      kind: "agent",
      agent: { id: "guard", color: "#13b3a0" },
      start: 37.4,
      duration: 7.4,
      tokens: { in: 7310, out: 520 },
      cost: 0.08,
      input: "Check 0042 for personal data leaving the database and for access rules that change.",
      output: "No personal data leaves the database · access rules unchanged",
    },
    { id: "pii", label: "Scan the logs for personal data", kind: "tool", app: "Postgres", depth: 1, start: 37.8, duration: 3.4, cost: 0, input: "SELECT … FROM pg_stat_statements WHERE query ILIKE '%email%'", output: "0 matches" },
    {
      id: "rules",
      label: "Check the access rules",
      kind: "llm",
      depth: 1,
      start: 41.2,
      duration: 3.2,
      tokens: { in: 2940, out: 260 },
      cost: 0.02,
      input: "Compare the grants before and after 0042.",
      output: "The view users keeps the same grants – nothing changes for the app.",
    },
    { id: "dry3", label: "Dry run on staging · final", kind: "tool", app: "Postgres", start: 44.8, duration: 8.4, cost: 0, input: "BEGIN; RUN 0042 ON staging; ROLLBACK;", output: "48,210 rows copied · 0 lost · 8.2s · index built · rolled back" },
    { id: "count", label: "Compare row counts", kind: "tool", app: "Postgres", start: 53.2, duration: 1.4, cost: 0, input: "SELECT count(*) FROM users_before, accounts, profiles", output: "48,210 = 48,210 = 48,210" },
    {
      id: "summary",
      label: "Write the summary",
      kind: "llm",
      start: 54.6,
      duration: 3.3,
      tokens: { in: 8450, out: 690 },
      cost: 0.14,
      input: "Summarise the run for Alex: what changed, what was checked, what's left.",
      output: "0042 is ready. Dry run on staging copied all 48,210 rows in 8.2s with nothing lost; tests pass; Guard found no issues. It needs your approval to run on production.",
    },
    { id: "post", label: "Post the result", kind: "tool", app: "Slack", start: 57.9, duration: 0.9, cost: 0, input: "#platform · the summary", output: "Posted to #platform" },
    { id: "ask", label: "Ask Alex to approve", kind: "tool", app: "Slack", start: 58.8, duration: 0.8, cost: 0, input: "DM @alex · approve the production run?", output: "Sent · waiting in Alex's Inbox" },
  ],
});

/* ------------------------------------------------ the step panel -- */

function CodeBlock({ label, text, onCopy }: { label: string; text: string; onCopy: (text: string) => void }) {
  return (
    <section className="ui-ard-panel__section" aria-label={label}>
      <h3 className="ui-ard-panel__label ui-ard-panel__label--split">
        {label}
        <button type="button" className="ui-ard-link" aria-label={`Copy ${label.toLowerCase()}`} onClick={() => onCopy(text)}>
          <Icon icon={copy01} size={12} />
          Copy
        </button>
      </h3>
      <pre className="ui-ard-code" dir="auto">{text}</pre>
    </section>
  );
}

function StepDetail({ step, running, length, onCopy }: { step: RunStep; running: boolean; length: number; onCopy: (text: string) => void }) {
  return (
    <div className="ui-ard-panel" aria-label={step.label}>
      <div className="ui-ard-panel__head">
        <Tile step={step} running={running} />
        <span className="ui-ard-panel__titles">
          <h2 className="ui-ard-panel__name" dir="auto" title={step.label}>{step.label}</h2>
          <span className="ui-ard-panel__sub">
            {KIND_LABELS[step.kind]}
            {step.app ? ` · ${step.app}` : ""}
          </span>
        </span>
        <span className="ui-ard-status" data-status={running ? "running" : step.failed ? "failed" : "done"}>
          {running ? "Running" : step.failed ? "Failed" : "Done"}
        </span>
      </div>
      <dl className="ui-ard-props">
        <dt>Started</dt>
        <dd className="ui-ard-num">+{durShort(step.start)}</dd>
        <dt>Took</dt>
        <dd className="ui-ard-num">{running ? `${durShort(length)} so far` : durShort(length)}</dd>
        {step.tokens && (
          <>
            <dt>Tokens</dt>
            <dd className="ui-ard-num">
              {numberFormat.format(step.tokens.in)} in · {numberFormat.format(step.tokens.out)} out
            </dd>
          </>
        )}
        {step.cost !== undefined && (
          <>
            <dt>Cost</dt>
            <dd className="ui-ard-num">{euro.format(step.cost)}</dd>
          </>
        )}
      </dl>
      {step.failed && step.error && (
        <section className="ui-ard-panel__section" aria-label="Error">
          <h3 className="ui-ard-panel__label">Error</h3>
          <p className="ui-ard-error" dir="auto">{step.error}</p>
        </section>
      )}
      {step.input && <CodeBlock label="Input" text={step.input} onCopy={onCopy} />}
      {running ? (
        <section className="ui-ard-panel__section" aria-label="Output">
          <h3 className="ui-ard-panel__label">Output</h3>
          <p className="ui-ard-waiting">
            <Mark id="writing" busy />
            Still working…
          </p>
        </section>
      ) : (
        step.output && <CodeBlock label="Output" text={step.output} onCopy={onCopy} />
      )}
    </div>
  );
}

function StepSkeleton() {
  return (
    <Loading label="Loading the step" className="ui-ard-panel ui-ard-panel--skel">
      <div className="ui-ard-panel__head">
        <Skeleton width={22} height={22} radius={6} />
        <span className="ui-ard-panel__titles">
          <span className="ui-ard-skel">
            <Skeleton width={120} height={10} />
          </span>
          <span className="ui-ard-skel ui-ard-skel--sm">
            <Skeleton width={80} height={8} />
          </span>
        </span>
      </div>
      <div className="ui-ard-props ui-ard-props--skel">
        {[60, 48, 120, 52].map((width, i) => (
          <span key={i} className="ui-ard-props__skel">
            <Skeleton width={48} height={9} />
            <Skeleton width={width} height={9} />
          </span>
        ))}
      </div>
      <div className="ui-ard-panel__section">
        <Skeleton width={40} height={8} />
        <Skeleton width="100%" height={72} radius={8} />
      </div>
      <div className="ui-ard-panel__section">
        <Skeleton width={48} height={8} />
        <Skeleton width="100%" height={96} radius={8} />
      </div>
    </Loading>
  );
}

/* ------------------------------------------------------ the screen -- */

const NAV: SideItem[] = [
  { label: "Thread", icon: message01 },
  { label: "Inbox", icon: inbox, count: 2 },
  { label: "Agents", icon: users },
  { label: "Tasks", icon: tasksIcon },
  { label: "Memory", icon: brain02 },
  { label: "Skills", icon: aiMagic },
];
const NAV_GROUPS: SideGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Schedules", icon: calendar03 },
      { label: "Activity", icon: task01 },
      { label: "Usage", icon: usageIcon },
      { label: "Permissions", icon: shield01 },
      { label: "Settings", icon: settings },
    ],
  },
];

/* Loading skeleton row geometry: [left %, width %] per row. */
const SKEL_ROWS: [number, number][] = [
  [0, 18],
  [10, 8],
  [22, 14],
  [40, 30],
  [74, 6],
  [82, 12],
];

export function AgentRunDetail({
  workspace = "Fieldwork",
  run,
  elapsed,
  defaultOpen = "write",
  onRerun,
  onStop,
  loading,
  empty,
  user,
  onNavigate,
  ...rest
}: AgentRunDetailProps) {
  const [fallbackRun] = useState(() => demoRun());
  const current = run ?? fallbackRun;
  const empty2 = !!empty && !loading;
  const [openId, setOpenId] = useState(defaultOpen);
  const [toasts, pushToast] = useToasts();
  const rootRef = useRef<HTMLDivElement>(null);
  const running = elapsed !== undefined && (current.total === undefined || elapsed < current.total);
  const now = running
    ? elapsed!
    : (current.total ?? Math.max(0, ...current.steps.map((step) => step.start + (step.duration ?? 0))));
  const steps = empty2 ? [] : current.steps.filter((step) => step.start <= now);
  const inProgress = (step: RunStep) => running && (step.duration === undefined || step.start + step.duration > now);
  const liveLength = (step: RunStep) =>
    inProgress(step) ? Math.max(0.05, now - step.start) : (step.duration ?? Math.max(0.05, now - step.start));
  const finished = steps.filter((step) => !inProgress(step));
  const cost = finished.reduce((acc, step) => acc + (step.cost ?? 0), 0);
  const tokens = finished.reduce((acc, step) => acc + (step.tokens ? step.tokens.in + step.tokens.out : 0), 0);
  const failed = steps.filter((step) => step.failed).length;
  const span = Math.max(1, current.total ?? 0, now);
  const step = niceStep(span);
  const axisMax = Math.ceil((span * 1.08) / step) * step;
  const ticks = Array.from({ length: Math.floor(axisMax / step) + 1 }, (_, i) => +(i * step).toFixed(2));
  const status = loading ? undefined : running ? "running" : steps[steps.length - 1]?.failed ? "failed" : "done";
  const activeStep = loading ? undefined : steps.find((step) => step.id === openId);
  const workArea = useWorkArea({
    tabs: [
      {
        id: "step",
        title: loading ? "Loading" : activeStep ? activeStep.label : "Step",
        icon: task01,
        content: loading ? (
          <StepSkeleton />
        ) : activeStep ? (
          <StepDetail
            key={activeStep.id}
            step={activeStep}
            running={inProgress(activeStep)}
            length={liveLength(activeStep)}
            onCopy={(text) => {
              navigator.clipboard?.writeText(text).catch(() => {});
              pushToast("Copied");
            }}
          />
        ) : (
          <div className="ui-ard-panel ui-ard-panel--empty">
            <EmptyState bare title="Nothing open" text="Pick a step to see what went in, what came out and what it cost." />
          </div>
        ),
      },
    ],
    defaultTabs: ["step"],
  });
  const openStep = (id: string) => {
    setOpenId(id);
    workArea.show("step");
  };
  const stepElements = () => [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [])];
  const moveFocus = (step: number) => {
    const items = stepElements();
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    (at < 0 ? items[0] : items[Math.min(items.length - 1, Math.max(0, at + step))])?.focus();
  };
  const keyRef = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    // The latest handler, re-bound every render — upstream pattern.
    keyRef.current = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      const target = document.activeElement;
      if ((target && target !== document.body && !rootRef.current?.contains(target)) || isFormTarget(target) || document.querySelector(".ui-as-popover")) return;
      const key = event.key.toLowerCase();
      if (key === "j" || key === "k") {
        event.preventDefault();
        moveFocus(key === "j" ? 1 : -1);
      }
    };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keyRef.current(event);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const pct = (value: number) => `${(value / axisMax) * 100}%`;
  return (
    <AppScreen
      active="Agents"
      nav={NAV}
      groups={NAV_GROUPS}
      workspace={workspace}
      workspaceMeta="Pro · Personal"
      workArea={workArea}
      panelTitle="Step"
      panelWidth={{ default: 360, min: 300, max: 520 }}
      onNavigate={onNavigate}
      user={user}
      {...(rest as object)}
    >
      <div ref={rootRef} className="ui-ard">
        <div className="ui-ard__scroll">
          <div className="ui-ard__in">
            <header className="ui-ard-head">
              {loading ? (
                <Loading label="Loading the run" className="ui-ard-head__who">
                  <Skeleton width={22} height={22} radius={6} />
                  <span className="ui-ard-head__titles">
                    <span className="ui-ard-skel">
                      <Skeleton width={180} height={11} />
                    </span>
                    <span className="ui-ard-skel ui-ard-skel--sm">
                      <Skeleton width={140} height={8} />
                    </span>
                  </span>
                </Loading>
              ) : (
                <span className="ui-ard-head__who">
                  <span className="ui-ard-tile ui-ard-tile--agent">
                    <Mark id={current.agent.id} color={current.agent.color} busy={running} />
                  </span>
                  <span className="ui-ard-head__titles">
                    <span className="ui-ard-head__title-row">
                      <h1 className="ui-ard-head__title" dir="auto" title={current.title}>{current.title}</h1>
                    </span>
                    <span className="ui-ard-head__sub" dir="auto">
                      {current.agent.name} · {current.model} · started {timeHM(current.startedAt)}
                    </span>
                  </span>
                </span>
              )}
              <span className="ui-ard-head__acts">
                {status && (
                  <span className="ui-ard-status" data-status={status}>
                    {status === "running" ? "Running" : status === "failed" ? "Failed" : "Done"}
                  </span>
                )}
                {running ? (
                  <button
                    type="button"
                    className="ui-ard-btn"
                    onClick={() => {
                      onStop?.();
                      pushToast("Stopping the run");
                    }}
                  >
                    <Icon icon={stop} size={14} />
                    Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ui-ard-btn"
                    disabled={loading}
                    onClick={() => {
                      onRerun?.();
                      pushToast("Run started again");
                    }}
                  >
                    <Icon icon={repeat} size={14} />
                    Rerun
                  </button>
                )}
              </span>
            </header>
            <dl className="ui-ard-stats">
              {([
                ["Time", loading ? null : durShort(now)],
                ["Cost", loading ? null : euro.format(cost)],
                ["Tokens", loading ? null : compactFormat.format(tokens)],
                ["Steps", loading ? null : `${steps.length}${failed ? ` · ${failed} failed` : ""}`],
              ] as const).map(([label, value]) => (
                <div key={label} className="ui-ard-stat" data-failed={label === "Steps" && failed ? "" : undefined}>
                  <dt>{label}</dt>
                  <dd className="ui-ard-num">{value ?? <Skeleton width={56} height={12} />}</dd>
                </div>
              ))}
            </dl>
            <section className="ui-ard-trace" aria-label="Steps">
              <div className="ui-ard-trace__top">
                <span className="ui-ard-legend" aria-hidden="true">
                  <span data-kind="llm">Thinking</span>
                  <span data-kind="tool">Tool call</span>
                  <span data-kind="agent">Sub-agent</span>
                  <span data-kind="error">Failed</span>
                </span>
              </div>
              <div className="ui-ard-grid">
                <div className="ui-ard-axis" aria-hidden="true">
                  <span />
                  <span className="ui-ard-axis__track">
                    {ticks.map((tick, i) => (
                      <span
                        key={tick}
                        className="ui-ard-axis__tick ui-ard-num"
                        data-odd={i % 2 === 1 || undefined}
                        style={{ left: pct(tick) }}
                        data-first={tick === 0 || undefined}
                        data-last={tick === ticks[ticks.length - 1] || undefined}
                      >
                        {durTick(tick)}
                      </span>
                    ))}
                  </span>
                </div>
                {loading ? (
                  <Loading label="Loading the steps" className="ui-ard-rows">
                    {SKEL_ROWS.map(([left, width], i) => (
                      <div key={i} className="ui-ard-row" data-skel="">
                        <span className="ui-ard-row__label">
                          <Skeleton width={18} height={18} radius={5} />
                          <Skeleton width={[120, 90, 110, 140, 80, 100][i]} height={9} />
                        </span>
                        <span className="ui-ard-row__track">
                          <span className="ui-ard-skelbar" style={{ left: `${left}%`, width: `${width}%` }} />
                        </span>
                      </div>
                    ))}
                  </Loading>
                ) : steps.length === 0 ? (
                  <div className="ui-ard-none">
                    <EmptyState bare icon={task01} title="No steps yet" text="The agent hasn't started – its steps show up here as it works." />
                  </div>
                ) : (
                  <ul
                    className="ui-ard-rows"
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                        event.preventDefault();
                        moveFocus(event.key === "ArrowDown" ? 1 : -1);
                      }
                    }}
                  >
                    <li className="ui-ard-lines" aria-hidden="true">
                      <span />
                      <span className="ui-ard-lines__track">
                        {ticks.map((tick) => (
                          <i key={tick} style={{ left: pct(tick) }} />
                        ))}
                        {running && <b className="ui-ard-now" style={{ left: pct(now) }} />}
                      </span>
                    </li>
                    {steps.map((step) => {
                      const live = inProgress(step);
                      const length = liveLength(step);
                      const end = step.start + length;
                      const side = end / axisMax > 0.84 ? "before" : "after";
                      return (
                        <li key={step.id} className="ui-ard-row ui-ard-row--step" data-open={openId === step.id || undefined} data-depth={step.depth || undefined}>
                          <button
                            type="button"
                            className="ui-ard-row__main"
                            data-step={step.id}
                            aria-current={openId === step.id || undefined}
                            aria-label={`${step.label} – ${KIND_LABELS[step.kind]}${step.app ? `, ${step.app}` : ""}, ${live ? "running" : step.failed ? "failed" : durShort(length)}`}
                            onClick={() => openStep(step.id)}
                          >
                            <span className="ui-ard-row__label">
                              <Tile step={step} running={live} />
                              <span className="ui-ard-row__name" dir="auto" title={step.label}>
                                {step.label}
                              </span>
                            </span>
                            <span className="ui-ard-row__track">
                              <span
                                className="ui-ard-bar"
                                data-kind={step.failed ? "error" : step.kind}
                                data-running={live || undefined}
                                style={{ left: pct(step.start), width: `max(3px, ${pct(length)})` }}
                              />
                              <span
                                className="ui-ard-tag ui-ard-num"
                                data-side={side}
                                data-kind={step.failed ? "error" : step.kind}
                                style={
                                  side === "after"
                                    ? { left: `calc(${pct(end)} + 4px)` }
                                    : { right: `calc(${100 - (step.start / axisMax) * 100}% + 4px)` }
                                }
                              >
                                {step.failed ? "failed" : durShort(length)}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </div>
        <span className="ui-ard-sr" aria-live="polite">
          {loading ? "" : running ? `Running · ${steps.length} steps so far` : `Done in ${durShort(now)} · ${steps.length} steps`}
        </span>
      </div>
      {toasts}
    </AppScreen>
  );
}

export default function AgentRunDetailDemo() {
  const [run, setRun] = useState(() => demoRun(Date.now() - 41e3));
  const [elapsed, setElapsed] = useState(41);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed((value) =>
        value >= (run.total ?? 0) + 6 ? (setRun(demoRun(Date.now())), 0) : +(value + 0.5).toFixed(1),
      );
    }, 500);
    return () => window.clearInterval(timer);
  }, [run]);
  return (
    <AgentRunDetail
      run={run}
      elapsed={elapsed}
      onNavigate={(label) => (label === "Inbox" ? "Agent Inbox" : label)}
      onRerun={() => {
        setRun(demoRun(Date.now()));
        setElapsed(0);
      }}
      onStop={() => setElapsed(run.total ?? 0)}
    />
  );
}
