/* Ported from Affect UI (screens/agent-permissions, clean style), MIT. See /catalog/AFFECTUI-LICENSE.txt. */
"use client";

import "./index.css";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ---------------------------------- icons --------------------------------- */

type IconEl = { tag: string; d?: string; cx?: string; cy?: string; r?: string; strokeLinecap?: string; strokeLinejoin?: string; stroke?: string; fill?: string; fillRule?: string; clipRule?: string; strokeWidth?: string; transform?: string; opacity?: string };

const ICONS: Record<string, IconEl[]> = {
  search: [
    { tag: "path", d: "M17 17L21 21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  chevronDown: [
    { tag: "path", d: "M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  chevronRight: [
    { tag: "path", d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  check: [
    { tag: "path", d: "M5 14L8.5 17.5L19 6.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  checkCircle: [
    { tag: "path", d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M8 12.5L10.5 15L16 9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  panel: [
    { tag: "path", d: "M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M9.5 3L9.5 21", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M5 7H6M5 10H6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  close: [
    { tag: "path", d: "M18 6L6.00081 17.9992M17.9992 18L6 6.00085", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  sidebar: [
    { tag: "circle", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M9.5 9.5C9.5 8.11929 10.6193 7 12 7C13.3807 7 14.5 8.11929 14.5 9.5C14.5 10.3569 14.0689 11.1131 13.4117 11.5636C12.7283 12.0319 12 12.6716 12 13.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  thread: [
    { tag: "path", d: "M8.5 14.5H15.5M8.5 9.5H12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  inbox: [
    { tag: "path", d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  tasks: [
    { tag: "path", d: "M11 6L21 6", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M11 12L21 12", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M11 18L21 18", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M3 7.39286C3 7.39286 4 8.04466 4.5 9C4.5 9 6 5.25 8 4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M3 18.3929C3 18.3929 4 19.0447 4.5 20C4.5 20 6 16.25 8 15", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  brain: [
    { tag: "path", d: "M4.22222 21.9948V18.4451C4.22222 17.1737 3.88927 16.5128 3.23482 15.4078C2.4503 14.0833 2 12.5375 2 10.8866C2 5.97866 5.97969 2 10.8889 2C15.7981 2 19.7778 5.97866 19.7778 10.8866C19.7778 11.4663 19.7778 11.7562 19.802 11.9187C19.8598 12.3072 20.0411 12.6414 20.2194 12.9873L22 16.4407L20.6006 17.1402C20.195 17.3429 19.9923 17.4443 19.851 17.6314C19.7097 17.8184 19.67 18.0296 19.5904 18.4519L19.5826 18.4931C19.4004 19.4606 19.1993 20.5286 18.6329 21.2024C18.4329 21.4403 18.1853 21.6336 17.9059 21.7699C17.4447 21.9948 16.8777 21.9948 15.7437 21.9948C15.219 21.9948 14.6928 22.0069 14.1682 21.9942C12.9247 21.9639 12 20.9184 12 19.7044", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M14.388 10.5315C13.9617 10.5315 13.5729 10.3702 13.2784 10.1048M14.388 10.5315C14.388 11.6774 13.7241 12.7658 12.4461 12.7658C11.1681 12.7658 10.5043 13.8541 10.5043 15M14.388 10.5315C16.5373 10.5315 16.5373 7.18017 14.388 7.18017C14.1927 7.18017 14.0053 7.21403 13.8312 7.27624C13.9362 4.77819 10.3349 4.1 9.51923 6.44018M10.5043 8.29729C10.5043 7.52323 10.1133 6.8411 9.51923 6.44018M9.51923 6.44018C7.66742 5.19034 5.19883 7.4331 6.37324 9.43277C4.40226 9.72827 4.61299 12.7658 6.6205 12.7658C7.18344 12.7658 7.68111 12.4844 7.98234 12.0538", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  calendar: [
    { tag: "path", d: "M16 2V6M8 2V6", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M3 10H21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.36193 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.36193 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.6381 13.75 16.75 13.8619 16.75 14Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  activity: [
    { tag: "path", d: "M14.4961 2.00027H9.49609C8.66767 2.00027 7.99609 2.67185 7.99609 3.50027C7.99609 4.3287 8.66767 5.00027 9.49609 5.00027H14.4961C15.3245 5.00027 15.9961 4.3287 15.9961 3.50027C15.9961 2.67185 15.3245 2.00027 14.4961 2.00027Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M7.99609 15.0003H11.4247M7.99609 11.0003H15.9961", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M15.9961 3.50027C17.5496 3.54709 18.4761 3.72035 19.1174 4.36164C19.9961 5.24032 19.9961 6.65451 19.9961 9.4829L19.9961 15.9997C19.9961 18.8282 19.9961 20.2424 19.1174 21.1211C18.2387 21.9997 16.8245 21.9997 13.9961 21.9997L9.99609 21.9997C7.16767 21.9997 5.75346 21.9997 4.87478 21.1211C3.9961 20.2424 3.9961 18.8282 3.99609 15.9998L3.99611 9.48296C3.9961 6.65453 3.9961 5.24031 4.87478 4.36163C5.51606 3.72034 6.44261 3.54708 7.99599 3.50027", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  settings: [
    { tag: "path", d: "M21.3175 7.14139L20.8239 6.28479C20.4506 5.63696 20.264 5.31305 19.9464 5.18388C19.6288 5.05472 19.2696 5.15664 18.5513 5.36048L17.3311 5.70418C16.8725 5.80994 16.3913 5.74994 15.9726 5.53479L15.6357 5.34042C15.2766 5.11043 15.0004 4.77133 14.8475 4.37274L14.5136 3.37536C14.294 2.71534 14.1842 2.38533 13.9228 2.19657C13.6615 2.00781 13.3143 2.00781 12.6199 2.00781H11.5051C10.8108 2.00781 10.4636 2.00781 10.2022 2.19657C9.94085 2.38533 9.83106 2.71534 9.61149 3.37536L9.27753 4.37274C9.12465 4.77133 8.84845 5.11043 8.48937 5.34042L8.15249 5.53479C7.73374 5.74994 7.25259 5.80994 6.79398 5.70418L5.57375 5.36048C4.85541 5.15664 4.49625 5.05472 4.17867 5.18388C3.86109 5.31305 3.67445 5.63696 3.30115 6.28479L2.80757 7.14139C2.45766 7.74864 2.2827 8.05227 2.31666 8.37549C2.35061 8.69871 2.58483 8.95918 3.05326 9.48012L4.0843 10.6328C4.3363 10.9518 4.51521 11.5078 4.51521 12.0077C4.51521 12.5078 4.33636 13.0636 4.08433 13.3827L3.05326 14.5354C2.58483 15.0564 2.35062 15.3168 2.31666 15.6401C2.2827 15.9633 2.45766 16.2669 2.80757 16.8741L3.30114 17.7307C3.67443 18.3785 3.86109 18.7025 4.17867 18.8316C4.49625 18.9608 4.85542 18.8589 5.57377 18.655L6.79394 18.3113C7.25263 18.2055 7.73387 18.2656 8.15267 18.4808L8.4895 18.6752C8.84851 18.9052 9.12464 19.2442 9.2775 19.6428L9.61149 20.6403C9.83106 21.3003 9.94085 21.6303 10.2022 21.8191C10.4636 22.0078 10.8108 22.0078 11.5051 22.0078H12.6199C13.3143 22.0078 13.6615 22.0078 13.9228 21.8191C14.1842 21.6303 14.294 21.3003 14.5136 20.6403L14.8476 19.6428C15.0004 19.2442 15.2765 18.9052 15.6356 18.6752L15.9724 18.4808C16.3912 18.2656 16.8724 18.2055 17.3311 18.3113L18.5513 18.655C19.2696 18.8589 19.6288 18.9608 19.9464 18.8316C20.264 18.7025 20.4506 18.3785 20.8239 17.7307L21.3175 16.8741C21.6674 16.2669 21.8423 15.9633 21.8084 15.6401C21.7744 15.3168 21.5402 15.0564 21.0718 14.5354L20.0407 13.3827C19.7887 13.0636 19.6098 12.5078 19.6098 12.0077C19.6098 11.5078 19.7888 10.9518 20.0407 10.6328L21.0718 9.48012C21.5402 8.95918 21.7744 8.69871 21.8084 8.37549C21.8423 8.05227 21.6674 7.74864 21.3175 7.14139Z", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M15.5195 12C15.5195 13.933 13.9525 15.5 12.0195 15.5C10.0865 15.5 8.51953 13.933 8.51953 12C8.51953 10.067 10.0865 8.5 12.0195 8.5C13.9525 8.5 15.5195 10.067 15.5195 12Z", stroke: "currentColor", strokeWidth: "1.5" },
  ],
  shield: [
    { tag: "path", d: "M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  flash: [
    { tag: "path", d: "M5.22576 11.3294L12.224 2.34651C12.7713 1.64397 13.7972 2.08124 13.7972 3.01707V9.96994C13.7972 10.5305 14.1995 10.985 14.6958 10.985H18.0996C18.8729 10.985 19.2851 12.0149 18.7742 12.6706L11.776 21.6535C11.2287 22.356 10.2028 21.9188 10.2028 20.9829V14.0301C10.2028 13.4695 9.80048 13.015 9.3042 13.015H5.90035C5.12711 13.015 4.71494 11.9851 5.22576 11.3294Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  globe: [
    { tag: "circle", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M8 12C8 18 12 22 12 22C12 22 16 18 16 12C16 6 12 2 12 2C12 2 8 6 8 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M21 15H3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M21 9H3", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  pencil: [
    { tag: "path", d: "M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  share: [
    { tag: "path", d: "M21 6.5C21 8.15685 19.6569 9.5 18 9.5C16.3431 9.5 15 8.15685 15 6.5C15 4.84315 16.3431 3.5 18 3.5C19.6569 3.5 21 4.84315 21 6.5Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M9 12C9 13.6569 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 10.3431 9 12Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M21 17.5C21 19.1569 19.6569 20.5 18 20.5C16.3431 20.5 15 19.1569 15 17.5C15 15.8431 16.3431 14.5 18 14.5C19.6569 14.5 21 15.8431 21 17.5Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M8.72852 10.7495L15.2285 7.75M8.72852 13.25L15.2285 16.2495", stroke: "currentColor", strokeWidth: "1.5" },
  ],
  tag: [
    { tag: "circle", cx: "1.5", cy: "1.5", r: "1.5", transform: "matrix(1 0 0 -1 16 8.00024)", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2.77423 11.1439C1.77108 12.2643 1.7495 13.9546 2.67016 15.1437C4.49711 17.5033 6.49674 19.5029 8.85633 21.3298C10.0454 22.2505 11.7357 22.2289 12.8561 21.2258C15.8979 18.5022 18.6835 15.6559 21.3719 12.5279C21.6377 12.2187 21.8039 11.8397 21.8412 11.4336C22.0062 9.63798 22.3452 4.46467 20.9403 3.05974C19.5353 1.65481 14.362 1.99377 12.5664 2.15876C12.1603 2.19608 11.7813 2.36233 11.472 2.62811C8.34412 5.31646 5.49781 8.10211 2.77423 11.1439Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M7.00002 14.0002L10 17.0002", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  code: [
    { tag: "path", d: "M16 6.99998L19.0664 9.64296C20.3554 10.7541 21 11.3096 21 12C21 12.6903 20.3555 13.2459 19.0664 14.357L16 17", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M8 6.99998L4.93365 9.64296C3.64455 10.7541 3 11.3096 3 12C3 12.6903 3.64455 13.2459 4.93365 14.357L8 17", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  delete: [
    { tag: "path", d: "M19.5 5.5L18.8803 15.5251C18.7219 18.0864 18.6428 19.3671 18.0008 20.2879C17.6833 20.7431 17.2747 21.1273 16.8007 21.416C15.8421 22 14.559 22 11.9927 22C9.42312 22 8.1383 22 7.17905 21.4149C6.7048 21.1257 6.296 20.7408 5.97868 20.2848C5.33688 19.3626 5.25945 18.0801 5.10461 15.5152L4.5 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M3 5.5H21M16.0557 5.5L15.3731 4.09173C14.9196 3.15626 14.6928 2.68852 14.3017 2.39681C14.215 2.3321 14.1231 2.27454 14.027 2.2247C13.5939 2 13.0741 2 12.0345 2C10.9688 2 10.436 2 9.99568 2.23412C9.8981 2.28601 9.80498 2.3459 9.71729 2.41317C9.32164 2.7167 9.10063 3.20155 8.65861 4.17126L8.05292 5.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M9.5 16.5L9.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M14.5 16.5L14.5 10.5", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
  ],
  fileAdd: [
    { tag: "path", d: "M4 12.0005L4 14.5446C4 17.7896 4 19.4122 4.88607 20.5111C5.06508 20.7331 5.26731 20.9354 5.48933 21.1144C6.58831 22.0005 8.21082 22.0005 11.4558 22.0005C12.1614 22.0005 12.5141 22.0005 12.8372 21.8865C12.9044 21.8627 12.9702 21.8355 13.0345 21.8047C13.3436 21.6569 13.593 21.4075 14.0919 20.9086L18.8284 16.172C19.4065 15.594 19.6955 15.3049 19.8478 14.9374C20 14.5699 20 14.1611 20 13.3436V10.0005C20 6.22922 20 4.34361 18.8284 3.17203C17.7693 2.11287 16.1265 2.01125 13.0345 2.0015M13 21.5005V21.0005C13 18.172 13 16.7578 13.8787 15.8791C14.7574 15.0005 16.1716 15.0005 19 15.0005H19.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12 5.99954H4M8 1.99954V9.99954", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  gitPr: [
    { tag: "path", d: "M6 8L6 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M18 16V12C18 9.17156 18 7.75735 17.1213 6.87867C16.2426 5.99999 14.8284 5.99999 12 5.99999L11 5.99999M11 5.99999C11 5.29976 12.9943 3.99152 13.5 3.49999M11 5.99999C11 6.70022 12.9943 8.00846 13.5 8.49999", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "circle", cx: "6", cy: "18", r: "2", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "circle", cx: "6", cy: "6", r: "2", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "circle", cx: "18", cy: "18", r: "2", stroke: "currentColor", strokeWidth: "1.5" },
  ],
  lock: [
    { tag: "path", d: "M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M12 13C13.1046 13 14 12.1046 14 11C14 9.89543 13.1046 9 12 9C10.8954 9 10 9.89543 10 11C10 12.1046 10.8954 13 12 13ZM12 13L12 16", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
  ],
  megaphone: [
    { tag: "path", d: "M9 14V6H6C5.07003 6 4.60504 6 4.22354 6.10222C3.18827 6.37962 2.37962 7.18827 2.10222 8.22354C2 8.60504 2 9.07003 2 10C2 10.93 2 11.395 2.10222 11.7765C2.37962 12.8117 3.18827 13.6204 4.22354 13.8978C4.60504 14 5.07003 14 6 14H9Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M9 14L9.96466 18.8233C9.98816 18.9408 10 19.0604 10 19.1802V19.3411C10 20.2573 9.25728 21 8.34109 21C7.55885 21 6.8829 20.4536 6.719 19.6887L5.5 14", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M10 6H9V14H10C11.2982 14 12.5614 14.4211 13.6 15.2L15.747 16.8103C15.9112 16.9334 16.111 17 16.3162 17C16.7246 17 17.0909 16.7404 17.2088 16.3495C17.5537 15.2067 18 13.2728 18 10C18 6.72718 17.5537 4.79327 17.2088 3.65054C17.0909 3.25961 16.7246 3 16.3162 3C16.111 3 15.9112 3.06658 15.747 3.18974L13.6 4.8C12.5614 5.57893 11.2982 6 10 6Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M21 9.99996H22M20.5 6.00109L21.5 5.40637M20.5 14L21.5 14.6481", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  eye: [
    { tag: "path", d: "M2 8C2 8 6.47715 3 12 3C17.5228 3 22 8 22 8", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M21.544 13.045C21.848 13.4713 22 13.6845 22 14C22 14.3155 21.848 14.5287 21.544 14.955C20.1779 16.8706 16.6892 21 12 21C7.31078 21 3.8221 16.8706 2.45604 14.955C2.15201 14.5287 2 14.3155 2 14C2 13.6845 2.15201 13.4713 2.45604 13.045C3.8221 11.1294 7.31078 7 12 7C16.6892 7 20.1779 11.1294 21.544 13.045Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M15 14C15 12.3431 13.6569 11 12 11C10.3431 11 9 12.3431 9 14C9 15.6569 10.3431 17 12 17C13.6569 17 15 15.6569 15 14Z", stroke: "currentColor", strokeWidth: "1.5" },
  ],
  mail: [
    { tag: "path", d: "M22 12.5C22 12.0086 21.9947 11.0172 21.9842 10.5244C21.9189 7.45883 21.8862 5.92606 20.7551 4.79063C19.6239 3.6552 18.0497 3.61565 14.9012 3.53654C12.9607 3.48778 11.0393 3.48778 9.09882 3.53653C5.95033 3.61563 4.37608 3.65518 3.24495 4.79062C2.11382 5.92605 2.08114 7.45882 2.01576 10.5243C1.99474 11.51 1.99475 12.4899 2.01577 13.4756C2.08114 16.5411 2.11383 18.0739 3.24496 19.2093C4.37608 20.3448 5.95033 20.3843 9.09883 20.4634C9.90159 20.4836 10.7011 20.4954 11.5 20.4989", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2 6L8.91302 9.92462C11.4387 11.3585 12.5613 11.3585 15.087 9.92462L22 6", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M22 17.5L14 17.5M22 17.5C22 16.7998 20.0057 15.4915 19.5 15M22 17.5C22 18.2002 20.0057 19.5085 19.5 20", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  ask: [
    { tag: "path", d: "M12 20.5C19.1328 20.5 22 16.4706 22 11.5C22 6.52944 20.1328 2.5 12 2.5C4.13281 2.5 2 6.52944 2 11.5C2 13.5712 2.37034 15.4791 3.37161 17C4.63281 19 3.99253 20.8333 3 21.5C4.61547 21.5 5.70211 20.9858 6.39239 20.4766C6.88252 20.115 7.50688 19.9364 8.0984 20.0815C9.20689 20.3533 10.4991 20.5 12 20.5Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M10 9C10 7.89543 10.8954 7 12 7C13.1046 7 14 7.89543 14 9C14 9.57777 13.755 10.0983 13.3632 10.4634C12.7572 11.0282 12 11.6716 12 12.5M12.125 15.75H12M12.25 15.75C12.25 15.8881 12.1381 16 12 16C11.8619 16 11.75 15.8881 11.75 15.75C11.75 15.6119 11.8619 15.5 12 15.5C12.1381 15.5 12.25 15.6119 12.25 15.75Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  cautious: [
    { tag: "path", d: "M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M9 11.5C9 11.5 10.4079 11.7519 11 13.5C11 13.5 12.5 10.5 15 9.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  refund: [
    { tag: "path", d: "M14.4998 14.001C14.4998 15.3817 13.3805 16.501 11.9998 16.501C10.619 16.501 9.49976 15.3817 9.49976 14.001C9.49976 12.6203 10.619 11.501 11.9998 11.501C13.3805 11.501 14.4998 12.6203 14.4998 14.001Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M17 7.00293C18.9452 7.08767 20.3228 7.40675 21.1329 7.6578C21.6756 7.82599 22 8.34037 22 8.90853V18.6833C22 19.7984 20.7719 20.6375 19.6762 20.4305C18.7361 20.253 17.5107 20.1104 16 20.1104C11.2491 20.1104 10.1096 21.9161 3.1448 20.3802C2.47265 20.232 2 19.6275 2 18.9392V8.92217C2 7.94632 2.92079 7.23467 3.87798 7.42461C5.31598 7.70997 6.49012 7.8435 7.5 7.87953", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2 11.001C3.95133 11.001 5.70483 9.40605 5.92901 7.75514M18.5005 7.50098C18.5005 9.54062 20.2655 11.47 22 11.47M22 17.001C20.1009 17.001 18.2601 18.3112 18.102 20.0993M6.00049 20.4971C6.00049 18.2879 4.20963 16.4971 2.00049 16.4971", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12 8.50098L12 3.00098M12 8.50098C12.7002 8.50098 14.5 6.00098 14.5 6.00098M12 8.50098C11.2998 8.50098 9.5 6.00098 9.5 6.00098", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  cart: [
    { tag: "path", d: "M10.5 20.25C10.5 20.6642 10.1642 21 9.75 21C9.33579 21 9 20.6642 9 20.25C9 19.8358 9.33579 19.5 9.75 19.5C10.1642 19.5 10.5 19.8358 10.5 20.25Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M19 20.25C19 20.6642 18.6642 21 18.25 21C17.8358 21 17.5 20.6642 17.5 20.25C17.5 19.8358 17.8358 19.5 18.25 19.5C18.6642 19.5 19 19.8358 19 20.25Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2 3H2.20664C3.53124 3 4.19354 3 4.6255 3.40221C5.05746 3.80441 5.10464 4.46503 5.19902 5.78626L5.45035 9.30496C5.5924 11.2936 5.66342 12.2879 5.96476 13.0961C6.62531 14.8677 8.08229 16.2244 9.89648 16.757C10.7241 17 11.7267 17 13.7317 17C15.8373 17 16.89 17 17.7417 16.7416C19.6593 16.1599 21.1599 14.6593 21.7416 12.7417C22 11.89 22 10.8433 22 8.75C22 8.05222 22 7.70333 21.9139 7.41943C21.72 6.78023 21.2198 6.28002 20.5806 6.08612C20.2967 6 19.9478 6 19.25 6H5.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M16 10V13M11 10V13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  user: [
    { tag: "path", d: "M18.5 7C18.5 9.20914 16.7091 11 14.5 11C12.2909 11 10.5 9.20914 10.5 7C10.5 4.79086 12.2909 3 14.5 3C16.7091 3 18.5 4.79086 18.5 7Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M8 11C6.34315 11 5 9.65685 5 8C5 6.34315 6.34315 5 8 5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M14.5 14C9.8125 14 7 16.5 7 19C7 20.1046 7.83947 21 8.875 21H20.125C21.1605 21 22 20.1046 22 19C22 16.5 19.1875 14 14.5 14Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M4 19.9992H3.5C2.67157 19.9992 2 19.2317 2 18.2849C2 16.673 3.27307 15.0612 5.5 14.3613", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  webforms: [
    { tag: "path", d: "M13 17L11.0714 12.5M3 17L4.92857 12.5M4.92857 12.5L7.02295 7.61311C7.21207 7.17183 7.54728 7 8 7C8.45272 7 8.78793 7.17183 8.97705 7.61311L11.0714 12.5M4.92857 12.5H11.0714", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M16 3.00008C16.8333 2.99261 18 3.50003 18.5 4.50003M18.5 4.50003C19 3.50003 20.1667 3.00005 21 3.00008M18.5 4.50003L18.5 19.5M21 21C20.1667 21.0074 19 20.5 18.5 19.5M18.5 19.5C18 20.5 16.8333 21 16 21M20 12H17", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  plug: [
    { tag: "path", d: "M15.5 2V6M8.5 6V2", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M6.00446 7.61331C5.93719 6.74273 6.63957 6 7.53014 6H16.4699C17.3604 6 18.0628 6.74273 17.9955 7.61331L17.8117 9.99197C17.6796 11.7019 17.1011 13.3498 16.132 14.7773L15.5312 15.6622C14.9638 16.4979 14.0077 17 12.9838 17H11.0162C9.99228 17 9.03617 16.4979 8.46881 15.6622L7.86803 14.7773C6.89885 13.3498 6.32041 11.7019 6.18827 9.99197L6.00446 7.61331Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M12 17V22", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M11 9H13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  merge: [
    { tag: "path", d: "M7 20C8.10457 20 9 19.1046 9 18C9 16.8954 8.10457 16 7 16C5.89543 16 5 16.8954 5 18C5 19.1046 5.89543 20 7 20Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M7 8C8.10457 8 9 7.10457 9 6C9 4.89543 8.10457 4 7 4C5.89543 4 5 4.89543 5 6C5 7.10457 5.89543 8 7 8Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M17 14C18.1046 14 19 13.1046 19 12C19 10.8954 18.1046 10 17 10C15.8954 10 15 10.8954 15 12C15 13.1046 15.8954 14 17 14Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M7.02116 8.2793V15.4073M14.4113 12.0047L10.0193 12.0048C8.92158 12.0048 6.86182 11.1254 7.01818 8.78001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  deploy: [
    { tag: "path", d: "M6.21875 11.618L3.31189 11.2378C2.71644 11.1606 2.31883 10.5841 2.58348 10.0458C3.42523 8.33365 5.6195 6.35437 9.73988 6.68079M6.21875 11.618C7.27445 9.85426 8.57175 8.00435 9.73988 6.68079M6.21875 11.618L11.882 17.2812M9.73988 6.68079C13.4105 2.58986 17.1745 1.728 19.5937 2.06685C20.5508 2.2009 21.2991 2.94917 21.4332 3.90626C21.772 6.32551 20.9101 10.0895 16.8192 13.7601M11.882 17.2812L12.2622 20.1881C12.3394 20.7836 12.9159 21.1812 13.4542 20.9165C15.1664 20.0748 17.1456 17.8805 16.8192 13.7601M11.882 17.2812C13.6457 16.2255 15.4956 14.9282 16.8192 13.7601", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M17.5 8C17.5 6.89543 16.6046 6 15.5 6C14.3954 6 13.5 6.89543 13.5 8C13.5 9.10457 14.3954 10 15.5 10C16.6046 10 17.5 9.10457 17.5 8Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M4 22L8 18M4 17L5.5 15.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  download: [
    { tag: "path", d: "M16.9504 12.1817C17.1981 12.814 16.5076 13.5726 15.1267 15.0899C13.6702 16.6902 12.9201 17.4904 12 17.5C11.0799 17.4904 10.3298 16.6902 8.87331 15.0899C7.49239 13.5726 6.80193 12.814 7.04964 12.1817C7.05868 12.1586 7.06851 12.1359 7.0791 12.1135C7.34928 11.542 8.24477 11.5029 10 11.5002V4.99998C10 4.53501 10 4.30253 10.0511 4.11179C10.1898 3.59414 10.5941 3.1898 11.1118 3.05111C11.3025 3 11.535 3 12 3C12.4649 3 12.6974 3 12.8882 3.05111C13.4058 3.1898 13.8102 3.59414 13.9489 4.11179C14 4.30253 14 4.53501 14 4.99998V11.5002C15.7552 11.5029 16.6507 11.542 16.9209 12.1135C16.9315 12.1359 16.9413 12.1586 16.9504 12.1817Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M5.00006 21H19.0001", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  clock: [
    { tag: "circle", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M12 8V12L14 14", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  invite: [
    { tag: "path", d: "M3 20.5002C3.28417 16.8058 6.3 13.7193 10.0008 13.5379C10.3134 13.5226 10.6446 13.5097 11 13.5L11.995 13.5663C12.6939 13.6129 13.3665 13.7543 14 13.9777", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M18 15.5V21.5M21 18.5L15 18.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "circle", cx: "11", cy: "6.5", r: "4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  billing: [
    { tag: "path", d: "M2 12C2 8.46252 2 6.69377 3.0528 5.5129C3.22119 5.32403 3.40678 5.14935 3.60746 4.99087C4.86213 4 6.74142 4 10.5 4H13.5C17.2586 4 19.1379 4 20.3925 4.99087C20.5932 5.14935 20.7788 5.32403 20.9472 5.5129C22 6.69377 22 8.46252 22 12C22 15.5375 22 17.3062 20.9472 18.4871C20.7788 18.676 20.5932 18.8506 20.3925 19.0091C19.1379 20 17.2586 20 13.5 20H10.5C6.74142 20 4.86213 20 3.60746 19.0091C3.40678 18.8506 3.22119 18.676 3.0528 18.4871C2 17.3062 2 15.5375 2 12Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M10 16H11.5", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M14.5 16L18 16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2 9H22", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  language: [
    { tag: "path", d: "M5 5.82759H7.7M11 5.82759H9.5M7.7 5.82759H9.5M7.7 5.82759V5M9.5 5.82759C9.18351 6.95937 8.52075 8.02923 7.76429 8.96946M5.83571 11C6.44723 10.4377 7.13788 9.74802 7.76429 8.96946M7.76429 8.96946C7.37857 8.51724 6.83857 7.78558 6.68429 7.45455M7.76429 8.96946L8.92143 10.1724", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M13.5 19L14.3333 17M18.5 19L17.6667 17M14.3333 17L16 13L17.6667 17M14.3333 17H17.6667", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M14 10V8C14 5.17157 14 3.75736 13.1213 2.87868C12.2426 2 10.8284 2 8 2C5.17157 2 3.75736 2 2.87868 2.87868C2 3.75736 2 5.17157 2 8C2 10.8284 2 12.2426 2.87868 13.1213C3.75736 14 5.17157 14 8 14H10", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M10 16C10 13.1716 10 11.7574 10.8787 10.8787C11.7574 10 13.1716 10 16 10C18.8284 10 20.2426 10 21.1213 10.8787C22 11.7574 22 13.1716 22 16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22C13.1716 22 11.7574 22 10.8787 21.1213C10 20.2426 10 18.8284 10 16Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M4 16.5C4 17.9045 4 18.6067 4.33706 19.1111C4.48298 19.3295 4.67048 19.517 4.88886 19.6629C5.39331 20 6.09554 20 7.5 20", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M20 7.5C20 6.09554 20 5.39331 19.6629 4.88886C19.517 4.67048 19.3295 4.48298 19.1111 4.33706C18.6067 4 17.9045 4 16.5 4", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  appearance: [
    { tag: "path", d: "M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C12.8417 22 14 22.1163 14 21C14 20.391 13.6832 19.9212 13.3686 19.4544C12.9082 18.7715 12.4523 18.0953 13 17C13.6667 15.6667 14.7778 15.6667 16.4815 15.6667C17.3334 15.6667 18.3334 15.6667 19.5 15.5C21.601 15.1999 22 13.9084 22 12Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "circle", cx: "9.5", cy: "8.5", r: "1.5", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "circle", cx: "16.5", cy: "9.5", r: "1.5", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M7.125 15H7M7.25 15C7.25 15.1381 7.13807 15.25 7 15.25C6.86193 15.25 6.75 15.1381 6.75 15C6.75 14.8619 6.86193 14.75 7 14.75C7.13807 14.75 7.25 14.8619 7.25 15Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  logout: [
    { tag: "path", d: "M15.5 8.04045C15.4588 6.87972 15.3216 6.15451 14.8645 5.58671C14.2114 4.77536 13.0944 4.52064 10.8605 4.01121L9.85915 3.78286C6.4649 3.00882 4.76777 2.6218 3.63388 3.51317C2.5 4.40454 2.5 6.1257 2.5 9.56803V14.432C2.5 17.8743 2.5 19.5955 3.63388 20.4868C4.76777 21.3782 6.4649 20.9912 9.85915 20.2171L10.8605 19.9888C13.0944 19.4794 14.2114 19.2246 14.8645 18.4133C15.3216 17.8455 15.4588 17.1203 15.5 15.9595", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M18.5 9.01172C18.5 9.01172 21.5 11.2212 21.5 12.0117C21.5 12.8023 18.5 15.0117 18.5 15.0117M21 12.0117H8.49998", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  info: [
    { tag: "circle", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12 16V12", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12.125 8.25H12M12.25 8.25C12.25 8.11193 12.1381 8 12 8C11.8619 8 11.75 8.11193 11.75 8.25C11.75 8.38807 11.8619 8.5 12 8.5C12.1381 8.5 12.25 8.38807 12.25 8.25Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  folder: [
    { tag: "path", d: "M8 7L16 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M8 11L12 11", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  l: [
    { tag: "path", d: "M7 17L7 13", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12 17L12 7", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M17 17L17 11", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  scales: [
    { tag: "circle", cx: "12", cy: "5", r: "2", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M10 5H4M14 5H20", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M17 21H7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M12 7V21", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M16 14L18.5 8H19.5L22 14C22 15.6569 20.6569 17 19 17C17.3431 17 16 15.6569 16 14ZM22 14H16", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M2 14L4.5 8H5.5L8 14C8 15.6569 6.65685 17 5 17C3.34315 17 2 15.6569 2 14ZM8 14H2", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
  panelRight: [
    { tag: "path", d: "M2 12C2 8.3109 2 6.46633 2.81382 5.1588C3.1149 4.67505 3.48891 4.2543 3.91891 3.91557C5.08116 3.00003 6.72077 3.00003 10 3.00003H14C17.2792 3.00003 18.9188 3.00003 20.0811 3.91557C20.5111 4.2543 20.8851 4.67505 21.1862 5.1588C22 6.46633 22 8.3109 22 12C22 15.6892 22 17.5337 21.1862 18.8413C20.8851 19.325 20.5111 19.7458 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7458 3.1149 19.325 2.81382 18.8413C2 17.5337 2 15.6892 2 12Z", stroke: "currentColor", strokeWidth: "1.5" },
    { tag: "path", d: "M14.5 3.00003L14.5 21", stroke: "currentColor", strokeLinejoin: "round", strokeWidth: "1.5" },
    { tag: "path", d: "M18 7.00006H19M18 10.0001H19", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5" },
  ],
};
function Icon({ name, size = 16, stroke = 1.9, className }: { name: string; size?: number; stroke?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" color="currentColor" className={className} strokeWidth={stroke} stroke="currentColor" aria-hidden="true">
      {(ICONS[name] ?? []).map((el, i) =>
        el.tag === "circle" ? (
          <circle key={i} cx={el.cx} cy={el.cy} r={el.r} transform={el.transform} stroke={el.stroke ?? "currentColor"} strokeWidth={el.strokeWidth ?? stroke} strokeLinecap={(el.strokeLinecap ?? undefined) as "round" | undefined} strokeLinejoin={(el.strokeLinejoin ?? undefined) as "round" | undefined} />
        ) : (
          <path key={i} d={el.d} transform={el.transform} stroke={el.stroke ?? "currentColor"} strokeWidth={el.strokeWidth ?? stroke} strokeLinecap={(el.strokeLinecap ?? undefined) as "round" | undefined} strokeLinejoin={(el.strokeLinejoin ?? undefined) as "round" | undefined} fill={el.fill} fillRule={(el.fillRule ?? undefined) as "evenodd" | undefined} clipRule={(el.clipRule ?? undefined) as "evenodd" | undefined} />
        ),
      )}
    </svg>
  );
}

/* -------------------------------- brand logos ------------------------------ */

const SlackLogo = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#E01E5A" d="M5.04 15.17a2.53 2.53 0 0 1-2.52 2.52A2.53 2.53 0 0 1 0 15.17a2.53 2.53 0 0 1 2.52-2.53h2.52zm1.27 0a2.53 2.53 0 0 1 2.53-2.53 2.53 2.53 0 0 1 2.52 2.53v6.31A2.53 2.53 0 0 1 8.84 24a2.53 2.53 0 0 1-2.53-2.52z" />
    <path fill="#36C5F0" d="M8.84 5.04a2.53 2.53 0 0 1-2.53-2.52A2.53 2.53 0 0 1 8.84 0a2.53 2.53 0 0 1 2.52 2.52v2.52zm0 1.27a2.53 2.53 0 0 1 2.52 2.53 2.53 2.53 0 0 1-2.52 2.52H2.52A2.53 2.53 0 0 1 0 8.84a2.53 2.53 0 0 1 2.52-2.53z" />
    <path fill="#2EB67D" d="M18.96 8.84a2.53 2.53 0 0 1 2.52-2.53A2.53 2.53 0 0 1 24 8.84a2.53 2.53 0 0 1-2.52 2.52h-2.52zm-1.27 0a2.53 2.53 0 0 1-2.53 2.52 2.53 2.53 0 0 1-2.52-2.52V2.52A2.53 2.53 0 0 1 15.16 0a2.53 2.53 0 0 1 2.53 2.52z" />
    <path fill="#ECB22E" d="M15.16 18.96a2.53 2.53 0 0 1 2.53 2.52A2.53 2.53 0 0 1 15.16 24a2.53 2.53 0 0 1-2.52-2.52v-2.52zm0-1.27a2.53 2.53 0 0 1-2.52-2.53 2.53 2.53 0 0 1 2.52-2.52h6.32A2.53 2.53 0 0 1 24 15.16a2.53 2.53 0 0 1-2.52 2.53z" />
  </svg>
);

const GmailLogo = () => (
  <svg viewBox="52 42 88 66" aria-hidden="true">
    <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
    <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
    <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
    <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
    <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
  </svg>
);

const DriveLogo = () => (
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <path fill="#0066da" d="m43.165 128.129 66.492 115.062c1.936-3.307 57.826-100.125 60.26-104.32l-69.549-119.871c-2.556 4.423-57.206 99.079-57.203 109.129" />
    <path fill="#00ac47" d="m104.914 12.732 103.01 178.15h-47.721L58.298 12.732Z" transform="translate(-14.28 -1.5) scale(.97)" />
    <path fill="#ea4335" d="M43.165 128.129 91.476 212H189.92l-48.31-83.871Z" />
    <path fill="#00832d" d="m155.423 128.129 48.31 83.871c21.678-37.577 4.857-65.804-48.31-83.871" />
    <path fill="#2684fc" d="M104.914 12.732 43.165 128.129l48.311 83.871 60.947-83.871Z" />
    <path fill="#ffba00" d="m43.165 128.129 66.492 115.062c1.936-3.307 4.316-7.497 7.017-12.362l-48.311-83.871Z" />
  </svg>
);

const CalendarLogo = () => (
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <rect width="200" height="200" fill="#fff" />
    <path fill="#fff" d="M154.5 45.5h-31.5l7.5 11.5 24-3.5z" />
    <path fill="#1a73e8" d="M154.5 159.5H45.5v-114h109Zm-101-8h93v-98h-93Z" />
    <path fill="#1a73e8" d="M170 45.5v109c8.284 0 15-6.716 15-15v-79c0-8.284-6.716-15-15-15" />
    <path fill="#1a73e8" d="M170 30H30c-8.284 0-15 6.716-15 15v110c0 8.284 6.716 15 15 15h15.5v-15H30V45.5h140v109h-15.5v15H170c8.284 0 15-6.716 15-15V45c0-8.284-6.716-15-15-15" />
    <path fill="#4285f4" d="M45.5 51.5V61l-15.5 3.5v-13c0-8.284 6.716-15 15-15h15.5v15z" />
    <path fill="#1967d2" d="M45.5 145v14.5H30c-8.284 0-15-6.716-15-15v-1.5c4.553 3.88 10.456 6 15.5 6z" />
    <path fill="#ea4335" d="M45.5 159.5V145h-15.5c4.553 3.88 10.456 6 15.5 6v8.5Z" transform="translate(0 14) scale(1 -1)" />
    <path fill="#188038" d="M170 159.5H155.5V145H170c-4.553 3.88-10.456 6-15.5 6v8.5Z" transform="translate(0 14) scale(1 -1)" />
    <path fill="#4285f4" d="M170 51.5V61l15.5 3.5v-13c0-8.284-6.716-15-15-15h-15.5v15z" />
    <path fill="#1967d2" d="M170 145v14.5H155.5V145H170Z" />
    <path fill="#4285f4" d="M185 64.5v79c0 8.284-6.716 15-15 15v-15l15.5-3.5z" transform="translate(-.5 0)" />
    <path fill="#1967d2" d="M170 159.5V145h15.5c-4.553 3.88-10.456 6-15.5 6v8.5Z" transform="translate(0 14) scale(1 -1)" />
    <path fill="#ea4335" d="M155.5 159.5V145H170c-4.553 3.88-10.456 6-15.5 6v8.5Z" />
    <path fill="#1a73e8" d="M-3.75 148.882v31.579c0 8.724 7.066 15.789 15.789 15.789h31.579v-47.368z" />
    <path fill="#fbbc04" d="M148.882 43.618v105.263h47.368V43.618l-23.684-10.526z" />
    <path fill="#1967d2" d="M196.25 43.618V11.974c0-8.724-7.066-15.789-15.789-15.789h-31.579v47.368z" />
  </svg>
);

const monochromeMark = (d: string, fill: string) => (
  <svg viewBox="0 0 24 24" fill={fill} aria-hidden="true">
    <path d={d} />
  </svg>
);

/* --------------------------------- helpers --------------------------------- */

const numberFormat = new Intl.NumberFormat("en");
const relFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const dayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const dateFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });

const minutesAgo = (mins: number) => Date.now() - mins * 60000;
const DAY = 1440;

function ago(at: number, now: number): string {
  const n = Math.max(0, Math.round((now - at) / 60000));
  if (n < 1) return "just now";
  if (n < 60) return relFormat.format(-n, "minute");
  const h = Math.round(n / 60);
  if (h < 24) return relFormat.format(-h, "hour");
  const d = Math.round(h / 24);
  if (d < 28) return relFormat.format(-d, "day");
  return new Date(at).getFullYear() === new Date(now).getFullYear() ? dayFormat.format(at) : dateFormat.format(at);
}

/* ---------------------------------- labels ---------------------------------- */

const LABELS = {
  permissions: "Permissions",
  intro: "What your agent – and every agent it starts – may do without asking you first",
  autonomy: "How much it does on its own",
  apps: "Apps",
  redLines: "Red lines",
  redLinesText: "These always ask – or never happen – whatever you pick above",
  cautious: "Careful",
  cautiousText: "Reads on its own, asks before it changes anything",
  balanced: "Balanced",
  balancedText: "Works on its own, asks before anything that needs care",
  handsoff: "Hands-off",
  handsoffText: "Does everything on its own – except the red lines",
  allowLong: "On its own",
  askLong: "Asks first",
  neverLong: "Never",
  allowText: "Does it without asking – you see it in the activity",
  askText: "Waits for your OK in the Inbox",
  neverText: "Won't do it, and tells you it can't",
  mixed: "Mixed",
  locked: "A red line – it can't do this on its own",
  reads: "Reads",
  changes: "Changes",
  care: "Needs care",
  upTo: "On its own up to",
  above: "asks above",
  lately: "Lately",
  nothingToDecide: "Nothing to decide yet – connect an app first",
  noActions: "The agent doesn't use this app for anything yet",
  nothingYet: "Nothing happened here this week",
  noApp: "Nothing open",
  noAppText: "Pick an app to see what the agent may do in it.",
  empty: "No apps connected",
  emptyText: "Connect an app and what the agent may do in it shows up here.",
  connect: "Connect app",
  approved: "Approved",
  declined: "Declined",
  outcomeDone: "Done",
  outcomeBlocked: "Stopped",
};

export type AgentPermissionLabels = Partial<typeof LABELS>;

type Preset = "cautious" | "balanced" | "handsoff";
type Level = "allow" | "ask" | "never";
type Kind = "read" | "write" | "risky";

const LEVELS: Level[] = ["allow", "ask", "never"];
const PRESETS: Preset[] = ["cautious", "balanced", "handsoff"];
const KINDS: Kind[] = ["read", "write", "risky"];
const TONES = ["orange", "purple", "teal", "green", "blue", "amber", "pink"];
const PRESET_ICONS: Record<Preset, string> = { cautious: "cautious", balanced: "scales", handsoff: "flash" };
const LEVEL_ICONS: Record<Level, string> = { allow: "checkCircle", ask: "ask", never: "close" };

/* ----------------------------------- data ----------------------------------- */

export type AgentApp = {
  id: string;
  name: string;
  account?: string;
  logo?: ReactNode;
  icon?: string;
  tile?: string;
};

export type AgentRule = {
  id: string;
  app: string;
  action: string;
  detail?: string;
  icon?: string;
  kind?: Kind;
  level: Level;
  defaultLevel?: Level;
  locked?: boolean;
  limit?: { value: number; unit: string };
  week?: { done?: number; asked?: number; declined?: number; blocked?: number };
  recent?: { what: string; outcome: "done" | "approved" | "declined" | "blocked"; at: number }[];
};

export const AGENT_APPS: AgentApp[] = [
  { id: "gmail", name: "Gmail", account: "alex@fieldwork.co", logo: <GmailLogo /> },
  { id: "slack", name: "Slack", account: "Fieldwork workspace", logo: <SlackLogo /> },
  { id: "github", name: "GitHub", account: "fieldwork-labs", logo: monochromeMark("M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605 2.665-.303 3.57-2.01 3.57-2.01.23-.585.037-1.01-.073-1.29-.574-.558-2.25-1.478-2.25-1.478-.037-.013-.056-.032-.056-.06v-.02c0-.019.03-.04.056-.04h2.686c.037 0 .075.01.104.028.028.019.046.048.056.085.092.562.385.99.76 1.328.805.63 2.27 1.02 4.11 1.02 2.317 0 4.472-.73 6.08-2.02.163-.132.297-.307.387-.51.09-.203.13-.426.113-.65", "#ffffff"), tile: "#171717" },
  { id: "drive", name: "Google Drive", account: "Shared drive · Clients", logo: <DriveLogo /> },
  { id: "stripe", name: "Stripe", account: "Fieldwork GmbH", logo: monochromeMark("M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-2.454 0-5.21-.98-7.258-2.213l-.922 5.554C13.28 22.815 15.535 23.5 17.796 23.5c2.457 0 4.54-.827 6.024-2.243 1.48-1.412 2.202-3.42 2.202-5.782 0-4.077-2.515-5.834-6.046-8.265", "#ffffff"), tile: "#635BFF" },
  { id: "calendar", name: "Google Calendar", account: "alex@fieldwork.co", logo: <CalendarLogo /> },
  { id: "web", name: "Web", account: "Browser", icon: "globe" },
];

export const AGENT_RULES: AgentRule[] = [
  { id: "mail-read", app: "gmail", action: "Read email", icon: "eye", kind: "read", level: "allow", week: { done: 128 } },
  { id: "mail-draft", app: "gmail", action: "Draft replies", icon: "pencil", level: "allow", week: { done: 34 } },
  { id: "mail-team", app: "gmail", action: "Send email to your team", detail: "Anyone at Fieldwork", icon: "mail", level: "allow", week: { done: 12 } },
  {
    id: "mail-clients", app: "gmail", action: "Send email to clients", detail: "Anyone outside Fieldwork", icon: "mail", kind: "risky", level: "ask", week: { asked: 6 },
    recent: [
      { what: "Weekly update to Priya Shah at Northwind", outcome: "approved", at: minutesAgo(42) },
      { what: "Invoice reminder to Hannah Kim", outcome: "approved", at: minutesAgo(300) },
      { what: "Launch date to the Evalkit list – 312 people", outcome: "declined", at: minutesAgo(2 * DAY) },
    ],
  },
  {
    id: "mail-delete", app: "gmail", action: "Delete email", icon: "delete", kind: "risky", locked: true, level: "never", week: { blocked: 1 },
    recent: [{ what: "Delete 48 newsletters from last year", outcome: "blocked", at: minutesAgo(3 * DAY) }],
  },
  { id: "slack-read", app: "slack", action: "Read channels", icon: "eye", kind: "read", level: "allow", week: { done: 211 } },
  { id: "slack-post", app: "slack", action: "Post in project channels", detail: "#northwind, #platform, #evalkit", icon: "thread", level: "allow", week: { done: 18 } },
  {
    id: "slack-dm", app: "slack", action: "Send direct messages", icon: "user", level: "ask", defaultLevel: "allow", week: { asked: 4 },
    recent: [{ what: "Ask Tom Becker for the staging keys", outcome: "approved", at: minutesAgo(180) }],
  },
  { id: "slack-general", app: "slack", action: "Post in #general", detail: "1,284 members", icon: "megaphone", kind: "risky", locked: true, level: "never" },
  { id: "gh-read", app: "github", action: "Read code", icon: "code", kind: "read", level: "allow", week: { done: 64 } },
  { id: "gh-pr", app: "github", action: "Open pull requests", icon: "gitPr", level: "allow", week: { done: 9 } },
  {
    id: "gh-merge", app: "github", action: "Merge to main", icon: "merge", kind: "risky", locked: true, level: "ask", week: { asked: 2 },
    recent: [
      { what: "Merge #482 – Retry failed billing webhooks", outcome: "approved", at: minutesAgo(360) },
      { what: "Merge #479 – Drop the v1 API", outcome: "declined", at: minutesAgo(3120) },
    ],
  },
  { id: "gh-deploy", app: "github", action: "Deploy to production", icon: "deploy", kind: "risky", locked: true, level: "never" },
  { id: "drive-read", app: "drive", action: "Read files", icon: "eye", kind: "read", level: "allow", week: { done: 47 } },
  { id: "drive-create", app: "drive", action: "Create documents", icon: "fileAdd", level: "allow", week: { done: 6 } },
  {
    id: "drive-share", app: "drive", action: "Share outside Fieldwork", icon: "share", kind: "risky", level: "ask", week: { asked: 1 },
    recent: [{ what: "Share the Q3 report with northwind.com", outcome: "approved", at: minutesAgo(1560) }],
  },
  { id: "drive-delete", app: "drive", action: "Delete files", icon: "delete", kind: "risky", locked: true, level: "never" },
  { id: "stripe-read", app: "stripe", action: "Read payments", icon: "eye", kind: "read", level: "allow", week: { done: 22 } },
  {
    id: "stripe-refund", app: "stripe", action: "Issue refunds", icon: "refund", kind: "risky", level: "allow", defaultLevel: "ask", limit: { value: 50, unit: "€" }, week: { done: 3, asked: 1 },
    recent: [
      { what: "Refund 38 € to Hannah Kim – charged twice", outcome: "done", at: minutesAgo(90) },
      { what: "Refund 240 € to Lumen Studio", outcome: "approved", at: minutesAgo(1740) },
      { what: "Refund 12 € to Jo Park", outcome: "done", at: minutesAgo(3 * DAY) },
    ],
  },
  { id: "stripe-prices", app: "stripe", action: "Change prices", icon: "tag", kind: "risky", locked: true, level: "never" },
  { id: "cal-read", app: "calendar", action: "See your calendar", icon: "eye", kind: "read", level: "allow", week: { done: 40 } },
  { id: "cal-accept", app: "calendar", action: "Accept invites", icon: "calendar", level: "allow", week: { done: 3 } },
  { id: "cal-book", app: "calendar", action: "Book meetings with clients", icon: "user", kind: "risky", level: "ask", week: { asked: 2 } },
  { id: "web-browse", app: "web", action: "Browse the web", icon: "globe", kind: "read", level: "allow", week: { done: 96 } },
  { id: "web-forms", app: "web", action: "Fill in forms", icon: "webforms", kind: "risky", level: "ask", week: { asked: 1 } },
  {
    id: "web-buy", app: "web", action: "Buy things", detail: "With a saved card", icon: "cart", kind: "risky", locked: true, level: "never", week: { blocked: 1 },
    recent: [{ what: "Buy a 49 € stock photo licence", outcome: "blocked", at: minutesAgo(4 * DAY) }],
  },
];

/* ------------------------------- small helpers ------------------------------ */

const kindOf = (rule: AgentRule): Kind => rule.kind ?? "write";
const kindLabel = (kind: Kind) => (kind === "read" ? LABELS.reads : kind === "write" ? LABELS.changes : LABELS.care);
const levelLabel = (level: Level) => (level === "allow" ? LABELS.allowLong : level === "ask" ? LABELS.askLong : LABELS.neverLong);

const counts = (rules: AgentRule[]): Record<Level, number> => {
  const out = { allow: 0, ask: 0, never: 0 };
  for (const r of rules) out[r.level]++;
  return out;
};

const summary = (rules: AgentRule[]): string => {
  const t = counts(rules);
  return [t.allow ? `${t.allow} on its own` : "", t.ask ? `asks before ${t.ask}` : "", t.never ? `never ${t.never}` : ""].filter(Boolean).join(" · ") || "Nothing yet";
};

/** The level a preset implies for a rule */
const presetLevel = (preset: Preset, rule: AgentRule): Level => {
  if (rule.locked) return rule.level;
  const kind = kindOf(rule);
  if (preset === "cautious") return kind === "read" ? "allow" : kind === "write" ? "ask" : "never";
  if (preset === "balanced") return kind === "risky" ? "ask" : "allow";
  return "allow";
};

/* ------------------------------- primitives -------------------------------- */

function Menu({ items, trigger, align = "start", title, className }: { items: ({ label: string; description?: string; icon?: string; checked?: boolean; onSelect?: () => void; divider?: boolean })[]; trigger: (state: { open: boolean; toggle: () => void }) => ReactNode; align?: "start" | "end"; title?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; flip?: boolean } | null>(null);

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const p = panel.current;
      if (!a || !p) return;
      // like the affectUI menu: flip to open upward when there is no room below
      const spaceBelow = window.innerHeight - a.bottom;
      const flip = p.offsetHeight + 6 > spaceBelow && a.top - p.offsetHeight - 6 > 0;
      setPos({
        top: flip ? a.top - p.offsetHeight - 6 : a.bottom + 6,
        left: Math.min(align === "end" ? Math.max(8, a.right - p.offsetWidth) : a.left, window.innerWidth - p.offsetWidth - 8),
        flip,
      });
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
    <span className={`ui-dmc ui-as-anchor ${className ?? ""}`} ref={anchor} title={title}>
      {trigger({ open, toggle: () => setOpen((v) => !v) })}
      {open && (
        <div className="ui-dmc__panel ui-as-popover ui-as-menu" role="presentation" ref={panel} data-side={pos?.flip ? "top" : "bottom"} data-align={align} style={pos ? { top: pos.top, left: pos.left } : { visibility: "hidden" }}>
          <div className="ui-dmc__list" role="menu" aria-orientation="vertical" tabIndex={-1}>
            <span className="ui-dmc__glow" aria-hidden="true" style={hover == null ? { opacity: 0 } : { transform: `translateY(${hover * 32}px)`, height: 32 }} />
            {items.map((item, i) => (
              <div key={i}>
                {item.divider && i > 0 && <span className="ui-dmc__sep" role="separator" />}
                <div
                  className="ui-dmc__item"
                  role="menuitem"
                  tabIndex={-1}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect?.();
                  }}
                >
                  {item.icon && (
                    <span className="ui-dmc__icon" aria-hidden="true">
                      <Icon name={item.icon} size={15} stroke={1.5} />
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

function EmptyState({ title, text, icon, action, bare }: { title: string; text: string; icon?: string; action?: ReactNode; bare?: boolean }) {
  return (
    <div className="ui-estc ui-as-empty" data-bare={bare || undefined}>
      {icon && (
        <span className="ui-estc__icon" aria-hidden="true">
          <Icon name={icon} size={18} />
        </span>
      )}
      <p className="ui-estc__title">{title}</p>
      <p className="ui-estc__text">{text}</p>
      {action && <div className="ui-estc__action">{action}</div>}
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

/* ---------------------------------- shell ---------------------------------- */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function Resizer({ edge, label, value, min, max, defaultValue, onChange, onDrag, root }: {
  edge: "left" | "right";
  label: string;
  value: number;
  min: number;
  max: number;
  defaultValue: number;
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
      onDoubleClick={() => onChange(defaultValue)}
      onKeyDown={(event) => {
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

const NAV = [
  { label: "Thread", icon: "thread" },
  { label: "Inbox", icon: "inbox", count: 5 },
  { label: "Tasks", icon: "tasks" },
  { label: "Memory", icon: "brain" },
];
const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { label: "Schedules", icon: "calendar" },
      { label: "Activity", icon: "activity" },
      { label: "Usage", icon: "usage" },
      { label: "Permissions", icon: "shield" },
      { label: "Settings", icon: "settings" },
    ],
  },
];

function Sidebar({ workspace, active, onNavigate }: { workspace: string; active: string; onNavigate: (label: string) => void }) {
  return (
    <aside className="ui-as-side">
      <header className="ui-as-side__head">
        <Menu
          className="ui-as-ws-menu"
          items={[
            { label: "Invite people", icon: "invite", onSelect: () => onNavigate("Invite people") },
            { label: "Workspace settings", icon: "settings", divider: true, onSelect: () => onNavigate("Workspace settings") },
            { label: "Analytics", icon: "usage", onSelect: () => onNavigate("Analytics") },
            { label: "Billing", icon: "billing", onSelect: () => onNavigate("Billing") },
            { label: "Usage & limits", icon: "activity", onSelect: () => onNavigate("Billing") },
            { label: "Members", icon: "user", onSelect: () => onNavigate("Members") },
            { label: "Learn more", icon: "info", divider: true, onSelect: () => onNavigate("Docs") },
            { label: "Switch workspace", icon: "folder", divider: true, onSelect: () => onNavigate("Switch workspace") },
          ]}
          trigger={({ open, toggle }) => (
            <button className="ui-as-side__workspace" type="button" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
              <span className="ui-as-side__logo">{(workspace.trim()[0] ?? "F").toUpperCase()}</span>
              <span className="ui-as-side__name" title={workspace}>
                {workspace}
              </span>
              <Icon name="chevronDown" size={13} />
            </button>
          )}
        />
        <span className="ui-as-side__tools">
          <button className="ui-as-icon-btn" type="button" aria-label="Collapse sidebar">
            <Icon name="panel" size={16} />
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
              {item.count ? <span className="ui-as-side__count">{item.count}</span> : null}
            </button>
          ))}
        </div>
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="ui-as-side__group">
            <span className="ui-as-side__label">{group.label}</span>
            {group.items.map((item) => (
              <button key={item.label} type="button" className="ui-as-side__item" aria-current={active === item.label ? "page" : undefined} onClick={() => onNavigate(item.label)}>
                <Icon name={item.icon} size={16} />
                <span className="ui-as-side__text" title={item.label}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="ui-as-side__foot">
        <Menu
          className="ui-as-user-menu"
          align="end"
          items={[
            { label: "Language", icon: "language", onSelect: () => onNavigate("Language") },
            { label: "Appearance", icon: "appearance", onSelect: () => onNavigate("Appearance") },
            { label: "Integrations", icon: "plug", onSelect: () => onNavigate("Integrations") },
            { label: "Settings", icon: "settings", onSelect: () => onNavigate("Profile") },
            { label: "Download apps", icon: "download", divider: true, onSelect: () => onNavigate("Download apps") },
            { label: "Changelog", icon: "clock", divider: true, onSelect: () => onNavigate("Changelog") },
            { label: "Log out", icon: "logout", divider: true, onSelect: () => onNavigate("Log out") },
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
    </aside>
  );
}

/* ------------------------------- skeleton bits ------------------------------ */

const SKEL_WORDS = [64, 52, 58, 104, 48, 120, 40];
const SKEL_SMALL = [112, 132, 92, 140, 100];
const SKEL_LIMITS = [148, 120, 168, 104, 136];
const SKEL_ACTIONS = [128, 104, 152, 96, 140, 116, 88];
const SKEL_RED = [56, 72, 64, 48, 80];

function SkelLine({ h, w, small }: { h: number; w: number; small?: boolean }) {
  return (
    <span className="ui-apm-skel-line" style={{ height: h }}>
      <Skeleton width={w} height={small ? 8 : 10} />
    </span>
  );
}

/* -------------------------------- app pieces -------------------------------- */

function AppMark({ app, tone, size = 28 }: { app: AgentApp; tone: string; size?: number }) {
  const glyph = Math.round(size * 0.56);
  return app.logo ? (
    <span className="ui-apm-mark" data-logo="" data-tile={app.tile ? "" : undefined} style={{ width: size, height: size, "--apm-glyph": `${glyph}px`, ...(app.tile ? { background: app.tile } : null) } as CSSProperties} aria-hidden="true">
      {app.logo}
    </span>
  ) : (
    <span className="ui-apm-mark" style={{ "--apm-tone": tone, width: size, height: size } as CSSProperties} aria-hidden="true">
      {app.icon ? <Icon name={app.icon} size={glyph} /> : <b className="ui-apm-mark__letter" style={{ fontSize: Math.round(size * 0.46) }}>{(app.name.trim()[0] ?? "?").toUpperCase()}</b>}
    </span>
  );
}

function MiniMeter({ rules }: { rules: AgentRule[] }) {
  const t = counts(rules);
  const n = rules.length;
  return n ? (
    <span className="ui-apm-mini" aria-hidden="true">
      {LEVELS.map((level) => (t[level] ? <span key={level} className="ui-apm-mini__seg" data-level={level} style={{ flexGrow: t[level] / n }} /> : null))}
    </span>
  ) : null;
}

function AppRow({ app, tone, rules, selected, onOpen }: { app: AgentApp; tone: string; rules: AgentRule[]; selected: boolean; onOpen: () => void }) {
  const words = summary(rules);
  return (
    <li>
      <button type="button" className="ui-apm-app" aria-current={selected || undefined} aria-label={`${app.name}${app.account ? `, ${app.account}` : ""}: ${words}`} onClick={onOpen}>
        <AppMark app={app} tone={tone} />
        <span className="ui-apm-app__text">
          <span className="ui-apm-app__name" dir="auto" title={app.name}>
            {app.name}
          </span>
          {app.account && (
            <span className="ui-apm-app__account" dir="auto" title={app.account}>
              {app.account}
            </span>
          )}
        </span>
        <span className="ui-apm-app__summary">
          <MiniMeter rules={rules} />
          <span className="ui-apm-app__words">{words}</span>
        </span>
        <span className="ui-apm-app__chev" aria-hidden="true">
          <Icon name="chevronRight" size={12} />
        </span>
      </button>
    </li>
  );
}

function LevelPicker({ rule, onPick, mixed }: { rule: { level: Level; locked?: boolean; action: string }; onPick: (level: Level) => void; mixed?: boolean }) {
  const items = LEVELS.filter((level) => !(rule.locked && level === "allow")).map((level) => ({
    label: levelLabel(level),
    description: level === "allow" ? LABELS.allowText : level === "ask" ? LABELS.askText : LABELS.neverText,
    icon: LEVEL_ICONS[level],
    checked: !mixed && rule.level === level,
    onSelect: () => onPick(level),
  }));
  const current = mixed ? LABELS.mixed : levelLabel(rule.level);
  return (
    <Menu
      align="end"
      title={rule.locked ? LABELS.locked : undefined}
      className="ui-apm-level"
      items={items}
      trigger={({ open, toggle }) => (
        <button type="button" className="ui-apm-choice" data-level={mixed ? "mixed" : rule.level} aria-haspopup="menu" aria-expanded={open} aria-label={`${rule.action}: ${current}`} onClick={toggle}>
          {rule.locked ? <Icon name="lock" size={11} /> : <span className="ui-apm-dot" data-level={mixed ? "mixed" : rule.level} />}
          <span>{current}</span>
          <Icon name="chevronDown" size={12} />
        </button>
      )}
    />
  );
}

function LimitEditor({ rule, onLimit }: { rule: AgentRule & { limit: { value: number; unit: string } }; onLimit: (value: number) => void }) {
  const limit = rule.limit;
  const [value, setValue] = useState(String(limit.value));
  useEffect(() => setValue(String(limit.value)), [limit.value]);
  return (
    <span className="ui-apm-limit">
      {LABELS.upTo}
      <span className="ui-apm-limit__field">
        <input
          inputMode="numeric"
          value={value}
          style={{ width: `${Math.min(12, Math.max(3, value.length)) + 0.5}ch` }}
          aria-label={`${rule.action}: ${LABELS.upTo} (${limit.unit})`}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => {
            const n = Math.round(Number(value.replace(/[^\d.]/g, "")));
            if (value.trim() === "" || !Number.isFinite(n)) return setValue(String(limit.value));
            onLimit(Math.max(0, n));
            setValue(String(Math.max(0, n)));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setValue(String(limit.value));
          }}
        />
        <span aria-hidden="true">{limit.unit}</span>
      </span>
      {LABELS.above}
    </span>
  );
}

const OUTCOME_LABELS: Record<string, string> = { done: LABELS.outcomeDone, approved: LABELS.approved, declined: LABELS.declined, blocked: LABELS.outcomeBlocked };

function AppPanel({ app, tone, rules, now, onLevel, onGroup, onLimit }: { app: AgentApp; tone: string; rules: AgentRule[]; now: number; onLevel: (id: string, level: Level) => void; onGroup: (kind: Kind, level: Level) => void; onLimit: (rule: AgentRule, value: number) => void }) {
  const recent = rules.flatMap((rule) => (rule.recent ?? []).map((event) => ({ ...event, rule }))).sort((a, b) => b.at - a.at).slice(0, 5);
  return (
    <div className="ui-apm-panel" aria-label={app.name}>
      <div className="ui-apm-panel__head">
        <AppMark app={app} tone={tone} size={36} />
        <span className="ui-apm-panel__titles">
          <h2 className="ui-apm-panel__title" dir="auto" title={app.name}>
            {app.name}
          </h2>
          {app.account && (
            <span className="ui-apm-panel__account" dir="auto">
              {app.account}
            </span>
          )}
        </span>
      </div>
      {rules.length === 0 && <p className="ui-apm-note">{LABELS.noActions}</p>}
      {KINDS.map((kind) => {
        const group = rules.filter((rule) => kindOf(rule) === kind);
        if (!group.length) return null;
        const uniform = new Set(group.map((r) => r.level)).size === 1 ? group[0].level : null;
        const allLocked = group.every((r) => r.locked);
        return (
          <section key={kind} className="ui-apm-group" aria-label={kindLabel(kind)}>
            <div className="ui-apm-group__head">
              <h3 className="ui-apm-label">
                {kindLabel(kind)}{" "}
                <span className="ui-apm-num ui-apm-faint">{group.length}</span>
              </h3>
              {group.length > 1 && (
                <LevelPicker rule={{ level: uniform ?? "ask", locked: allLocked, action: `All ${kindLabel(kind).toLowerCase()}` }} mixed={!uniform} onPick={(level) => onGroup(kind, level)} />
              )}
            </div>
            <ul className="ui-apm-card ui-apm-actions">
              {group.map((rule) => (
                <li key={rule.id} className="ui-apm-action" data-limit={(rule.limit && rule.level === "allow") || undefined}>
                  <span className="ui-apm-action__icon" aria-hidden="true">
                    <Icon name={rule.icon ?? "globe"} size={15} />
                  </span>
                  <span className="ui-apm-action__text">
                    <span className="ui-apm-action__name" dir="auto" title={rule.action}>
                      {rule.action}
                    </span>
                    {rule.detail && (
                      <span className="ui-apm-action__detail" dir="auto" title={rule.detail}>
                        {rule.detail}
                      </span>
                    )}
                  </span>
                  <LevelPicker rule={rule} onPick={(level) => onLevel(rule.id, level)} />
                  {rule.limit && rule.level === "allow" && <LimitEditor rule={rule as AgentRule & { limit: { value: number; unit: string } }} onLimit={(value) => onLimit(rule, value)} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className="ui-apm-group" aria-label={LABELS.lately}>
        <h3 className="ui-apm-label">{LABELS.lately}</h3>
        {recent.length ? (
          <ul className="ui-apm-card ui-apm-events">
            {recent.map((event) => (
              <li key={event.what + event.at}>
                <span className="ui-apm-events__text">
                  <span className="ui-apm-events__what" dir="auto" title={event.what}>
                    {event.what}
                  </span>
                  <span className="ui-apm-events__when" dir="auto">
                    {event.rule.action} · {ago(event.at, now)}
                  </span>
                </span>
                <span className="ui-apm-badge" data-outcome={event.outcome}>
                  {OUTCOME_LABELS[event.outcome]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ui-apm-note">{LABELS.nothingYet}</p>
        )}
      </section>
    </div>
  );
}

/* --------------------------- main + skeleton states -------------------------- */

function PresetSection({ preset, counts, onPick, loading }: { preset: Preset | null; counts: Record<Level, number>; onPick: (preset: Preset) => void; loading?: boolean }) {
  const total = counts.allow + counts.ask + counts.never || 1;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <section className="ui-apm-section" aria-labelledby="ui-apm-autonomy">
      <h2 id="ui-apm-autonomy" className="ui-apm-label">
        {LABELS.autonomy}
      </h2>
      <div className="ui-apm-card ui-apm-auto">
        <div
          className="ui-apm-tiles"
          role="radiogroup"
          aria-labelledby="ui-apm-autonomy"
          onKeyDown={(e) => {
            const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!delta) return;
            e.preventDefault();
            const next = PRESETS[((preset ? PRESETS.indexOf(preset) : delta > 0 ? -1 : PRESETS.length) + delta + PRESETS.length) % PRESETS.length];
            onPick(next);
            refs.current[PRESETS.indexOf(next)]?.focus();
          }}
          style={{ "--apm-at": preset ? PRESETS.indexOf(preset) : 1 } as CSSProperties}
        >
          <span className="ui-apm-tiles__thumb" aria-hidden="true" />
          {PRESETS.map((preset_, i) => (
            <button
              key={preset_}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              className="ui-apm-tile"
              aria-checked={preset === preset_}
              tabIndex={preset === preset_ || (!preset && i === 1) ? 0 : -1}
              onClick={() => onPick(preset_)}
            >
              <span className="ui-apm-tile__head">
                <span className="ui-apm-tile__icon" aria-hidden="true">
                  <Icon name={PRESET_ICONS[preset_]} size={15} />
                </span>
                <span className="ui-apm-tile__name">{LABELS[preset_]}</span>
              </span>
              <span className="ui-apm-tile__text">{LABELS[`${preset_}Text` as keyof typeof LABELS]}</span>
            </button>
          ))}
        </div>
        {loading ? (
          <Loading label={LABELS.autonomy} className="ui-apm-means">
            <SkelLine h={20} w={312} />
            <Skeleton width="100%" height={4} radius={2} />
          </Loading>
        ) : (
          <div className="ui-apm-means">
            {counts.allow + counts.ask + counts.never === 0 ? (
              <p className="ui-apm-means__line">{LABELS.nothingToDecide}</p>
            ) : (
              <p className="ui-apm-means__line">
                Does <b className="ui-apm-num">{numberFormat.format(counts.allow)}</b> {counts.allow === 1 ? "thing" : "things"} on its own
                <span className="ui-apm-faint"> · </span>asks before <b className="ui-apm-num">{numberFormat.format(counts.ask)}</b>
                <span className="ui-apm-faint"> · </span>never does <b className="ui-apm-num">{numberFormat.format(counts.never)}</b>
              </p>
            )}
            <div className="ui-apm-bar" aria-hidden="true">
              {LEVELS.map((level) => (
                <span key={level} className="ui-apm-bar__seg" data-level={level} style={{ flexGrow: counts[level] / total }} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function AppsSection({ apps, rules, toneOf, selected, onOpen, onConnect, loading }: { apps: AgentApp[]; rules: AgentRule[]; toneOf: (id: string) => string; selected: string; onOpen: (id: string) => void; onConnect?: () => void; loading?: boolean }) {
  return (
    <section className="ui-apm-section" aria-labelledby="ui-apm-apps">
      <h2 id="ui-apm-apps" className="ui-apm-label">
        {LABELS.apps}{" "}
        {!loading && (
          <span className="ui-apm-num ui-apm-faint">{apps.length}</span>
        )}
      </h2>
      {loading ? (
        <Loading label={LABELS.apps} className="ui-apm-card ui-apm-apps">
          {SKEL_WORDS.map((w, i) => (
            <div key={i} className="ui-apm-app" data-skel="">
              <Skeleton width={28} height={28} radius={7} />
              <span className="ui-apm-app__text">
                <SkelLine h={20} w={w} />
                <SkelLine h={16} w={SKEL_SMALL[i % SKEL_SMALL.length]} small />
              </span>
              <span className="ui-apm-app__summary">
                <Skeleton width={36} height={4} radius={2} />
                <Skeleton className="ui-apm-skel-words" width={SKEL_LIMITS[i % SKEL_LIMITS.length]} height={8} />
              </span>
              <span className="ui-apm-app__chev ui-apm-skel-chev" />
            </div>
          ))}
        </Loading>
      ) : apps.length ? (
        <ul className="ui-apm-card ui-apm-apps">
          {apps.map((app) => (
            <AppRow key={app.id} app={app} tone={toneOf(app.id)} rules={rules.filter((r) => r.app === app.id)} selected={app.id === selected} onOpen={() => onOpen(app.id)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon="plug" title={LABELS.empty} text={LABELS.emptyText} action={<button type="button" className="ui-buttonc" data-variant="secondary" data-size="sm" onClick={() => (onConnect ? onConnect() : onOpen("Integrations"))}><span className="ui-buttonc__icon" aria-hidden="true"><Icon name="fileAdd" size={15} /></span><span className="ui-buttonc__label">{LABELS.connect}</span></button>} />
      )}
    </section>
  );
}

function RedLines({ rules, apps, toneOf, onLevel, loading }: { rules: AgentRule[]; apps: AgentApp[]; toneOf: (id: string) => string; onLevel: (id: string, level: Level) => void; loading?: boolean }) {
  return (
    <section className="ui-apm-section" aria-labelledby="ui-apm-red">
      <h2 id="ui-apm-red" className="ui-apm-label">
        <Icon name="lock" size={12} />
        {LABELS.redLines}
      </h2>
      <p className="ui-apm-note">{LABELS.redLinesText}</p>
      {loading ? (
        <Loading label={LABELS.redLines} className="ui-apm-card ui-apm-actions">
          {SKEL_ACTIONS.map((w, i) => (
            <div key={i} className="ui-apm-action" data-skel="">
              <Skeleton width={22} height={22} radius={7} />
              <span className="ui-apm-action__text">
                <SkelLine h={20} w={w} />
                <SkelLine h={16} w={SKEL_RED[i % SKEL_RED.length]} small />
              </span>
              <span className="ui-apm-skel-choice">
                <Skeleton width={56} height={10} />
              </span>
            </div>
          ))}
        </Loading>
      ) : (
        <ul className="ui-apm-card ui-apm-actions">
          {rules.map((rule) => {
            const app = apps.find((a) => a.id === rule.app);
            return (
              <li key={rule.id} className="ui-apm-action">
                {app ? <AppMark app={app} tone={toneOf(app.id)} size={22} /> : null}
                <span className="ui-apm-action__text">
                  <span className="ui-apm-action__name" dir="auto" title={rule.action}>
                    {rule.action}
                  </span>
                  <span className="ui-apm-action__detail" dir="auto">
                    {app?.name}
                    {rule.detail ? ` · ${rule.detail}` : ""}
                  </span>
                </span>
                <LevelPicker rule={rule} onPick={(level) => onLevel(rule.id, level)} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* --------------------------------- screen ----------------------------------- */

export type AgentPermissionsProps = {
  workspace?: string;
  apps?: AgentApp[];
  rules?: AgentRule[];
  defaultApp?: string;
  onChange?: (rule: AgentRule) => void;
  onPreset?: (preset: Preset) => void;
  onSelect?: (appId: string) => void;
  labels?: AgentPermissionLabels;
  loading?: boolean;
  empty?: boolean;
  onConnect?: () => void;
  onNavigate?: (label: string) => void;
  className?: string;
};

export default function AgentPermissions({
  workspace = "Fieldwork",
  apps = AGENT_APPS,
  rules = AGENT_RULES,
  defaultApp = "stripe",
  onChange,
  onPreset,
  onSelect,
  labels,
  loading = false,
  empty = false,
  onConnect,
  onNavigate,
  className,
}: AgentPermissionsProps) {
  const L = useMemo(() => ({ ...LABELS, ...labels }), [labels]);
  const isEmpty = empty && !loading;
  const theApps = isEmpty ? [] : apps;
  const theRules = isEmpty ? [] : rules;
  const [rules_, setRules] = useState(theRules);
  useEffect(() => setRules(theRules), [theRules]);
  const [selected, setSelected] = useState(defaultApp);
  const [now] = useState(() => Date.now());
  const [status, setStatus] = useState("");
  const flash = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 30);
  };

  const counted = counts(rules_);
  const inferred = (["cautious", "balanced", "handsoff"] as Preset[])
    .map((p) => ({ p, off: rules_.filter((r) => presetLevel(p, r) !== r.level).length }))
    .sort((a, b) => a.off - b.off || (a.p === "balanced" ? -1 : 0))[0]?.p ?? null;

  const app = theApps.find((a) => a.id === selected) ?? null;
  const toneOf = (id: string) => {
    const i = Math.max(0, theApps.findIndex((a) => a.id === id));
    return `var(--apm-c-${TONES[i % TONES.length]})`;
  };

  const applyLevel = (pick: (rule: AgentRule) => Level | null): { next: AgentRule[]; changed: AgentRule[] } => {
    const changed: AgentRule[] = [];
    const next = rules_.map((rule) => {
      const level = pick(rule);
      if (!level || level === rule.level || (rule.locked && level === "allow")) return rule;
      const updated = { ...rule, level };
      changed.push(updated);
      return updated;
    });
    if (changed.length) {
      setRules(next);
      changed.forEach((r) => onChange?.(r));
    }
    return { next, changed };
  };

  const pickPreset = (preset: Preset) => {
    const { next } = applyLevel((rule) => presetLevel(preset, rule));
    onPreset?.(preset);
    const c = counts(next);
    flash(`${L[preset]}: ${c.allow} on its own, asks before ${c.ask}, never ${c.never}`);
  };

  const setLevel = (id: string, level: Level) => {
    const rule = rules_.find((r) => r.id === id);
    if (!rule) return;
    applyLevel((r) => (r.id === id ? level : null));
    flash(`${rule.action}: ${levelLabel(level)}`);
  };

  const setGroup = (appId: string, kind: Kind, level: Level) => {
    applyLevel((rule) => (rule.app === appId && kindOf(rule) === kind ? level : null));
    flash(`${app?.name}, ${kindLabel(kind)}: ${levelLabel(level)}`);
  };
  const setLimit = (rule: AgentRule, value: number) => {
    if (!rule.limit || value === rule.limit.value) return;
    const updated = { ...rule, limit: { ...rule.limit, value } };
    setRules((current) => current.map((r) => (r.id === rule.id ? updated : r)));
    onChange?.(updated);
  };

  const openApp = (id: string) => {
    setSelected(id);
    onSelect?.(id);
  };

  const locked = rules_.filter((r) => r.locked);

  /* shell state — mirrors the affectUI app shell: resizable sidebar (272/220/380),
   * resizable panel (400/320/540, scaled by 1440 like the original), collapse,
   * narrow drawer below 900px, panel that closes when its tab closes. */
  const appRef = useRef<HTMLDivElement>(null);
  const SIDE = { default: 272, min: 220, max: 380 };
  const PANEL = { default: 400, min: 320, max: 540 };
  const [sideW, setSideW] = useState(SIDE.default);
  const [scale, setScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  useLayoutEffect(() => {
    const node = appRef.current;
    if (!node) return;
    const measure = () => {
      setScale(Math.max(1, node.offsetWidth / 1440));
      const next = node.offsetWidth <= 900;
      setNarrow((prev) => {
        if (next !== prev && next) setPanelOpen(false);
        return next;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const panelBox = { min: PANEL.min, default: Math.round(PANEL.default * scale), max: Math.round(PANEL.max * scale) };
  const [panelDragW, setPanelDragW] = useState<number | null>(null);
  const panelW = Math.min(panelBox.max, Math.max(panelBox.min, panelDragW ?? panelBox.default));
  const collapsedNow = collapsed && !narrow;
  const drawerOpen = narrow && drawer;
  const openPanel = () => setPanelOpen(true);

  return (
    <div
      ref={appRef}
      className={`ui-as ui-as-app ${className ?? ""}`}
      style={{ "--side-w": `${sideW}px`, "--panel-w": `${panelW}px` } as CSSProperties}
      data-collapsed={collapsedNow || undefined}
      data-drawer={drawerOpen || undefined}
      data-panel={panelOpen ? "open" : "closed"}
      data-resizing={resizing || undefined}
    >
      <button
        className="ui-as-icon-btn ui-as-side-open"
        type="button"
        aria-label="Open sidebar"
        tabIndex={narrow && !drawerOpen ? 0 : -1}
        onClick={() => (narrow ? setDrawer(true) : setCollapsed(false))}
      >
        <Icon name="panel" size={16} />
      </button>
      <button
        className="ui-as-icon-btn ui-as-panel-open"
        type="button"
        aria-label={`Open ${"app"}`}
        tabIndex={panelOpen ? -1 : 0}
        onClick={openPanel}
      >
        <Icon name="panelRight" size={16} />
      </button>
      <div className="ui-as-scrim" aria-hidden="true" onClick={() => setDrawer(false)} />
      <Sidebar workspace={workspace} active="Permissions" onNavigate={(label) => (onNavigate ? onNavigate(label) : flash(`${label === "Inbox" ? "Agent Inbox" : label} opens here`))} />
      <main className="ui-as-main" inert={drawerOpen ? true : undefined}>
        <div className="ui-apm">
          <header className="ui-apm-head">
            <h1 className="ui-apm-title">{L.permissions}</h1>
          </header>
          <div className="ui-apm-scroll">
            <div className="ui-apm-page">
              <p className="ui-apm-intro">{L.intro}</p>
              <PresetSection preset={inferred} counts={counted} onPick={pickPreset} loading={loading} />
              <AppsSection apps={theApps} rules={rules_} toneOf={toneOf} selected={selected} onOpen={openApp} onConnect={onConnect} loading={loading} />
              <RedLines rules={locked} apps={theApps} toneOf={toneOf} onLevel={setLevel} loading={loading} />
            </div>
          </div>
          <p className="ui-apm-sr" role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </main>
      {!narrow && !collapsedNow && (
        <Resizer edge="left" label="Resize sidebar" value={sideW} min={SIDE.min} max={SIDE.max} defaultValue={SIDE.default} onChange={setSideW} onDrag={setResizing} root={appRef} />
      )}
      {!narrow && panelOpen && (
        <Resizer edge="right" label="Resize app" value={panelW} min={panelBox.min} max={panelBox.max} defaultValue={PANEL.default} onChange={setPanelDragW} onDrag={setResizing} root={appRef} />
      )}
      <aside className="ui-as-panel" aria-label="App" data-ws="" inert={!panelOpen || drawerOpen ? true : undefined}>
        <header className="ui-as-panel__head">
          <div className="ui-asw-bar">
            <div
              className="ui-asw-ptabs"
              role="tablist"
              aria-label="App"
              onKeyDown={(e) => {
                if (e.key === "Delete" || e.key === "Backspace") {
                  e.preventDefault();
                  setPanelOpen(false);
                }
              }}
            >
              <span className="ui-asw-ptab-wrap" data-on="true">
                <button type="button" role="tab" className="ui-asw-ptab" data-tab="p:app" aria-selected="true" aria-keyshortcuts="Delete" title={app?.name ?? ""}>
                  {app ? (
                    <span className="ui-asw-ptab__name" dir="auto">
                      <span className="ui-apm-tablabel">
                        <AppMark app={app} tone={toneOf(app.id)} size={16} />
                        <span>{app.name}</span>
                      </span>
                    </span>
                  ) : (
                    <span className="ui-asw-ptab__name">{L.apps}</span>
                  )}
                </button>
                <button type="button" className="ui-asw-ptab__close" tabIndex={-1} aria-label={`Close ${app?.name ?? "App"}`} onClick={() => setPanelOpen(false)}>
                  <Icon name="close" size={10} stroke={2.2} />
                </button>
              </span>
            </div>
          </div>
          <button className="ui-as-icon-btn" type="button" aria-label="Close app" onClick={() => setPanelOpen(false)}>
            <Icon name="panelRight" size={16} />
          </button>
        </header>
        <div className="ui-as-panel__body">
          {loading ? (
            <div className="ui-apm-panel" aria-label={L.apps}>
              <div className="ui-apm-panel__head" data-skel="">
                <Skeleton width={36} height={36} radius={7} />
                <span className="ui-apm-panel__titles">
                  <span className="ui-apm-skel-line" style={{ height: 22 }}>
                    <Skeleton width={72} height={12} />
                  </span>
                  <SkelLine h={16} w={96} small />
                </span>
              </div>
              {[1, 2].map((n, i) => (
                <div key={i} className="ui-apm-group" data-skel="">
                  <div className="ui-apm-group__head">
                    <SkelLine h={16} w={[40, 72][i]} small />
                  </div>
                  <div className="ui-apm-card ui-apm-actions">
                    {Array.from({ length: n }, (_, j) => (
                      <div key={j} className="ui-apm-action" data-limit={i === 1 && j === 0 || undefined}>
                        <Skeleton width={16} height={16} radius={4} />
                        <span className="ui-apm-action__text">
                          <SkelLine h={20} w={SKEL_ACTIONS[i * 2 + j]} />
                        </span>
                        <span className="ui-apm-skel-choice">
                          <Skeleton width={56} height={10} />
                        </span>
                        {i === 1 && j === 0 && (
                          <span className="ui-apm-limit">
                            <SkelLine h={24} w={176} small />
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="ui-apm-group" data-skel="">
                <h3 className="ui-apm-label">{L.lately}</h3>
                <div className="ui-apm-card ui-apm-events">
                  {[200, 152, 176].map((w, i) => (
                    <div key={i} className="ui-apm-skel-event">
                      <span className="ui-apm-events__text">
                        <SkelLine h={20} w={w} />
                        <SkelLine h={16} w={[120, 136, 104][i]} small />
                      </span>
                      <Skeleton width={44} height={18} radius={4} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : app ? (
            <AppPanel key={app.id} app={app} tone={toneOf(app.id)} rules={rules_.filter((r) => r.app === app.id)} now={now} onLevel={setLevel} onGroup={(kind, level) => setGroup(app.id, kind, level)} onLimit={setLimit} />
          ) : (
            <div className="ui-apm-panel ui-apm-panel--empty">
              <EmptyState bare title={L.noApp} text={L.noAppText} />
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
