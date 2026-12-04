"use client";

/* Agent / Inbox — copied from affectui.com/screens/inbox.
 * One self-contained file: the affectUI workbench shell (sidebar + resizable
 * task panel), the shared work-area tabs with artifact viewers (document,
 * sheet, folder, code, image, new tab) and the inbox itself, with all sample
 * data, behaviour and animation timing from the original. No react/jsx-runtime. */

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
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      focusable="false"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {icon.map(([tag, attrs], i) =>
        createElement(tag, { key: i, ...(stroke ? { ...attrs, strokeWidth: stroke } : attrs) }),
      )}
    </svg>
  );
}
// Hugeicons geometry, copied from the affectUI icon chunks (24x24, stroke 1.5).
const decisionIcon = [
  ["path", { d: "M21 8.5V6.6C21 4.90294 21 4.05442 20.4728 3.52721C19.9456 3 19.0971 3 17.4 3H15.5M20 4L14.5 9.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 8.5V6.6C3 4.90294 3 4.05442 3.52721 3.52721C4.05442 3 4.90294 3 6.6 3H8.5M4 4L9.65686 9.65686C10.813 10.813 11.391 11.391 11.6955 12.1261C12 12.8612 12 13.6787 12 15.3137V21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const pickIcon = [
  ["path", { d: "M20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M21.5 12L2.5 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M12 2.5L12 21.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
];
const message = [
  ["path", { d: "M8.5 14.5H15.5M8.5 9.5H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const inbox = [
  ["path", { d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const brain = [
  ["path", { d: "M4.22222 21.9948V18.4451C4.22222 17.1737 3.88927 16.5128 3.23482 15.4078C2.4503 14.0833 2 12.5375 2 10.8866C2 5.97866 5.97969 2 10.8889 2C15.7981 2 19.7778 5.97866 19.7778 10.8866C19.7778 11.4663 19.7778 11.7562 19.802 11.9187C19.8598 12.3072 20.0411 12.6414 20.2194 12.9873L22 16.4407L20.6006 17.1402C20.195 17.3429 19.9923 17.4443 19.851 17.6314C19.7097 17.8184 19.67 18.0296 19.5904 18.4519L19.5826 18.4931C19.4004 19.4606 19.1993 20.5286 18.6329 21.2024C18.4329 21.4403 18.1853 21.6336 17.9059 21.7699C17.4447 21.9948 16.8777 21.9948 15.7437 21.9948C15.219 21.9948 14.6928 22.0069 14.1682 21.9942C12.9247 21.9639 12 20.9184 12 19.7044", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.388 10.5315C13.9617 10.5315 13.5729 10.3702 13.2784 10.1048M14.388 10.5315C14.388 11.6774 13.7241 12.7658 12.4461 12.7658C11.1681 12.7658 10.5043 13.8541 10.5043 15M14.388 10.5315C16.5373 10.5315 16.5373 7.18017 14.388 7.18017C14.1927 7.18017 14.0053 7.21403 13.8312 7.27624C13.9362 4.77819 10.3349 4.1 9.51923 6.44018M10.5043 8.29729C10.5043 7.52323 10.1133 6.8411 9.51923 6.44018M9.51923 6.44018C7.66742 5.19034 5.19883 7.4331 6.37324 9.43277C4.40226 9.72827 4.61299 12.7658 6.6205 12.7658C7.18344 12.7658 7.68111 12.4844 7.98234 12.0538", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const tick = [
  ["path", { d: "M5 14L8.5 17.5L19 6.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const checkCircle = [
  ["path", { d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M8 12.5L10.5 15L16 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const undo = [
  ["path", { d: "M11 6H15.5C17.9853 6 20 8.01472 20 10.5C20 12.9853 17.9853 15 15.5 15H4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M6.99998 12C6.99998 12 4.00001 14.2095 4 15C3.99999 15.7906 7 18 7 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const plus = [
  ["path", { d: "M12 4V20M20 12H4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const search = [
  ["path", { d: "M17 17L21 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const task = [
  ["path", { d: "M14.4961 2.00027H9.49609C8.66767 2.00027 7.99609 2.67185 7.99609 3.50027C7.99609 4.3287 8.66767 5.00027 9.49609 5.00027H14.4961C15.3245 5.00027 15.9961 4.3287 15.9961 3.50027C15.9961 2.67185 15.3245 2.00027 14.4961 2.00027Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M7.99609 15.0003H11.4247M7.99609 11.0003H15.9961", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const settings = [
  ["path", { d: "M15.5 12C15.5 13.933 13.933 15.5 12 15.5C10.067 15.5 8.5 13.933 8.5 12C8.5 10.067 10.067 8.5 12 8.5C13.933 8.5 15.5 10.067 15.5 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M21.011 14.0965C21.5329 13.9558 21.7939 13.8854 21.8969 13.7508C22 13.6163 22 13.3998 22 12.9669V11.0332C22 10.6003 22 10.3838 21.8969 10.2493C21.7938 10.1147 21.5329 10.0443 21.011 9.90358C19.0606 9.37759 17.8399 7.33851 18.3433 5.40087C18.4817 4.86799 18.5509 4.60156 18.4848 4.44529C18.4187 4.28902 18.2291 4.18134 17.8497 3.96596L16.125 2.98673C15.7528 2.77539 15.5667 2.66972 15.3997 2.69222C15.2326 2.71472 15.0442 2.90273 14.6672 3.27873C13.208 4.73448 10.7936 4.73442 9.33434 3.27864C8.95743 2.90263 8.76898 2.71463 8.60193 2.69212C8.43489 2.66962 8.24877 2.77529 7.87653 2.98663L6.15184 3.96587C5.77253 4.18123 5.58287 4.28891 5.51678 4.44515C5.45068 4.6014 5.51987 4.86787 5.65825 5.4008C6.16137 7.3385 4.93972 9.37763 2.98902 9.9036C2.46712 10.0443 2.20617 10.1147 2.10308 10.2492C2 10.3838 2 10.6003 2 11.0332V12.9669C2 13.3998 2 13.6163 2.10308 13.7508C2.20615 13.8854 2.46711 13.9558 2.98902 14.0965C4.9394 14.6225 6.16008 16.6616 5.65672 18.5992C5.51829 19.1321 5.44907 19.3985 5.51516 19.5548C5.58126 19.7111 5.77092 19.8188 6.15025 20.0341L7.87495 21.0134C8.24721 21.2247 8.43334 21.3304 8.6004 21.3079C8.76746 21.2854 8.95588 21.0973 9.33271 20.7213C10.7927 19.2644 13.2088 19.2643 14.6689 20.7212C15.0457 21.0973 15.2341 21.2853 15.4012 21.3078C15.5682 21.3303 15.7544 21.2246 16.1266 21.0133L17.8513 20.034C18.2307 19.8187 18.4204 19.711 18.4864 19.5547C18.5525 19.3984 18.4833 19.132 18.3448 18.5991C17.8412 16.6616 19.0609 14.6226 21.011 14.0965Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
];
const arrowLeft = [
  ["path", { d: "M5.5 12.002H19", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M10.9999 18.002C10.9999 18.002 4.99998 13.583 4.99997 12.0019C4.99996 10.4208 11 6.00195 11 6.00195", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const chevron = [
  ["path", { d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const arrowUpRight = [
  ["path", { d: "M9 6.65032C9 6.65032 15.9383 6.10759 16.9154 7.08463C17.8924 8.06167 17.3496 15 17.3496 15M16.5 7.5L6.5 17.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const trash = [
  ["path", { d: "M19.5 5.5L18.8803 15.5251C18.7219 18.0864 18.6428 19.3671 18.0008 20.2879C17.6833 20.7431 17.2747 21.1273 16.8007 21.416C15.8421 22 14.559 22 11.9927 22C9.42312 22 8.1383 22 7.17905 21.4149C6.7048 21.1257 6.296 20.7408 5.97868 20.2848C5.33688 19.3626 5.25945 18.0801 5.10461 15.5152L4.5 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M3 5.5H21M16.0557 5.5L15.3731 4.09173C14.9196 3.15626 14.6928 2.68852 14.3017 2.39681C14.215 2.3321 14.1231 2.27454 14.027 2.2247C13.5939 2 13.0741 2 12.0345 2C10.9688 2 10.436 2 9.99568 2.23412C9.8981 2.28601 9.80498 2.3459 9.71729 2.41317C9.32164 2.7167 9.10063 3.20155 8.65861 4.17126L8.05292 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M9.5 16.5L9.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M14.5 16.5L14.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
];
const file = [
  ["path", { d: "M8 17H16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M8 13H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const sort = [
  ["path", { d: "M7 21H16.9999C19.3569 21 20.5354 21 21.2677 20.2678C21.9999 19.5355 21.9999 18.357 21.9999 16C21.9999 13.643 21.9999 12.4645 21.2677 11.7322C20.5354 11 19.3569 11 16.9999 11H7C4.64302 11 3.46453 11 2.7323 11.7322C2.00007 12.4644 2.00005 13.6429 2 15.9999C1.99995 18.357 1.99993 19.5355 2.73217 20.2677C3.4644 21 4.64294 21 7 21Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M4 11C4.00005 9.59977 4.00008 8.89966 4.27263 8.36485C4.5123 7.89455 4.89469 7.51218 5.365 7.27253C5.89981 7 6.59993 7 8.00015 7H16C17.4001 7 18.1002 7 18.635 7.27248C19.1054 7.51217 19.4878 7.89462 19.7275 8.36502C20 8.8998 20 9.59987 20 11", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M6 7C6.00004 5.5998 6.00006 4.89969 6.27259 4.3649C6.51227 3.89457 6.89467 3.51218 7.36501 3.27252C7.89981 3 8.59991 3 10.0001 3H14C15.4001 3 16.1002 3 16.635 3.27248C17.1054 3.51217 17.4878 3.89462 17.7275 4.36502C18 4.8998 18 5.59987 18 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M16 15L15.7 15.4C15.1111 16.1851 14.8167 16.5777 14.3944 16.7889C13.9721 17 13.4814 17 12.5 17H11.5C10.5186 17 10.0279 17 9.60557 16.7889C9.18328 16.5777 8.88885 16.1851 8.3 15.4L8 15", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const italic = [
  ["path", { d: "M8 5.5L20 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M8 12.5L20 12.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M8 19.5L20 19.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M4.375 5.5H4.25M4.5 5.5C4.5 5.63807 4.38807 5.75 4.25 5.75C4.11193 5.75 4 5.63807 4 5.5C4 5.36193 4.11193 5.25 4.25 5.25C4.38807 5.25 4.5 5.36193 4.5 5.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M4.375 12.5H4.25M4.5 12.5C4.5 12.6381 4.38807 12.75 4.25 12.75C4.11193 12.75 4 12.6381 4 12.5C4 12.3619 4.11193 12.25 4.25 12.25C4.38807 12.25 4.5 12.3619 4.5 12.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M4.375 19.5H4.25M4.5 19.5C4.5 19.6381 4.38807 19.75 4.25 19.75C4.11193 19.75 4 19.6381 4 19.5C4 19.3619 4.11193 19.25 4.25 19.25C4.38807 19.25 4.5 19.3619 4.5 19.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const viewIcon = [
  ["path", { d: "M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
];
const close = [
  ["path", { d: "M18 6L6.00081 17.9992M17.9992 18L6 6.00085", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const help = [
  ["circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M9.5 9.5C9.5 8.11929 10.6193 7 12 7C13.3807 7 14.5 8.11929 14.5 9.5C14.5 10.3569 14.0689 11.1131 13.4117 11.5636C12.7283 12.0319 12 12.6716 12 13.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const panel = [
  ["path", { d: "M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z", stroke: "currentColor", strokeWidth: "1.5" }] as const,
  ["path", { d: "M9.5 3L9.5 21", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["path", { d: "M5 7H6M5 10H6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
/* ---------------------------------------------------------------- types -- */

export type WireBlock = { x: number; y: number; w: number; h: number; r?: number; tone: "mid" | "soft" | "ink" };
export type InboxKind = "decision" | "pick" | "approval" | "question";
export type InboxAnswer = "approve" | "decline" | { option?: string; text?: string };
export type InboxOption = { id: string; title: string; summary?: string; recommended?: boolean; pros?: string[]; cons?: string[]; wireframe?: WireBlock[]; preview?: ReactNode };
export type InboxItem = {
  id: string;
  kind: InboxKind;
  question: string;
  context?: string;
  task: string;
  at: number;
  unread?: boolean;
  options?: InboxOption[];
  facts?: { label: string; value: string }[];
  suggestions?: string[];
  done?: { answer: InboxAnswer; at: number; label?: string; outcome?: string[]; artifacts?: string[] };
};
export type InboxTaskInfo = {
  goal?: string;
  project?: string;
  status?: "running" | "done" | "paused";
  started?: string;
  steps?: { label: string; done?: boolean }[];
  artifacts?: string[];
};
export type InboxArtifactDoc = { title: string; paragraphs?: string[]; bullets?: string[] };
export type InboxArtifactFile = string | { name: string; size?: number | string; modified?: number; kind?: string; files?: InboxArtifactFile[] };
export type InboxArtifact = {
  updated?: string;
  doc?: InboxArtifactDoc;
  table?: string[][];
  sheet?: { widths?: number[]; styles?: Record<string, { bold?: boolean; format?: string }> };
  code?: string;
  image?: WireBlock[];
  files?: InboxArtifactFile[];
};
export type InboxSource = { id: string; title: string; source?: string; mark?: string; artifact?: string };
export type InboxLabels = {
  inbox: string; open: string; done: string; send: string; later: string; approve: string; decline: string;
  reopen: string; back: string; recommended: string; reply: string; answer: string; sent: string; caughtUp: string;
  tasks: string; approval: string; running?: (n: number) => string;
};
export type InboxScreenProps = {
  workspace?: string;
  items?: InboxItem[];
  running?: number;
  defaultTab?: "open" | "done";
  defaultSelected?: string;
  onDecide?: (id: string, answer: InboxAnswer) => void;
  onLater?: (id: string) => void;
  onReopen?: (id: string) => void;
  onSelect?: (id: string | null) => void;
  tasks?: Record<string, InboxTaskInfo>;
  artifacts?: Record<string, InboxArtifact>;
  defaultOpenArtifacts?: { task: string; name: string }[];
  onOpenArtifact?: (name: string, task?: string) => void;
  onArtifactChange?: (name: string, artifact: InboxArtifact) => void;
  suggested?: InboxSource[];
  labels?: Partial<InboxLabels>;
  loading?: boolean;
  empty?: boolean;
  onNavigate?: (label: string) => void;
  className?: string;
};

/* ----------------------------------------------------------------- data -- */

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() : "";
};

const minutesAgo = (m: number) => Date.now() - m * 60_000;

const WIRE = {
  illustration: [
    { x: 48, y: 16, w: 24, h: 20, r: 5, tone: "mid" },
    { x: 34, y: 44, w: 52, h: 4, tone: "mid" },
    { x: 42, y: 52, w: 36, h: 3, tone: "soft" },
    { x: 50, y: 61, w: 20, h: 7, r: 3, tone: "ink" },
  ],
  checklist: [
    { x: 12, y: 12, w: 44, h: 5, tone: "mid" },
    { x: 12, y: 22, w: 96, h: 3, r: 1.5, tone: "soft" },
    { x: 12, y: 22, w: 32, h: 3, r: 1.5, tone: "ink" },
    { x: 12, y: 34, w: 8, h: 8, r: 4, tone: "ink" },
    { x: 26, y: 36, w: 54, h: 4, tone: "mid" },
    { x: 12, y: 48, w: 8, h: 8, r: 4, tone: "soft" },
    { x: 26, y: 50, w: 46, h: 4, tone: "soft" },
    { x: 12, y: 62, w: 8, h: 8, r: 4, tone: "soft" },
    { x: 26, y: 64, w: 38, h: 4, tone: "soft" },
  ],
  sample: [
    { x: 14, y: 46, w: 10, h: 22, tone: "soft" },
    { x: 30, y: 36, w: 10, h: 32, tone: "soft" },
    { x: 46, y: 50, w: 10, h: 18, tone: "soft" },
    { x: 62, y: 28, w: 10, h: 40, tone: "soft" },
    { x: 78, y: 40, w: 10, h: 28, tone: "soft" },
    { x: 94, y: 22, w: 10, h: 46, tone: "soft" },
    { x: 34, y: 12, w: 52, h: 12, r: 6, tone: "ink" },
  ],
  bars: [
    { x: 14, y: 40, w: 12, h: 28, tone: "mid" },
    { x: 34, y: 28, w: 12, h: 40, tone: "mid" },
    { x: 54, y: 46, w: 12, h: 22, tone: "mid" },
    { x: 74, y: 20, w: 12, h: 48, tone: "ink" },
    { x: 94, y: 34, w: 12, h: 34, tone: "mid" },
  ],
  line: [
    { x: 12, y: 54, w: 24, h: 3, tone: "mid" },
    { x: 34, y: 44, w: 26, h: 3, tone: "mid" },
    { x: 58, y: 48, w: 24, h: 3, tone: "mid" },
    { x: 80, y: 26, w: 28, h: 3, tone: "ink" },
  ],
} satisfies Record<string, WireBlock[]>;

const ITEMS: InboxItem[] = [
  {
    id: "queue", kind: "decision",
    question: "Which queue should the ingest service use?",
    context: "Events arrive in bursts of up to 20k a minute. The service needs retries, and a way to replay a day of events after a bad deploy.",
    task: "Ingest pipeline", at: minutesAgo(4), unread: true,
    options: [
      { id: "kafka", title: "Kafka", summary: "A durable log – replay is built in", recommended: true, pros: ["Replays any day after a bad deploy", "Takes the bursts with room to spare"], cons: ["One more cluster to run", "Overkill below a thousand events a minute"] },
      { id: "sqs", title: "SQS", summary: "Managed, nothing to operate", pros: ["No servers, pay per message", "Retries and dead letters built in"], cons: ["No replay – a message is gone once read", "Ordering only in FIFO queues"] },
      { id: "pg", title: "Postgres queue", summary: "Use the database you already have", pros: ["Nothing new to deploy", "Jobs and data in one transaction"], cons: ["Won't keep up with the bursts", "Replay means writing it yourself"] },
    ],
  },
  {
    id: "empty-state", kind: "pick",
    question: "Which empty state for the dashboard?",
    context: "New accounts land on an empty dashboard until their first sync finishes, about ten minutes.",
    task: "Client dashboard", at: minutesAgo(18), unread: true,
    options: [
      { id: "illustration", title: "Illustration", wireframe: WIRE.illustration },
      { id: "checklist", title: "Setup checklist", wireframe: WIRE.checklist },
      { id: "sample", title: "Sample data", wireframe: WIRE.sample },
    ],
  },
  {
    id: "weekly", kind: "approval",
    question: "Send the weekly update to Northwind?",
    context: "Drafted from this week's merged work and the two open questions. It goes out from your address.",
    task: "Weekly update", at: minutesAgo(42), unread: true,
    facts: [
      { label: "To", value: "Dana Reyes, Northwind" },
      { label: "Subject", value: "Week 45: ingest is live, dashboard in review" },
      { label: "Body", value: "Ingest runs on staging and took Tuesday's spike without losing an event…" },
    ],
  },
  {
    id: "tone", kind: "question",
    question: "What tone should the launch post have?",
    context: "The post announces the client portal on Thursday. The draft is ready apart from its voice.",
    task: "Launch post", at: minutesAgo(64),
    suggestions: ["Calm and factual", "Warm, a little playful", "Short, for developers"],
  },
  {
    id: "api-v1", kind: "decision",
    question: "Keep the old API until March or drop it now?",
    context: "Two clients still call v1, about 4% of traffic. Keeping it means every fix lands twice.",
    task: "API migration", at: minutesAgo(190),
    options: [
      { id: "keep", title: "Keep it until March", summary: "Clients move at their own pace", pros: ["No rushed migrations for the two clients", "Time to ship a migration guide"], cons: ["Every fix lands in two versions", "Three more months of v1 tests"] },
      { id: "drop", title: "Drop it now", summary: "One codebase from next week", pros: ["Half the surface to maintain", "The new auth applies everywhere"], cons: ["Two clients have to move this week"] },
    ],
  },
  {
    id: "summaries", kind: "decision",
    question: "Which model should summarise support tickets?",
    task: "Support triage", at: minutesAgo(1560),
    options: [
      { id: "small", title: "The small model", summary: "With a weekly eval", pros: ["A tenth of the cost per ticket", "Fast enough to run on every ticket"] },
      { id: "large", title: "The large model", summary: "Better on long threads" },
    ],
    done: { answer: { option: "small" }, at: minutesAgo(1500), outcome: ["Runs on 2 of 5 support queues", "First weekly eval: 94% match a human summary"], artifacts: ["triage-eval.csv"] },
  },
  {
    id: "auth-merge", kind: "approval",
    question: "Merge the auth refactor before the demo?",
    task: "Auth refactor", at: minutesAgo(1800),
    facts: [
      { label: "Branch", value: "auth-refactor → main" },
      { label: "Change", value: "41 files, all checks green" },
    ],
    done: { answer: "approve", at: minutesAgo(1740), outcome: ["Merged into main", "Deployed to staging before the demo"], artifacts: ["auth-refactor.md"] },
  },
  {
    id: "usage-chart", kind: "pick",
    question: "Which chart for the usage page?",
    task: "Client dashboard", at: minutesAgo(3000),
    options: [
      { id: "bars", title: "Bars", summary: "One bar per day, easy to compare", wireframe: WIRE.bars },
      { id: "line", title: "Line", wireframe: WIRE.line },
    ],
    done: { answer: { option: "bars" }, at: minutesAgo(2940), outcome: ["Usage page shipped with daily bars", "Northwind's team opened it 31 times this week"], artifacts: ["usage-page.png", "screens"] },
  },
];

const TASKS: Record<string, InboxTaskInfo> = {
  "Ingest pipeline": {
    goal: "Take in Northwind's order events and keep a day of them to replay after a bad deploy.",
    project: "Northwind", status: "running", started: "Mon, Nov 3",
    steps: [
      { label: "Draft the event schema", done: true },
      { label: "Load test at 20k a minute", done: true },
      { label: "Pick a queue" },
      { label: "Deploy to staging" },
    ],
    artifacts: ["ingest-design.md", "load-test-results.csv", "event-schema.json", "staging"],
  },
  "Client dashboard": {
    goal: "A usage dashboard Northwind's team opens every morning.",
    project: "Northwind", status: "running", started: "Tue, Oct 28",
    steps: [{ label: "Usage page", done: true }, { label: "Empty state" }, { label: "Alerts page" }],
    artifacts: ["dashboard-spec.md", "usage-sample.csv", "screens"],
  },
  "Weekly update": {
    goal: "Tell Northwind what shipped this week and what needs their answer.",
    project: "Northwind", status: "running", started: "Today",
    steps: [{ label: "Collect merged work", done: true }, { label: "Draft the email", done: true }, { label: "Send it" }],
    artifacts: ["weekly-update-week-45.md"],
  },
  "Launch post": {
    goal: "Announce the open-source release of the eval kit.",
    project: "Evalkit", status: "running", started: "Wed, Nov 5",
    steps: [{ label: "Outline", done: true }, { label: "Pick the tone" }, { label: "First draft" }, { label: "Schedule" }],
    artifacts: ["launch-outline.md", "benchmarks.csv"],
  },
  "API migration": {
    goal: "Move every client from the v1 API to v2 without breaking a running integration.",
    project: "Platform", status: "running", started: "Mon, Oct 20",
    steps: [{ label: "Ship v2", done: true }, { label: "Move our own apps", done: true }, { label: "Decide on the v1 end date" }, { label: "Write to the clients" }],
    artifacts: ["migration-plan.md", "v1-traffic.csv"],
  },
  "Support triage": {
    goal: "Sort and summarise incoming support tickets before anyone reads them.",
    project: "Platform", status: "running", started: "Thu, Oct 30",
    steps: [{ label: "Pick a model", done: true }, { label: "Weekly eval", done: true }, { label: "Roll out to all queues" }],
    artifacts: ["triage-eval.csv", "prompts"],
  },
  "Auth refactor": {
    goal: "One sign-in flow for web and mobile before the demo.",
    project: "Platform", status: "done", started: "Fri, Oct 24",
    steps: [{ label: "Refactor", done: true }, { label: "Merge", done: true }],
    artifacts: ["auth-refactor.md"],
  },
};

const OPEN_ARTIFACTS = [
  { task: "Ingest pipeline", name: "ingest-design.md" },
  { task: "Ingest pipeline", name: "load-test-results.csv" },
];

const ARTIFACTS: Record<string, InboxArtifact> = {
  "ingest-design.md": {
    updated: "Updated 2h ago",
    doc: {
      title: "Ingest service – design",
      paragraphs: ["Order events come in from three shops. The service takes them in, checks them against the schema and hands them to the pipeline."],
      bullets: ["Bursts up to 20k events a minute", "Retries with backoff, then a dead letter", "A day of events kept for replays"],
    },
  },
  "load-test-results.csv": {
    updated: "Updated yesterday",
    table: [
      ["Events / min", "p50", "p95", "p99", "Errors", "Retries", "CPU", "Memory"],
      ["5,000", "21 ms", "38 ms", "61 ms", "0", "0", "18%", "1.1 GB"],
      ["10,000", "27 ms", "52 ms", "88 ms", "0", "3", "31%", "1.4 GB"],
      ["20,000", "41 ms", "96 ms", "180 ms", "0.02%", "41", "58%", "2.0 GB"],
      ["30,000", "160 ms", "410 ms", "1,240 ms", "1.8%", "1,912", "94%", "3.6 GB"],
    ],
  },
  "event-schema.json": {
    updated: "Updated Mon",
    code: `{
  "id": "evt_…",
  "type": "order.created",
  "shop": "northwind-eu",
  "at": "2026-11-06T09:41:00Z",
  "total": { "amount": 129.0, "currency": "EUR" }
}`,
  },
  staging: {
    updated: "8 items",
    files: [
      { name: "fixtures", modified: minutesAgo(1620), files: [
        { name: "orders-sample.csv", size: 2140, modified: minutesAgo(1620) },
        { name: "refund-event.json", size: 412, modified: minutesAgo(1800) },
      ] },
      { name: "deploy.yaml", size: 1284, modified: minutesAgo(64) },
      { name: "docker-compose.yaml", size: 906, modified: minutesAgo(180) },
      { name: "smoke-test.md", size: 2918, modified: minutesAgo(71) },
      { name: "rollout-plan.md", size: 4120, modified: minutesAgo(3000) },
      { name: "canary-metrics.csv", size: 8960, modified: minutesAgo(120) },
      { name: "secrets.example.env", size: 356, modified: minutesAgo(1560) },
      { name: "architecture.png", size: 184300, modified: minutesAgo(5880) },
    ],
  },
  "deploy.yaml": {
    updated: "Updated 1h ago",
    code: `service: ingest
image: northwind/ingest:1.8.2
replicas: 3
resources:
  cpu: "1"
  memory: 2Gi
queue:
  kind: kafka
  topic: orders.v1
  partitions: 12
rollout:
  strategy: canary
  steps: [10, 50, 100]
  pause: 10m`,
  },
  "docker-compose.yaml": {
    updated: "Updated 3h ago",
    code: `services:
  ingest:
    build: .
    env_file: secrets.env
    ports: ["8080:8080"]
    depends_on: [kafka]
  kafka:
    image: bitnami/kafka:3.7
    ports: ["9092:9092"]`,
  },
  "smoke-test.md": {
    updated: "Updated 1h ago",
    doc: {
      title: "Smoke test – staging",
      paragraphs: ["Run after every deploy to staging, before the canary takes real traffic. Takes about four minutes."],
      bullets: ["[x] Health check answers 200", "[x] One order event goes through end to end", "[ ] A malformed event lands in the dead letter", "[ ] Replay of the last hour works"],
    },
  },
  "rollout-plan.md": {
    updated: "Updated 2 days ago",
    doc: {
      title: "Rollout plan",
      paragraphs: ["Staging first, then 10% of production for an hour, then half, then everything. Each step waits for the error rate to stay under 0.1%."],
      bullets: ["Owner on call: Priya", "Roll back with one command", "Tell Northwind before the 50% step"],
    },
  },
  "canary-metrics.csv": {
    updated: "Updated 2h ago",
    table: [
      ["Step", "Traffic", "p95", "Errors", "Events / min"],
      ["1", "10%", "44 ms", "0.01%", "2,100"],
      ["2", "50%", "61 ms", "0.03%", "10,400"],
      ["3", "100%", "92 ms", "0.04%", "20,800"],
      ["Total", "", "=AVERAGE(C2:C4)", "=MAX(D2:D4)", "=SUM(E2:E4)"],
    ],
  },
  "secrets.example.env": {
    updated: "Updated yesterday",
    code: `# Copy to secrets.env – never commit the real one
KAFKA_BROKERS=localhost:9092
KAFKA_USER=ingest
KAFKA_PASSWORD=change-me
NORTHWIND_API_KEY=nw_test_xxxxxxxx
DEAD_LETTER_TOPIC=orders.dlq`,
  },
  "architecture.png": { updated: "4 days ago", image: WIRE.line },
  "orders-sample.csv": {
    updated: "Updated yesterday",
    table: [
      ["Order", "Shop", "Total", "Currency"],
      ["ord_1042", "northwind-eu", "129.00", "EUR"],
      ["ord_1043", "northwind-us", "54.90", "USD"],
      ["ord_1044", "northwind-eu", "312.40", "EUR"],
    ],
  },
  "refund-event.json": {
    updated: "Updated yesterday",
    code: `{
  "id": "evt_8f2a",
  "type": "order.refunded",
  "shop": "northwind-eu",
  "order": "ord_1042",
  "amount": { "value": 129.0, "currency": "EUR" }
}`,
  },
  "dashboard-spec.md": {
    updated: "Updated Oct 30",
    doc: {
      title: "Client dashboard",
      paragraphs: ["One page Northwind's team opens every morning: yesterday's usage, what changed, and anything that needs a look."],
      bullets: ["Usage by day", "An empty state for new accounts", "Alerts in one list"],
    },
  },
  "usage-page.png": { updated: "2 days ago", image: WIRE.bars },
  "triage-eval.csv": {
    updated: "Updated yesterday",
    table: [
      ["Queue", "Tickets", "Match"],
      ["Billing", "412", "96%"],
      ["Accounts", "288", "93%"],
      ["Bugs", "175", "91%"],
    ],
  },
  "weekly-update-week-45.md": {
    updated: "Drafted 42m ago",
    doc: {
      title: "Week 45",
      paragraphs: ["Hi Dana – ingest is live on staging and took the load test at 20k events a minute."],
      bullets: ["Dashboard: usage page shipped", "Needs your answer: the v1 end date"],
    },
  },
};

const makeSource = (title: string, source: string): InboxSource => ({ id: title, title, source, mark: initials(title), artifact: title });

const SUGGESTED: InboxSource[] = [
  makeSource("staging", "Ingest pipeline"),
  makeSource("rollout-plan.md", "Ingest pipeline"),
  makeSource("canary-metrics.csv", "Ingest pipeline"),
];

const KIND_META: Record<InboxKind, { label: string; icon: IconDef }> = {
  decision: { label: "Decision", icon: decisionIcon },
  pick: { label: "Pick one", icon: pickIcon },
  approval: { label: "Approval", icon: checkCircle },
  question: { label: "Question", icon: help },
};

const LABELS: InboxLabels = {
  inbox: "Inbox", open: "Open", done: "Done", send: "Send", later: "Later",
  approve: "Approve", decline: "Decline", reopen: "Reopen", back: "Inbox",
  recommended: "Recommended", reply: "Or tell it something else…", answer: "Write your answer…",
  sent: "Sent – it'll take it from here", caughtUp: "You're all caught up",
  tasks: "View tasks", approval: "Approval",
};

const NEW_TAB_TOOLS = [
  { id: "terminal", label: "Terminal", icon: task, shortcut: "⌃`" },
  { id: "browser", label: "Browser", icon: search, shortcut: "⌘⇧B" },
  { id: "notes", label: "Notes", icon: file, shortcut: "⌘⇧N" },
];

const DEFAULT_SOURCES: InboxSource[] = [
  { id: "geo", title: "GEO: Generative Engine Optimization", source: "arxiv.org", mark: "A" },
  { id: "tokens", title: "Design tokens – naming guide", source: "notion.so", mark: "N" },
  { id: "q3", title: "Q3 launch checklist", source: "linear.app", mark: "L" },
];

const numberFormat = new Intl.NumberFormat("en");
const relativeFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });

/* ------------------------------------------------------------- helpers -- */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const compactCount = (n: number) =>
  n < 1000 ? numberFormat.format(n) : n < 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${Math.round(n / 1000)}k`;

const compactTime = (at: number, now: number) => {
  const m = Math.max(0, Math.round((now - at) / 60_000));
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  return d === 1 ? "Yesterday" : `${d}d`;
};

const relativeFormatTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const relativeTime = (at: number, now: number) => {
  const m = Math.max(0, Math.round((now - at) / 60_000));
  if (m < 1) return "just now";
  if (m < 60) return relativeFormatTime.format(-m, "minute");
  const h = Math.round(m / 60);
  return h < 24 ? relativeFormatTime.format(-h, "hour") : relativeFormatTime.format(-Math.round(h / 24), "day");
};

const answerLabel = (item: InboxItem, answer: InboxAnswer): string =>
  answer === "approve"
    ? "Approved"
    : answer === "decline"
      ? "Declined"
      : [
          item.options?.find(option => option.id === answer.option)?.title,
          answer.text ? `“${answer.text}”` : "",
        ]
          .filter(Boolean)
          .join(" – ") || "Answered";

const defaultAnswer = (item: InboxItem) => ({ option: item.options?.find(option => option.recommended)?.id, text: "" });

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

function useToast(): [ReactNode, (text: string) => void] {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const node = toast ? (
    <div key={toast.id} className="ui-as-toast" role="status">
      <Icon icon={tick} size={14} />
      <span className="ui-as-toast__text">{toast.text}</span>
    </div>
  ) : null;
  return [node, (text: string) => setToast({ id: Date.now(), text })];
}

/* ------------------------------------------- primitives: skeleton / empty -- */

function Skeleton({ width = "100%", height = 12, radius, className }: { width?: number | string; height?: number; radius?: number | string; className?: string }) {
  return <span className={["ui-sklc", className].filter(Boolean).join(" ")} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

function SkelLine({ h, w, small }: { h: number; w: number | string; small?: boolean }) {
  return (
    <span className="ui-ib-skel-line" style={{ height: h }}>
      <Skeleton width={w} height={small ? 8 : 10} />
    </span>
  );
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

/* ------------------------------------------------------- file type meta -- */

const SHEET_EXTS = ["csv", "xls", "xlsx", "ods", "tsv"];
const IMAGE_EXTS = ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"];
const CODE_EXTS = ["json", "yaml", "yml", "js", "ts", "tsx", "jsx", "py", "sh", "toml", "sql", "css", "html"];

const extOf = (name: string) => (name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "");

function DocGlyph({ type = "doc" }: { type?: string }) {
  return (
    <svg className="ui-asw-glyph" data-type={type} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3.3 1h3.9L10 3.8v6.4c0 .72-.58 1.3-1.3 1.3H3.3c-.72 0-1.3-.58-1.3-1.3V2.3C2 1.58 2.58 1 3.3 1Z" fill="currentColor" opacity="0.45" />
      <path d="M7.2 1v1.8c0 .55.45 1 1 1H10Z" fill="currentColor" />
      <path d="M4 6.6h4M4 8.6h2.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

function SheetGlyph() {
  return (
    <svg className="ui-asw-glyph" data-type="sheet" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3.3 1h3.9L10 3.8v6.4c0 .72-.58 1.3-1.3 1.3H3.3c-.72 0-1.3-.58-1.3-1.3V2.3C2 1.58 2.58 1 3.3 1Z" fill="currentColor" opacity="0.45" />
      <path d="M7.2 1v1.8c0 .55.45 1 1 1H10Z" fill="currentColor" />
      <rect x="3.4" y="5.6" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
      <rect x="6.3" y="5.6" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
      <rect x="3.4" y="7.8" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
      <rect x="6.3" y="7.8" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
    </svg>
  );
}

function FolderGlyph() {
  return (
    <svg className="ui-asw-glyph" data-type="folder" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M1.4 3.1c0-.72.58-1.3 1.3-1.3h1.72c.38 0 .73.19.94.5l.6.9h3.34c.72 0 1.3.58 1.3 1.3V6H1.4Z" fill="currentColor" />
      <path d="M1 6.95C.86 6.3 1.36 5.7 2.02 5.7h7.96c.66 0 1.16.6 1.02 1.25l-.5 2.4a1.3 1.3 0 0 1-1.27 1.05H2.77A1.3 1.3 0 0 1 1.5 9.35Z" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function fileGlyph(name: string) {
  const ext = extOf(name);
  if (!ext) return <FolderGlyph />;
  if (SHEET_EXTS.includes(ext)) return <SheetGlyph />;
  if (IMAGE_EXTS.includes(ext)) return <DocGlyph type="image" />;
  if (CODE_EXTS.includes(ext)) return <DocGlyph type="code" />;
  return <DocGlyph />;
}

const KIND_LABELS: Record<string, string> = {
  md: "Markdown", csv: "CSV", tsv: "TSV", xlsx: "Spreadsheet", json: "JSON", yaml: "YAML", yml: "YAML",
  env: "Environment", png: "PNG image", jpg: "JPEG image", svg: "SVG image", pdf: "PDF",
  ts: "TypeScript", js: "JavaScript", txt: "Plain text",
};
const kindOf = (file: InboxArtifactFile) =>
  typeof file === "object" && file.kind ? file.kind : extOf(typeof file === "string" ? file : file.name)
    ? KIND_LABELS[extOf(typeof file === "string" ? file : file.name)] ?? `${extOf(typeof file === "string" ? file : file.name).toUpperCase()} file`
    : "Folder";
const isFolder = (file: InboxArtifactFile) =>
  (typeof file === "object" && (file.kind === "Folder" || !!file.files)) || !extOf(typeof file === "string" ? file : file.name);

const sizeOf = (file: InboxArtifactFile) => {
  if (typeof file === "object") {
    if (typeof file.size === "string") return file.size;
    if (typeof file.size !== "number") return "--";
    const size = file.size;
    if (size < 1e3) return `${size} bytes`;
    const [value, unit] = size < 1e6 ? [size / 1e3, "KB"] : size < 1e9 ? [size / 1e6, "MB"] : [size / 1e9, "GB"];
    return `${value < 10 ? value.toFixed(1).replace(/\.0$/, "") : Math.round(value)} ${unit}`;
  }
  return "--";
};

const timeFormats = {
  clock: new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
  short: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }),
  full: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }),
};
const fileDate = (at: number | undefined, now: number, compact = false) => {
  if (at === undefined) return "--";
  const date = new Date(at);
  if (Number.isNaN(+date)) return String(at);
  const dayAt = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((dayAt(new Date(now)) - dayAt(date)) / 86_400_000);
  if (days === 0) return compact ? timeFormats.clock.format(date) : `Today, ${timeFormats.clock.format(date)}`;
  if (days === 1) return compact ? "Yesterday" : `Yesterday, ${timeFormats.clock.format(date)}`;
  return date.getFullYear() === new Date(now).getFullYear() ? timeFormats.short.format(date) : timeFormats.full.format(date);
};

function truncateName(name: string, at = 30) {
  if (name.length <= at) return name;
  const keep = Math.min(12, Math.floor(at / 2.5));
  return `${name.slice(0, at - keep - 1).trimEnd()}…${name.slice(-keep)}`;
}

/* --------------------------------------------------------- wireframe svg -- */

function Wireframe({ blocks }: { blocks?: WireBlock[] }) {
  return (
    <svg className="ui-asw-wire" viewBox="0 0 120 80" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect className="ui-asw-wire__frame" x="0.5" y="0.5" width="119" height="79" rx="6" />
      {(blocks ?? []).map((block, i) => (
        <rect key={i} className="ui-asw-wire__block" data-tone={block.tone ?? "soft"} x={block.x} y={block.y} width={block.w} height={block.h} rx={block.r ?? 2} />
      ))}
    </svg>
  );
}

/* --------------------------------------------------- shared work area tabs -- */

type WorkTab = { key: string; page?: string; artifact?: string; from?: string };
type WorkTabConfig = { id?: string; title?: string; icon?: IconDef; label?: string; count?: number; content?: ReactNode; artifact?: string; from?: string };
type WorkAreaState = {
  uid: string;
  loading: boolean;
  tabs: WorkTab[];
  active: string | null;
  reveal: number;
  page: (id: string) => WorkTabConfig | undefined;
  newTab: { sources?: InboxSource[]; onOpen?: (id: string) => void } | false;
  select: (key: string) => void;
  close: (key: string) => void;
  reset: () => void;
  openNew: () => string;
  openIn: (key: string, artifact: string, from?: string) => void;
  edited: (artifact: string) => boolean;
  memo: (artifact: string) => unknown;
  setMemo: (artifact: string, memo: unknown) => void;
  change: (artifact: string, value: unknown) => void;
  seed: (artifact: string, value: unknown) => void;
};
type WorkArea = {
  open: (artifact: string, from?: string) => void;
  show: (pageId: string) => void;
  openNew: () => void;
  artifact: (name: string) => InboxArtifact | undefined;
  state: WorkAreaState;
};

const tabId = (tab: { id?: string; artifact?: string }): string | undefined => (tab.artifact === undefined ? tab.id : (tab.id ?? tab.artifact));

function useWorkArea({
  tabs = [],
  defaultTabs,
  initialTabs,
  artifacts = {},
  onOpenArtifact,
  onArtifactChange,
  newTab = {},
  loading = false,
}: {
  tabs?: WorkTabConfig[];
  defaultTabs?: string[];
  initialTabs?: string[];
  artifacts?: Record<string, InboxArtifact>;
  onOpenArtifact?: (artifact: string, from?: string) => void;
  onArtifactChange?: (artifact: string, value: InboxArtifact) => void;
  newTab?: { sources?: InboxSource[]; onOpen?: (id: string) => void } | false;
  loading?: boolean;
}): WorkArea {
  const uid = useId().replace(/:/g, "");
  const counter = useRef(0);
  const initialWorkTabs = (useInitial = false) =>
    ((useInitial ? initialTabs : undefined) ?? defaultTabs ?? (tabs.length ? tabs.map(tabId) : ["new"])).flatMap(id => {
      if (id === "new") return newTab === false ? [] : [{ key: `n:${++counter.current}` }];
      const tab = tabs.find(tab => tabId(tab) === id);
      if (!tab) return [];
      if (!("artifact" in tab)) return [{ key: `p:${tab.id}`, page: tab.id }];
      return [{ key: `a:${tab.artifact}`, artifact: tab.artifact, from: tab.from }];
    });
  const [workTabs, setWorkTabs] = useState<{ tabs: WorkTab[]; active: string | null }>(() => {
    // Initial tab keys use an "n0:" prefix so they can never collide with the
    // "n:" keys that openNew() mints later; this keeps the initializer ref-free.
    const start = ((initialTabs ?? defaultTabs ?? (tabs.length ? tabs.map(tabId) : ["new"])) as string[]).flatMap(id => {
      if (id === "new") return newTab === false ? [] : [{ key: `n0:${id}` }];
      const tab = tabs.find(tab => tabId(tab) === id);
      if (!tab) return [];
      if (!("artifact" in tab) || tab.artifact === undefined) return [{ key: `p:${tab.id}`, page: tab.id }];
      return [{ key: `a:${tab.artifact}`, artifact: tab.artifact, from: tab.from }];
    });
    return { tabs: start, active: start[0]?.key ?? null };
  });
  const [reveal, bumpReveal] = useState(0);
  const [edits, setEdits] = useState<Record<string, unknown>>({});
  const [memos, setMemos] = useState<Record<string, unknown>>({});
  const [seeds, setSeeds] = useState<Record<string, unknown>>({});
  const artifact = (name: string) => (edits[name] ?? seeds[name] ?? artifacts[name]) as InboxArtifact | undefined;
  const open = (name: string, from?: string) => {
    onOpenArtifact?.(name, from);
    const key = `a:${name}`;
    setWorkTabs(state => {
      const list = state.tabs.length ? state.tabs : initialWorkTabs();
      return {
        tabs: list.some(tab => tab.key === key) ? list : [...list, { key, artifact: name, from }],
        active: key,
      };
    });
    bumpReveal(n => n + 1);
  };
  const show = (pageId: string) => {
    const key = `p:${pageId}`;
    setWorkTabs(state => ({
      tabs: state.tabs.some(tab => tab.key === key) ? state.tabs : [...state.tabs, { key, page: pageId }],
      active: key,
    }));
    bumpReveal(n => n + 1);
  };
  const openNewTab = () => {
    const key = `n:${++counter.current}`;
    setWorkTabs(state => ({ tabs: [...state.tabs, { key }], active: key }));
    bumpReveal(n => n + 1);
    return key;
  };
  return {
    open,
    show,
    openNew: () => void openNewTab(),
    artifact,
    state: {
      uid,
      loading,
      tabs: workTabs.tabs,
      active: workTabs.tabs.some(tab => tab.key === workTabs.active) ? workTabs.active : (workTabs.tabs[0]?.key ?? null),
      reveal,
      page: (id: string) => tabs.find(tab => tab.artifact === undefined && tab.id === id) as WorkTabConfig | undefined,
      newTab,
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
          const start = initialWorkTabs();
          return { tabs: start, active: start[0]?.key ?? null };
        }),
      openNew: openNewTab,
      openIn: (key, name, from) => {
        onOpenArtifact?.(name, from);
        const next = `a:${name}`;
        setWorkTabs(state =>
          state.tabs.some(tab => tab.key === next)
            ? { tabs: state.tabs.filter(tab => tab.key !== key), active: next }
            : { tabs: state.tabs.map(tab => (tab.key === key ? { key: next, artifact: name, from } : tab)), active: next },
        );
      },
      edited: name => name in edits,
      memo: name => memos[name],
      setMemo: (name, memo) => setMemos(state => ({ ...state, [name]: memo })),
      change: (name, value) => {
        setEdits(state => ({ ...state, [name]: value }));
        onArtifactChange?.(name, value as InboxArtifact);
      },
      seed: (name, value) => setSeeds(state => (state[name] || edits[name] || artifacts[name] ? state : { ...state, [name]: value })),
    },
  };
}

const isWorkArea = (value: unknown): value is WorkArea => !!value && typeof value === "object" && "state" in (value as object) && "open" in (value as object);

function tabMeta(state: WorkAreaState, tab: WorkTab): { title: string; label?: ReactNode; glyph: ReactNode; count?: number } {
  if (tab.artifact !== undefined) {
    if (state.loading)
      return {
        title: "Loading",
        label: <Skeleton width={72} height={8} />,
        glyph: <Skeleton width={14} height={14} radius={4} />,
      };
    return { title: tab.artifact, glyph: <Icon icon={file} size={14} /> };
  }
  if (tab.page !== undefined) {
    const page = state.page(tab.page);
    return { title: page?.title ?? tab.page, label: page?.label, glyph: <Icon icon={page?.icon ?? panel} size={14} />, count: page?.count };
  }
  return { title: "New tab", glyph: <Icon icon={plus} size={14} /> };
}

/* --------------------------------------------------------- doc viewer -- */

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch);

function docHtml(doc: InboxArtifactDoc) {
  if (doc.paragraphs && "html" in doc && typeof (doc as { html?: string }).html === "string") return (doc as { html?: string }).html as string;
  const bullets = doc.bullets ?? [];
  const checklist = bullets.length > 0 && bullets.every(b => /^\[( |x)\] /i.test(b));
  const list = bullets.length
    ? checklist
      ? `<ul data-check>${bullets.map(b => `<li${/^\[x\]/i.test(b) ? " data-done" : ""}>${escapeHtml(b.slice(4))}</li>`).join("")}</ul>`
      : `<ul>${bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
    : "";
  return [`<h1>${escapeHtml(doc.title)}</h1>`, ...(doc.paragraphs ?? []).map(p => `<p>${escapeHtml(p)}</p>`), list].join("");
}

const BLOCK_STYLES = [
  { id: "p", label: "Text" },
  { id: "h1", label: "Heading 1" },
  { id: "h2", label: "Heading 2" },
  { id: "h3", label: "Heading 3" },
  { id: "blockquote", label: "Quote" },
];

function DocView({ name, doc, edited, onChange }: { name: string; doc: InboxArtifactDoc; edited: boolean; onChange: (html: string) => void }) {
  const editor = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [fmt, setFmt] = useState({ block: "p", bold: false, italic: false, underline: false, code: false, link: false, ul: false, ol: false, check: false });
  const [counts, setCounts] = useState({ words: 0, chars: 0 });
  const [linkPop, setLinkPop] = useState<{ url: string; had: boolean } | null>(null);
  const [blockMenu, setBlockMenu] = useState(false);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const recount = () => {
    const text = editor.current?.innerText ?? "";
    setCounts({ words: (text.match(/\S+/g) ?? []).length, chars: text.replace(/\n/g, "").length });
  };
  useLayoutEffect(() => {
    // SAFETY: the HTML here is built by docHtml(), which escapeHtml()s every
    // interpolated string; the only other source is this editor's own output.
    const html = (edited && (doc as { html?: string }).html) || docHtml(doc);
    const range = document.createRange();
    range.selectNodeContents(document.body);
    editor.current?.replaceChildren(range.createContextualFragment(html));
    recount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const update = () => {
      const node = editor.current;
      const selection = window.getSelection();
      if (!node || !selection?.rangeCount || !node.contains(selection.anchorNode)) return;
      savedRange.current = selection.getRangeAt(0).cloneRange();
      const inBlock = (selector: string) => {
        const anchor = selection.anchorNode;
        const found = (anchor instanceof Element ? anchor : anchor?.parentElement)?.closest(selector) ?? null;
        return found && node.contains(found) && found !== node ? (found as HTMLElement) : null;
      };
      const list = inBlock("ul, ol");
      setFmt({
        block: inBlock("h1, h2, h3, blockquote")?.tagName.toLowerCase() ?? "p",
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        code: !!inBlock("code"),
        link: !!inBlock("a"),
        ul: list?.tagName === "UL" && !list.hasAttribute("data-check"),
        ol: list?.tagName === "OL",
        check: !!list?.hasAttribute("data-check"),
      });
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);
  const restoreFocus = () => {
    const node = editor.current;
    if (!node) return;
    const selection = window.getSelection();
    if (document.activeElement === node && selection?.rangeCount && node.contains(selection.anchorNode)) return;
    node.focus({ preventScroll: true });
    const saved = savedRange.current;
    if (saved && node.contains(saved.startContainer) && selection) {
      selection.removeAllRanges();
      selection.addRange(saved);
    }
  };
  const apply = (command: string, value?: string) => {
    restoreFocus();
    document.execCommand(command, false, value);
    recount();
    onChangeRef.current(editor.current?.innerHTML ?? "");
    document.dispatchEvent(new Event("selectionchange"));
  };
  const setBlock = (id: string) => {
    restoreFocus();
    document.execCommand("formatBlock", false, `<${fmt.block === id && id !== "p" ? "p" : id}>`);
    recount();
    onChangeRef.current(editor.current?.innerHTML ?? "");
    document.dispatchEvent(new Event("selectionchange"));
  };
  const openLink = () => setLinkPop(fmt.link ? { url: (editor.current?.querySelector(":hover a") as HTMLAnchorElement | null)?.getAttribute("href") ?? "", had: fmt.link } : { url: "", had: false });
  const applyLink = (raw: string) => {
    const url = raw.trim();
    setLinkPop(null);
    restoreFocus();
    const selection = window.getSelection();
    if (!url) return apply("unlink");
    const href = /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url) ? url : `https://${url}`;
    if (selection?.isCollapsed) apply("insertHTML", `<a href="${escapeHtml(href)}">${escapeHtml(url)}</a>`);
    else apply("createLink", href);
  };
  const blockStyle = BLOCK_STYLES.find(style => style.id === fmt.block) ?? BLOCK_STYLES[0];
  return (
    <div className="ui-asw-dc">
      <div className="ui-asw-dc__tools" role="toolbar" aria-label="Formatting">
        <span className="ui-asw-tb__group">
          <button type="button" className="ui-asw-tool" aria-label="Undo" title="Undo" onClick={() => apply("undo")}>
            <Icon icon={undo} size={16} />
          </button>
          <button type="button" className="ui-asw-tool" aria-label="Redo" title="Redo" onClick={() => apply("redo")}>
            <Icon icon={undo} size={16} flip />
          </button>
        </span>
        <span className="ui-asw-tb__group">
          <span className="ui-as-anchor">
            <button type="button" className="ui-asw-tool ui-asw-tool--menu" aria-label={`Block style: ${blockStyle.label}`} aria-haspopup="menu" aria-expanded={blockMenu} onClick={() => setBlockMenu(open => !open)}>
              <Icon icon={textIcon} size={16} />
              <span className="ui-asw-tool__text">{blockStyle.label}</span>
              <Icon icon={chevron} size={12} />
            </button>
            {blockMenu && (
              <div className="ui-as-popover ui-as-menu" role="menu" onMouseLeave={() => setBlockMenu(false)}>
                <div className="ui-as-menu__list">
                  {BLOCK_STYLES.map(style => (
                    <button key={style.id} type="button" role="menuitemradio" aria-checked={fmt.block === style.id} tabIndex={-1} className="ui-as-menu__item" onClick={() => { setBlockMenu(false); setBlock(style.id); }}>
                      <span className="ui-as-menu__label"><span className="ui-as-menu__text">{style.label}</span></span>
                      {fmt.block === style.id && <Icon icon={tick} size={14} />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </span>
        </span>
        <span className="ui-asw-tb__group">
          <button type="button" className="ui-asw-tool" aria-label="Bold" aria-pressed={fmt.bold || undefined} title="Bold" onClick={() => apply("bold")}>
            <Icon icon={boldIcon} size={16} />
          </button>
          <button type="button" className="ui-asw-tool" aria-label="Italic" aria-pressed={fmt.italic || undefined} title="Italic" onClick={() => apply("italic")}>
            <Icon icon={italic} size={16} />
          </button>
          <button type="button" className="ui-asw-tool" aria-label="Underline" aria-pressed={fmt.underline || undefined} title="Underline" onClick={() => apply("underline")}>
            <Icon icon={underlineIcon} size={16} />
          </button>
          <span className="ui-as-anchor">
            <button type="button" className="ui-asw-tool" aria-label="Link" aria-pressed={fmt.link || undefined} title="Link" onClick={() => (linkPop ? setLinkPop(null) : openLink())}>
              <Icon icon={linkIcon} size={16} />
            </button>
            {linkPop && (
              <div className="ui-as-popover ui-asw-linkpop">
                <form onSubmit={event => { event.preventDefault(); applyLink(new FormData(event.currentTarget).get("url")?.toString() ?? ""); }}>
                  <input name="url" type="text" inputMode="url" autoFocus defaultValue={linkPop.url} placeholder="Paste or type a link" aria-label="Link address" spellCheck={false} />
                  {linkPop.had && (
                    <button type="button" className="ui-asw-btn ui-asw-btn--quiet" onClick={() => applyLink("")}>Remove</button>
                  )}
                  <button type="submit" className="ui-asw-btn">Apply</button>
                </form>
              </div>
            )}
          </span>
        </span>
        <span className="ui-asw-dc__counts">
          {numberFormat.format(counts.words)} {counts.words === 1 ? "word" : "words"}
        </span>
      </div>
      <div
        ref={editor}
        className="ui-asw-art__doc"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={`${name}, document`}
        spellCheck={false}
        onInput={() => { recount(); onChangeRef.current(editor.current?.innerHTML ?? ""); }}
      />
    </div>
  );
}

/* -------------------------------------------------------- sheet viewer -- */

const ROW_HEADER_W = 30;
const DEFAULT_COL_W = 76;
const numberValue = (raw: string) => {
  const match = /^\s*([+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|[+-]?\.\d+)\s*(%?)\s*([A-Za-zµ/]{0,4})\s*$/.exec(raw);
  if (!match) return null;
  const value = parseFloat(match[1].replace(/,/g, ""));
  return match[2] ? value / 100 : value;
};
const isPlainNumber = (raw: string) => { const m = /^\s*([+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|[+-]?\.\d+)\s*(%?)\s*([A-Za-zµ/]{0,4})\s*$/.exec(raw); return !!m && !m[3]; };
const cellName = (col: number) => { let name = ""; for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name; return name; };
const cellRef = (row: number, col: number) => `${cellName(col)}${row + 1}`;
const normalize = (sel: { r: number; c: number; r2: number; c2: number }) => ({
  r1: Math.min(sel.r, sel.r2), r2: Math.max(sel.r, sel.r2),
  c1: Math.min(sel.c, sel.c2), c2: Math.max(sel.c, sel.c2),
});

const SHEET_FORMATS: Record<string, Intl.NumberFormat> = {
  general: new Intl.NumberFormat("en", { maximumFractionDigits: 10 }),
  number: new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  percent: new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 }),
  currency: new Intl.NumberFormat("en", { style: "currency", currency: "USD" }),
};

function buildSheet(table: string[][], meta?: { widths?: number[]; styles?: Record<string, { bold?: boolean; format?: string }> }) {
  const cols = Math.max(1, ...table.map(row => row.length));
  const data = table.map(row => Array.from({ length: cols }, (_, i) => row[i] ?? ""));
  return {
    data,
    style: data.map((row, r) => row.map((_, c) => meta?.styles?.[`${r}:${c}`])),
    widths: meta?.widths ?? ([] as number[]),
  };
}

function SheetView({ name, table, meta, memo, onMemo, onChange }: {
  name: string;
  table: string[][];
  meta?: { widths?: number[]; styles?: Record<string, { bold?: boolean; format?: string }> };
  memo?: unknown;
  onMemo: (memo: unknown) => void;
  onChange: (table: string[][], meta: { widths?: number[]; styles?: Record<string, { bold?: boolean; format?: string }> }) => void;
}) {
  const grid = useRef<HTMLTableElement>(null);
  const cellInput = useRef<HTMLInputElement>(null);
  const formulaInput = useRef<HTMLInputElement>(null);
  const initial = useMemo(() => buildSheet(table, meta), []); // eslint-disable-line react-hooks/exhaustive-deps -- snapshot of the artifact at mount
  const [model, setModel] = useState(initial);
  const [sel, setSel] = useState(() => ((memo as { sel?: { r: number; c: number; r2: number; c2: number } } | undefined)?.sel ?? { r: 1, c: 0, r2: 1, c2: 0 }));
  const [editing, setEditing] = useState<{ r: number; c: number; text: string; from: "cell" | "bar" } | null>(null);
  const editingRef = useRef(editing);
  const [status, setStatus] = useState("");
  const selRef = useRef(sel);
  useEffect(() => {
    editingRef.current = editing;
    selRef.current = sel;
  }, [editing, sel]);
  const rows = model.data.length + 4;
  const cols = (model.data[0]?.length ?? 1) + 2;
  const value = (r: number, c: number) => model.data[r]?.[c] ?? "";
  const style = (r: number, c: number) => model.style[r]?.[c];
  const isBold = (r: number, c: number) => style(r, c)?.bold ?? r === 0;
  const format = (r: number, c: number) => style(r, c)?.format ?? "general";
  const display = (r: number, c: number) => {
    const raw = value(r, c);
    const parsed = numberValue(raw);
    const fmt = format(r, c);
    if (parsed !== null && !raw.startsWith("=") && (fmt === "general" || !isPlainNumber(raw))) return raw;
    if (parsed !== null) return (SHEET_FORMATS[fmt] ?? SHEET_FORMATS.general).format(parsed);
    return raw;
  };
  const width = (c: number) => model.widths[c] ?? DEFAULT_COL_W;
  const announce = (text: string) => { setStatus(""); window.setTimeout(() => setStatus(text), 30); };
  const push = (next: typeof initial, note?: string) => {
    setModel(next);
    let maxR = 0, maxC = 0;
    next.data.forEach((row, r) => row.forEach((cell, c) => { if (cell !== "") { maxR = Math.max(maxR, r + 1); maxC = Math.max(maxC, c + 1); } }));
    const styles: Record<string, { bold?: boolean; format?: string }> = {};
    next.style.forEach((row, r) => row?.forEach((cell, c) => { if (cell && (cell.bold !== undefined || (cell.format && cell.format !== "general"))) styles[`${r}:${c}`] = cell; }));
    onChange(maxR ? next.data.slice(0, maxR).map(row => row.slice(0, maxC)) : [[""]], { widths: next.widths, styles });
    if (note) announce(note);
  };
  const box = normalize(sel);
  const numeric = () => {
    const cells: number[] = [];
    for (let r = box.r1; r <= Math.min(box.r2, model.data.length - 1); r++)
      for (let c = box.c1; c <= Math.min(box.c2, (model.data[0]?.length ?? 1) - 1); c++) {
        const n = numberValue(value(r, c));
        if (n !== null && !value(r, c).startsWith("=")) cells.push(n);
      }
    return cells;
  };
  const stats = numeric().length ? { sum: numeric().reduce((a, b) => a + b, 0), n: numeric().length } : null;
  const pick = (r: number, c: number) => setSel({ r: clamp(r, 0, rows - 1), c: clamp(c, 0, cols - 1), r2: clamp(r, 0, rows - 1), c2: clamp(c, 0, cols - 1) });
  const extend = (r: number, c: number) => setSel(state => ({ ...state, r2: clamp(r, 0, rows - 1), c2: clamp(c, 0, cols - 1) }));
  const startEdit = (from: "cell" | "bar", text?: string) => setEditing({ r: sel.r, c: sel.c, text: text ?? value(sel.r, sel.c), from });
  useLayoutEffect(() => {
    if (editing?.from !== "cell") return;
    const input = cellInput.current;
    if (input && document.activeElement !== input) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, [editing?.from, editing?.r, editing?.c]);
  const commit = (dr = 0, dc = 0, refocus = true) => {
    const draft = editingRef.current;
    if (!draft) return;
    setEditing(null);
    if (draft.text !== value(draft.r, draft.c))
      push({
        ...model,
        data: model.data.map((row, r) => row.map((cell, c) => (r === draft.r && c === draft.c ? draft.text : cell))),
      }, draft.text.startsWith("=") ? `${cellRef(draft.r, draft.c)}: formulas aren't evaluated in this copy` : undefined);
    if (dr || dc) pick(draft.r + dr, draft.c + dc);
    if (refocus) grid.current?.focus({ preventScroll: true });
  };
  const cancel = () => { setEditing(null); grid.current?.focus({ preventScroll: true }); };
  const onCellKey = (event: ReactKeyboardEvent) => {
    event.stopPropagation();
    const key = event.key;
    if (key === "Enter") { event.preventDefault(); commit(event.shiftKey ? -1 : 1, 0); }
    else if (key === "Tab") { event.preventDefault(); commit(0, event.shiftKey ? -1 : 1); }
    else if (key === "Escape") { event.preventDefault(); cancel(); }
    else if (editingRef.current?.from === "cell" && key.startsWith("Arrow")) {
      event.preventDefault();
      commit(key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0, key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0);
    }
  };
  const onGridKey = (event: ReactKeyboardEvent) => {
    const key = event.key;
    const meta = event.metaKey || event.ctrlKey;
    if (meta && key.toLowerCase() === "a") { event.preventDefault(); setSel({ r: 0, c: 0, r2: rows - 1, c2: cols - 1 }); return; }
    if (meta && key.toLowerCase() === "c") {
      event.preventDefault();
      const lines: string[] = [];
      for (let r = box.r1; r <= box.r2; r++) lines.push(Array.from({ length: box.c2 - box.c1 + 1 }, (_, i) => value(r, box.c1 + i)).join("\t"));
      try { navigator.clipboard?.writeText(lines.join("\n")); } catch { /* clipboard blocked */ }
      announce(lines.length === 1 ? "Copied the cell" : `Copied ${lines.length} rows`);
      return;
    }
    if ((key === "Delete" || key === "Backspace") && !editing) {
      event.preventDefault();
      const cleared = { ...model, data: model.data.map((row, r) => row.map((cell, c) => (r >= box.r1 && r <= box.r2 && c >= box.c1 && c <= box.c2 ? "" : cell))) };
      push(cleared, "Cleared");
      return;
    }
    if (key === "F2") { event.preventDefault(); startEdit("cell"); return; }
    if (key === "Enter" && !editing) { event.preventDefault(); startEdit("cell"); return; }
    if (key === "Escape" && editing) { event.preventDefault(); cancel(); return; }
    if (key.startsWith("Arrow") && !editing) {
      event.preventDefault();
      const dr = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
      const dc = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
      if (event.shiftKey) extend(selRef.current.r2 + dr, selRef.current.c2 + dc);
      else pick(selRef.current.r + dr, selRef.current.c + dc);
      return;
    }
    if (!editing && key.length === 1 && !meta && !event.altKey) { event.preventDefault(); startEdit("cell", key); }
  };
  const toggleBold = () => {
    const next = !isBold(sel.r, sel.c);
    const styles = { ...model.style };
    styles[sel.r] = [...(styles[sel.r] ?? [])];
    styles[sel.r][sel.c] = { ...styles[sel.r][sel.c], bold: next };
    for (let r = box.r1; r <= box.r2; r++) {
      styles[r] = [...(styles[r] ?? [])];
      for (let c = box.c1; c <= box.c2; c++) styles[r][c] = { ...styles[r][c], bold: next };
    }
    push({ ...model, style: styles }, next ? "Bold" : "Not bold");
  };
  const sortBy = (dir: 1 | -1) => {
    const c = box.c1;
    const head = model.data.slice(1);
    head.sort((a, b) => {
      const x = numberValue(a[c] ?? ""), y = numberValue(b[c] ?? "");
      if (x !== null && y !== null) return (x - y) * dir;
      return (a[c] ?? "").localeCompare(b[c] ?? "") * dir;
    });
    push({ ...model, data: [model.data[0], ...head] }, `Sorted by column ${cellName(c)}, ${dir === 1 ? "A to Z" : "Z to A"}`);
  };
  const insertRow = () => {
    const at = box.r1;
    const data = [...model.data.slice(0, at), Array.from({ length: model.data[0]?.length ?? 1 }, () => ""), ...model.data.slice(at)];
    push({ ...model, data }, `Row inserted above ${at + 1}`);
  };
  const insertCol = () => {
    const at = box.c1;
    const data = model.data.map(row => [...row.slice(0, at), "", ...row.slice(at)]);
    push({ ...model, data }, `Column inserted left of ${cellName(at)}`);
  };
  const deleteRow = () => {
    if (model.data.length <= 1) return announce("Keep at least one row");
    const data = model.data.filter((_, r) => r < box.r1 || r > box.r2);
    push({ ...model, data }, `Row ${box.r1 + 1} deleted`);
  };
  const deleteCol = () => {
    if ((model.data[0]?.length ?? 1) <= 1) return announce("Keep at least one column");
    const data = model.data.map(row => row.filter((_, c) => c < box.c1 || c > box.c2));
    push({ ...model, data }, `Column ${cellName(box.c1)} deleted`);
  };
  const resizeCol = (c: number, event: React.PointerEvent) => {
    if (event.button !== 0) return;
    const startX = event.clientX, startW = width(c);
    event.preventDefault();
    const move = (e: PointerEvent) => {
      const next = clamp(Math.round(startW + e.clientX - startX), 40, 400);
      setModel(state => ({ ...state, widths: Object.assign([...state.widths], { [c]: next }) }));
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); onMemo({ sel: selRef.current }); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  return (
    <div className="ui-asw-sh">
      <div className="ui-asw-tb" role="toolbar" aria-label="Sheet">
        <span className="ui-asw-tb__group">
          <button type="button" className="ui-asw-tool" aria-label="Bold" aria-pressed={Boolean(style(sel.r, sel.c)?.bold) || undefined} onClick={toggleBold}><Icon icon={boldIcon} size={16} /></button>
          <button type="button" className="ui-asw-tool" aria-label="Sort ascending" onClick={() => sortBy(1)}><Icon icon={sort} size={16} /></button>
          <button type="button" className="ui-asw-tool" aria-label="Sort descending" onClick={() => sortBy(-1)}><Icon icon={sort} size={16} flip /></button>
        </span>
        <span className="ui-asw-tb__group">
          <button type="button" className="ui-asw-tool" aria-label="Insert row" onClick={insertRow}><Icon icon={plus} size={16} /></button>
          <button type="button" className="ui-asw-tool" aria-label="Insert column" onClick={insertCol}><Icon icon={plus} size={16} flip /></button>
          <button type="button" className="ui-asw-tool" aria-label="Delete row" onClick={deleteRow}><Icon icon={trash} size={16} /></button>
          <button type="button" className="ui-asw-tool" aria-label="Delete column" onClick={deleteCol}><Icon icon={trash} size={16} flip /></button>
        </span>
      </div>
      <div className="ui-asw-sh__bar">
        <input className="ui-asw-sh__ref ui-asw-num" aria-label="Selected cell" value={cellRef(sel.r, sel.c)} readOnly onFocus={event => event.currentTarget.select()} onChange={() => {}} />
        <span className="ui-asw-sh__fx" aria-hidden="true">fx</span>
        <input
          ref={formulaInput}
          className="ui-asw-sh__formula"
          aria-label={`Contents of ${cellRef(sel.r, sel.c)}`}
          value={editing ? editing.text : value(sel.r, sel.c)}
          spellCheck={false}
          onFocus={() => { if (!editingRef.current) startEdit("bar"); }}
          onChange={event => setEditing(state => ({ ...(state ?? { r: sel.r, c: sel.c, from: "bar" as const }), from: "bar" as const, text: event.target.value }))}
          onKeyDown={onCellKey}
          onBlur={() => commit(0, 0, false)}
        />
      </div>
      <div className="ui-asw-sh__wrap">
        <table
          ref={grid}
          className="ui-asw-sh__grid"
          role="grid"
          tabIndex={0}
          aria-label={`${name}, sheet`}
          aria-multiselectable="true"
          aria-rowcount={rows + 1}
          aria-colcount={cols + 1}
          aria-activedescendant={`${name}-${sel.r}-${sel.c}`}
          style={{ width: `max(100%, ${ROW_HEADER_W + Array.from({ length: cols }, (_, c) => width(c)).reduce((a, b) => a + b, 0)}px)` }}
          onKeyDown={onGridKey}
        >
          <colgroup>
            <col style={{ width: ROW_HEADER_W }} />
            {Array.from({ length: cols }, (_, c) => <col key={c} style={{ width: width(c) }} />)}
            <col />
          </colgroup>
          <thead>
            <tr role="row" aria-rowindex={1}>
              <th className="ui-asw-sh__corner" role="columnheader" aria-label="Select all" onPointerDown={event => { if (event.button === 0) setSel({ r: 0, c: 0, r2: rows - 1, c2: cols - 1 }); }} />
              {Array.from({ length: cols }, (_, c) => (
                <th key={c} className="ui-asw-sh__col" role="columnheader" aria-label={`Column ${cellName(c)}`} data-on={(c >= box.c1 && c <= box.c2) || undefined}
                  onPointerDown={event => { if (event.button === 0 && !event.shiftKey) setSel({ r: 0, c, r2: rows - 1, c2: c }); }}
                >
                  {cellName(c)}
                  <span className="ui-asw-sh__resize" aria-hidden="true" onPointerDown={event => resizeCol(c, event)} />
                </th>
              ))}
              <th className="ui-asw-sh__pad" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, r) => (
              <tr key={r} role="row" aria-rowindex={r + 2}>
                <th className="ui-asw-sh__row ui-asw-num" role="rowheader" aria-label={`Row ${r + 1}`} data-on={(r >= box.r1 && r <= box.r2) || undefined}
                  onPointerDown={event => { if (event.button === 0 && !event.shiftKey) setSel({ r, c: 0, r2: r, c2: cols - 1 }); }}
                >
                  {r + 1}
                </th>
                {Array.from({ length: cols }, (_, c) => {
                  const chosen = r >= box.r1 && r <= box.r2 && c >= box.c1 && c <= box.c2;
                  const active = editing && editing.r === r && editing.c === c;
                  return (
                    <td
                      key={c}
                      id={`${name}-${r}-${c}`}
                      role="gridcell"
                      className="ui-asw-sh__cell"
                      aria-selected={chosen}
                      aria-label={`${display(r, c) || "Empty"}, ${cellRef(r, c)}`}
                      data-num={(!Number.isNaN(Number(value(r, c).replace(/,/g, "").replace(/[%\s]/g, ""))) && value(r, c) !== "" && !value(r, c).startsWith("=")) || undefined}
                      data-bold={isBold(r, c) || undefined}
                      onPointerDown={event => { if (event.button === 0) { if (event.shiftKey) extend(r, c); else pick(r, c); } }}
                      onDoubleClick={() => { pick(r, c); startEdit("cell"); }}
                    >
                      {active && editing.from === "cell" ? (
                        <input
                          ref={cellInput}
                          className="ui-asw-sh__input"
                          aria-label={`Edit ${cellRef(r, c)}`}
                          value={editing.text}
                          spellCheck={false}
                          style={{ minWidth: width(c) }}
                          size={Math.max(1, editing.text.length + 2)}
                          onChange={event => setEditing(state => (state ? { ...state, text: event.target.value } : state))}
                          onKeyDown={onCellKey}
                          onBlur={() => commit(0, 0, false)}
                        />
                      ) : active ? editing.text : display(r, c)}
                    </td>
                  );
                })}
                <td className="ui-asw-sh__pad" aria-hidden="true" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ui-asw-sh__status ui-asw-num" aria-hidden={!stats || undefined}>
        {stats && (
          <>
            <span>Sum <b>{relativeFormat.format(stats.sum)}</b></span>
            <span>Average <b>{relativeFormat.format(stats.sum / stats.n)}</b></span>
            <span>Count <b>{numberFormat.format(stats.n)}</b></span>
          </>
        )}
      </div>
      <span className="ui-asw-sr" role="status" aria-live="polite">{status}</span>
    </div>
  );
}

/* ------------------------------------------------------ folder viewer -- */

const listFiles = (file: InboxArtifactFile | undefined): InboxArtifactFile[] | null => {
  if (!file) return null;
  if (typeof file === "string") return null;
  const files = file.files;
  return files ? (files as InboxArtifactFile[]) : null;
};

function FolderView({ name, entries, lookup, onOpen }: { name: string; entries: InboxArtifactFile[]; lookup: (name: string) => InboxArtifact | undefined; onOpen: (name: string) => void }) {
  const [path, setPath] = useState<string[]>([]);
  const [history, setHistory] = useState<{ back: string[][]; fwd: string[][] }>({ back: [], fwd: [] });
  const [layout, setLayout] = useState<"list" | "icons">("list");
  const [sort, setSort] = useState<{ key: "name" | "size" | "modified"; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const anchor = useRef<string | null>(null);
  const [status, setStatus] = useState("");
  const [now] = useState(() => Date.now());
  const filesAt = (trail: string[]): InboxArtifactFile[] | null => {
    let list = entries;
    for (const segment of trail) {
      const file = (list as InboxArtifactFile[]).find(f => (typeof f === "string" ? f : f.name) === segment);
      const next = listFiles(file) ?? (file && typeof file !== "string" ? null : lookup(segment)?.files ? (lookup(segment)!.files as InboxArtifactFile[]) : null);
      if (!next) return null;
      list = next;
    }
    return list;
  };
  const here = filesAt(path) ?? entries;
  const nameOf = (file: InboxArtifactFile) => (typeof file === "string" ? file : file.name);
  const modifiedOf = (file: InboxArtifactFile) => (typeof file === "object" ? file.modified : undefined);
  const visible = (() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? here.filter(file => nameOf(file).toLowerCase().includes(q)) : [...here];
    const byName = (a: InboxArtifactFile, b: InboxArtifactFile) => nameOf(a).localeCompare(nameOf(b), "en", { numeric: true, sensitivity: "base" });
    const cmp = (a: InboxArtifactFile, b: InboxArtifactFile) =>
      sort.key === "size"
          ? ((typeof a === "object" && typeof a.size === "number" ? a.size : -1) - (typeof b === "object" && typeof b.size === "number" ? b.size : -1) || byName(a, b))
          : ((modifiedOf(a) ?? 0) - (modifiedOf(b) ?? 0) || byName(a, b));
    return filtered.sort((a, b) => Number(isFolder(b)) - Number(isFolder(a)) || cmp(a, b) * sort.dir);
  })();
  const names = visible.map(nameOf);
  const go = (trail: string[], mode: "push" | "back" | "fwd" = "push", focus?: string) => {
    if (!filesAt(trail)) return;
    setHistory(state => (mode === "push" ? { back: [...state.back, path], fwd: [] } : mode === "back" ? { back: state.back.slice(0, -1), fwd: [...state.fwd, path] } : { back: [...state.back, path], fwd: state.fwd.slice(0, -1) }));
    setPath(trail);
    setQuery("");
    setChosen(focus ? [focus] : []);
    setCurrent(focus ?? null);
    const n = filesAt(trail)?.length ?? 0;
    announce(`${trail.at(-1) ?? name}, ${n === 1 ? "1 item" : `${n} items`}`);
  };
  const back = () => history.back.length && go(history.back[history.back.length - 1], "back");
  const forward = () => history.fwd.length && go(history.fwd[history.fwd.length - 1], "fwd");
  const openFile = (file: InboxArtifactFile) => {
    const n = nameOf(file);
    if (isFolder(file)) {
      const children = listFiles(file) ?? lookup(n)?.files as InboxArtifactFile[] | undefined ?? null;
      if (children) go([...path, n], "push");
      else announce(`${n} is empty`);
    } else onOpen(n);
  };
  const choose = (n: string, event: { metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean }) => {
    if (event.metaKey || event.ctrlKey) {
      setChosen(state => (state.includes(n) ? state.filter(x => x !== n) : [...state, n]));
      anchor.current = n;
    } else if (event.shiftKey && anchor.current && names.includes(anchor.current)) {
      const from = names.indexOf(anchor.current), to = names.indexOf(n);
      setChosen(names.slice(Math.min(from, to), Math.max(from, to) + 1));
    } else {
      setChosen([n]);
      anchor.current = n;
    }
    setCurrent(n);
  };
  const move = (step: number) => {
    if (!names.length) return;
    const at = current ? names.indexOf(current) : -1;
    const next = names[clamp(at < 0 ? (step > 0 ? 0 : names.length - 1) : at + step, 0, names.length - 1)];
    if (next && next !== current) { setChosen([next]); setCurrent(next); }
  };
  const onKey = (event: ReactKeyboardEvent) => {
    if ((event.target as HTMLElement | null)?.closest("input")) return;
    const key = event.key;
    const meta = event.metaKey || event.ctrlKey;
    if (key === "Enter") { event.preventDefault(); const file = visible.find(f => nameOf(f) === current); if (file) openFile(file); return; }
    if (meta && key === "Backspace") { event.preventDefault(); if (path.length) go(path.slice(0, -1), "push", path[path.length - 1]); return; }
    if (meta && key.toLowerCase() === "a") { event.preventDefault(); setChosen(names); return; }
    if (key === "Escape" && query) { event.preventDefault(); setQuery(""); return; }
    if (key.startsWith("Arrow")) {
      event.preventDefault();
      const step = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : layout === "icons" ? (key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0) : 0;
      if (step) move(step);
      return;
    }
    if (key === "Home" || key === "End") { event.preventDefault(); move(key === "Home" ? -names.length : names.length); }
  };
  const announce = (text: string) => { setStatus(""); window.setTimeout(() => setStatus(text), 30); };
  const crumbs = [name, ...path];
  const showDate = true;
  // Name/Size/Modified sort headers, like the Finder's – click again to flip.
  const sortButton = (key: "name" | "size" | "modified", label: string) => (
    <button type="button" className="ui-asw-fd__sort" data-on={sort.key === key || undefined} aria-label={`${label}${sort.key === key ? `, sorted ${sort.dir === 1 ? "ascending" : "descending"}` : ""} – sort by ${label.toLowerCase()}`}
      onClick={() => setSort(state => (state.key === key ? { key, dir: state.dir === 1 ? -1 : 1 } : { key, dir: 1 }))}>
      {label}
      {sort.key === key && <Icon icon={sort.dir === 1 ? chevron : chevron} size={12} />}
    </button>
  );
  return (
    <div className="ui-asw-fd">
      <div className="ui-asw-fd__tools" role="toolbar" aria-label="Folder">
        <span className="ui-asw-tb__group">
          <button type="button" className="ui-asw-tool" aria-label="Back" title="Back" disabled={!history.back.length || undefined} onClick={back}><Icon icon={arrowLeft} size={16} /></button>
          <button type="button" className="ui-asw-tool" aria-label="Forward" title="Forward" disabled={!history.fwd.length || undefined} onClick={forward}><Icon icon={arrowRight} size={16} /></button>
        </span>
        <span className="ui-asw-fd__crumbs">
          {crumbs.map((crumb, i) => (
            <Fragment key={`${i}-${crumb}`}>
              {i > 0 && <span className="ui-asw-fd__sep" aria-hidden="true"><Icon icon={arrowRight} size={12} /></span>}
              <button type="button" className="ui-asw-fd__crumb" aria-current={i === crumbs.length - 1 ? "location" : undefined} title={crumb} onClick={() => i < crumbs.length - 1 && go(path.slice(0, i), "push", path[i])}>
                {crumb}
              </button>
            </Fragment>
          ))}
        </span>
        <span className="ui-asw-tb__group">
          <button type="button" className="ui-asw-tool" aria-label="As list" aria-pressed={layout === "list" || undefined} onClick={() => setLayout("list")}><Icon icon={viewIcon} size={16} /></button>
          <button type="button" className="ui-asw-tool" aria-label="As icons" aria-pressed={layout === "icons" || undefined} onClick={() => setLayout("icons")}><Icon icon={gridIcon} size={16} /></button>
        </span>
      </div>
      <label className="ui-asw-fd__search">
        <Icon icon={search} size={14} />
        <input type="search" value={query} placeholder={`Search ${crumbs[crumbs.length - 1]}`} aria-label={`Search ${crumbs[crumbs.length - 1]}`} spellCheck={false}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => { if (event.key === "Escape" && query) { event.preventDefault(); setQuery(""); } else if (event.key === "ArrowDown" || event.key === "Enter") { event.preventDefault(); if (!current && names[0]) choose(names[0], {}); } }}
        />
      </label>
      {layout === "list" && (
        <div className="ui-asw-fd__head" data-date={showDate || undefined}>
          {sortButton("name", "Name")}
          {sortButton("size", "Size")}
          {showDate && sortButton("modified", "Modified")}
        </div>
      )}
      <div className="ui-asw-fd__body" onPointerDown={event => { if (event.target === event.currentTarget) { setChosen([]); setCurrent(null); } }}>
        <div
          className={layout === "list" ? "ui-asw-fd__list" : "ui-asw-fd__grid"}
          role="listbox"
          tabIndex={0}
          aria-label={`${crumbs[crumbs.length - 1]}, ${visible.length === 1 ? "1 item" : `${visible.length} items`}`}
          aria-multiselectable="true"
          aria-activedescendant={current && names.includes(current) ? `${name}-${names.indexOf(current)}` : undefined}
          onKeyDown={onKey}
          onFocus={() => { if (!current && names[0]) setCurrent(names[0]); }}
          onPointerDown={event => { if (event.target === event.currentTarget) { setChosen([]); setCurrent(null); } }}
        >
          {visible.map(file => {
            const n = nameOf(file);
            const folder = isFolder(file);
            const inside = folder ? listFiles(file) ?? (lookup(n)?.files as InboxArtifactFile[] | undefined) : undefined;
            return (
              <div
                key={n}
                id={`${name}-${names.indexOf(n)}`}
                role="option"
                aria-selected={chosen.includes(n)}
                aria-label={`${n}, ${kindOf(file)}${folder ? "" : `, ${sizeOf(file)}`}`}
                className={layout === "list" ? "ui-asw-fd__row" : "ui-asw-fd__tile"}
                data-cur={current === n || undefined}
                data-date={showDate || undefined}
                onPointerDown={event => { if (event.button === 0) choose(n, event); }}
                onDoubleClick={() => openFile(file)}
              >
                <span className="ui-asw-fd__name">
                  {fileGlyph(folder ? "" : n)}
                  <span dir="auto" title={n}>{n}</span>
                </span>
                {layout === "list" && <span className="ui-asw-fd__meta">{folder ? (inside ? (inside.length === 1 ? "1 item" : `${inside.length} items`) : "--") : sizeOf(file)}</span>}
                {layout === "list" && showDate && <span className="ui-asw-fd__meta">{fileDate(modifiedOf(file), now)}</span>}
              </div>
            );
          })}
          {visible.length === 0 && <p className="ui-asw-fd__empty">{query ? "Nothing matches the search" : "Empty folder"}</p>}
        </div>
      </div>
      <div className="ui-asw-fd__foot">
        {visible.length === 1 ? "1 item" : `${numberFormat.format(visible.length)} items`}
      </div>
      <span className="ui-asw-sr" role="status" aria-live="polite">{status}</span>
    </div>
  );
}

/* ------------------------------------------------- code / image viewers -- */

function CodeImage({ kind, code, image, name }: { kind: "code" | "image"; code?: string; image?: WireBlock[]; name: string }) {
  return kind === "code" ? (
    <pre className="ui-asw-art__code" tabIndex={0} aria-label={`${name}, code`}>{code}</pre>
  ) : (
    <div className="ui-asw-art__image" tabIndex={0} role="img" aria-label={`${name}, image`}>
      <Wireframe blocks={image ?? []} />
    </div>
  );
}

/* ------------------------------------------------------- new-tab page -- */

function NewTabPage({ sources, onOpen }: { sources?: InboxSource[]; onOpen?: (id: string) => void }) {
  const [address, setAddress] = useState("");
  const list = sources ?? DEFAULT_SOURCES;
  return (
    <div className="ui-asw">
      <label className="ui-asw__address">
        <Icon icon={search} size={14} />
        <input value={address} onChange={event => setAddress(event.target.value)} placeholder="Search or enter URL" aria-label="Search or enter URL" />
      </label>
      <section className="ui-asw__section" aria-label="Tools">
        <h3 className="ui-asw__label">Tools</h3>
        <div className="ui-asw__list">
          {NEW_TAB_TOOLS.map(tool => (
            <div key={tool.id} className="ui-asw__row">
              <button type="button" className="ui-asw__open" onClick={() => onOpen?.(tool.id)}>
                <span className="ui-asw__tile"><Icon icon={tool.icon} size={15} /></span>
                <span className="ui-asw__name" title={tool.label}>{tool.label}</span>
                {tool.shortcut && <kbd className="ui-asw__kbd">{tool.shortcut}</kbd>}
              </button>
              <button type="button" className="ui-asw__more" aria-label={`More for ${tool.label}`}>
                <Icon icon={moreIcon} size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>
      <section className="ui-asw__section" aria-label="Suggested">
        <h3 className="ui-asw__label">Suggested</h3>
        <div className="ui-asw__list">
          {list.map(source => (
            <button key={source.id} type="button" className="ui-asw__row ui-asw__open ui-asw__source" onClick={() => onOpen?.(source.id)}>
              <span className="ui-asw__tile ui-asw__tile--mark">{source.mark ?? initials(source.title).toUpperCase()}</span>
              <span className="ui-asw__text">
                <span className="ui-asw__name" title={source.title}>{source.title}</span>
                <span className="ui-asw__meta" title={source.source}>{source.source}</span>
              </span>
              <span className="ui-asw__go"><Icon icon={arrowUpRight} size={14} /></span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------- panel tabs and panes -- */

function ArtifactSkeleton() {
  return (
    <Loading label="Loading the file" className="ui-as-art-skel">
      <div className="ui-as-art-skel__head" data-skel="">
        <Skeleton width={24} height={24} radius={6} />
        <span className="ui-as-art-skel__name">
          <Skeleton width={132} height={10} />
          <Skeleton width={56} height={8} />
        </span>
      </div>
      <div className="ui-as-art-skel__body" data-skel="">
        {[100, 92, 96, 64, 0, 100, 88, 72].map((w, i) =>
          w ? <Skeleton key={i} width={`${w}%`} height={10} /> : <span key={i} className="ui-as-art-skel__gap" />,
        )}
      </div>
    </Loading>
  );
}

function ArtifactFrame({ file, artifact, edited, lookup, memo, onMemo, onChange, onOpen }: {
  file: { name: string; from?: string };
  artifact: InboxArtifact | undefined;
  edited: boolean;
  lookup: (name: string) => InboxArtifact | undefined;
  memo: unknown;
  onMemo: (memo: unknown) => void;
  onChange: (value: InboxArtifact) => void;
  onOpen: (name: string) => void;
}) {
  const meta = artifact ?? {};
  const source = [file.from, meta.updated].filter(Boolean);
  return (
    <div className="ui-asw-art">
      <header className="ui-asw-art__head">
        <span className="ui-asw-art__glyph" aria-hidden="true">{fileGlyph(file.name)}</span>
        <span className="ui-asw-art__title">
          <b dir="auto" title={file.name}>{file.name}</b>
          {source.length > 0 && (
            <span>
              {source.map((part, i) => (
                <Fragment key={i}>
                  {i > 0 && <i aria-hidden="true"> · </i>}
                  {part}
                </Fragment>
              ))}
            </span>
          )}
        </span>
      </header>
      {meta.doc ? (
        <DocView name={file.name} doc={meta.doc} edited={edited} onChange={html => onChange({ ...meta, doc: { ...meta.doc!, html } } as InboxArtifact)} />
      ) : meta.table ? (
        <SheetView name={file.name} table={meta.table} meta={meta.sheet} memo={memo} onMemo={onMemo} onChange={(table, sheet) => onChange({ ...meta, table, sheet })} />
      ) : meta.code !== undefined ? (
        <CodeImage kind="code" code={meta.code} name={file.name} />
      ) : meta.image ? (
        <CodeImage kind="image" image={meta.image} name={file.name} />
      ) : meta.files ? (
        <FolderView name={file.name} entries={meta.files as InboxArtifactFile[]} lookup={lookup} onOpen={onOpen} />
      ) : (
        <p className="ui-asw-art__none">No preview for this file yet.</p>
      )}
    </div>
  );
}

function FileChips({ names, onOpen }: { names: string[]; onOpen: (name: string) => void }) {
  return (
    <div className="ui-asw-files">
      {names.map(name => (
        <button key={name} type="button" className="ui-asw-file" title={name} onClick={() => onOpen(name)}>
          {fileGlyph(name)}
          <span className="ui-asw-file__name">{truncateName(name)}</span>
        </button>
      ))}
    </div>
  );
}

function WorkPanes({ ws }: { ws: WorkArea }) {
  const state = ws.state;
  const newTab = state.newTab || {};
  return (
    <>
      {state.tabs.map((tab, i) => {
        const active = tab.key === state.active;
        if (tab.page === undefined && !active) return null;
        return (
          <div key={tab.key} className="ui-asw-pane" role="tabpanel" id={`${state.uid}-pane-${i}`} aria-labelledby={`${state.uid}-tab-${i}`} hidden={!active}>
            {tab.page !== undefined
              ? state.page(tab.page)?.content
              : tab.artifact !== undefined && state.loading
                ? <ArtifactSkeleton />
                : tab.artifact === undefined
                  ? (
                    <NewTabPage
                      sources={newTab.sources}
                      onOpen={id => {
                        const source = (newTab.sources ?? DEFAULT_SOURCES).find(s => s.id === id);
                        if (source?.artifact) state.openIn(tab.key, source.artifact, source.source);
                        newTab.onOpen?.(id);
                      }}
                    />
                  )
                  : (
                    <ArtifactFrame
                      key={tab.artifact}
                      file={{ name: tab.artifact, from: tab.from }}
                      artifact={ws.artifact(tab.artifact)}
                      edited={state.edited(tab.artifact)}
                      lookup={ws.artifact}
                      memo={state.memo(tab.artifact)}
                      onMemo={memo => state.setMemo(tab.artifact!, memo)}
                      onChange={value => state.change(tab.artifact!, value)}
                      onOpen={name => ws.open(name, tab.from)}
                    />
                  )}
          </div>
        );
      })}
    </>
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
  return (
    <div className="ui-asw-bar">
      <div ref={scroller} className="ui-asw-ptabs" role="tablist" aria-label={label} data-more={more || undefined}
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
                <Icon icon={close} size={10} stroke={2.2} />
              </button>
            </span>
          );
        })}
      </div>
      {state.newTab !== false && (
        <button type="button" className="ui-asw-ptab-new" aria-label="New tab" title="New tab"
          onClick={event => {
            const key = state.openNew();
            if (event.detail === 0) focusTab(key);
          }}
        >
          <Icon icon={plus} size={14} />
        </button>
      )}
    </div>
  );
}

/* Small glyphs without a dedicated affectUI chunk, drawn in the same style. */
const arrowRight = [
  ["path", { d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const textIcon = [
  ["path", { d: "M5 6V4h14v2M12 4v16M9 20h6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const boldIcon = [
  ["path", { d: "M7 4h6.5a4 4 0 0 1 0 8H7V4ZM7 12h7.5a4 4 0 0 1 0 8H7v-8Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const underlineIcon = [
  ["path", { d: "M6 4v7a6 6 0 0 0 12 0V4M5 20h14", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const linkIcon = [
  ["path", { d: "M9.5 14.5 14.5 9.5M8 11 5.6 13.4a4 4 0 0 0 5.66 5.66L13.5 16.8M16 13l2.4-2.4a4 4 0 0 0-5.66-5.66L10.5 7.2", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const gridIcon = [
  ["rect", { x: "3.5", y: "3.5", width: "7", height: "7", rx: "1.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["rect", { x: "13.5", y: "3.5", width: "7", height: "7", rx: "1.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["rect", { x: "3.5", y: "13.5", width: "7", height: "7", rx: "1.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
  ["rect", { x: "13.5", y: "13.5", width: "7", height: "7", rx: "1.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" }] as const,
];
const moreIcon = [
  ["circle", { cx: "5", cy: "12", r: "1.4", fill: "currentColor" }] as const,
  ["circle", { cx: "12", cy: "12", r: "1.4", fill: "currentColor" }] as const,
  ["circle", { cx: "19", cy: "12", r: "1.4", fill: "currentColor" }] as const,
];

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
    () => (area ? area : workArea ? { state: { tabs: [{ id: "panel", title: panelTitle }], active: "panel", ...emptyStateWork() } } : null),
    [area, workArea, panelTitle],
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
      data-collapsed={false || undefined}
      data-rail={undefined}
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
        <Icon icon={panel} size={16} />
      </button>
      {wsState && (
        <button
          className="ui-as-icon-btn ui-as-panel-open"
          type="button"
          aria-label={`Open ${panelTitle.toLowerCase()}`}
          tabIndex={panelOpen ? -1 : 0}
          onClick={() => setPanelOpen(true)}
        >
          <Icon icon={panel} size={16} />
        </button>
      )}
      <div className="ui-as-scrim" aria-hidden="true" onClick={() => setDrawer(false)} />
      <aside ref={side} className="ui-as-side" inert={(narrow && !drawer) || drawerView === "panel" ? true : undefined}>
        <header className="ui-as-side__head">
          <button type="button" className="ui-as-side__workspace" aria-haspopup="menu" aria-expanded={false} title={`${workspaceName} · ${workspaceMeta ?? ""}`}>
            <span className="ui-as-side__logo">{initials(workspaceName)}</span>
            <span className="ui-as-side__name" title={workspaceName}>{workspaceName}</span>
            <Icon icon={chevron} size={13} />
          </button>
          <span className="ui-as-side__tools">
            <button
              className="ui-as-icon-btn"
              type="button"
              aria-label={narrow ? "Close sidebar" : "Collapse sidebar"}
              onClick={() => (narrow ? setDrawer(false) : setDrawer(false))}
            >
              <Icon icon={panel} size={16} />
            </button>
          </span>
        </header>
        <button className="ui-as-side__search" type="button" aria-keyshortcuts="Meta+K" aria-haspopup="dialog" aria-expanded={false}>
          <Icon icon={search} size={15} />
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
            <Icon icon={chevron} size={13} />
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
              <Icon icon={close} size={16} />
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

function emptyStateWork() {
  return {
    uid: "panel",
    loading: false,
    reveal: 0,
    page: () => undefined,
    newTab: false as const,
    select: () => {},
    close: () => {},
    reset: () => {},
    openNew: () => "n:0",
    openIn: () => {},
    edited: () => false,
    memo: () => undefined,
    setMemo: () => {},
    change: () => {},
    seed: () => {},
  };
}

/* ------------------------------------------------------ inbox: the rows -- */

const SKEL_Q = [212, 176, 236, 160, 196];
const SKEL_META = [96, 120, 84, 108, 92];

function InboxRow({ item, now, selected, tabStop, sending, gone, onPick }: {
  item: InboxItem;
  now: number;
  selected: boolean;
  tabStop: boolean;
  sending: boolean;
  gone: boolean;
  onPick: () => void;
}) {
  const meta = KIND_META[item.kind];
  const when = item.done ? compactTime(item.done.at, now) : compactTime(item.at, now);
  return (
    <div className="ui-ib-row-wrap" data-gone={gone || undefined}>
      <div
        role="option"
        className="ui-ib-row"
        data-id={item.id}
        aria-selected={selected}
        aria-label={`${meta.label}: ${item.question}. ${item.task}, ${item.done ? `answered ${relativeTime(item.done.at, now)}` : relativeTime(item.at, now)}${item.unread ? ", unread" : ""}`}
        tabIndex={tabStop && !gone ? 0 : -1}
        title={item.question}
        data-sending={sending || undefined}
        onClick={onPick}
      >
        <span className="ui-ib-row__glyph" data-kind={sending || item.done ? "done" : item.kind} aria-hidden="true">
          <Icon icon={sending || item.done ? tick : meta.icon} size={16} />
        </span>
        <span className="ui-ib-row__text">
          <span className="ui-ib-row__q" dir="auto">{item.question}</span>
          <span className="ui-ib-row__meta">
            <span className="ui-ib-row__task" dir="auto">{item.task}</span>
            <i aria-hidden="true">·</i>
            <span className="ui-ib-num">{when}</span>
          </span>
        </span>
        <span className="ui-ib-dot" data-on={item.unread || undefined} aria-hidden="true" />
      </div>
    </div>
  );
}

function DecisionOptions({ options, value, recommended, onPick }: { options: NonNullable<InboxItem["options"]>; value?: string; recommended: string; onPick: (id: string) => void }) {
  const ids = options.map(option => option.id);
  return (
    <div className="ui-ib-options" role="radiogroup" aria-label="Options" onKeyDown={event => tablistKeys(event, ids, value ?? "", onPick)}>
      {options.map((option, i) => {
        const checked = value === option.id;
        const lines = [...(option.pros ?? []).slice(0, 2).map(line => ["+", line] as const), ...(option.cons ?? []).slice(0, 2).map(line => ["–", line] as const)];
        return (
          <button key={option.id} type="button" role="radio" className="ui-ib-opt" data-option={option.id} aria-checked={checked} aria-keyshortcuts={i < 9 ? String(i + 1) : undefined} tabIndex={checked || (!value && i === 0) ? 0 : -1} onClick={() => onPick(option.id)}>
            <span className="ui-ib-opt__num ui-ib-num" aria-hidden="true">{i + 1}</span>
            <span className="ui-ib-opt__body">
              <span className="ui-ib-opt__head">
                <span className="ui-ib-opt__title" dir="auto">{option.title}</span>
                {option.recommended && <span className="ui-ib-badge" data-tone="rec">{recommended}</span>}
              </span>
              {option.summary && <span className="ui-ib-opt__sum" dir="auto">{option.summary}</span>}
              {lines.length > 0 && (
                <span className="ui-ib-opt__more" data-open={checked || undefined} aria-hidden={!checked}>
                  <span className="ui-ib-opt__more-in">
                    {lines.map(([sign, line]) => (
                      <span key={sign + line} className="ui-ib-opt__line" data-sign={sign === "+" ? "pro" : "con"}>
                        <b aria-hidden="true">{sign}</b>
                        <span className="ui-ib-sr">{sign === "+" ? "Pro: " : "Con: "}</span>
                        <span dir="auto">{line}</span>
                      </span>
                    ))}
                  </span>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function PickVariants({ options, value, onPick }: { options: NonNullable<InboxItem["options"]>; value?: string; onPick: (id: string) => void }) {
  const ids = options.map(option => option.id);
  return (
    <div className="ui-ib-variants" role="radiogroup" aria-label="Variants" style={{ "--n": options.length } as CSSProperties} onKeyDown={event => tablistKeys(event, ids, value ?? "", onPick)}>
      {options.map((option, i) => (
        <button key={option.id} type="button" role="radio" className="ui-ib-variant" data-option={option.id} aria-checked={value === option.id} aria-keyshortcuts={i < 9 ? String(i + 1) : undefined} tabIndex={value === option.id || (!value && i === 0) ? 0 : -1} onClick={() => onPick(option.id)}>
          <span className="ui-ib-variant__thumb">{option.preview ?? <Wireframe blocks={option.wireframe ?? []} />}</span>
          <span className="ui-ib-variant__label">
            <span className="ui-ib-variant__num ui-ib-num" aria-hidden="true">{i + 1}</span>
            <span className="ui-ib-variant__title" dir="auto">{option.title}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Facts({ facts }: { facts: NonNullable<InboxItem["facts"]> }) {
  return (
    <dl className="ui-ib-facts">
      {facts.map(fact => (
        <div key={fact.label} className="ui-ib-fact">
          <dt>{fact.label}</dt>
          <dd dir="auto" title={fact.value}>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function FreeReply({ inputRef, value, placeholder, suggestions, onChange }: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  placeholder: string;
  suggestions: string[];
  onChange: (text: string) => void;
}) {
  return (
    <div className="ui-ib-free">
      <textarea ref={inputRef} className="ui-ib-reply ui-ib-reply--area" rows={3} value={value} placeholder={placeholder} aria-label="Your answer" aria-keyshortcuts="R" dir="auto" onChange={event => onChange(event.target.value)} />
      {suggestions.length > 0 && (
        <div className="ui-ib-chips" role="group" aria-label="Suggestions">
          {suggestions.slice(0, 3).map(suggestion => (
            <button key={suggestion} type="button" className="ui-ib-chip" aria-pressed={value === suggestion} onClick={() => { onChange(suggestion); inputRef.current?.focus(); }}>
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SendButton({ label, ready, onSend }: { label: string; ready: boolean; onSend: () => void }) {
  return (
    <button type="button" className="ui-ib-btn ui-ib-btn--send" aria-disabled={!ready || undefined} aria-keyshortcuts="Enter" onClick={onSend}>
      <span>{label}</span>
    </button>
  );
}

function SentMark({ className }: { className?: string }) {
  return (
    <svg className={`ui-ib-sent__mark${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle className="ui-ib-sent__ring" cx="12" cy="12" r="10.25" />
      <path className="ui-ib-sent__tick" d="m7.6 12.3 3 3 5.8-6.2" pathLength={1} />
    </svg>
  );
}

function SentState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="ui-ib-sent">
      <SentMark />
      <div className="ui-ib-sent__text">
        <b>{title}</b>
        <span dir="auto">{detail}</span>
      </div>
    </div>
  );
}

function DoneState({ item, now, reopenLabel, onReopen, onOpenArtifact }: {
  item: InboxItem;
  now: number;
  reopenLabel: string;
  onReopen: () => void;
  onOpenArtifact: (name: string) => void;
}) {
  const done = item.done!;
  const answer = done.answer;
  const option = typeof answer === "object" && answer.option ? item.options?.find(o => o.id === answer.option) : undefined;
  const words = typeof answer === "object" ? answer.text : undefined;
  const label = done.label ?? answerLabel(item, answer);
  const outcome = (done.outcome ?? []).slice(0, 3);
  const artifacts = done.artifacts ?? [];
  return (
    <div className="ui-ib-done">
      {item.context && <p className="ui-ib-context ui-ib-context--done" dir="auto">{item.context}</p>}
      <div className="ui-ib-chosen">
        <div className="ui-ib-chosen__row" data-declined={answer === "decline" || undefined}>
          <Icon icon={answer === "decline" ? close : tick} size={16} />
          <span className="ui-ib-chosen__label" dir="auto" title={label}>{label}</span>
          <span className="ui-ib-chosen__when">{relativeTime(done.at, now)}</span>
        </div>
        {(option?.summary || (option?.pros?.length ?? 0) > 0 || (item.kind === "pick" && option?.wireframe) || (item.kind === "approval" && item.facts?.length) || words) && (
          <div className="ui-ib-chosen__body">
            {item.kind === "pick" && option?.wireframe && (
              <span className="ui-ib-chosen__thumb"><Wireframe blocks={option.wireframe} /></span>
            )}
            <div className="ui-ib-chosen__lines">
              {option?.summary && <span className="ui-ib-chosen__sum" dir="auto">{option.summary}</span>}
              {option?.pros?.slice(0, 2).map(pro => (
                <span key={pro} className="ui-ib-opt__line" data-sign="pro">
                  <b aria-hidden="true">+</b>
                  <span dir="auto">{pro}</span>
                </span>
              ))}
              {item.kind === "approval" && item.facts?.map(fact => (
                <span key={fact.label} className="ui-ib-chosen__fact">
                  <span>{fact.label}</span>
                  <span dir="auto" title={fact.value}>{fact.value}</span>
                </span>
              ))}
              {words && <span className="ui-ib-chosen__words" dir="auto">“{words}”</span>}
            </div>
          </div>
        )}
      </div>
      {(outcome.length > 0 || artifacts.length > 0) && (
        <section className="ui-ib-since" aria-label="Since then">
          <h3 className="ui-ib-task__label">Since then</h3>
          {outcome.length > 0 && (
            <ul className="ui-ib-since__list">
              {outcome.map(line => <li key={line} dir="auto">{line}</li>)}
            </ul>
          )}
          {artifacts.length > 0 && <FileChips names={artifacts} onOpen={onOpenArtifact} />}
        </section>
      )}
      <div className="ui-ib-actions ui-ib-actions--start">
        <button type="button" className="ui-ib-btn" onClick={onReopen}>
          <Icon icon={undo} size={16} />
          <span>{reopenLabel}</span>
        </button>
      </div>
    </div>
  );
}

function CaughtUp({ headRef, title, text, action, onAction }: { headRef: React.RefObject<HTMLHeadingElement | null>; title: string; text: string; action: string; onAction: () => void }) {
  return (
    <div className="ui-ib-center">
      <div className="ui-ib-caught">
        <SentMark className="ui-ib-caught__mark" />
        <h2 ref={headRef} className="ui-ib-caught__title" tabIndex={-1}>{title}</h2>
        <p className="ui-ib-caught__text">{text}</p>
        <button type="button" className="ui-ib-btn" onClick={onAction}>
          <Icon icon={task} size={16} />
          <span>{action}</span>
        </button>
      </div>
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const full = 2 * Math.PI * 2;
  return (
    <svg className="ui-ib-ring" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r={2} fill="none" stroke="currentColor" strokeWidth={4} strokeDasharray={`${full * Math.min(1, Math.max(0, value))} ${full}`} transform="rotate(-90 7 7)" />
    </svg>
  );
}

/* ------------------------------------------------- inbox: the task panel -- */

function TaskPanel({ name, info = {}, waiting, decided, now, onOpenDone, onOpenArtifact }: {
  name: string;
  info?: InboxTaskInfo;
  waiting: number;
  decided: InboxItem[];
  now: number;
  onOpenDone: (id: string) => void;
  onOpenArtifact: (name: string) => void;
}) {
  const steps = info.steps ?? [];
  const doneCount = steps.filter(step => step.done).length;
  const current = steps.findIndex(step => !step.done);
  const status = info.status === "done" ? "Done" : info.status === "paused" ? "Paused" : waiting > 0 ? "Waiting on you" : "Running";
  return (
    <div className="ui-ib-task" aria-label={`Task: ${name}`}>
      {info.goal && <p className="ui-ib-task__goal" dir="auto">{info.goal}</p>}
      <dl className="ui-ib-task__props">
        <div>
          <dt>Status</dt>
          <dd>
            {info.status === "done" ? <Icon icon={tick} size={14} /> : <ProgressRing value={steps.length ? doneCount / steps.length : 0} />}
            <span>{status}</span>
            {steps.length > 0 && <span className="ui-ib-num ui-ib-task__faint">{doneCount}/{steps.length}</span>}
          </dd>
        </div>
        {info.project && (
          <div>
            <dt>Project</dt>
            <dd><span dir="auto" title={info.project}>{info.project}</span></dd>
          </div>
        )}
        {info.started && (
          <div>
            <dt>Started</dt>
            <dd><span>{info.started}</span></dd>
          </div>
        )}
      </dl>
      {steps.length > 0 && (
        <section className="ui-ib-task__section" aria-label="Steps">
          <h3 className="ui-ib-task__label">Steps</h3>
          <ol className="ui-ib-steps">
            {steps.map((step, i) => {
              const state = step.done ? "done" : i === current ? (waiting > 0 ? "you" : "now") : "later";
              return (
                <li key={step.label} className="ui-ib-step" data-state={state}>
                  <span className="ui-ib-step__mark" aria-hidden="true">{step.done && <Icon icon={tick} size={10} stroke={2.6} />}</span>
                  <span className="ui-ib-step__label" dir="auto" title={step.label}>{step.label}</span>
                  {state === "you" && <span className="ui-ib-step__note">Needs you</span>}
                  <span className="ui-ib-sr">{state === "done" ? ", done" : state === "you" ? ", waiting on you" : state === "now" ? ", in progress" : ""}</span>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      {(info.artifacts?.length ?? 0) > 0 && (
        <section className="ui-ib-task__section" aria-label="Artifacts">
          <h3 className="ui-ib-task__label">
            Artifacts <span className="ui-ib-num ui-ib-task__faint">{info.artifacts!.length}</span>
          </h3>
          <FileChips names={info.artifacts!} onOpen={onOpenArtifact} />
        </section>
      )}
      {decided.length > 0 && (
        <section className="ui-ib-task__section" aria-label="Decided">
          <h3 className="ui-ib-task__label">Decided</h3>
          <ul className="ui-ib-decided">
            {decided.slice(0, 3).map(item => (
              <li key={item.id}>
                <button type="button" className="ui-ib-decided__row" onClick={() => onOpenDone(item.id)}>
                  <Icon icon={tick} size={14} />
                  <span className="ui-ib-decided__text">
                    <span className="ui-ib-decided__q" dir="auto" title={item.question}>{item.question}</span>
                    <span className="ui-ib-decided__a" dir="auto">{item.done!.label ?? answerLabel(item, item.done!.answer)} · {relativeTime(item.done!.at, now)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------- inbox: loading skeletons -- */

function DetailSkeleton() {
  return (
    <Loading label="Loading the item" className="ui-ib-col">
      <div className="ui-ib-meta" data-skel="">
        <Skeleton width={14} height={14} radius={4} />
        <Skeleton width={136} height={8} />
      </div>
      <div className="ui-ib-q ui-ib-skel-q" data-skel="">
        <Skeleton width="72%" height={16} />
      </div>
      <div className="ui-ib-context ui-ib-skel-context" data-skel="">
        <SkelLine h={22} w="94%" />
        <SkelLine h={22} w="58%" />
      </div>
      <div className="ui-ib-answer">
        <div className="ui-ib-options" data-skel="">
          {[[120, 236], [96, 200], [148, 252]].map(([a, b], i) => (
            <div key={i} className="ui-ib-opt">
              <Skeleton width={20} height={20} radius={5} />
              <span className="ui-ib-opt__body">
                <SkelLine h={20} w={a} />
                <SkelLine h={20} w={b} />
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="ui-ib-foot" data-skel="">
        <Skeleton className="ui-ib-skel-reply" width="auto" height={32} radius={8} />
        <div className="ui-ib-actions">
          <Skeleton width={68} height={28} radius={6} />
          <Skeleton width={64} height={28} radius={6} />
        </div>
      </div>
    </Loading>
  );
}

function TaskSkeleton() {
  return (
    <Loading label="Loading the task" className="ui-ib-task">
      <div className="ui-ib-skel-goal" data-skel="">
        <SkelLine h={20} w="92%" />
        <SkelLine h={20} w="56%" />
      </div>
      <dl className="ui-ib-task__props" data-skel="">
        {["Status", "Project", "Started"].map((label, i) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><Skeleton width={[112, 72, 80][i]} height={10} /></dd>
          </div>
        ))}
      </dl>
      <section className="ui-ib-task__section" data-skel="">
        <h3 className="ui-ib-task__label">Steps</h3>
        <div className="ui-ib-steps">
          {[148, 168, 88, 120].map((w, i) => (
            <div key={i} className="ui-ib-step">
              <Skeleton width={15} height={15} radius="50%" />
              <Skeleton width={w} height={10} />
            </div>
          ))}
        </div>
      </section>
    </Loading>
  );
}

/* -------------------------------------------------------- inbox screen -- */

const SEND_MS = 1100;
const GONE_MS = 1380;
const EMPTY_ITEMS: InboxItem[] = [];
const EMPTY_OPEN: { task: string; name: string }[] = [];

export default function InboxScreen({
  workspace = "Fieldwork",
  items = ITEMS,
  running = 3,
  defaultTab = "open",
  defaultSelected,
  onDecide,
  onLater,
  onReopen,
  onSelect,
  tasks = TASKS,
  artifacts = ARTIFACTS,
  defaultOpenArtifacts = OPEN_ARTIFACTS,
  onOpenArtifact,
  onArtifactChange,
  suggested,
  labels = {},
  loading,
  empty,
  onNavigate,
  className = "",
}: InboxScreenProps) {
  const list = empty ? EMPTY_ITEMS : items;
  const openArtifacts = empty ? EMPTY_OPEN : defaultOpenArtifacts;
  const A = { ...LABELS, ...labels };
  const runningText = labels.running ?? ((n: number) => (n === 1 ? "1 task keeps running in the background" : `${numberFormat.format(n)} tasks keep running in the background`));
  const [all, setAll] = useState(list);
  useEffect(() => {
    const timer = window.setTimeout(() => setAll(list), 0);
    return () => window.clearTimeout(timer);
  }, [list]);
  const initial = defaultSelected ? list.find(item => item.id === defaultSelected) : undefined;
  const [tab, setTab] = useState<"open" | "done">(initial ? (initial.done ? "done" : "open") : defaultTab);
  const [openIds, setOpenIds] = useState<{ open: string | null; done: string | null }>({
    open: initial && !initial.done ? initial.id : null,
    done: initial?.done ? initial.id : null,
  });
  const [drafts, setDrafts] = useState<Record<string, { option?: string; text: string }>>({});
  const [sending, setSending] = useState<{ id: string; label: string } | null>(null);
  const [gone, setGone] = useState<string[]>([]);
  const [narrow, setNarrow] = useState(false);
  const [view, setView] = useState<"list" | "detail">(initial ? "detail" : "list");
  const [now, setNow] = useState(() => Date.now());
  const [live, setLive] = useState("");
  const [toast, setToast] = useToast();
  const root = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const reply = useRef<HTMLInputElement>(null);
  const freeReply = useRef<HTMLTextAreaElement>(null);
  const caughtHead = useRef<HTMLHeadingElement>(null);
  const timeouts = useRef<number[]>([]);
  const focusIntent = useRef<null | "head" | "row" | "empty">(null);
  const wasNarrow = useRef(false);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => () => timeouts.current.forEach(id => window.clearTimeout(id)), []);
  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const measure = () => {
      const next = node.offsetWidth < 640;
      if (next !== wasNarrow.current) {
        wasNarrow.current = next;
        setNarrow(next);
        setView("list");
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const open = useMemo(() => all.filter(item => !item.done && !gone.includes(item.id)), [all, gone]);
  const openAll = useMemo(() => all.filter(item => !item.done), [all]);
  const done = useMemo(() => all.filter(item => item.done).sort((a, b) => b.done!.at - a.done!.at), [all]);
  const visible = tab === "open" ? open : done;
  const listVisible = tab === "open" ? openAll : done;
  const selectedId = sending?.id ?? (visible.some(item => item.id === openIds[tab]) ? openIds[tab] : (open[0]?.id ?? null));
  const current = all.find(item => item.id === selectedId) ?? null;
  const draft = current ? (drafts[current.id] ?? defaultAnswer(current)) : { text: "" };
  const taskName = current?.task ?? "Task";
  const workAreaRef = useRef<WorkArea | null>(null);
  const workArea = useWorkArea({
    tabs: [
      {
        id: "task",
        title: (!loading && current?.task) || "Task",
        icon: task,
        content: loading ? (
          <TaskSkeleton />
        ) : current ? (
          <TaskPanel
            name={current.task}
            info={tasks[current.task]}
            waiting={open.filter(item => item.task === current.task).length}
            decided={all.filter(item => item.task === current.task && item.done && item.id !== current.id).sort((a, b) => b.done!.at - a.done!.at)}
            now={now}
            onOpenDone={id => { setTab("done"); setOpenIds(state => ({ ...state, done: id })); }}
            onOpenArtifact={name => workAreaRef.current?.open(name, current.task)}
          />
        ) : (
          <div className="ui-ib-center">
            <EmptyState bare icon={task} title="No task open" text="The task behind the item you pick shows up here." />
          </div>
        ),
      },
      ...openArtifacts.map(artifact => ({ artifact: artifact.name, from: artifact.task })),
    ],
    defaultTabs: ["task"],
    initialTabs: ["task", ...openArtifacts.map(artifact => artifact.name)],
    artifacts,
    onOpenArtifact: (name, from) => onOpenArtifact?.(from ?? taskName, name),
    onArtifactChange,
    newTab: { sources: suggested ?? (artifacts === ARTIFACTS ? SUGGESTED : Object.keys(artifacts).slice(0, 3).map(name => makeSource(name, "Artifact"))) },
  });
  useEffect(() => {
    workAreaRef.current = workArea;
  }, [workArea]);
  useEffect(() => {
    if (loading || !current?.unread) return;
    const id = current.id;
    const timer = window.setTimeout(() => setAll(state => state.map(item => (item.id === id ? { ...item, unread: false } : item))), 600);
    return () => window.clearTimeout(timer);
  }, [current?.id, current?.unread, loading]);
  const reported = useRef<string | null>(null);
  useEffect(() => {
    if (loading || reported.current === selectedId) return;
    reported.current = selectedId;
    onSelect?.(selectedId);
  }, [selectedId, onSelect, loading]);
  useEffect(() => {
    const intent = focusIntent.current;
    if (!intent) return;
    focusIntent.current = null;
    if (intent === "head") head.current?.focus({ preventScroll: true });
    else if (intent === "empty") caughtHead.current?.focus({ preventScroll: true });
    else if (intent === "row") (rows.current?.querySelector('[role="option"][tabindex="0"]') as HTMLElement | null)?.focus({ preventScroll: true });
  });
  const announce = (text: string) => {
    setLive("");
    window.setTimeout(() => setLive(text), 30);
  };
  const inScope = () => {
    const el = document.activeElement;
    return !el || el === document.body || !!root.current?.contains(el);
  };
  const setDraft = (id: string, patch: { option?: string; text?: string }) =>
    setDrafts(state => {
      const item = all.find(item => item.id === id);
      const base = state[id] ?? (item ? defaultAnswer(item) : { text: "" });
      return { ...state, [id]: { ...base, ...patch } };
    });
  const choose = (id: string, intent?: "head" | "row" | "empty") => {
    setOpenIds(state => ({ ...state, [tab]: id }));
    if (intent) focusIntent.current = intent;
  };
  const moveSelection = (step: number) => {
    if (!visible.length || sending) return;
    const at = visible.findIndex(item => item.id === selectedId);
    const next = visible[Math.min(visible.length - 1, Math.max(0, at + step))];
    if (!next || next.id === selectedId) return;
    const fromRows = !!rows.current?.contains(document.activeElement);
    const fromDetail = !fromRows && !!root.current?.querySelector(".ui-ib-detail")?.contains(document.activeElement);
    choose(next.id, fromRows ? "row" : fromDetail ? "head" : undefined);
  };
  const showDetail = (focus = true) => {
    if (narrow) {
      setView("detail");
      if (focus) focusIntent.current = "head";
    }
  };
  const showList = () => {
    setView("list");
    focusIntent.current = "row";
  };
  const setTabSafe = (next: "open" | "done") => {
    if (!sending) setTab(next);
  };
  const decide = (item: InboxItem, answer: InboxAnswer) => {
    const label = answerLabel(item, answer);
    const fromScope = inScope();
    setSending({ id: item.id, label });
    onDecide?.(item.id, answer);
    const left = open.length - 1;
    announce(`Sent. ${left > 0 ? `${numberFormat.format(left)} left.` : "You're all caught up."}`);
    if (fromScope) focusIntent.current = "head";
    const at = open.findIndex(entry => entry.id === item.id);
    const next = open[at + 1] ?? open[at - 1];
    timeouts.current.push(
      window.setTimeout(() => {
        setGone(state => [...state, item.id]);
        setOpenIds(state => ({ ...state, open: next?.id ?? null }));
        setSending(null);
        if (fromScope) focusIntent.current = next ? "head" : "empty";
      }, SEND_MS),
      window.setTimeout(() => {
        setAll(state => state.map(entry => (entry.id === item.id ? { ...entry, unread: false, done: { answer, at: Date.now(), label } } : entry)));
        setGone(state => state.filter(id => id !== item.id));
      }, GONE_MS),
    );
  };
  const warn = (text: string) => {
    setToast(text);
    announce(text);
  };
  const send = (option?: string) => {
    if (!current || current.done || sending) return;
    const chosen = option ?? draft.option;
    const text = draft.text.trim();
    if (current.kind === "approval") return decide(current, text ? { text } : "approve");
    if (current.kind === "question") return text ? decide(current, { text }) : warn("Write an answer first");
    if (!chosen && !text) return warn("Pick an option first");
    decide(current, { ...(chosen ? { option: chosen } : {}), ...(text ? { text } : {}) });
  };
  const decline = () => {
    if (current && !current.done && !sending) decide(current, "decline");
  };
  const later = () => {
    if (!current || current.done || sending) return;
    if (open.length < 2) return warn("It's the only one left");
    const at = open.findIndex(item => item.id === current.id);
    const next = open[at + 1] ?? open[0];
    const fromScope = inScope();
    setAll(state => [...state.filter(item => item.id !== current.id), { ...current, unread: false }]);
    setOpenIds(state => ({ ...state, open: next.id }));
    onLater?.(current.id);
    if (fromScope) focusIntent.current = "head";
    setToast("Moved to the end of the list");
    announce(`Later. Next: ${next.question}`);
  };
  const reopen = () => {
    if (!current?.done) return;
    const item = { ...current, done: undefined };
    setAll(state => [item, ...state.filter(entry => entry.id !== item.id)]);
    setDrafts(state => ({ ...state, [item.id]: defaultAnswer(item) }));
    setTab("open");
    setOpenIds(state => ({ ...state, open: item.id }));
    onReopen?.(item.id);
    focusIntent.current = "head";
    announce(`Reopened. ${numberFormat.format(open.length + 1)} open.`);
  };
  const pickOption = (index: number) => {
    const option = current?.options?.[index];
    if (option && current && !current.done && !sending) setDraft(current.id, { option: option.id });
  };
  const focusReply = () => {
    if (!current || current.done || sending) return;
    if (narrow && view === "list") setView("detail");
    window.requestAnimationFrame(() => (current.kind === "question" ? freeReply : reply).current?.focus());
  };
  const onKeys = (event: KeyboardEvent) => {
    if (loading || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
    const target = document.activeElement;
    if (target && target !== document.body && !root.current?.contains(target)) return;
    if (isEditableTarget(target)) {
      if (event.key === "Escape") { event.preventDefault(); head.current?.focus({ preventScroll: true }); }
      else if (event.key === "Enter" && !event.shiftKey && target.closest(".ui-ib-detail")) { event.preventDefault(); send(); }
      return;
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const onRow = !!target?.closest('[role="option"]');
    if (key === "Escape") {
      if (narrow && view === "detail") { event.preventDefault(); showList(); }
      return;
    }
    if (key === "j" || key === "k" || ((key === "ArrowDown" || key === "ArrowUp") && (!target || target === document.body))) {
      event.preventDefault();
      if (narrow && view === "detail" && (key === "ArrowDown" || key === "ArrowUp")) return;
      moveSelection(key === "j" || key === "ArrowDown" ? 1 : -1);
      return;
    }
    if (tab === "open" && current) {
      if (/^[1-9]$/.test(key) && current.options?.length && (!narrow || view === "detail")) { event.preventDefault(); pickOption(Number(key) - 1); return; }
      if (key === "l") { event.preventDefault(); later(); return; }
      if (key === "r" || key === "/") { event.preventDefault(); focusReply(); return; }
      if (key === "Enter") {
        const active = target;
        const radio = (active?.closest('[role="radio"]') as HTMLElement | null) ?? null;
        if (radio) { event.preventDefault(); send(radio.dataset.option); return; }
        if (active && active !== document.body && active.closest("button, a, [role='tab']")) return;
        if (narrow && view === "list") {
          if (onRow) { event.preventDefault(); showDetail(); }
          return;
        }
        event.preventDefault();
        send();
      }
    }
  };
  const keys = useRef(onKeys);
  useEffect(() => {
    keys.current = onKeys;
  });
  useEffect(() => {
    const handler = (event: KeyboardEvent) => keys.current(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const onListKeys = (event: ReactKeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) { event.preventDefault(); moveSelection(step); return; }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next = event.key === "Home" ? visible[0] : visible[visible.length - 1];
      if (next && !sending) choose(next.id, "row");
      return;
    }
    if (event.key === " " && narrow) { event.preventDefault(); showDetail(); }
  };
  const showListPane = !narrow || view === "list";
  const showDetailPane = !narrow || view === "detail";
  const emptyCenter = (
    <div className="ui-ib-center">
      <EmptyState
        bare
        icon={inbox}
        title="Nothing in your inbox yet"
        text="When the orchestrator needs a decision, an approval or an answer from you, it lands here."
        action={
          <button type="button" className="ui-ib-btn" onClick={() => onNavigate?.("Thread")}>
            <Icon icon={message} size={15} />
            <span>Go to Thread</span>
          </button>
        }
      />
    </div>
  );
  const headingId = useId();
  const count = open.length;
  return (
    <AppScreen
      active="Inbox"
      nav={[
        { label: "Thread", icon: message },
        { label: "Inbox", icon: inbox, count: loading ? 0 : count },
        { label: "Tasks", icon: task },
        { label: "Memory", icon: brain },
      ]}
      groups={[{ label: "Workspace", items: [{ label: "Settings", icon: settings }] }]}
      workspace={workspace}
      workspaceMeta="Pro · Personal"
      workArea={workArea}
      panelTitle="Task"
      panelWidth={{ default: 380, min: 300, max: 520 }}
      onNavigate={onNavigate}
      className={className}
    >
      <div ref={root} className="ui-ib" data-narrow={narrow || undefined} data-view={narrow ? view : undefined}>
        {showListPane && (
          <aside className="ui-ib-list" aria-label={A.inbox}>
            <header className="ui-ib-list__head">
              <h1 className="ui-ib-list__title">
                {A.inbox}
                {!loading && (
                  <span className="ui-ib-num ui-ib-list__count" aria-label={`${numberFormat.format(count)} open`}>
                    {count > 0 ? numberFormat.format(count) : ""}
                  </span>
                )}
              </h1>
              <div className="ui-ib-seg" role="tablist" aria-label="Show" onKeyDown={event => tablistKeys(event, ["open", "done"], tab, next => setTabSafe(next as "open" | "done"))}>
                {(["open", "done"] as const).map(id => (
                  <button key={id} type="button" role="tab" id={`ui-ib-tab-${id}`} aria-selected={tab === id} aria-controls="ui-ib-rows" tabIndex={tab === id ? 0 : -1} onClick={() => setTabSafe(id)}>
                    {id === "open" ? A.open : A.done}
                  </button>
                ))}
              </div>
            </header>
            {loading ? (
              <Loading label={A.inbox} className="ui-ib-rows">
                {SKEL_Q.map((w, i) => (
                  <div key={i} className="ui-ib-row" data-skel="">
                    <span className="ui-ib-skel-line" style={{ height: 20 }}>
                      <Skeleton width={16} height={16} radius={4} />
                    </span>
                    <span className="ui-ib-row__text">
                      <SkelLine h={20} w={w} />
                      <SkelLine h={16} w={SKEL_META[i]} small />
                    </span>
                  </div>
                ))}
              </Loading>
            ) : narrow && all.length === 0 ? (
              emptyCenter
            ) : (
              <div ref={rows} id="ui-ib-rows" className="ui-ib-rows" role="listbox" aria-labelledby={`ui-ib-tab-${tab}`} onKeyDown={onListKeys}>
                {listVisible.map(item => (
                  <InboxRow
                    key={item.id}
                    item={item}
                    now={now}
                    selected={item.id === selectedId}
                    tabStop={item.id === selectedId || (!selectedId && item === listVisible[0])}
                    sending={sending?.id === item.id}
                    gone={gone.includes(item.id)}
                    onPick={() => { if (!sending) { choose(item.id); showDetail(false); } }}
                  />
                ))}
                {listVisible.length === 0 && <p className="ui-ib-rows__empty">{tab === "open" ? "Nothing waiting on you" : "Nothing done yet"}</p>}
              </div>
            )}
          </aside>
        )}
        {showDetailPane && (
          <section className="ui-ib-detail" aria-labelledby={!loading && current ? headingId : undefined} aria-label={!loading && current ? undefined : A.inbox}>
            {narrow && (
              <div className="ui-ib-back">
                <button type="button" className="ui-ib-btn ui-ib-btn--quiet" onClick={showList}>
                  <Icon icon={arrowLeft} size={16} />
                  <span>{A.back}</span>
                </button>
              </div>
            )}
            {loading ? (
              <DetailSkeleton />
            ) : current ? (
              <article key={current.id} className="ui-ib-col" data-sent={sending?.id === current.id || undefined}>
                <p className="ui-ib-meta">
                  <span className="ui-ib-meta__glyph" data-kind={current.done ? "done" : current.kind} aria-hidden="true">
                    <Icon icon={current.done ? tick : KIND_META[current.kind].icon} size={14} />
                  </span>
                  {current.kind === "approval" && !current.done && <span className="ui-ib-badge" data-tone="approval">{A.approval}</span>}
                  <span className="ui-ib-meta__text">
                    {current.task}
                    <i aria-hidden="true">·</i>
                    {current.done ? A.done : relativeTime(current.at, now)}
                  </span>
                </p>
                <h2 ref={head} id={headingId} className="ui-ib-q" tabIndex={-1} dir="auto">{current.question}</h2>
                {current.done ? (
                  <DoneState item={current} now={now} reopenLabel={A.reopen} onReopen={reopen} onOpenArtifact={name => workAreaRef.current?.open(name, current.task)} />
                ) : sending?.id === current.id ? (
                  <SentState title={A.sent} detail={sending.label} />
                ) : (
                  <>
                    {current.context && <p className="ui-ib-context" dir="auto">{current.context}</p>}
                    <div className="ui-ib-answer">
                      {current.kind === "decision" && current.options && (
                        <DecisionOptions options={current.options} value={draft.option} recommended={A.recommended} onPick={id => setDraft(current.id, { option: id })} />
                      )}
                      {current.kind === "pick" && current.options && (
                        <PickVariants options={current.options} value={draft.option} onPick={id => setDraft(current.id, { option: id })} />
                      )}
                      {current.kind === "approval" && current.facts && <Facts facts={current.facts} />}
                      {current.kind === "question" && (
                        <FreeReply inputRef={freeReply} value={draft.text} placeholder={A.answer} suggestions={current.suggestions ?? []} onChange={text => setDraft(current.id, { text })} />
                      )}
                    </div>
                    <div className="ui-ib-foot">
                      {current.kind !== "question" && (
                        <input
                          ref={reply}
                          className="ui-ib-reply"
                          type="text"
                          value={draft.text}
                          placeholder={A.reply}
                          aria-label="Tell it something else"
                          aria-keyshortcuts="R"
                          dir="auto"
                          onChange={event => setDraft(current.id, { text: event.target.value })}
                        />
                      )}
                      <div className="ui-ib-actions">
                        <button type="button" className="ui-ib-btn ui-ib-btn--quiet" aria-keyshortcuts="L" onClick={later}>
                          <span>{A.later}</span>
                        </button>
                        {current.kind === "approval" && (
                          <button type="button" className="ui-ib-btn" onClick={decline}>
                            <span>{A.decline}</span>
                          </button>
                        )}
                        <SendButton
                          label={current.kind === "approval" && !draft.text.trim() ? A.approve : A.send}
                          ready={current.kind === "approval" || (current.kind === "question" ? !!draft.text.trim() : !!draft.option || !!draft.text.trim())}
                          onSend={() => send()}
                        />
                      </div>
                    </div>
                  </>
                )}
              </article>
            ) : all.length === 0 ? (
              emptyCenter
            ) : tab === "open" ? (
              <CaughtUp headRef={caughtHead} title={A.caughtUp} text={runningText(running)} action={A.tasks} onAction={() => onNavigate?.("Tasks")} />
            ) : (
              <div className="ui-ib-center">
                <EmptyState bare icon={tick} title="Nothing done yet" text="What you answer shows up here, with what you chose." />
              </div>
            )}
          </section>
        )}
        <p className="ui-ib-sr" role="status" aria-live="polite">{live}</p>
        {toast}
      </div>
    </AppScreen>
  );
}
