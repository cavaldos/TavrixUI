"use client";

/* eslint-disable react-hooks/refs -- refs are only read in effects and handlers, like the JSX
   screens; the rule can't see `ref:` inside createElement props objects, so it misfires here. */

/* Agent / Schedules — copied from affectui.com/screens/agent-schedules.
 * One self-contained file: the affectUI workbench shell (sidebar + resizable
 * schedule panel), the shared primitives (empty state, skeletons) and the
 * schedules screen itself — the activity line chart with live run markers,
 * the schedule rows with pause switches and the schedule panel (run now /
 * pause, next runs with skip, last runs) — with all sample data, behaviour
 * and animation timing from the original.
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

/* ---------------------------------------------------------------- icons -- */

type IconAttrs = Record<string, string | number>;
type IconDef = readonly (readonly [tag: string, attrs: IconAttrs])[];

function Icon({ icon, size = 16, stroke, flip, className }: { icon: IconDef; size?: number; stroke?: number; flip?: boolean; className?: string }) {
  return createElement(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: "none",
      focusable: "false",
      "aria-hidden": "true",
      className,
      style: flip ? { transform: "scaleX(-1)" } : undefined,
    },
    icon.map(([tag, attrs], i) =>
      createElement(tag, { key: i, ...(stroke ? { ...attrs, strokeWidth: stroke } : attrs) }),
    ),
  );
}
// Hugeicons geometry, copied from the affectUI icon chunks (24x24, stroke 1.5).
const message = [
  ["path", { d: "M8.5 14.5H15.5M8.5 9.5H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7436 20.9854 14.1706 20.8905Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const inbox = [
  ["path", { d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const taskList = [
  ["path", { d: "M11 6L21 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M11 12L21 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M11 18L21 18", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 7.39286C3 7.39286 4 8.04466 4.5 9C4.5 9 6 5.25 8 4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 18.3929C3 18.3929 4 19.0447 4.5 20C4.5 20 6 16.25 8 15", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const brain = [
  ["path", { d: "M4.22222 21.9948V18.4451C4.22222 17.1737 3.88927 16.5128 3.23482 15.4078C2.4503 14.0833 2 12.5375 2 10.8866C2 5.97866 5.97969 2 10.8889 2C15.7981 2 19.7778 5.97866 19.7778 10.8866C19.7778 11.4663 19.7778 11.7562 19.802 11.9187C19.8598 12.3072 20.0411 12.6414 20.2194 12.9873L22 16.4407L20.6006 17.1402C20.195 17.3429 19.9923 17.4443 19.851 17.6314C19.7097 17.8184 19.67 18.0296 19.5904 18.4519L19.5826 18.4931C19.4004 19.4606 19.1993 20.5286 18.6329 21.2024C18.4329 21.4403 18.1853 21.6336 17.9059 21.7699C17.4447 21.9948 16.8777 21.9948 15.7437 21.9948C15.219 21.9948 14.6928 22.0069 14.1682 21.9942C12.9247 21.9639 12 20.9184 12 19.7044", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.388 10.5315C13.9617 10.5315 13.5729 10.3702 13.2784 10.1048M14.388 10.5315C14.388 11.6774 13.7241 12.7658 12.4461 12.7658C11.1681 12.7658 10.5043 13.8541 10.5043 15M14.388 10.5315C16.5373 10.5315 16.5373 7.18017 14.388 7.18017C14.1927 7.18017 14.0053 7.21403 13.8312 7.27624C13.9362 4.77819 10.3349 4.1 9.51923 6.44018M10.5043 8.29729C10.5043 7.52323 10.1133 6.8411 9.51923 6.44018M9.51923 6.44018C7.66742 5.19034 5.19883 7.4331 6.37324 9.43277C4.40226 9.72827 4.61299 12.7658 6.6205 12.7658C7.18344 12.7658 7.68111 12.4844 7.98234 12.0538", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const calendar = [
  ["path", { d: "M16 2V6M8 2V6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 10H21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.36193 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.36193 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.6381 13.75 16.75 13.8619 16.75 14ZM16.75 18C16.75 18.1381 16.6381 18.25 16.5 18.25C16.3619 18.25 16.25 18.1381 16.25 18C16.25 17.8619 16.3619 17.75 16.5 17.75C16.6381 17.75 16.75 17.8619 16.75 18Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const activity = [
  ["path", { d: "M14.4961 2.00027H9.49609C8.66767 2.00027 7.99609 2.67185 7.99609 3.50027C7.99609 4.3287 8.66767 5.00027 9.49609 5.00027H14.4961C15.3245 5.00027 15.9961 4.3287 15.9961 3.50027C15.9961 2.67185 15.3245 2.00027 14.4961 2.00027Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M7.99609 15.0003H11.4247M7.99609 11.0003H15.9961", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const usage = [
  ["path", { d: "M7 17L7 13", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M12 17L12 7", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M17 17L17 11", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const settings = [
  ["path", { d: "M21.3175 7.14139L20.8239 6.28479C20.4506 5.63696 20.264 5.31305 19.9464 5.18388C19.6288 5.05472 19.2696 5.15664 18.5513 5.36048L17.3311 5.70418C16.8725 5.80994 16.3913 5.74994 15.9726 5.53479L15.6357 5.34042C15.2766 5.11043 15.0004 4.77133 14.8475 4.37274L14.5136 3.37536C14.294 2.71534 14.1842 2.38533 13.9228 2.19657C13.6615 2.00781 13.3143 2.00781 12.6199 2.00781H11.5051C10.8108 2.00781 10.4636 2.00781 10.2022 2.19657C9.94085 2.38533 9.83106 2.71534 9.61149 3.37536L9.27753 4.37274C9.12465 4.77133 8.84845 5.11043 8.48937 5.34042L8.15249 5.53479C7.73374 5.74994 7.25259 5.80994 6.79398 5.70418L5.57375 5.36048C4.85541 5.15664 4.49625 5.05472 4.17867 5.18388C3.86109 5.31305 3.67445 5.63696 3.30115 6.28479L2.80757 7.14139C2.45766 7.74864 2.2827 8.05227 2.31666 8.37549C2.35061 8.69871 2.58483 8.95918 3.05326 9.48012L4.0843 10.6328C4.3363 10.9518 4.51521 11.5078 4.51521 12.0077C4.51521 12.5078 4.33636 13.0636 4.08433 13.3827L3.05326 14.5354C2.58483 15.0564 2.35062 15.3168 2.31666 15.6401C2.2827 15.9633 2.45766 16.2669 2.80757 16.8741L3.30114 17.7307C3.67443 18.3785 3.86109 18.7025 4.17867 18.8316C4.49625 18.9608 4.85542 18.8589 5.57377 18.655L6.79394 18.3113C7.25263 18.2055 7.73387 18.2656 8.15267 18.4808L8.4895 18.6752C8.84851 18.9052 9.12464 19.2442 9.2775 19.6428L9.61149 20.6403C9.83106 21.3003 9.94085 21.6303 10.2022 21.8191C10.4636 22.0078 10.8108 22.0078 11.5051 22.0078H12.6199C13.3143 22.0078 13.6615 22.0078 13.9228 21.8191C14.1842 21.6303 14.294 21.3003 14.5136 20.6403L14.8476 19.6428C15.0004 19.2442 15.2765 18.9052 15.6356 18.6752L15.9724 18.4808C16.3912 18.2656 16.8724 18.2055 17.3311 18.3113L18.5513 18.655C19.2696 18.8589 19.6288 18.9608 19.9464 18.8316C20.264 18.7025 20.4506 18.3785 20.8239 17.7307L21.3175 16.8741C21.6674 16.2669 21.8423 15.9633 21.8084 15.6401C21.7744 15.3168 21.5402 15.0564 21.0718 14.5354L20.0407 13.3827C19.7887 13.0636 19.6098 12.5078 19.6098 12.0077C19.6098 11.5078 19.7888 10.9518 20.0407 10.6328L21.0718 9.48012C21.5402 8.95918 21.7744 8.69871 21.8084 8.37549C21.8423 8.05227 21.6674 7.74864 21.3175 7.14139Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M15.5195 12C15.5195 13.933 13.9525 15.5 12.0195 15.5C10.0865 15.5 8.51953 13.933 8.51953 12C8.51953 10.067 10.0865 8.5 12.0195 8.5C13.9525 8.5 15.5195 10.067 15.5195 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
];
const shield = [
  ["path", { d: "M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
];
const repeat = [
  ["path", { d: "M16.3884 3L17.3913 3.97574C17.8393 4.41165 18.0633 4.62961 17.9844 4.81481C17.9056 5 17.5888 5 16.9552 5H9.19422C5.22096 5 2 8.13401 2 12C2 13.4872 2.47668 14.8662 3.2895 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M7.61156 21L6.60875 20.0243C6.16074 19.5883 5.93673 19.3704 6.01557 19.1852C6.09441 19 6.4112 19 7.04478 19H14.8058C18.779 19 22 15.866 22 12C22 10.5128 21.5233 9.13383 20.7105 8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const play = [
  ["path", { d: "M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const pause = [
  ["path", { d: "M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
];
const undo = [
  ["path", { d: "M11 6H15.5C17.9853 6 20 8.01472 20 10.5C20 12.9853 17.9853 15 15.5 15H4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M6.99998 12C6.99998 12 4.00001 14.2095 4 15C3.99999 15.7906 7 18 7 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
/* Small glyphs for the workbench shell, drawn in the same style. */
const search = [
  ["path", { d: "M17 17L21 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const close = [
  ["path", { d: "M18 6L6.00081 17.9992M17.9992 18L6 6.00085", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const plus = [
  ["path", { d: "M12 4V20M20 12H4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const panel = [
  ["path", { d: "M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M9.5 3L9.5 21", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M5 7H6M5 10H6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const chevron = [
  ["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];

/* ---------------------------------------------------------------- types -- */

type Outcome = "done" | "needs" | "failed";
type RunNote = { at: number; outcome: Outcome; summary: string; cost: number };
type Schedule = {
  id: string;
  name: string;
  project: string;
  tone: string;
  prompt: string;
  cadence: string;
  runs: number[];
  duration?: number;
  paused?: boolean;
  cost?: number;
  history?: RunNote[];
};
type SideItem = { label: string; icon: IconDef; count?: number };
type SideGroup = { label: string; items: SideItem[] };
type WorkTab = { key: string; page?: string };
type WorkTabConfig = { id?: string; title?: string; icon?: IconDef; label?: string; count?: number; content?: ReactNode };
type WorkAreaState = {
  uid: string;
  loading: boolean;
  tabs: WorkTab[];
  active: string | null;
  reveal: number;
  page: (id: string) => WorkTabConfig | undefined;
  newTab: false;
  select: (key: string) => void;
  close: (key: string) => void;
  reset: () => void;
  openNew: () => string;
};
type WorkArea = { show: (pageId: string) => void; state: WorkAreaState };
type Labels = {
  schedules: string;
  aroundNow: string;
  now: string;
  runningNow: string;
  next: string;
  nothingNext: string;
  more: string;
  less: string;
  activity: string;
  perTen: string;
  perTenOne: string;
  paused: string;
  pause: string;
  resume: string;
  runNow: string;
  skip: string;
  skipped: string;
  restore: string;
  nextRuns: string;
  lastRuns: string;
  perRun: string;
  what: string;
  done: string;
  needs: string;
  failed: string;
  noRuns: string;
  noSchedule: string;
  noScheduleText: string;
  empty: string;
  emptyText: string;
  emptyAction: string;
};
type AgentSchedulesProps = {
  workspace?: string;
  schedules?: Schedule[];
  defaultSelected?: string;
  onPause?: (id: string, paused: boolean) => void;
  onRunNow?: (id: string) => void;
  onSkip?: (id: string, at: number, skipped: boolean) => void;
  onSelect?: (id: string) => void;
  labels?: Partial<Labels>;
  loading?: boolean;
  empty?: boolean;
  onNavigate?: (label: string) => void;
  className?: string;
};

/* ----------------------------------------------------------------- data -- */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const at = (hours: number, minutes: number, dayOffset = 0): number => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
};
const recurringRuns = (hours: number, minutes: number, keep: (day: number) => boolean = () => true, past = 1, future = 4): number[] => {
  const found: number[] = [];
  for (let day = -7; day <= 14 && found.filter(t => t > Date.now()).length < future; day++) {
    const time = at(hours, minutes, day);
    if (keep(new Date(time).getDay())) found.push(time);
  }
  return [...found.filter(t => t <= Date.now()).slice(-past), ...found.filter(t => t > Date.now())];
};
const isWeekday = (day: number) => day >= 1 && day <= 5;
const timeFmt = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", hour12: false });
const weekdayFmt = new Intl.DateTimeFormat("en", { weekday: "long" });

const makeSchedules = (): Schedule[] => {
  const now = Date.now();
  const soon = now + 6_000;
  const everyTwoHours: number[] = [];
  for (let day = 0; day <= 1; day++) for (let hour = 8; hour <= 20; hour += 2) everyTwoHours.push(at(hour, 0, day));
  const nextFirst = (() => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1, 1);
    date.setHours(9, 0, 0, 0);
    return date.getTime();
  })();
  const fridays = recurringRuns(16, 0, day => day === 5, 1, 2);
  const lastOf = (runs: number[]) => runs.filter(t => t <= now).pop() ?? now - 7 * DAY;
  const weekdays745 = recurringRuns(7, 45, isWeekday);
  const weekdays1630 = recurringRuns(16, 30, isWeekday);
  const nights = recurringRuns(2, 0);
  return [
    {
      id: "scan",
      name: "Competitor scan",
      project: "Northwind",
      tone: "orange",
      prompt: "Check the nine makers' sites and shops for new prices, models and campaigns – and tell me what changed since last week.",
      cadence: `Every ${weekdayFmt.format(soon)} at ${timeFmt.format(soon)}`,
      runs: [soon - 7 * DAY, soon, soon + 7 * DAY],
      duration: 9_000,
      cost: 3.1,
      history: [
        { at: soon - 7 * DAY, outcome: "done", summary: "2 makers cut prices, 1 new model", cost: 3.42 },
        { at: soon - 14 * DAY, outcome: "done", summary: "Nothing changed", cost: 2.8 },
        { at: soon - 21 * DAY, outcome: "failed", summary: "Three shops blocked the browser", cost: 1.2 },
      ],
    },
    {
      id: "triage",
      name: "Inbox triage",
      project: "Platform",
      tone: "purple",
      prompt: "Sort new support emails: answer the easy ones, label the rest and put anything urgent in my Inbox.",
      cadence: "Every 2 hours, 8:00 – 20:00",
      runs: everyTwoHours,
      duration: 2 * MINUTE,
      cost: 0.18,
      history: [
        { at: lastOf(everyTwoHours), outcome: "done", summary: "Answered 6, labeled 11", cost: 0.21 },
        { at: lastOf(everyTwoHours) - 2 * HOUR, outcome: "needs", summary: "1 refund over 50 € waits for you", cost: 0.16 },
      ],
    },
    {
      id: "numbers",
      name: "Northwind numbers",
      project: "Northwind",
      tone: "orange",
      prompt: "Refresh the client dashboard so it's ready before their team opens it at 8:30.",
      cadence: "Every weekday at 7:45",
      runs: weekdays745,
      duration: 4 * MINUTE,
      cost: 0.42,
      history: [{ at: lastOf(weekdays745), outcome: "done", summary: "Dashboard ready 4 minutes later", cost: 0.4 }],
    },
    {
      id: "standup",
      name: "Standup notes",
      project: "Platform",
      tone: "purple",
      prompt: "Collect what moved since yesterday from GitHub and Slack and post a short note in #platform.",
      cadence: "Every weekday at 16:30",
      runs: weekdays1630,
      duration: 3 * MINUTE,
      cost: 0.26,
      history: [{ at: lastOf(weekdays1630), outcome: "done", summary: "Posted in #platform", cost: 0.24 }],
    },
    {
      id: "weekly",
      name: "Weekly update",
      project: "Northwind",
      tone: "orange",
      prompt: "Draft the weekly update for Priya – what shipped, what needs her answer – and ask me before sending it.",
      cadence: "Every Friday at 16:00",
      runs: fridays,
      cost: 0.55,
      history: [{ at: lastOf(fridays), outcome: "needs", summary: "Draft waits for your OK", cost: 0.51 }],
    },
    {
      id: "evals",
      name: "Nightly evals",
      project: "Evalkit",
      tone: "teal",
      prompt: "Run the benchmark suite on the latest build and post the scores.",
      cadence: "Every night at 2:00",
      runs: nights,
      paused: true,
      cost: 4.8,
      history: [{ at: lastOf(nights), outcome: "done", summary: "Scores up 1.2 on average", cost: 5.1 }],
    },
    {
      id: "invoices",
      name: "Invoice reminders",
      project: "Internal",
      tone: "gray",
      prompt: "Remind clients whose invoices are more than 14 days late – politely, once.",
      cadence: "On the 1st of every month",
      runs: [nextFirst],
      cost: 0.3,
      history: [{ at: nextFirst - 31 * DAY, outcome: "failed", summary: "Stripe didn't answer – try again", cost: 0.02 }],
    },
  ];
};
const SCHEDULES = makeSchedules();

const DEFAULT_LABELS: Labels = {
  schedules: "Schedules",
  aroundNow: "Around now",
  now: "Now",
  runningNow: "Running now",
  next: "Next",
  nothingNext: "Nothing else in the next 8 hours",
  more: "Show all",
  less: "Show less",
  activity: "Agent activity",
  perTen: "actions / 10 min",
  perTenOne: "action / 10 min",
  paused: "Paused",
  pause: "Pause",
  resume: "Resume",
  runNow: "Run now",
  skip: "Skip",
  skipped: "Skipped",
  restore: "Restore",
  nextRuns: "Next runs",
  lastRuns: "Last runs",
  perRun: "per run",
  what: "What it does",
  done: "Done",
  needs: "Needs you",
  failed: "Failed",
  noRuns: "No runs yet",
  noSchedule: "Nothing open",
  noScheduleText: "Pick a schedule to see its next runs and how the last ones went.",
  empty: "No schedules yet",
  emptyText: "Ask your agent in the Thread to do something every day, week or month – it shows up here.",
  emptyAction: "Ask in Thread",
};
const EMPTY_SCHEDULES: Schedule[] = [];

const NAV_TABS: SideItem[] = [
  { label: "Thread", icon: message },
  { label: "Inbox", icon: inbox, count: 5 },
  { label: "Tasks", icon: taskList },
  { label: "Memory", icon: brain },
];
const NAV_GROUPS: SideGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Schedules", icon: calendar },
      { label: "Activity", icon: activity },
      { label: "Usage", icon: usage },
      { label: "Permissions", icon: shield },
      { label: "Settings", icon: settings },
    ],
  },
];

/* -------------------------------------------------------------- helpers -- */

const TONE_VARS: Record<string, string> = {
  purple: "var(--ags-c-purple)",
  orange: "var(--ags-c-orange)",
  teal: "var(--ags-c-teal)",
  blue: "var(--ags-c-blue)",
  amber: "var(--ags-c-amber)",
  pink: "var(--ags-c-pink)",
  green: "var(--ags-c-green)",
  gray: "var(--ags-c-gray)",
};
const toneVar = (tone?: string) => (tone ? TONE_VARS[tone] ?? tone : TONE_VARS.gray);

const clockFmt = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false });
const weekdayShortFmt = new Intl.DateTimeFormat("en", { weekday: "short" });
const monthDayFmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const eurFmt = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });
const eurCompactFmt = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 1 });
const numberFormat = new Intl.NumberFormat("en");

const dayStart = (time: number) => new Date(time).setHours(0, 0, 0, 0);
const whenLabel = (time: number, now: number) => {
  const days = Math.round((dayStart(time) - dayStart(now)) / DAY);
  const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : Math.abs(days) < 7 ? weekdayShortFmt.format(time) : monthDayFmt.format(time);
  return `${day} ${clockFmt.format(time)}`;
};
const relLabel = (time: number, now: number) => {
  const minutes = Math.round((time - now) / MINUTE);
  const far = Math.abs(minutes);
  const span = far < 1 ? "now" : far < 60 ? `${far} min` : far < 2880 ? `${Math.round(far / 60)} h` : `${Math.round(far / 1440)} days`;
  return far < 1 ? (time > now ? "in a moment" : "just now") : minutes > 0 ? `in ${span}` : `${span} ago`;
};
const compactCount = (n: number) =>
  n < 1000 ? numberFormat.format(n) : n < 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${Math.round(n / 1000)}k`;

const isEditableTarget = (target: EventTarget | null): target is HTMLElement =>
  !!target && (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable));

/* Arrow/Home/End roving across [role=tab] / [role=radio] siblings. */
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

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]!.toUpperCase())
    .join("");

/* ------------------------------------------- primitives: skeleton / empty -- */

function Skeleton({ width = "100%", height = 12, radius, className }: { width?: number | string; height?: number | string; radius?: number | string; className?: string }) {
  return createElement("span", {
    className: ["ui-sklc", className].filter(Boolean).join(" "),
    style: { width, height, borderRadius: radius },
    "aria-hidden": "true",
  });
}

function Loading({ label = "Loading", className, children }: { label?: string; className?: string; children?: ReactNode }) {
  return createElement(
    "div",
    { className: ["ui-as-loading", className].filter(Boolean).join(" "), role: "status", "aria-busy": "true", "aria-label": label },
    children,
  );
}

function EmptyState({ title, text, action, icon, bare }: { title: ReactNode; text?: ReactNode; action?: ReactNode; icon?: IconDef; bare?: boolean }) {
  return createElement(
    "div",
    { className: "ui-as-empty", "data-bare": bare || undefined },
    createElement(
      "div",
      { className: "ui-estc", "data-bare": bare || undefined },
      icon && createElement("span", { className: "ui-estc__icon", "aria-hidden": "true" }, createElement(Icon, { icon, size: 20 })),
      createElement("p", { className: "ui-estc__title" }, title),
      text != null && text !== false && createElement("p", { className: "ui-estc__text" }, text),
      action && createElement("div", { className: "ui-estc__action" }, action),
    ),
  );
}

/* ---------------------------------------------------- shared work area tabs -- */

const tabId = (tab: { id?: string }): string | undefined => tab.id;

function useWorkArea({ tabs = [], defaultTabs, loading = false }: { tabs?: WorkTabConfig[]; defaultTabs?: string[]; loading?: boolean }): WorkArea {
  const uid = useId().replace(/:/g, "");
  const start = (defaultTabs ?? tabs.map(tabId)).flatMap(id => {
    const tab = tabs.find(tab => tabId(tab) === id);
    return tab?.id ? [{ key: `p:${tab.id}`, page: tab.id }] : [];
  });
  const [workTabs, setWorkTabs] = useState<{ tabs: WorkTab[]; active: string | null }>(() => ({ tabs: start, active: start[0]?.key ?? null }));
  const show = (pageId: string) => {
    const key = `p:${pageId}`;
    setWorkTabs(state => ({
      tabs: state.tabs.some(tab => tab.key === key) ? state.tabs : [...state.tabs, { key, page: pageId }],
      active: key,
    }));
  };
  return {
    show,
    state: {
      uid,
      loading,
      tabs: workTabs.tabs,
      active: workTabs.tabs.some(tab => tab.key === workTabs.active) ? workTabs.active : (workTabs.tabs[0]?.key ?? null),
      reveal: 0,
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
      reset: () => setWorkTabs(() => ({ tabs: start, active: start[0]?.key ?? null })),
      openNew: () => "n:0",
    },
  };
}

const isWorkArea = (value: unknown): value is WorkArea => !!value && typeof value === "object" && "state" in (value as object) && "show" in (value as object);

function tabMeta(state: WorkAreaState, tab: WorkTab): { title: string; label?: ReactNode; glyph: ReactNode; count?: number } {
  if (tab.page !== undefined) {
    const page = state.page(tab.page);
    return { title: page?.title ?? tab.page, label: page?.label, glyph: createElement(Icon, { icon: page?.icon ?? panel, size: 14 }), count: page?.count };
  }
  return { title: "New tab", glyph: createElement(Icon, { icon: plus, size: 14 }) };
}

function WorkPanes({ ws }: { ws: WorkArea }) {
  const state = ws.state;
  return createElement(
    Fragment,
    null,
    state.tabs.map((tab, i) => {
      const active = tab.key === state.active;
      if (tab.page === undefined && !active) return null;
      return createElement(
        "div",
        { key: tab.key, className: "ui-asw-pane", role: "tabpanel", id: `${state.uid}-pane-${i}`, "aria-labelledby": `${state.uid}-tab-${i}`, hidden: !active },
        tab.page !== undefined ? state.page(tab.page)?.content : null,
      );
    }),
  );
}

function PanelTabBar({ ws, label }: { ws: WorkArea; label: string }) {
  const state = ws.state;
  const scroller = useRef<HTMLDivElement>(null);
  const keys = state.tabs.map(tab => tab.key);
  const active = state.active ?? "";
  const [more, setMore] = useState(false);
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
    const rect = (tab.closest(".ui-asw-ptab-wrap") ?? tab).getBoundingClientRect();
    const box = node.getBoundingClientRect();
    if (rect.left < box.left) node.scrollLeft -= box.left - rect.left + 8;
    else if (rect.right > box.right - 16) node.scrollLeft += rect.right - box.right + 24;
  }, [active, keys.length]);
  useLayoutEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const update = () => setMore(node.scrollWidth - node.clientWidth - node.scrollLeft > 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    node.addEventListener("scroll", update, { passive: true });
    return () => { observer.disconnect(); node.removeEventListener("scroll", update); };
  }, [keys.length]);
  return createElement(
    "div",
    { className: "ui-asw-bar" },
    createElement(
      "div",
      {
        ref: scroller,
        className: "ui-asw-ptabs",
        role: "tablist",
        "aria-label": label,
        "data-more": more || undefined,
        onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
          const key = (document.activeElement as HTMLElement | null)?.dataset.tab ?? active;
          if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); closeTab(key, true); return; }
          tablistKeys(event, keys, key, id => { state.select(id); focusTab(id); });
        },
      },
      state.tabs.map((tab, i) => {
        const meta = tabMeta(state, tab);
        const on = tab.key === active;
        return createElement(
          "span",
          { key: tab.key, className: "ui-asw-ptab-wrap", "data-on": on || undefined },
          createElement(
            "button",
            {
              type: "button",
              role: "tab",
              id: `${state.uid}-tab-${i}`,
              "aria-controls": on ? `${state.uid}-pane-${i}` : undefined,
              className: "ui-asw-ptab",
              "data-tab": tab.key,
              "aria-selected": on,
              "aria-keyshortcuts": "Delete",
              tabIndex: on ? 0 : -1,
              title: meta.title,
              onClick: () => state.select(tab.key),
            },
            meta.glyph,
            createElement("span", { className: "ui-asw-ptab__name", dir: "auto" }, meta.label ?? meta.title),
            !!meta.count && createElement("span", { className: "ui-asw-ptab__count" }, compactCount(meta.count)),
          ),
          createElement(
            "button",
            { type: "button", className: "ui-asw-ptab__close", tabIndex: -1, "aria-label": `Close ${meta.title}`, onClick: () => closeTab(tab.key, false) },
            createElement(Icon, { icon: close, size: 10, stroke: 2.2 }),
          ),
        );
      }),
    ),
    state.newTab !== false &&
      createElement(
        "button",
        {
          type: "button",
          className: "ui-asw-ptab-new",
          "aria-label": "New tab",
          title: "New tab",
          onClick: (event: React.MouseEvent) => {
            const key = state.openNew();
            if (event.detail === 0) focusTab(key);
          },
        },
        createElement(Icon, { icon: plus, size: 14 }),
      ),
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
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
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
  return createElement("div", {
    className: "ui-as-resizer",
    "data-edge": edge,
    role: "separator",
    "aria-orientation": "vertical",
    "aria-label": label,
    "aria-valuenow": value,
    "aria-valuemin": min,
    "aria-valuemax": max,
    tabIndex: 0,
    "data-dragging": dragging || undefined,
    onPointerDown: start,
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
    onDoubleClick: () => onChange(min),
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
      const step = event.shiftKey ? 48 : 16;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        onChange(clamp(value + (event.key === "ArrowRight" ? step : -step) * sign, min, max));
      }
      if (event.key === "Home") onChange(min);
      if (event.key === "End") onChange(max);
    },
  });
}

/* ------------------------------------------------- workbench app shell -- */

function AppScreen({ children, active, nav, groups, workspace = "Acme", workspaceMeta, user = { name: "Alex Morgan" }, workArea, panelTitle = "Workspace", panelWidth, onNavigate, className }: {
  children?: ReactNode;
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
  const side = useRef<HTMLElement>(null);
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
    () => (area ? area : workArea ? { state: emptyStateWork() } : null),
    [area, workArea],
  );
  const wsState = area?.state ?? (ws as WorkArea | null)?.state ?? null;
  useEffect(() => {
    if (!area) return;
    // Sync: the panel reopens when the work area drops back to no tabs.
    if (area.state.tabs.length === 0) {
      const timer = window.setTimeout(() => setPanelOpen(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, [area]);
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
  const panelSize = { min: panelBox.min, default: Math.round(panelBox.default * scale), max: Math.round(panelBox.max * scale) };
  const [panelDragW, setPanelDragW] = useState<number | null>(null);
  const panelCurrent = Math.min(panelSize.max, Math.max(panelSize.min, panelDragW ?? panelSize.default));
  const workspaceName = workspace.trim() || "Workspace";
  const userName = user.name.trim();
  const drawerView = narrow && drawer ? (wsState ? (panelOpen ? "panel" : "side") : "side") : null;
  const renderItem = (item: SideItem, i: number) =>
    createElement(
      "button",
      { key: `${i}-${item.label}`, type: "button", className: "ui-as-side__item", "aria-current": active === item.label ? "page" : undefined, title: item.label, onClick: () => onNavigate?.(item.label) },
      createElement(Icon, { icon: item.icon, size: 16 }),
      createElement("span", { className: "ui-as-side__text", title: item.label }, item.label),
      !!item.count && item.count > 0 && createElement("span", { className: "ui-as-side__count", title: item.count.toLocaleString() }, compactCount(item.count)),
    );
  return createElement(
    "div",
    {
      ref: app,
      className: ["ui-as", "ui-as-app", className].filter(Boolean).join(" "),
      style: { "--side-w": `${sideW}px`, "--panel-w": `${panelCurrent}px` } as CSSProperties,
      "data-collapsed": undefined,
      "data-rail": undefined,
      "data-drawer": (narrow && drawer) || undefined,
      "data-panel": wsState ? (panelOpen ? "open" : "closed") : undefined,
      "data-resizing": resizing || undefined,
    },
    createElement(
      "button",
      {
        className: "ui-as-icon-btn ui-as-side-open",
        type: "button",
        "aria-label": "Open sidebar",
        tabIndex: drawerView ? 0 : -1,
        onClick: () => (narrow ? setDrawer(true) : setDrawer(false)),
      },
      createElement(Icon, { icon: panel, size: 16 }),
    ),
    wsState &&
      createElement(
        "button",
        {
          className: "ui-as-icon-btn ui-as-panel-open",
          type: "button",
          "aria-label": `Open ${panelTitle.toLowerCase()}`,
          tabIndex: panelOpen ? -1 : 0,
          onClick: () => setPanelOpen(true),
        },
        createElement(Icon, { icon: panel, size: 16 }),
      ),
    createElement("div", { className: "ui-as-scrim", "aria-hidden": "true", onClick: () => setDrawer(false) }),
    createElement(
      "aside",
      { ref: side, className: "ui-as-side", inert: (narrow && !drawer) || drawerView === "panel" ? true : undefined },
      createElement(
        "header",
        { className: "ui-as-side__head" },
        createElement(
          "button",
          { type: "button", className: "ui-as-side__workspace", "aria-haspopup": "menu", "aria-expanded": false, title: `${workspaceName} · ${workspaceMeta ?? ""}` },
          createElement("span", { className: "ui-as-side__logo" }, initials(workspaceName)),
          createElement("span", { className: "ui-as-side__name", title: workspaceName }, workspaceName),
          createElement(Icon, { icon: chevron, size: 13 }),
        ),
        createElement(
          "span",
          { className: "ui-as-side__tools" },
          createElement(
            "button",
            {
              className: "ui-as-icon-btn",
              type: "button",
              "aria-label": narrow ? "Close sidebar" : "Collapse sidebar",
              onClick: () => (narrow ? setDrawer(false) : setDrawer(false)),
            },
            createElement(Icon, { icon: panel, size: 16 }),
          ),
        ),
      ),
      createElement(
        "button",
        { className: "ui-as-side__search", type: "button", "aria-keyshortcuts": "Meta+K", "aria-haspopup": "dialog", "aria-expanded": false },
        createElement(Icon, { icon: search, size: 15 }),
        createElement("span", null, "Search…"),
        createElement("kbd", null, "⌘K"),
      ),
      createElement(
        "nav",
        { className: "ui-as-side__nav", "aria-label": "Main menu" },
        createElement("div", { className: "ui-as-side__group" }, (nav ?? []).map(renderItem)),
        (groups ?? []).map((group, i) =>
          createElement(
            "div",
            { key: `${i}-${group.label}`, className: "ui-as-side__group" },
            createElement("span", { className: "ui-as-side__label" }, group.label),
            group.items.map(renderItem),
          ),
        ),
      ),
      createElement(
        "div",
        { className: "ui-as-side__foot" },
        createElement(
          "button",
          { type: "button", className: "ui-as-user", "aria-haspopup": "menu", "aria-expanded": false, "aria-label": userName },
          createElement("span", { className: "ui-as-user__initials" }, initials(userName)),
          createElement("span", { className: "ui-as-user__name", title: userName }, userName),
          createElement(Icon, { icon: chevron, size: 13 }),
        ),
      ),
    ),
    !narrow && createElement(Resizer, { edge: "left", label: "Resize sidebar", value: sideW, min: sidebarWidth.min, max: sidebarWidth.max, onChange: setSideW, onDrag: setResizing, root: app }),
    createElement("main", { className: "ui-as-main", inert: drawerView === "side" || drawerView === "panel" ? true : undefined }, children),
    wsState && panelOpen && !narrow && createElement(Resizer, { edge: "right", label: `Resize ${panelTitle.toLowerCase()}`, value: panelCurrent, min: panelSize.min, max: panelSize.max, onChange: setPanelDragW, onDrag: setResizing, root: app }),
    wsState &&
      createElement(
        "aside",
        { className: "ui-as-panel", "aria-label": panelTitle, "data-ws": "", inert: !panelOpen || drawerView === "side" ? true : undefined },
        createElement(
          "header",
          { className: "ui-as-panel__head" },
          createElement(PanelTabBar, { ws: ws as WorkArea, label: panelTitle }),
          createElement(
            "button",
            { className: "ui-as-icon-btn", type: "button", "aria-label": `Close ${panelTitle.toLowerCase()}`, onClick: () => setPanelOpen(false) },
            createElement(Icon, { icon: close, size: 16 }),
          ),
        ),
        createElement("div", { className: "ui-as-panel__body" }, createElement(WorkPanes, { ws: ws as WorkArea })),
      ),
  );
}

function emptyStateWork(): WorkAreaState {
  return {
    uid: "panel",
    loading: false,
    reveal: 0,
    tabs: [],
    active: null,
    page: () => undefined,
    newTab: false,
    select: () => {},
    close: () => {},
    reset: () => {},
    openNew: () => "n:0",
  };
}

/* ---------------------------------------------------- schedules: helpers -- */

const PAST_SPAN = 4 * HOUR;
const FUTURE_SPAN = 8 * HOUR;
const CHART_STEP = 10 * MINUTE;

// A smooth synthetic load curve; every run around now puffs the line up.
const activityAt = (time: number, schedules: Schedule[]) => {
  const step = time / CHART_STEP;
  let value = 1.3 + 0.45 * Math.sin(step * 0.7) + 0.25 * Math.sin(step * 1.9 + 1) + 0.12 * Math.sin(step * 4.3 + 2);
  for (const schedule of schedules) {
    for (const run of schedule.runs) {
      const duration = Math.max(schedule.duration ?? 0, 25 * MINUTE);
      if (time >= run && time <= run + duration) {
        value += (3 + Math.min(6, (schedule.cost ?? 0.3) * 1.6)) * Math.sin((Math.PI * (time - run)) / duration);
      }
    }
  }
  return Math.max(0.2, value);
};

// Catmull-Rom → cubic bézier, so the line curves through every point.
const smoothPath = (points: [number, number][]) =>
  points
    .map(([x, y], i) => {
      if (i === 0) return `M${x.toFixed(1)},${y.toFixed(1)}`;
      const [px0, py0] = points[Math.max(0, i - 2)];
      const [px1, py1] = points[i - 1];
      const [px2, py2] = points[Math.min(points.length - 1, i + 1)];
      const cx1 = px1 + (x - px0) / 6;
      const cy1 = py1 + (y - py0) / 6;
      const cx2 = x - (px2 - px1) / 6;
      const cy2 = y - (py2 - py1) / 6;
      return `C${cx1.toFixed(1)},${cy1.toFixed(1)} ${cx2.toFixed(1)},${cy2.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join("");

/* ------------------------------------------------------- schedules: skel -- */

const SKEL_NAME = [124, 96, 140, 112, 104, 120, 132];
const SKEL_CADENCE = [132, 176, 148, 160, 120, 104, 188];
const SKEL_END = [112, 128, 104, 120, 136, 116, 100];

function SkelLine({ h, w, small, className }: { h?: number; w: number | string; small?: boolean; className?: string }) {
  return createElement(
    "span",
    { className: className ? `ui-ags-skel-line ${className}` : "ui-ags-skel-line", style: h ? { height: h } : undefined },
    createElement(Skeleton, { width: w, height: small ? 8 : 10 }),
  );
}

function SchedulesSkeleton({ labels }: { labels: Labels }) {
  return createElement(
    Fragment,
    null,
    createElement(
      "section",
      { className: "ui-ags-section", "aria-labelledby": "ui-ags-now-h" },
      createElement("h2", { id: "ui-ags-now-h", className: "ui-ags-label" }, labels.aroundNow),
      createElement(
        Loading,
        { label: labels.aroundNow, className: "ui-ags-card ui-ags-line" },
        createElement(
          "div",
          { className: "ui-ags-line__top ui-ags-skel-top" },
          createElement("span", null, labels.activity),
          createElement(SkelLine, { className: "ui-ags-skel-lh", w: 88, small: true }),
        ),
        createElement(
          "div",
          { className: "ui-ags-chart ui-ags-skel-chart", "data-skel": "" },
          createElement(Skeleton, { width: "100%", height: "100%" }),
        ),
        createElement(SkelLine, { h: 20, w: 220 }),
      ),
    ),
    createElement(
      "section",
      { className: "ui-ags-section", "aria-labelledby": "ui-ags-list-h" },
      createElement("h2", { id: "ui-ags-list-h", className: "ui-ags-label" }, labels.schedules),
      createElement(
        Loading,
        { label: labels.schedules, className: "ui-ags-rows" },
        SKEL_NAME.map((w, i) =>
          createElement(
            "div",
            { key: i, className: "ui-ags-row", "data-skel": "" },
            createElement(
              "div",
              { className: "ui-ags-row__main" },
              createElement(Skeleton, { width: 8, height: 8, radius: 2 }),
              createElement(
                "span",
                { className: "ui-ags-row__text ui-ags-skel-text" },
                createElement(SkelLine, { h: 20, w }),
                createElement(SkelLine, { className: "ui-ags-skel-cadence", w: SKEL_CADENCE[i] }),
                createElement(
                  "span",
                  { className: "ui-ags-row__nextline" },
                  createElement(SkelLine, { h: 16, w: SKEL_END[i], small: true }),
                ),
              ),
              createElement(
                "span",
                { className: "ui-ags-row__next ui-ags-skel-end" },
                createElement(SkelLine, { h: 20, w: SKEL_END[i] }),
              ),
              createElement(
                "span",
                { className: "ui-ags-row__last" },
                createElement(Skeleton, { width: 40, height: 18, radius: 4 }),
              ),
              createElement(
                "span",
                { className: "ui-ags-row__cost" },
                createElement(SkelLine, { className: "ui-ags-skel-end", h: 20, w: 32, small: true }),
              ),
            ),
            createElement(Skeleton, { width: 30, height: 18, radius: 9 }),
          ),
        ),
      ),
    ),
  );
}

function PanelSkeleton({ labels }: { labels: Labels }) {
  return createElement(
    Loading,
    { label: labels.schedules, className: "ui-ags-panel" },
    createElement(
      "div",
      { className: "ui-ags-panel__head", "data-skel": "" },
      createElement(Skeleton, { className: "ui-ags-skel-mark", width: 8, height: 8, radius: 2 }),
      createElement(
        "span",
        { className: "ui-ags-panel__titles" },
        createElement("span", { className: "ui-ags-skel-line", style: { height: 22 } }, createElement(Skeleton, { width: 136, height: 12 })),
        createElement(SkelLine, { h: 16, w: 184, small: true }),
      ),
    ),
    createElement(
      "div",
      { className: "ui-ags-panel__acts", "data-skel": "" },
      createElement(Skeleton, { width: 92, height: 28, radius: 6 }),
      createElement(Skeleton, { width: 72, height: 28, radius: 6 }),
    ),
    createElement(
      "section",
      { className: "ui-ags-section", "data-skel": "" },
      createElement("h3", { className: "ui-ags-label" }, labels.what),
      createElement(
        "span",
        { className: "ui-ags-skel-prompt" },
        createElement(SkelLine, { h: 20, w: "96%" }),
        createElement(SkelLine, { h: 20, w: "72%" }),
      ),
    ),
    createElement(
      "section",
      { className: "ui-ags-section", "data-skel": "" },
      createElement("h3", { className: "ui-ags-label" }, labels.nextRuns),
      createElement(
        "div",
        { className: "ui-ags-card ui-ags-list" },
        [120, 104].map((w, i) =>
          createElement(
            "div",
            { key: i, className: "ui-ags-skel-run" },
            createElement(Skeleton, { width: w, height: 10 }),
            createElement(Skeleton, { width: 56, height: 8 }),
          ),
        ),
      ),
    ),
    createElement(
      "section",
      { className: "ui-ags-section", "data-skel": "" },
      createElement("h3", { className: "ui-ags-label" }, labels.lastRuns),
      createElement(
        "div",
        { className: "ui-ags-card ui-ags-history" },
        [188, 120, 168].map((w, i) =>
          createElement(
            "div",
            { key: i, className: "ui-ags-skel-run ui-ags-skel-run--last" },
            createElement(
              "span",
              { className: "ui-ags-history__text" },
              createElement(SkelLine, { h: 20, w }),
              createElement(SkelLine, { h: 16, w: [112, 96, 104][i], small: true }),
            ),
            createElement(Skeleton, { width: 40, height: 18, radius: 4 }),
          ),
        ),
      ),
    ),
  );
}

/* --------------------------------------------- schedules: the line chart -- */

function ScheduleLine({ schedules, now, skipped, skipKey, labels, onOpen }: {
  schedules: Schedule[];
  now: number;
  skipped: string[];
  skipKey: (id: string, at: number) => string;
  labels: Labels;
  onOpen: (id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    setWidth(node.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const from = now - PAST_SPAN;
  const to = now + FUTURE_SPAN;
  const xOf = (time: number) => ((time - from) / (to - from)) * width;
  const runs = schedules
    .flatMap(schedule =>
      schedule.runs
        .filter(time => time >= from && time <= to && !skipped.includes(skipKey(schedule.id, time)) && !(schedule.paused && time > now))
        .map(time => {
          const duration = schedule.duration ?? 0;
          const state = time > now ? "next" : now - time < duration ? "running" : "ran";
          return {
            s: schedule,
            t: time,
            state,
            failed: schedule.history?.some(note => Math.abs(note.at - time) < MINUTE && note.outcome === "failed"),
            progress: state === "running" ? (now - time) / duration : +(state === "ran"),
          };
        }),
    )
    .sort((a, b) => a.t - b.t);
  const running = runs.filter(run => run.state === "running");
  const next = runs.find(run => run.state === "next");
  const grid: number[] = [];
  const gridStep = width < 520 ? CHART_STEP * 2 : CHART_STEP;
  for (let time = Math.ceil(from / gridStep) * gridStep; time < now; time += gridStep) grid.push(time);
  // A run that just started swells the live point; it fades as the run ages.
  const boost = running.reduce(
    (sum, run) => sum + 5 * Math.min(1, (now - run.t) / 1500) * (1 - Math.max(0, (run.progress - 0.85) / 0.15)),
    0,
  );
  const values = [...grid.map(time => activityAt(time, schedules)), activityAt(now, schedules) + boost];
  const maxValue = Math.max(8, ...values) * 1.15;
  const yOf = (value: number) => 114 - (value / maxValue) * 76;
  const gridYs = [0.25, 0.5, 0.75].map(k => 114 - k * 104);
  const points = [...grid, now].map((time, i) => [xOf(time), yOf(values[i])] as [number, number]);
  const linePath = smoothPath(points);
  const last = points[points.length - 1];
  const areaPath = `${linePath}L${last[0].toFixed(1)},114L${points[0][0].toFixed(1)},114Z`;
  const count = Math.round(values[values.length - 1]);
  const ticks: number[] = [];
  const tickStep = width < 420 ? 4 : 2;
  const hourStart = new Date(from);
  hourStart.setMinutes(0, 0, 0);
  for (let time = hourStart.getTime() + HOUR; time < to; time += HOUR) {
    if (new Date(time).getHours() % tickStep === 0) ticks.push(time);
  }
  const flip = last[0] + 190 > width && last[0] > width / 2;
  const chipMax = Math.max(80, Math.min(220, flip ? last[0] - 14 : width - last[0] - 14));
  return createElement(
    "section",
    { className: "ui-ags-section", "aria-labelledby": "ui-ags-now-h" },
    createElement("h2", { id: "ui-ags-now-h", className: "ui-ags-label" }, labels.aroundNow),
    createElement(
      "div",
      { className: "ui-ags-card ui-ags-line" },
      createElement(
        "div",
        { className: "ui-ags-line__top" },
        createElement("span", null, labels.activity),
        createElement(
          "span",
          { className: "ui-ags-num" },
          createElement("b", null, count),
          " ",
          count === 1 ? labels.perTenOne : labels.perTen,
        ),
      ),
      createElement(
        "div",
        { ref: box, className: "ui-ags-chart" },
        createElement(
          "svg",
          { width, height: 136, viewBox: `0 0 ${width} 136`, "aria-hidden": "true" },
          createElement(
            "defs",
            null,
            createElement(
              "linearGradient",
              { id: "ui-ags-fade", x1: "0", x2: "0", y1: "0", y2: "1" },
              createElement("stop", { offset: "0", stopColor: "var(--ags-blue)", stopOpacity: "0.14" }),
              createElement("stop", { offset: "1", stopColor: "var(--ags-blue)", stopOpacity: "0" }),
            ),
          ),
          gridYs.map(y => createElement("line", { key: y, className: "ui-ags-chart__grid", x1: "0", x2: width, y1: y, y2: y })),
          createElement("line", { className: "ui-ags-chart__base", x1: "0", x2: width, y1: 114, y2: 114 }),
          runs.map(run =>
            createElement(
              "g",
              {
                key: `${run.s.id}@${run.t}`,
                className: "ui-ags-marker",
                "data-state": run.state,
                "data-failed": run.failed || undefined,
                style: { "--ags-tone": toneVar(run.s.tone) } as CSSProperties,
              },
              createElement("line", { x1: xOf(run.t), x2: xOf(run.t), y1: 32, y2: 114 }),
              run.state === "next"
                ? createElement("circle", { cx: xOf(run.t), cy: 32, r: "3" })
                : createElement("rect", { x: xOf(run.t) - 2.5, y: 29.5, width: "5", height: "5", rx: "1" }),
            ),
          ),
          createElement("path", { className: "ui-ags-chart__area", d: areaPath }),
          createElement("path", { className: "ui-ags-chart__line", d: linePath }),
          createElement("circle", { className: "ui-ags-chart__glow", cx: last[0], cy: last[1], r: "9" }),
          createElement("circle", { className: "ui-ags-chart__head", cx: last[0], cy: last[1], r: "3.5" }),
          ticks.map(time =>
            createElement(
              "text",
              { key: time, className: "ui-ags-tick", x: xOf(time), y: 132, textAnchor: "middle" },
              clockFmt.format(time),
            ),
          ),
        ),
        runs.map(run =>
          createElement("button", {
            key: `b${run.s.id}@${run.t}`,
            type: "button",
            className: "ui-ags-mark",
            style: { left: xOf(run.t), top: 32 },
            "aria-label": `${run.s.name}, ${clockFmt.format(run.t)}, ${run.state === "running" ? `${labels.runningNow}, ${Math.round(run.progress * 100)}%` : run.state === "ran" ? (run.failed ? labels.failed : labels.done) : relLabel(run.t, now)}`,
            title: `${run.s.name} · ${clockFmt.format(run.t)}`,
            onClick: () => onOpen(run.s.id),
          }),
        ),
        running.length > 0 &&
          createElement(
            "span",
            {
              className: "ui-ags-chip",
              "data-flip": flip || undefined,
              style: { left: last[0], top: Math.max(4, last[1] - 46), maxWidth: chipMax },
              "aria-hidden": "true",
            },
            createElement("span", { className: "ui-ags-live" }),
            createElement("span", { className: "ui-ags-chip__name" }, running[0].s.name),
            createElement(
              "span",
              { className: "ui-ags-num ui-ags-faint" },
              Math.round(running[0].progress * 100),
              "%",
            ),
          ),
      ),
      createElement(
        "p",
        { className: "ui-ags-line__say", role: "status" },
        running.length
          ? createElement(
              Fragment,
              null,
              createElement("span", { className: "ui-ags-live", "aria-hidden": "true" }),
              createElement("b", null, `${labels.runningNow}:`),
              createElement("span", { className: "ui-ags-line__name" }, running.map(run => run.s.name).join(", ")),
              createElement(
                "span",
                { className: "ui-ags-num ui-ags-faint" },
                "· ",
                Math.round(running[0].progress * 100),
                "%",
              ),
            )
          : next
            ? createElement(
                Fragment,
                null,
                createElement("b", null, `${labels.next}:`),
                createElement("span", { className: "ui-ags-line__name" }, next.s.name),
                createElement(
                  "span",
                  { className: "ui-ags-num ui-ags-faint" },
                  "· ",
                  clockFmt.format(next.t),
                  ", ",
                  relLabel(next.t, now),
                ),
              )
            : createElement("span", { className: "ui-ags-faint" }, labels.nothingNext),
      ),
    ),
  );
}

/* -------------------------------------------------- schedules: the rows -- */

function ScheduleRow({ schedule, next, now, labels, selected, onOpen, onPause }: {
  schedule: Schedule;
  next: number | undefined;
  now: number;
  labels: Labels;
  selected: boolean;
  onOpen: () => void;
  onPause: (paused: boolean) => void;
}) {
  const last = schedule.history?.[0];
  const lastLabel = last ? (last.outcome === "done" ? labels.done : last.outcome === "needs" ? labels.needs : labels.failed) : null;
  return createElement(
    "li",
    {
      className: "ui-ags-row",
      "data-selected": selected || undefined,
      "data-paused": schedule.paused || undefined,
      style: { "--ags-tone": toneVar(schedule.tone) } as CSSProperties,
    },
    createElement(
      "button",
      {
        type: "button",
        className: "ui-ags-row__main",
        "data-id": schedule.id,
        "aria-current": selected || undefined,
        "aria-label": `${schedule.name}, ${schedule.cadence}, ${schedule.paused ? labels.paused : next ? `next ${whenLabel(next, now)}` : ""}${lastLabel ? `, last run ${lastLabel}` : ""}`,
        onClick: onOpen,
      },
      createElement("span", { className: "ui-ags-row__mark", "aria-hidden": "true" }),
      createElement(
        "span",
        { className: "ui-ags-row__text" },
        createElement("span", { className: "ui-ags-row__name", dir: "auto", title: schedule.name }, schedule.name),
        createElement("span", { className: "ui-ags-row__cadence", dir: "auto", title: schedule.cadence }, schedule.cadence),
        createElement(
          "span",
          { className: "ui-ags-row__nextline ui-ags-num", "aria-hidden": "true" },
          schedule.paused ? labels.paused : next ? `${whenLabel(next, now)} · ${relLabel(next, now)}` : "",
        ),
      ),
      createElement(
        "span",
        { className: "ui-ags-row__next ui-ags-num" },
        schedule.paused
          ? createElement("span", { className: "ui-ags-faint" }, labels.paused)
          : next
            ? createElement(
                Fragment,
                null,
                createElement("span", null, whenLabel(next, now)),
                createElement("span", { className: "ui-ags-faint ui-ags-row__rel" }, relLabel(next, now)),
              )
            : null,
      ),
      createElement(
        "span",
        { className: "ui-ags-row__last" },
        last && lastLabel &&
          createElement("span", { className: "ui-ags-badge", "data-outcome": last.outcome }, lastLabel),
      ),
      createElement("span", {
        className: "ui-ags-row__cost ui-ags-num",
        title: schedule.cost == null ? undefined : eurFmt.format(schedule.cost),
      }, schedule.cost == null ? "" : schedule.cost >= 1000 ? eurCompactFmt.format(schedule.cost) : eurFmt.format(schedule.cost)),
    ),
    createElement(Switch, {
      on: !schedule.paused,
      label: `${schedule.name}: ${schedule.paused ? labels.resume : labels.pause}`,
      onChange: value => onPause(!value),
    }),
  );
}

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) {
  return createElement(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": on,
      "aria-label": label,
      className: "ui-ags-switch",
      onClick: () => onChange(!on),
    },
    createElement("span", { className: "ui-ags-switch__knob", "aria-hidden": "true" }),
  );
}

/* ------------------------------------------------- schedules: the panel -- */

function SchedulePanel({ schedule, now, skipped, skipKey, labels, onPause, onRunNow, onSkip }: {
  schedule: Schedule;
  now: number;
  skipped: string[];
  skipKey: (id: string, at: number) => string;
  labels: Labels;
  onPause: (paused: boolean) => void;
  onRunNow: () => void;
  onSkip: (at: number) => void;
}) {
  const nextRuns = schedule.runs.filter(time => time > now).sort((a, b) => a - b).slice(0, 5);
  const lastRuns = (schedule.history ?? []).slice(0, 5);
  const running = schedule.runs.some(time => time <= now && now - time < (schedule.duration ?? 0));
  return createElement(
    "div",
    { className: "ui-ags-panel", style: { "--ags-tone": toneVar(schedule.tone) } as CSSProperties, "aria-label": schedule.name },
    createElement(
      "div",
      { className: "ui-ags-panel__head" },
      createElement("span", { className: "ui-ags-row__mark", "aria-hidden": "true" }),
      createElement(
        "span",
        { className: "ui-ags-panel__titles" },
        createElement("h2", { className: "ui-ags-panel__title", dir: "auto" }, schedule.name),
        createElement(
          "span",
          { className: "ui-ags-panel__sub", dir: "auto" },
          createElement(Icon, { icon: repeat, size: 12 }),
          schedule.cadence,
          schedule.project ? ` · ${schedule.project}` : "",
        ),
      ),
    ),
    createElement(
      "div",
      { className: "ui-ags-panel__acts" },
      createElement(
        "button",
        { type: "button", className: "ui-ags-btn ui-ags-btn--dark", disabled: running, onClick: onRunNow },
        createElement(Icon, { icon: play, size: 14 }),
        createElement("span", null, running ? labels.runningNow : labels.runNow),
      ),
      createElement(
        "button",
        { type: "button", className: "ui-ags-btn", onClick: () => onPause(!schedule.paused) },
        createElement(Icon, { icon: schedule.paused ? play : pause, size: 14 }),
        createElement("span", null, schedule.paused ? labels.resume : labels.pause),
      ),
      schedule.cost != null &&
        createElement(
          "span",
          { className: "ui-ags-faint ui-ags-num ui-ags-panel__cost" },
          eurFmt.format(schedule.cost),
          " ",
          labels.perRun,
        ),
    ),
    schedule.prompt &&
      createElement(
        "section",
        { className: "ui-ags-section", "aria-label": labels.what },
        createElement("h3", { className: "ui-ags-label" }, labels.what),
        createElement(Prompt, { text: schedule.prompt, labels }),
      ),
    createElement(
      "section",
      { className: "ui-ags-section", "aria-label": labels.nextRuns },
      createElement("h3", { className: "ui-ags-label" }, labels.nextRuns),
      schedule.paused
        ? createElement("p", { className: "ui-ags-note" }, labels.paused)
        : nextRuns.length
          ? createElement(
              "ul",
              { className: "ui-ags-card ui-ags-list" },
              nextRuns.map(time => {
                const isSkipped = skipped.includes(skipKey(schedule.id, time));
                return createElement(
                  "li",
                  { key: time, "data-skipped": isSkipped || undefined },
                  createElement("span", { className: "ui-ags-list__when ui-ags-num" }, whenLabel(time, now)),
                  createElement("span", { className: "ui-ags-faint ui-ags-num" }, isSkipped ? labels.skipped : relLabel(time, now)),
                  createElement(
                    "button",
                    {
                      type: "button",
                      className: "ui-ags-link",
                      "aria-label": `${isSkipped ? labels.restore : labels.skip}: ${whenLabel(time, now)}`,
                      onClick: () => onSkip(time),
                    },
                    isSkipped
                      ? createElement(Fragment, null, createElement(Icon, { icon: undo, size: 12 }), labels.restore)
                      : labels.skip,
                  ),
                );
              }),
            )
          : createElement("p", { className: "ui-ags-note" }, labels.noRuns),
    ),
    createElement(
      "section",
      { className: "ui-ags-section", "aria-label": labels.lastRuns },
      createElement("h3", { className: "ui-ags-label" }, labels.lastRuns),
      lastRuns.length
        ? createElement(
            "ul",
            { className: "ui-ags-card ui-ags-history" },
            lastRuns.map(note =>
              createElement(
                "li",
                { key: note.at },
                createElement(
                  "span",
                  { className: "ui-ags-history__text" },
                  createElement("span", { className: "ui-ags-history__summary", dir: "auto", title: note.summary }, note.summary),
                  createElement(
                    "span",
                    { className: "ui-ags-faint ui-ags-num" },
                    whenLabel(note.at, now),
                    note.cost == null ? "" : ` · ${eurFmt.format(note.cost)}`,
                  ),
                ),
                createElement(
                  "span",
                  { className: "ui-ags-badge", "data-outcome": note.outcome },
                  note.outcome === "done" ? labels.done : note.outcome === "needs" ? labels.needs : labels.failed,
                ),
              ),
            ),
          )
        : createElement("p", { className: "ui-ags-note" }, labels.noRuns),
    ),
  );
}

function Prompt({ text, labels }: { text: string; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [clipped, setClipped] = useState(false);
  const quote = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = quote.current;
    if (node) setClipped(node.scrollHeight > node.clientHeight + 1);
  }, [text]);
  return createElement(
    "div",
    { className: "ui-ags-prompt-wrap" },
    createElement("blockquote", { ref: quote, className: "ui-ags-prompt", "data-open": open || undefined, dir: "auto" }, text),
    (clipped || open) &&
      createElement(
        "button",
        { type: "button", className: "ui-ags-link", "aria-expanded": open, onClick: () => setOpen(value => !value) },
        open ? labels.less : labels.more,
      ),
  );
}

/* ----------------------------------------------------- schedules: screen -- */

function AgentSchedules({
  workspace = "Fieldwork",
  schedules = SCHEDULES,
  defaultSelected = "scan",
  onPause,
  onRunNow,
  onSkip,
  onSelect,
  labels: labelOverrides,
  loading,
  empty = false,
  onNavigate,
  className,
}: AgentSchedulesProps) {
  const labels = useMemo<Labels>(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const list = empty && !loading ? EMPTY_SCHEDULES : schedules;
  const [all, setAll] = useState(list);
  useEffect(() => {
    const timer = window.setTimeout(() => setAll(list), 0);
    return () => window.clearTimeout(timer);
  }, [list]);
  const [selected, setSelected] = useState(defaultSelected);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [live, setLive] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const liveNow =
    !loading &&
    all.some(schedule =>
      !schedule.paused &&
      schedule.runs.some(time => time > now - (schedule.duration ?? 0) && time < now + 30_000),
    );
  useEffect(() => {
    if (loading) return;
    if (!liveNow) {
      const timer = window.setInterval(() => setNow(Date.now()), 20_000);
      return () => window.clearInterval(timer);
    }
    let frame = 0;
    let lastPaint = 0;
    const tick = (time: number) => {
      if (time - lastPaint > 50) {
        lastPaint = time;
        setNow(Date.now());
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [liveNow, loading]);
  const announce = (text: string) => {
    setLive("");
    window.setTimeout(() => setLive(text), 30);
  };
  const skipKey = (id: string, at: number) => `${id}@${at}`;
  const nextRunOf = (schedule: Schedule) =>
    schedule.paused
      ? undefined
      : schedule.runs.filter(time => time > now && !skipped.includes(skipKey(schedule.id, time))).sort((a, b) => a - b)[0];
  const sorted = [...all].sort((a, b) => (nextRunOf(a) ?? Infinity) - (nextRunOf(b) ?? Infinity));
  const current = all.find(schedule => schedule.id === selected) ?? null;
  const pause = (id: string, paused: boolean) => {
    const schedule = all.find(s => s.id === id);
    if (!schedule) return;
    setAll(schedules => schedules.map(s => (s.id === id ? { ...s, paused } : s)));
    announce(`${schedule.name}: ${paused ? labels.paused : labels.resume}`);
    onPause?.(id, paused);
  };
  const runNow = (id: string) => {
    const schedule = all.find(s => s.id === id);
    if (!schedule) return;
    // Called from Run now's onClick; Date.now() is the run's real start stamp.
    // eslint-disable-next-line react-hooks/purity -- the rule can't trace this to the onClick handler
    const stamp = Date.now();
    setAll(schedules => schedules.map(s => (s.id === id ? { ...s, runs: [...s.runs, stamp], duration: s.duration ?? 8_000 } : s)));
    setNow(stamp);
    announce(`${schedule.name}: ${labels.runningNow}`);
    onRunNow?.(id);
  };
  const skip = (id: string, at: number) => {
    const key = skipKey(id, at);
    const on = skipped.includes(key);
    setSkipped(keys => (on ? keys.filter(k => k !== key) : [...keys, key]));
    onSkip?.(id, at, !on);
  };
  const workArea = useWorkArea({
    tabs: [
      {
        id: "schedule",
        title: (!loading && current?.name) || labels.schedules,
        icon: repeat,
        content: loading
          ? createElement(PanelSkeleton, { labels })
          : current
            ? createElement(SchedulePanel, {
                key: current.id,
                schedule: current,
                now,
                skipped,
                skipKey,
                labels,
                onPause: paused => pause(current.id, paused),
                onRunNow: () => runNow(current.id),
                onSkip: at => skip(current.id, at),
              })
            : createElement(
                "div",
                { className: "ui-ags-panel ui-ags-panel--empty" },
                createElement(EmptyState, { bare: true, title: labels.noSchedule, text: labels.noScheduleText }),
              ),
      },
    ],
    defaultTabs: ["schedule"],
  });
  const open = (id: string) => {
    setSelected(id);
    workArea.show("schedule");
    onSelect?.(id);
  };
  const rowButtons = () => [...(listRef.current?.querySelectorAll(".ui-ags-row__main") ?? [])];
  const moveFocus = (step: number) => {
    const buttons = rowButtons();
    if (!buttons.length) return;
    const activeElement = document.activeElement;
    const at = activeElement ? buttons.indexOf(activeElement) : -1;
    const next = at < 0
      ? (buttons.find(button => (button as HTMLElement).dataset.id === selected) ?? buttons[0])
      : buttons[Math.min(buttons.length - 1, Math.max(0, at + step))];
    (next as HTMLElement | undefined)?.focus();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
    const target = document.activeElement;
    if ((target && target !== document.body && !root.current?.contains(target)) || isEditableTarget(target)) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "j" || key === "k") {
      event.preventDefault();
      moveFocus(key === "j" ? 1 : -1);
    }
  };
  const keyRef = useRef(handleKeyDown);
  keyRef.current = handleKeyDown;
  useEffect(() => {
    const listener = (event: KeyboardEvent) => keyRef.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  const onListKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(event.key === "ArrowDown" ? 1 : -1);
    }
  };
  const activeCount = all.filter(schedule => !schedule.paused).length;
  return createElement(
    AppScreen,
    {
      active: "Schedules",
      nav: NAV_TABS,
      groups: NAV_GROUPS,
      workspace,
      workspaceMeta: "Pro · Personal",
      workArea,
      panelTitle: "Schedule",
      panelWidth: { default: 380, min: 300, max: 520 },
      onNavigate,
      className,
    },
    createElement(
      "div",
      { ref: root, className: "ui-ags" },
      createElement(
        "header",
        { className: "ui-ags-head" },
        createElement("h1", { className: "ui-ags-title" }, labels.schedules),
        !loading && createElement("span", { className: "ui-ags-num ui-ags-faint" }, `${activeCount} / ${all.length}`),
      ),
      createElement(
        "div",
        { className: "ui-ags-scroll" },
        createElement(
          "div",
          { className: "ui-ags-page" },
          loading
            ? createElement(SchedulesSkeleton, { labels })
            : all.length === 0
              ? createElement(EmptyState, {
                  icon: calendar,
                  title: labels.empty,
                  text: labels.emptyText,
                  action: createElement(
                    "button",
                    { type: "button", className: "ui-ags-btn", onClick: () => onNavigate?.("Thread") },
                    createElement(Icon, { icon: message, size: 14 }),
                    labels.emptyAction,
                  ),
                })
              : createElement(
                  Fragment,
                  null,
                  createElement(ScheduleLine, { schedules: all, now, skipped, skipKey, labels, onOpen: open }),
                  createElement(
                    "section",
                    { className: "ui-ags-section", "aria-labelledby": "ui-ags-list-h" },
                    createElement("h2", { id: "ui-ags-list-h", className: "ui-ags-label" }, labels.schedules),
                    createElement(
                      "ul",
                      { ref: listRef, className: "ui-ags-rows", onKeyDown: onListKeyDown },
                      sorted.map(schedule =>
                        createElement(ScheduleRow, {
                          key: schedule.id,
                          schedule,
                          next: nextRunOf(schedule),
                          now,
                          labels,
                          selected: schedule.id === selected,
                          onOpen: () => open(schedule.id),
                          onPause: paused => pause(schedule.id, paused),
                        }),
                      ),
                    ),
                  ),
                ),
        ),
      ),
      createElement("p", { className: "ui-ags-sr", role: "status", "aria-live": "polite" }, live),
    ),
  );
}

export default function AgentSchedulesDemo() {
  const [schedules] = useState(makeSchedules);
  return createElement(AgentSchedules, { schedules });
}
