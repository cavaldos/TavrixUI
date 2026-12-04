/* Ported from Affect UI (screens/agent-analytics, clean style), MIT. See /catalog/AFFECTUI-LICENSE.txt. */
"use client";

import "./index.css";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { TrendChart } from "./trend-chart";

/* ---------------------------------- icons --------------------------------- */

// name -> path data (Hugeicons, stroke 1.9, 24x24)
const ICONS: Record<string, { tag: string; d?: string; cx?: string | number; cy?: string | number; r?: string | number; rx?: string; ry?: string; strokeLinecap?: string; strokeLinejoin?: string; lineCap?: string; lineJoin?: string; stroke?: string; fillRule?: string; fill?: string }[]> = {
  overview: [{ tag: "path", d: "M13.6903 19.4567C13.5 18.9973 13.5 18.4149 13.5 17.25C13.5 16.0851 13.5 15.5027 13.6903 15.0433C13.944 14.4307 14.4307 13.944 15.0433 13.6903C15.5027 13.5 16.0851 13.5 17.25 13.5C18.4149 13.5 18.9973 13.5 19.4567 13.6903C20.0693 13.944 20.556 14.4307 20.8097 15.0433C21 15.5027 21 16.0851 21 17.25C21 18.4149 21 18.9973 20.8097 19.4567C20.556 20.0693 20.0693 20.556 19.4567 20.8097C18.9973 21 18.4149 21 17.25 21C16.0851 21 15.5027 21 15.0433 20.8097C14.4307 20.556 13.944 20.0693 13.6903 19.4567Z", stroke: "currentColor", strokeLinecap: "square", strokeLinejoin: "round" }, { tag: "path", d: "M13.6903 8.95671C13.5 8.49728 13.5 7.91485 13.5 6.75C13.5 5.58515 13.5 5.00272 13.6903 4.54329C13.944 3.93072 14.4307 3.44404 15.0433 3.1903C15.5027 3 16.0851 3 17.25 3C18.4149 3 18.9973 3 19.4567 3.1903C20.0693 3.44404 20.556 3.93072 20.8097 4.54329C21 5.00272 21 5.58515 21 6.75C21 7.91485 21 8.49728 20.8097 8.95671C20.556 9.56928 20.0693 10.056 19.4567 10.3097C18.9973 10.5 18.4149 10.5 17.25 10.5C16.0851 10.5 15.5027 10.5 15.0433 10.3097C14.4307 10.056 13.944 9.56928 13.6903 8.95671Z", stroke: "currentColor", strokeLinecap: "square", strokeLinejoin: "round" }, { tag: "path", d: "M3.1903 19.4567C3 18.9973 3 18.4149 3 17.25C3 16.0851 3 15.5027 3.1903 15.0433C3.44404 14.4307 3.93072 13.944 4.54329 13.6903C5.00272 13.5 5.58515 13.5 6.75 13.5C7.91485 13.5 8.49728 13.5 8.95671 13.6903C9.56928 13.944 10.056 14.4307 10.3097 15.0433C10.5 15.5027 10.5 16.0851 10.5 17.25C10.5 18.4149 10.5 18.9973 10.3097 19.4567C10.056 20.0693 9.56928 20.556 8.95671 20.8097C8.49728 21 7.91485 21 6.75 21C5.58515 21 5.00272 21 4.54329 20.8097C3.93072 20.556 3.44404 20.0693 3.1903 19.4567Z", stroke: "currentColor", strokeLinecap: "square", strokeLinejoin: "round" }, { tag: "path", d: "M3.1903 8.95671C3 8.49728 3 7.91485 3 6.75C3 5.58515 3 5.00272 3.1903 4.54329C3.44404 3.93072 3.93072 3.44404 4.54329 3.1903C5.00272 3 5.58515 3 6.75 3C7.91485 3 8.49728 3 8.95671 3.1903C9.56928 3.44404 10.056 3.93072 10.3097 4.54329C10.5 5.00272 10.5 5.58515 10.5 6.75C10.5 7.91485 10.5 8.49728 10.3097 8.95671C10.056 9.56928 9.56928 10.056 8.95671 10.3097C8.49728 10.5 7.91485 10.5 6.75 10.5C5.58515 10.5 5.00272 10.5 4.54329 10.3097C3.93072 10.056 3.44404 9.56928 3.1903 8.95671Z", stroke: "currentColor", strokeLinecap: "square", strokeLinejoin: "round" }],
  runs: [{ tag: "circle", cx: "12", cy: "12", r: "10", stroke: "currentColor" }, { tag: "path", d: "M15.9453 12.3948C15.7686 13.0215 14.9333 13.4644 13.2629 14.3502C11.648 15.2064 10.8406 15.6346 10.1899 15.4625C9.9209 15.3913 9.6758 15.2562 9.47812 15.0701C9 14.6198 9 13.7465 9 12C9 10.2535 9 9.38018 9.47812 8.92995C9.6758 8.74381 9.9209 8.60868 10.1899 8.53753C10.8406 8.36544 11.648 8.79357 13.2629 9.64983C14.9333 10.5356 15.7686 10.9785 15.9453 11.6052C16.0182 11.8639 16.0182 12.1361 15.9453 12.3948Z", stroke: "currentColor", strokeLinejoin: "round" }],
  tools: [{ tag: "path", d: "M13 11L18 6", stroke: "currentColor" }, { tag: "path", d: "M19 7L17 5L19.5 3.5L20.5 4.5L19 7Z", stroke: "currentColor", strokeLinejoin: "round" }, { tag: "path", d: "M4.02513 8.97487C3.01416 7.96391 2.75095 6.48836 3.23548 5.23548L4.65748 6.65748H6.65748V4.65748L5.23548 3.23548C6.48836 2.75095 7.96391 3.01416 8.97487 4.02513C9.98621 5.03647 10.2493 6.51274 9.76398 7.76593L16.2341 14.236C17.4873 13.7507 18.9635 14.0138 19.9749 15.0251C20.9858 16.0361 21.2491 17.5116 20.7645 18.7645L19.3425 17.3425L17.3425 17.3425V19.3425L18.7645 20.7645C17.5116 21.2491 16.0361 20.9858 15.0251 19.9749C14.0145 18.9643 13.7511 17.4895 14.2349 16.2369L7.76312 9.76507C6.51053 10.2489 5.03571 9.98546 4.02513 8.97487Z", stroke: "currentColor", strokeLinejoin: "round" }, { tag: "path", d: "M12.203 14.5L6.59897 20.1041C6.07115 20.6319 5.2154 20.6319 4.68758 20.1041L3.89586 19.3124C3.36805 18.7846 3.36805 17.9288 3.89586 17.401L9.49994 11.7969", stroke: "currentColor", strokeLinejoin: "round" }],
  collapse: [{ tag: "path", d: "M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z", stroke: "currentColor" }, { tag: "path", d: "M9.5 3L9.5 21", stroke: "currentColor", strokeLinejoin: "round" }, { tag: "path", d: "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  chevronDown: [{ tag: "path", d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  arrowUpRight: [{ tag: "path", d: "M9 6.65032C9 6.65032 15.9383 6.10759 16.9154 7.08463C17.8924 8.06167 17.3496 15 17.3496 15M16.5 7.5L6.5 17.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  checkCircle: [{ tag: "path", d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z", stroke: "currentColor" }, { tag: "path", d: "M8 12.5L10.5 15L16 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  coins: [{ tag: "ellipse", cx: "15.5", cy: "11", rx: "6.5", ry: "2", stroke: "currentColor" }, { tag: "path", d: "M22 15.5C22 16.6046 19.0899 17.5 15.5 17.5C11.9101 17.5 9 16.6046 9 15.5", stroke: "currentColor" }, { tag: "path", d: "M22 11V19.8C22 21.015 19.0899 22 15.5 22C11.9101 22 9 21.015 9 19.8V11", stroke: "currentColor" }, { tag: "ellipse", cx: "8.5", cy: "4", rx: "6.5", ry: "2", stroke: "currentColor" }, { tag: "path", d: "M6 11C4.10819 10.7698 2.36991 10.1745 2 9M6 16C4.10819 15.7698 2.36991 15.1745 2 14", stroke: "currentColor", strokeLinecap: "round" }, { tag: "path", d: "M6 21C4.10819 20.7698 2.36991 20.1745 2 19L2 4", stroke: "currentColor", strokeLinecap: "round" }, { tag: "path", d: "M15 6V4", stroke: "currentColor", strokeLinecap: "round" }],
  download: [{ tag: "path", d: "M16.9504 12.1817C17.1981 12.814 16.5076 13.5726 15.1267 15.0899C13.6702 16.6902 12.9201 17.4904 12 17.5C11.0799 17.4904 10.3298 16.6902 8.87331 15.0899C7.49239 13.5726 6.80193 12.814 7.04964 12.1817C7.05868 12.1586 7.06851 12.1359 7.0791 12.1135C7.34928 11.542 8.24477 11.5029 10 11.5002V4.99998C10 4.53501 10 4.30253 10.0511 4.11179C10.1898 3.59414 10.5941 3.1898 11.1118 3.05111C11.3025 3 11.535 3 12 3C12.4649 3 12.6974 3 12.8882 3.05111C13.4058 3.1898 13.8102 3.59414 13.9489 4.11179C14 4.30253 14 4.53501 14 4.99998V11.5002C15.7552 11.5029 16.6507 11.542 16.9209 12.1135C16.9315 12.1359 16.9413 12.1586 16.9504 12.1817Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }, { tag: "path", d: "M5.00006 21H19.0001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  plus: [{ tag: "path", d: "M12 4V20M20 12H4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  repeat: [{ tag: "path", d: "M16.3884 3L17.3913 3.97574C17.8393 4.41165 18.0633 4.62961 17.9844 4.81481C17.9056 5 17.5888 5 16.9552 5H9.19422C5.22096 5 2 8.13401 2 12C2 13.4872 2.47668 14.8662 3.2895 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }, { tag: "path", d: "M7.61156 21L6.60875 20.0243C6.16074 19.5883 5.93673 19.3704 6.01557 19.1852C6.09441 19 6.4112 19 7.04478 19H14.8058C18.779 19 22 15.866 22 12C22 10.5128 21.5233 9.13383 20.7105 8", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  settings: [{ tag: "path", d: "M15.5 12C15.5 13.933 13.933 15.5 12 15.5C10.067 15.5 8.5 13.933 8.5 12C8.5 10.067 10.067 8.5 12 8.5C13.933 8.5 15.5 10.067 15.5 12Z", stroke: "currentColor" }, { tag: "path", d: "M21.011 14.0965C21.5329 13.9558 21.7939 13.8854 21.8969 13.7508C22 13.6163 22 13.3998 22 12.9669V11.0332C22 10.6003 22 10.3838 21.8969 10.2493C21.7938 10.1147 21.5329 10.0443 21.011 9.90358C19.0606 9.37759 17.8399 7.33851 18.3433 5.40087C18.4817 4.86799 18.5509 4.60156 18.4848 4.44529C18.4187 4.28902 18.2291 4.18134 17.8497 3.96596L16.125 2.98673C15.7528 2.77539 15.5667 2.66972 15.3997 2.69222C15.2326 2.71472 15.0442 2.90273 14.6672 3.27873C13.208 4.73448 10.7936 4.73442 9.33434 3.27864C8.95743 2.90263 8.76898 2.71463 8.60193 2.69212C8.43489 2.66962 8.24877 2.77529 7.87653 2.98663L6.15184 3.96587C5.77253 4.18123 5.58287 4.28891 5.51678 4.44515C5.45068 4.6014 5.51987 4.86787 5.65825 5.4008C6.16137 7.3385 4.93972 9.37763 2.98902 9.9036C2.46712 10.0443 2.20617 10.1147 2.10308 10.2492C2 10.3838 2 10.6003 2 11.0332V12.9669C2 13.3998 2 13.6163 2.10308 13.7508C2.20615 13.8854 2.46711 13.9558 2.98902 14.0965C4.9394 14.6225 6.16008 16.6616 5.65672 18.5992C5.51829 19.1321 5.44907 19.3985 5.51516 19.5548C5.58126 19.7111 5.77092 19.8188 6.15025 20.0341L7.87495 21.0134C8.24721 21.2247 8.43334 21.3304 8.6004 21.3079C8.76746 21.2854 8.95588 21.0973 9.33271 20.7213C10.7927 19.2644 13.2088 19.2643 14.6689 20.7212C15.0457 21.0973 15.2341 21.2853 15.4012 21.3078C15.5682 21.3303 15.7544 21.2246 16.1266 21.0133L17.8513 20.034C18.2307 19.8187 18.4204 19.711 18.4864 19.5547C18.5525 19.3984 18.4833 19.132 18.3448 18.5991C17.8412 16.6616 19.0609 14.6226 21.011 14.0965Z", stroke: "currentColor", strokeLinecap: "round" }],
  brain: [{ tag: "path", d: "M7 4.5C5.34315 4.5 4 5.84315 4 7.5C4 8.06866 4.15822 8.60037 4.43304 9.0535C3.04727 9.31855 2 10.537 2 12C2 13.463 3.04727 14.6814 4.43304 14.9465M7 4.5C7 3.11929 8.11929 2 9.5 2C10.8807 2 12 3.11929 12 4.5V19.5C12 20.8807 10.8807 22 9.5 22C8.11929 22 7 20.8807 7 19.5C5.34315 19.5 4 18.1569 4 16.5C4 15.9313 4.15822 15.3996 4.43304 14.9465M7 4.5C7 5.31791 7.39278 6.04408 8 6.50018M4.43304 14.9465C4.78948 14.3588 5.34207 13.9032 6 13.6707", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }, { tag: "path", d: "M17 19.4999C18.6569 19.4999 20 18.1567 20 16.4999C20 15.9312 19.8418 15.3995 19.567 14.9464C20.9527 14.6813 22 13.4629 22 11.9999C22 10.5369 20.9527 9.31843 19.567 9.05338M17 19.4999C17 20.8806 15.8807 21.9999 14.5 21.9999C13.1193 21.9999 12 20.8806 12 19.4999L12 4.49988C12 3.11917 13.1193 1.99988 14.5 1.99988C15.8807 1.99988 17 3.11917 17 4.49988C18.6569 4.49988 20 5.84302 20 7.49988C20 8.06854 19.8418 8.60024 19.567 9.05338M17 19.4999C17 18.682 16.6072 17.9558 16 17.4997M19.567 9.05338C19.2105 9.64109 18.6579 10.0966 18 10.3292", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }],
  search: [{ tag: "path", d: "M17 17L21 21", lineCap: "round", lineJoin: "round" }, { tag: "path", d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" }],
  chevronRight: [{ tag: "path", d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18", lineCap: "round", lineJoin: "round" }],
  close: [{ tag: "path", d: "M18 6L6.00081 17.9992M17.9992 18L6 6.00085", lineCap: "round", lineJoin: "round" }],
  check: [{ tag: "path", d: "M5 14L8.5 17.5L19 6.5", lineCap: "round", lineJoin: "round" }],
  modelUsage: [{ tag: "path", d: "M7 17L7 13", lineCap: "round" }, { tag: "path", d: "M12 17L12 7", lineCap: "round" }, { tag: "path", d: "M17 17L17 11", lineCap: "round" }, { tag: "path", d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", lineJoin: "round" }],
  agents: [{ tag: "path", d: "M18.5 7C18.5 9.20914 16.7091 11 14.5 11C12.2909 11 10.5 9.20914 10.5 7C10.5 4.79086 12.2909 3 14.5 3C16.7091 3 18.5 4.79086 18.5 7Z", lineCap: "round", lineJoin: "round" }, { tag: "path", d: "M8 11C6.34315 11 5 9.65685 5 8C5 6.34315 6.34315 5 8 5", lineCap: "round", lineJoin: "round" }, { tag: "path", d: "M14.5 14C9.8125 14 7 16.5 7 19C7 20.1046 7.83947 21 8.875 21H20.125C21.1605 21 22 20.1046 22 19C22 16.5 19.1875 14 14.5 14Z", lineCap: "round", lineJoin: "round" }, { tag: "path", d: "M4 19.9992H3.5C2.67157 19.9992 2 19.2317 2 18.2849C2 16.673 3.27307 15.0612 5.5 14.3613", lineCap: "round" }],
  invite: [{ tag: "path", d: "M3 20.5002C3.28417 16.8058 6.3 13.7193 10.0008 13.5379C10.3134 13.5226 10.6446 13.5097 11 13.5L11.995 13.5663C12.6939 13.6129 13.3665 13.7543 14 13.9777", lineCap: "round", lineJoin: "round" }, { tag: "path", d: "M18 15.5V21.5M21 18.5L15 18.5", lineCap: "round", lineJoin: "round" }, { tag: "circle", cx: 11, cy: 6.5, r: 4, lineCap: "round", lineJoin: "round" }],
  cog: [{ tag: "path", d: "M21.3175 7.14139L20.8239 6.28479C20.4506 5.63696 20.264 5.31305 19.9464 5.18388C19.6288 5.05472 19.2696 5.15664 18.5513 5.36048L17.3311 5.70418C16.8725 5.80994 16.3913 5.74994 15.9726 5.53479L15.6357 5.34042C15.2766 5.11043 15.0004 4.77133 14.8475 4.37274L14.5136 3.37536C14.294 2.71534 14.1842 2.38533 13.9228 2.19657C13.6615 2.00781 13.3143 2.00781 12.6199 2.00781H11.5051C10.8108 2.00781 10.4636 2.00781 10.2022 2.19657C9.94085 2.38533 9.83106 2.71534 9.61149 3.37536L9.27753 4.37274C9.12465 4.77133 8.84845 5.11043 8.48937 5.34042L8.15249 5.53479C7.73374 5.74994 7.25259 5.80994 6.79398 5.70418L5.57375 5.36048C4.85541 5.15664 4.49625 5.05472 4.17867 5.18388C3.86109 5.31305 3.67445 5.63696 3.30115 6.28479L2.80757 7.14139C2.45766 7.74864 2.2827 8.05227 2.31666 8.37549C2.35061 8.69871 2.58483 8.95918 3.05326 9.48012L4.0843 10.6328C4.3363 10.9518 4.51521 11.5078 4.51521 12.0077C4.51521 12.5078 4.33636 13.0636 4.08433 13.3827L3.05326 14.5354C2.58483 15.0563 2.45766 15.3667 2.31666 15.6399C2.35061 15.9631 2.58483 16.2236 3.05326 16.7445L4.0843 17.8972C4.3363 18.2162 4.51521 18.7721 4.51521 19.272C4.51521 19.772 4.33636 20.3278 4.08433 20.6469L3.05326 21.7996C2.58483 22.3205 2.45766 22.581 2.31666 22.8542", lineJoin: "round" }],
};

function Icon({ name, size = 16, stroke = 1.9, className }: { name: string; size?: number; stroke?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" color="currentColor" className={className} strokeWidth={stroke} stroke="currentColor" aria-hidden="true">
      {(ICONS[name] ?? []).map((el, i) =>
        el.tag === "circle" ? (
          <circle key={i} cx={el.cx} cy={el.cy} r={el.r} stroke={el.stroke ?? "currentColor"} strokeWidth={stroke} strokeLinecap={el.strokeLinecap as "round" | undefined} strokeLinejoin={el.strokeLinejoin as "round" | undefined} />
        ) : (
          <path key={i} d={el.d} stroke="currentColor" strokeWidth={stroke} strokeLinecap={el.lineCap as "round" | "square" | undefined} strokeLinejoin={el.lineJoin as "round" | undefined} fillRule={el.fillRule as "evenodd" | undefined} />
        ),
      )}
    </svg>
  );
}

/* -------------------------------- brand logos ------------------------------ */

const AnthropicLogo = () => (
  <svg viewBox="0 0 24 24" fill="#D97757" aria-hidden="true">
    <path d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" />
  </svg>
);

const OpenAILogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="ui-aan-ink" aria-hidden="true">
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
  </svg>
);

const GeminiLogo = () => {
  const id = "gm" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1C7DFF" />
          <stop offset="0.52" stopColor="#1C69FF" />
          <stop offset="1" stopColor="#B04DFF" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" />
    </svg>
  );
};

const DeepSeekLogo = () => (
  <svg viewBox="0 0 24 24" fill="#4D6BFE" aria-hidden="true">
    <path d="M23.748 4.651c-.254-.124-.364.113-.512.233-.051.04-.094.09-.137.137-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.155-.708-.311-.955-.65-.172-.24-.219-.509-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.094.172.187.129.323-.082.28-.18.553-.266.833-.055.179-.137.218-.328.14a5.5 5.5 0 0 1-1.737-1.179c-.857-.828-1.631-1.743-2.597-2.46a12 12 0 0 0-.689-.47c-.985-.957.13-1.743.387-1.836.27-.098.094-.433-.778-.428-.872.003-1.67.295-2.687.685a3 3 0 0 1-.465.136 9.6 9.6 0 0 0-2.883-.101c-1.885.21-3.39 1.1-4.497 2.622C.082 8.776-.231 10.854.152 13.02c.403 2.284 1.568 4.175 3.36 5.653 1.857 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.132-.284 4.994-1.86.47.234.962.328 1.78.398.629.058 1.235-.031 1.705-.129.735-.155.684-.836.418-.961-2.155-1.004-1.682-.595-2.112-.926 1.095-1.295 2.768-3.598 3.284-6.733.05-.346.115-.834.108-1.114-.004-.171.035-.238.23-.257a4.2 4.2 0 0 0 1.545-.475c1.397-.763 1.96-2.016 2.093-3.517.02-.23-.004-.467-.247-.588M11.58 18.168c-2.088-1.642-3.101-2.183-3.52-2.16-.39.024-.32.472-.234.763.09.288.207.487.371.74.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.168-1.361-.801-2.5-1.86-3.301-3.306-.775-1.393-1.225-2.888-1.299-4.482-.02-.385.094-.522.477-.592a4.7 4.7 0 0 1 1.53-.038c2.131.311 3.946 1.264 5.467 2.774.868.86 1.525 1.887 2.202 2.89.72 1.066 1.494 2.082 2.48 2.915.348.291.626.513.892.677-.802.09-2.14.109-3.055-.615zm1.001-6.44a.306.306 0 0 1 .415-.287.3.3 0 0 1 .113.074.3.3 0 0 1 .086.214c0 .17-.136.307-.308.307a.303.303 0 0 1-.306-.307m3.11 1.596c-.2.081-.4.151-.591.16a1.25 1.25 0 0 1-.798-.254c-.274-.23-.47-.358-.551-.758a1.7 1.7 0 0 1 .015-.588c.07-.327-.007-.537-.238-.727-.188-.156-.426-.199-.689-.199a.6.6 0 0 1-.254-.078.253.253 0 0 1-.114-.358 1 1 0 0 1 .192-.21c.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.392.451.462.576.685.915.176.264.336.536.446.848.066.194-.02.353-.25.45" />
  </svg>
);

/* --------------------------------- helpers --------------------------------- */

function compact(n: number, digits = 1): string {
  const a = Math.abs(n);
  if (!Number.isFinite(a)) return "–";
  if (a >= 999950000) return `${+(n / 1e9).toFixed(digits)}B`;
  if (a >= 999950) return `${+(n / 1e6).toFixed(digits)}M`;
  if (a >= 1e3) return `${+(n / 1e3).toFixed(digits)}k`;
  return `${Math.round(n)}`;
}
const signed = (n: number) => (Number.isFinite(n) ? `${n > 0 ? "+" : n < 0 ? "−" : ""}${compact(n)}` : "–");
const money = (n: number) => (Number.isFinite(n) ? (n >= 1e3 ? `$${+(n / 1e3).toFixed(1)}k` : `$${n.toFixed(n < 10 ? 2 : 0)}`) : "–");
const pct = (n: number, digits = 1) => (Number.isFinite(n) ? `${(n * 100).toFixed(digits)}%` : "–");
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** Seeded pseudo-random daily walk around `base` */
function walk(seed: string, days: number, base: number, jitter: number): number[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => ((h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32);
  let v = base;
  return Array.from({ length: days }, (_, i) => {
    v = Math.max(base * 0.25, v + (rand() - 0.5) * jitter * 2.4 + (base - v) * 0.35 + Math.sin(i / 1.6 + base) * jitter * 0.6);
    return Math.round(v);
  });
}

export type AgentModel = {
  id: string;
  name: string;
  maker: string;
  logo?: ReactNode;
  color: string;
  /** Runs in the period */
  runs: number;
  /** Tokens in the period */
  tokens: number;
  /** Cost in the period, dollars */
  cost: number;
  /** 0–1 */
  success: number;
  change: { runs: number; tokens: number };
  lastUsed: string;
  /** Tokens per day across the period */
  daily: number[];
};

const PERIODS = [
  { id: "7d", label: "Last 7d", days: 7 },
  { id: "14d", label: "Last 14d", days: 14 },
  { id: "30d", label: "Last 30d", days: 30 },
  { id: "custom", label: "Custom", days: 21 },
];

export const DEFAULT_PROJECTS = [
  { name: "Support Copilot", sub: "6 agents · Production" },
  { name: "Research Desk", sub: "4 agents · Production" },
  { name: "Sales Assistant", sub: "3 agents · Staging" },
];

const byId = (
  id: string,
  name: string,
  maker: string,
  logo: ReactNode,
  color: string,
  runsDay: number,
  tokensDay: number,
  costDay: number,
  success: number,
  runsDelta: number,
  tokensDelta: number,
  lastUsed: string,
  base: number,
  jitter: number,
) =>
  (days: number): AgentModel => {
    const t = days / 7;
    return {
      id,
      name,
      maker,
      logo,
      color,
      runs: Math.round(runsDay * t),
      tokens: Math.round(tokensDay * 1e6 * t),
      cost: costDay * t,
      success,
      change: { runs: Math.round(runsDelta * t), tokens: Math.round(tokensDelta * 1e6 * t) },
      lastUsed,
      daily: walk(id, days, base, jitter),
    };
  };

export const DEFAULT_MODELS: ((days: number) => AgentModel)[] = [
  byId("sonnet", "Sonnet 5.5", "Anthropic", <AnthropicLogo />, "#0190fe", 6240, 21.4, 642.1, 0.962, 520, 1.9, "2 mins ago", 31e5, 52e4),
  byId("opus", "Opus 5.5", "Anthropic", <AnthropicLogo />, "#d97757", 1880, 14.2, 1065.4, 0.948, 210, 1.1, "4 mins ago", 2e6, 42e4),
  byId("gpt", "GPT-6", "OpenAI", <OpenAILogo />, "#13b3a0", 2310, 7.1, 213, 0.931, -140, -0.4, "13 mins ago", 1e6, 26e4),
  byId("gemini", "Gemini 3.8 Pro", "Google", <GeminiLogo />, "#a651f0", 1420, 4.3, 98.9, 0.917, 90, 0.3, "21 mins ago", 61e4, 19e4),
  byId("haiku", "Haiku 5.5", "Anthropic", <AnthropicLogo />, "#e8458b", 410, 1, 4.1, 0.985, 60, 0.1, "1 hour ago", 14e4, 5e4),
  byId("deepseek", "DeepSeek V4", "DeepSeek", <DeepSeekLogo />, "#4d6bfe", 120, 0.3, 0.9, 0.875, -30, -0.1, "Yesterday", 42e3, 2e4),
];

/* ------------------------------- primitives -------------------------------- */

function useToast(): [ReactNode, (text: string) => void] {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  return [
    toast ? (
      <div className="ui-as-toast" role="status" key={toast.id}>
        <Icon name="check" size={14} />
        <span className="ui-as-toast__text">{toast.text}</span>
      </div>
    ) : null,
    (text: string) => setToast({ id: Date.now(), text }),
  ];
}

function Menu({
  items,
  trigger,
  align = "start",
  width,
  className,
}: {
  items: ({ label: string; description?: string; icon?: ReactNode; checked?: boolean; onSelect?: () => void; divider?: boolean })[];
  trigger: (state: { open: boolean; toggle: () => void }) => ReactNode;
  align?: "start" | "end";
  width?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const p = panel.current;
      if (!a || !p) return;
      const top = a.bottom + 6;
      const left = align === "end" ? Math.max(8, a.right - p.offsetWidth) : a.left;
      setPos({ top, left: Math.min(left, window.innerWidth - p.offsetWidth - 8) });
    };
    place();
    const close = (e: MouseEvent) => {
      if (!anchor.current?.contains(e.target as Node) && !panel.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", onResize);
    };
  }, [open, align]);

  const [hover, setHover] = useState<number | null>(null);
  return (
    <span className={`ui-dmc ui-as-anchor ${className ?? ""}`} ref={anchor}>
      {trigger({ open, toggle: () => setOpen((v) => !v) })}
      {open && (
        <div
          className="ui-dmc__panel ui-as-popover ui-as-menu"
          role="presentation"
          ref={panel}
          data-side="bottom"
          data-align={align}
          style={pos ? { top: pos.top, left: pos.left, ...(width ? ({ "--ui-dmc-trigger-w": `${width}px` } as CSSProperties) : null) } : { visibility: "hidden" }}
        >
          <div className="ui-dmc__list" role="menu" aria-orientation="vertical" tabIndex={-1}>
            <span className="ui-dmc__glow" aria-hidden="true" style={hover == null ? { opacity: 0 } : { transform: `translateY(${hover * 32}px)`, height: 32 }} />
            {items.map((item, i) => (
              <div key={i}>
                {item.divider && i > 0 && <span className="ui-dmc__sep" role="separator" />}
                <div
                  className="ui-dmc__item"
                  role="menuitem"
                  tabIndex={-1}
                  data-index={i}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect?.();
                  }}
                >
                  {item.icon && (
                    <span className="ui-dmc__icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  )}
                  <span className="ui-dmc__label">
                    <span className="ui-dmc__text" title={item.label}>
                      {item.label}
                    </span>
                    {item.description && <span className="ui-dmc__desc">{item.description}</span>}
                  </span>
                  {item.checked && (
                    <span className="ui-dmc__check" aria-hidden="true">
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </span>
  );
}

function EmptyState({ title, text, icon, bare }: { title: string; text: string; icon?: ReactNode; bare?: boolean }) {
  return (
    <div className="ui-estc ui-as-empty" data-bare={bare || undefined}>
      {icon && (
        <span className="ui-estc__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <p className="ui-estc__title">{title}</p>
      <p className="ui-estc__text">{text}</p>
    </div>
  );
}

function Skeleton({ width = "100%", height = 12, radius, className }: { width?: number | string; height?: number; radius?: number; className?: string }) {
  return <span className={`ui-sklc ui-as-skel ${className ?? ""}`} aria-hidden="true" style={{ width, height, borderRadius: radius }} />;
}

function Loading({ label = "Loading", className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`ui-sklc-loading ui-as-loading ${className ?? ""}`} role="status" aria-busy="true" aria-label={label}>
      {children}
    </div>
  );
}

/** Roving-focus keyboard support for tablists and radiogroups */
function rove(e: ReactKeyboardEvent, ids: string[], current: string, onPick: (id: string) => void) {
  const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  const at = ids.indexOf(current);
  const next = delta ? ids[(at + delta + ids.length) % ids.length] : e.key === "Home" ? ids[0] : e.key === "End" ? ids[ids.length - 1] : undefined;
  if (next === undefined) return;
  e.preventDefault();
  onPick(next);
  const els = [...(e.currentTarget.querySelectorAll('[role="tab"], [role="radio"]'))] as HTMLElement[];
  els[ids.indexOf(next)]?.focus();
}

/* ---------------------------------- data ----------------------------------- */

const NAV = [
  { label: "Overview", icon: "overview" },
  { label: "Agents", icon: "agents" },
  { label: "Model usage", icon: "modelUsage" },
  { label: "Runs", icon: "runs" },
  { label: "Tools", icon: "tools" },
];
const TABS = ["Overview", "Agents", "Models", "Runs", "Tools"];
const NEWS = ["Shared folders", "Scheduled chats"];

/* ---------------------------------- shell ---------------------------------- */

function Sidebar({ workspace, workspaceMeta, projects, active, onNavigate, collapsed }: { workspace: string; workspaceMeta: string; projects: { name: string; sub: string }[]; active: string; onNavigate: (label: string) => void; collapsed: boolean }) {
  const [news, setNews] = useState(2);
  return (
    <aside className="ui-as-side" data-collapsed={collapsed || undefined} aria-hidden={collapsed || undefined}>
      <header className="ui-as-side__head">
        <Menu
          className="ui-as-ws-menu"
          width={78}
          items={[
            { label: "Invite people", icon: <Icon name="invite" size={16} stroke={1.5} />, onSelect: () => onNavigate("Invite people") },
            { label: "Workspace settings", icon: <Icon name="cog" size={16} stroke={1.5} />, divider: true, onSelect: () => onNavigate("Workspace settings") },
            ...projects.map((p) => ({ label: p.name, description: p.sub, checked: p.name === workspace, onSelect: () => onNavigate(p.name) })),
            { label: "Switch workspace", divider: true, onSelect: () => onNavigate("Switch workspace") },
          ]}
          trigger={({ open, toggle }) => (
            <button className="ui-as-side__workspace" type="button" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
              <span className="ui-as-side__logo">{workspace[0]}</span>
              <span className="ui-as-side__name" title={workspace}>
                {workspace}
              </span>
              <Icon name="chevronDown" size={13} />
            </button>
          )}
        />
        <span className="ui-as-side__tools">
          <button className="ui-as-icon-btn" type="button" aria-label="Collapse sidebar">
            <Icon name="collapse" size={16} />
          </button>
        </span>
      </header>
      <button className="ui-as-side__search" type="button" aria-keyshortcuts="Meta+K" aria-haspopup="dialog" aria-expanded="false" onClick={() => onNavigate("Search")}>
        <Icon name="search" size={15} />
        <span>Search…</span>
        <kbd>⌘K</kbd>
      </button>
      <nav className="ui-as-side__nav" aria-label="Main menu">
        <div className="ui-as-side__group">
          {NAV.map((item) => (
            <button key={item.label} type="button" className="ui-as-side__item" aria-current={active === item.label ? "page" : undefined} onClick={() => onNavigate(item.label)}>
              <Icon name={item.icon} size={16} />
              <span className="ui-as-side__text" title={item.label}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
      <div className="ui-as-side__foot">
        {news > 0 && (
          <div className="ui-as-news" data-count={news}>
            <div className="ui-as-news__card ui-as-news__card--back" aria-hidden="true">
              <span className="ui-as-news__kicker">New in {workspace}</span>
              <Icon name="close" size={13} />
            </div>
            <div className="ui-as-news__card">
              <div className="ui-as-news__top">
                <span className="ui-as-news__kicker">New in {workspace}</span>
                <button type="button" className="ui-as-news__close" aria-label="Dismiss" onClick={() => setNews((n) => n - 1)}>
                  <Icon name="close" size={13} />
                </button>
              </div>
              <b className="ui-as-news__title">{NEWS[2 - news] ?? NEWS[0]}</b>
              <button type="button" className="ui-as-news__more" onClick={() => onNavigate("Changelog")}>
                Full changelog
                <Icon name="chevronRight" size={13} />
              </button>
            </div>
          </div>
        )}
        <div className="ui-as-guide-slot" style={{ height: 70 }}>
          <div className="ui-as-guide" data-state="closed" style={{ height: 70 }}>
            <div className="ui-as-guide__inner">
              <button type="button" className="ui-as-steps ui-as-guide__content" aria-expanded="false" onClick={() => onNavigate("Getting started")}>
                <span className="ui-as-steps__title">
                  Getting started
                  <Icon name="chevronRight" size={13} />
                </span>
                <span className="ui-as-steps__sub">
                  13% done · <span className="ui-as-steps__cheer">Great start!</span>
                </span>
                <span className="ui-as-steps__bar">
                  <i style={{ width: "13%" }} />
                </span>
              </button>
            </div>
          </div>
        </div>
        <Menu
          className="ui-as-user-menu"
          align="end"
          width={120}
          items={[
            { label: "Language", onSelect: () => onNavigate("Language") },
            { label: "Appearance", onSelect: () => onNavigate("Appearance") },
            { label: "Integrations", onSelect: () => onNavigate("Integrations") },
            { label: "Settings", onSelect: () => onNavigate("Settings") },
            { label: "Download apps", onSelect: () => onNavigate("Download apps") },
            { label: "Changelog", onSelect: () => onNavigate("Changelog") },
            { label: "Log out", divider: true, onSelect: () => onNavigate("Log out") },
          ]}
          trigger={({ open, toggle }) => (
            <button type="button" className="ui-as-user" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
              <span className="ui-as-user__initials">AM</span>
              <span className="ui-as-user__name" title="Alex Morgan">
                Alex Morgan
              </span>
              <Icon name="chevronDown" size={13} />
            </button>
          )}
        />
      </div>
      <span className="ui-sr">{workspaceMeta}</span>
    </aside>
  );
}

/* ---------------------------------- screen --------------------------------- */

export type AgentAnalyticsProps = {
  /** Workspace name in the sidebar */
  workspace?: string;
  /** Active project */
  project?: string;
  /** Projects in the pickers */
  projects?: { name: string; sub: string }[];
  /** Models to show; a function receives the selected range id */
  models?: AgentModel[] | ((range: string) => AgentModel[]);
  /** Last day of the window */
  today?: Date;
  onTab?: (tab: string) => void;
  onExport?: (range: string) => void;
  loading?: boolean;
  empty?: boolean;
  /** Sidebar + menu picks */
  onNavigate?: (label: string) => void;
  className?: string;
};

export default function AgentAnalytics({
  workspace = "Northwind",
  project = DEFAULT_PROJECTS[0].name,
  projects = DEFAULT_PROJECTS,
  models,
  today = new Date(2026, 10, 25),
  onTab,
  onExport,
  loading = false,
  empty = false,
  onNavigate,
  className,
}: AgentAnalyticsProps) {
  const [project_, setProject] = useState(project);
  const [tab, setTab] = useState("Models");
  const [range, setRange] = useState("7d");
  const [hidden, setHidden] = useState<string[]>([]);
  const [focus, setFocus] = useState<string | null>(null);
  const [toast, toast$] = useToast();

  const days = PERIODS.find((p) => p.id === range)!.days;
  const all = useMemo(() => (empty ? [] : typeof models === "function" ? models(range) : (models ?? DEFAULT_MODELS.map((m) => m(days)))), [models, range, days, empty]);
  const labels = useMemo(() => {
    const n = Math.max(1, all[0]?.daily.length ?? days);
    return Array.from({ length: n }, (_, i) => (i === n - 1 ? "Today" : dayFormat.format(new Date(today.getTime() - (n - 1 - i) * 864e5))));
  }, [all, days, today]);

  const sum = (key: "runs" | "tokens" | "cost") => all.reduce((acc, m) => acc + (Number.isFinite(m[key]) ? (m[key] as number) : 0), 0);
  const runs = sum("runs");
  const tokens = sum("tokens");
  const success = runs ? all.reduce((acc, m) => acc + (Number.isFinite(m.success) ? m.success * m.runs : 0), 0) / runs : NaN;
  const num = (n: number) => (Number.isFinite(n) ? n : 0);
  const top = [...all].sort((a, b) => num(b.runs) - num(a.runs))[0];
  const maxRuns = Math.max(1, ...all.map((m) => num(m.runs)));
  const maxTokens = Math.max(1, ...all.map((m) => num(m.tokens)));
  const visible = all.filter((m) => !hidden.includes(m.id));
  const visibleTokens = visible.reduce((acc, m) => acc + num(m.tokens), 0);
  const visibleTokensDelta = visible.reduce((acc, m) => acc + num(m.change.tokens), 0);
  const series = visible.map((m) => ({
    label: m.name,
    values: m.daily,
    color: focus && focus !== m.id ? `${m.color}40` : m.color,
  }));

  const pick = (next: string) => {
    setTab(next);
    onTab?.(next);
    if (next !== "Models") toast$(`${next} opens here – this screen shows Models`);
  };
  const toggleModel = (id: string) =>
    setHidden((current) => (current.length === all.length - 1 && !current.includes(id) ? [] : all.filter((m) => m.id !== id).map((m) => m.id)));

  const kpis = [
    { label: "Agent runs", icon: "repeat", value: compact(runs), change: "+8%", dir: "up" as const, title: runs.toLocaleString("en-US") },
    { label: "Success rate", icon: "checkCircle", value: pct(success), change: "+1.3%", dir: "up" as const },
    {
      label: "Tokens used",
      icon: "coins",
      value: compact(tokens),
      change: signed(all.reduce((acc, m) => acc + num(m.change.tokens), 0)),
      dir: "up" as const,
      title: `${tokens.toLocaleString("en-US")} tokens · ${money(sum("cost"))}`,
    },
    {
      label: "Most used model",
      icon: "brain",
      value: top ? (
        <span className="ui-aan-kpi__model">
          {top.logo && <span className="ui-aan-logo">{top.logo}</span>}
          <span dir="auto" title={top.name}>
            {top.name}
          </span>
        </span>
      ) : (
        "–"
      ),
    },
  ];

  const rowKeys = (e: ReactKeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleModel(id);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const rows = [...(e.currentTarget.parentElement?.querySelectorAll(".ui-aan-row[tabindex]") ?? [])] as HTMLElement[];
      rows[Math.max(0, Math.min(rows.length - 1, rows.indexOf(e.currentTarget as HTMLElement) + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
    }
  };

  return (
    <div className={`ui-as ui-as-app ${className ?? ""}`}>
      <Sidebar workspace={workspace} workspaceMeta="Pro plan" projects={projects} active="Model usage" onNavigate={(label) => (onNavigate ? onNavigate(label) : toast$(label + " opens here"))} collapsed={false} />
      <main className="ui-as-main">
        <div className="ui-aan">
          <header className="ui-aan-head">
            <Menu
              width={78}
              items={[
                ...projects.map((p) => ({ label: p.name, description: p.sub, icon: <Icon name="overview" size={16} />, checked: p.name === project_, onSelect: () => setProject(p.name) })),
                { label: "New project", icon: <Icon name="plus" size={16} />, divider: true, onSelect: () => toast$("A new project starts here") },
              ]}
              trigger={({ open, toggle }) => (
                <button type="button" className="ui-aan-project" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
                  <h1 dir="auto" title={project_}>
                    {project_}
                  </h1>
                  <Icon name="chevronDown" size={14} />
                </button>
              )}
            />
            <div className="ui-aan-tabsrow">
              <div className="ui-aan-tabs" role="tablist" aria-label={`${project_} analytics`} onKeyDown={(e) => rove(e, TABS, tab, pick)}>
                {TABS.map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} onClick={() => pick(t)}>
                    {t}
                  </button>
                ))}
              </div>
              <button type="button" className="ui-aan-link" onClick={() => toast$("Project settings open here")}>
                <Icon name="settings" size={15} />
                Settings
              </button>
            </div>
          </header>
          <div className="ui-aan-bar">
            <div
              className="ui-aan-seg"
              role="radiogroup"
              aria-label="Period"
              onKeyDown={(e) => rove(e, PERIODS.map((p) => p.id), range, (id) => setRange(id))}
            >
              {PERIODS.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={range === p.id} tabIndex={range === p.id ? 0 : -1} onClick={() => setRange(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            <span className="ui-aan-bar__gap" />
            <button type="button" className="ui-aan-btn" onClick={() => (onExport ? onExport(range) : toast$("model-usage.csv downloaded"))}>
              <Icon name="download" size={15} />
              Export
            </button>
            <button type="button" className="ui-aan-btn" onClick={() => toast$("All runs open here")}>
              Runs
              <Icon name="arrowUpRight" size={14} />
            </button>
          </div>
          <section className="ui-aan-kpis" aria-label="This period in numbers">
            {kpis.map((kpi) => (
              <div key={kpi.label} className="ui-aan-kpi" title={kpi.title}>
                <span className="ui-aan-kpi__label">
                  {kpi.label}
                  <Icon name={kpi.icon} size={16} />
                </span>
                {loading ? (
                  <Loading label={`Loading ${kpi.label.toLowerCase()}`}>
                    <span className="ui-aan-kpi__skel">
                      <Skeleton width={96} height={12} />
                    </span>
                  </Loading>
                ) : (
                  <span className="ui-aan-kpi__value">
                    <b className="ui-aan-num">{empty ? "–" : kpi.value}</b>
                    {!empty && kpi.change && (
                      <span className="ui-aan-delta ui-aan-num" data-dir={kpi.dir}>
                        {kpi.change}
                      </span>
                    )}
                  </span>
                )}
              </div>
            ))}
          </section>
          <section className="ui-aan-card" aria-label="Tokens by model">
            <header className="ui-aan-card__head">
              <div>
                <h2>Tokens by model</h2>
                {loading ? (
                  <Loading label="Loading the total">
                    <span className="ui-aan-total">
                      <Skeleton width={120} height={16} />
                    </span>
                  </Loading>
                ) : empty ? null : (
                  <p className="ui-aan-total">
                    <b className="ui-aan-num">{visibleTokens.toLocaleString("en-US")}</b>
                    <span className="ui-aan-delta ui-aan-num" data-dir={visibleTokensDelta > 0 ? "up" : visibleTokensDelta < 0 ? "down" : undefined}>
                      {signed(visibleTokensDelta)}
                    </span>
                  </p>
                )}
              </div>
              <button type="button" className="ui-aan-btn" onClick={() => toast$("Every model's usage opens here")}>
                View all
                <Icon name="arrowUpRight" size={14} />
              </button>
            </header>
            {!loading && !empty && (
              <div className="ui-aan-legend" role="group" aria-label="Show models">
                {all.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={!hidden.includes(m.id)}
                    onClick={() =>
                      setHidden((current) => (current.includes(m.id) ? current.filter((x) => x !== m.id) : [...current, m.id]))
                    }
                    onPointerEnter={() => setFocus(m.id)}
                    onPointerLeave={() => setFocus(null)}
                    style={{ "--c": m.color } as CSSProperties}
                  >
                    <i aria-hidden="true" />
                    <span dir="auto">{m.name}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="ui-aan-chart">
              {loading ? (
                <Loading label="Loading the chart" className="ui-aan-chart__skel">
                  <Skeleton width="100%" height={260} radius={8} />
                </Loading>
              ) : empty ? (
                <EmptyState bare icon={<Icon name="modelUsage" size={18} />} title="No runs yet" text="Once this project's agents run, the tokens each model uses show up here day by day." />
              ) : visible.length ? (
                <TrendChart labels={labels} series={series} variant="area" fill={{ opacity: 0.12, fade: 0.55 }} height={280} format={(n) => compact(n)} zero={false} label="Tokens by model, per day" />
              ) : (
                <EmptyState bare icon={<Icon name="modelUsage" size={18} />} title="Every model is hidden" text="Pick one in the legend above to see its line again." />
              )}
            </div>
            {!empty && (
              <div className="ui-aan-table" role="table" aria-label="Models">
                <div className="ui-aan-row ui-aan-row--head" role="row">
                  <span role="columnheader">Model</span>
                  <span role="columnheader">Runs</span>
                  <span role="columnheader">Tokens</span>
                  <span role="columnheader" data-num>
                    Cost
                  </span>
                  <span role="columnheader" data-num className="ui-aan-col-success">
                    Success
                  </span>
                  <span role="columnheader" className="ui-aan-col-last">
                    Last used
                  </span>
                </div>
                {loading
                  ? (
                    <Loading label="Loading the models">
                      {[120, 96, 84, 110, 72].map((w, i) => (
                        <div key={i} className="ui-aan-row" data-skel="">
                          <span className="ui-aan-cell-model">
                            <Skeleton width={16} height={16} radius={4} />
                            <Skeleton width={w} height={9} />
                          </span>
                          <Skeleton width={110} height={8} />
                          <Skeleton width={110} height={8} />
                          <Skeleton width={44} height={8} />
                          <span className="ui-aan-col-success">
                            <Skeleton width={40} height={8} />
                          </span>
                          <span className="ui-aan-col-last">
                            <Skeleton width={70} height={8} />
                          </span>
                        </div>
                      ))}
                    </Loading>
                  )
                  : all.map((m) => (
                      <div
                        key={m.id}
                        role="row"
                        tabIndex={0}
                        className="ui-aan-row"
                        data-off={hidden.includes(m.id) || undefined}
                        aria-label={`${m.name} by ${m.maker}: ${Number.isFinite(m.runs) ? m.runs.toLocaleString("en-US") : "no"} runs, ${compact(m.tokens)} tokens, ${money(m.cost)}, ${pct(m.success)} succeeded, last used ${m.lastUsed}`}
                        style={{ "--c": m.color } as CSSProperties}
                        onPointerEnter={() => setFocus(m.id)}
                        onPointerLeave={() => setFocus(null)}
                        onFocus={() => setFocus(m.id)}
                        onBlur={() => setFocus(null)}
                        onClick={() => toggleModel(m.id)}
                        onKeyDown={(e) => rowKeys(e, m.id)}
                      >
                        <span role="cell" className="ui-aan-cell-model">
                          <span className="ui-aan-logo" aria-hidden="true">
                            {m.logo}
                          </span>
                          <b dir="auto" title={m.name}>
                            {m.name}
                          </b>
                          <small dir="auto">{m.maker}</small>
                        </span>
                        <span role="cell" className="ui-aan-cell-bar">
                          <span className="ui-aan-num">
                            {compact(m.runs)}{" "}
                            <em data-dir={m.change.runs >= 0 ? "up" : "down"}>{signed(m.change.runs)}</em>
                          </span>
                          <span className="ui-aan-meter" aria-hidden="true">
                            <i style={{ width: `${(Math.max(0, num(m.runs)) / maxRuns) * 100}%` }} />
                          </span>
                        </span>
                        <span role="cell" className="ui-aan-cell-bar">
                          <span className="ui-aan-num">
                            {compact(m.tokens)}{" "}
                            <em data-dir={m.change.tokens >= 0 ? "up" : "down"}>{signed(m.change.tokens)}</em>
                          </span>
                          <span className="ui-aan-meter" aria-hidden="true">
                            <i style={{ width: `${(Math.max(0, num(m.tokens)) / maxTokens) * 100}%` }} />
                          </span>
                        </span>
                        <span role="cell" data-num className="ui-aan-num">
                          {money(m.cost)}
                        </span>
                        <span role="cell" data-num className="ui-aan-num ui-aan-col-success">
                          {pct(m.success)}
                        </span>
                        <span role="cell" className="ui-aan-col-last">
                          <span title={m.lastUsed}>{m.lastUsed}</span>
                        </span>
                      </div>
                    ))}
              </div>
            )}
          </section>
          {toast}
        </div>
      </main>
    </div>
  );
}
