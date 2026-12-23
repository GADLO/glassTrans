(()=>{var Ce=`:host {
  all: initial;
  position: fixed;
  inset: 0 auto auto 0;
  width: 0;
  height: 0;
  z-index: 2147483647;
  pointer-events: none;
  font-family: "SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont,
    "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
  border: 0;
  font: inherit;
  color: inherit;
  background: none;
  cursor: pointer;
}

[hidden] {
  display: none !important;
}

.trigger {
  position: fixed;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  pointer-events: auto;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.98), rgba(216, 232, 253, 0.9));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.94),
    0 8px 24px rgba(4, 10, 20, 0.28),
    0 0 26px rgba(111, 188, 255, 0.18);
  color: #101722;
  font-size: 15px;
  font-weight: 680;
  line-height: 1;
  letter-spacing: -0.03em;
  opacity: 0;
  transform: translateY(3px) scale(0.94);
  animation: gt-trigger-in 0.22s cubic-bezier(0.25, 1, 0.5, 1) forwards;
  transition: filter 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
  -webkit-font-smoothing: antialiased;
}

.trigger:hover {
  filter: brightness(1.04);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.98),
    0 10px 28px rgba(4, 10, 20, 0.32),
    0 0 34px rgba(111, 188, 255, 0.26);
}

.trigger:active {
  transform: translateY(1px) scale(0.96);
}

.trigger:focus-visible,
.bubble button:focus-visible {
  outline: 2px solid rgba(143, 209, 255, 0.85);
  outline-offset: 2px;
}

.bubble {
  position: fixed;
  display: flex;
  flex-direction: column;
  width: var(--bubble-width, 360px);
  max-width: calc(100vw - 24px);
  min-height: var(--bubble-min-height, 98px);
  pointer-events: auto;
  overflow: hidden;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--bubble-radius, 80px);
  background: transparent;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    inset 0 -1px 0 rgba(255, 255, 255, 0.055),
    inset 0 14px 30px -26px rgba(255, 255, 255, 0.46),
    inset 0 -24px 44px -36px rgba(119, 191, 255, 0.25),
    inset 0 -16px 38px rgba(0, 0, 0, 0.12),
    0 24px 64px rgba(0, 0, 0, 0.38),
    0 2px 8px rgba(0, 0, 0, 0.2);
  opacity: 1;
  transform: none;
  transform-origin: 20% 0;
  animation: gt-bubble-in 0.26s cubic-bezier(0.25, 1, 0.5, 1);
  -webkit-font-smoothing: antialiased;

  /* \u9ED8\u8BA4 light \u4E3B\u9898\u53D8\u91CF */
  --gt-fg: rgba(9, 14, 22, 0.94);
  --gt-fg-strong: rgba(8, 13, 21, 0.98);
  --gt-fg-muted: rgba(9, 14, 22, 0.64);
  --gt-fg-faint: rgba(9, 14, 22, 0.48);
  --gt-border: rgba(9, 14, 22, 0.22);
  --gt-border-strong: rgba(9, 14, 22, 0.34);
  --gt-border-soft: rgba(9, 14, 22, 0.18);
  --gt-divider: rgba(9, 14, 22, 0.12);
  --gt-word: #0b4f8a;
  --gt-pill: #0a7ce8;
  --gt-pill-border: #0a7ce8;
  --gt-highlight: #ff7a18;
  --gt-surface: rgba(255, 255, 255, 0.56);
  --gt-surface-hover: rgba(255, 255, 255, 0.3);
  --gt-filter: blur(22px) saturate(1.55) brightness(1.03);
  --gt-track: rgba(9, 14, 22, 0.24);
  --gt-skeleton: rgba(9, 14, 22, 0.1);
  --gt-spinner-border: rgba(9, 14, 22, 0.16);
  --gt-spinner-top: rgba(9, 14, 22, 0.82);

  color: var(--gt-fg);
}

.bubble::before {
  position: absolute;
  inset: 0;
  z-index: 5;
  padding: 0.8px;
  pointer-events: none;
  content: "";
  border-radius: inherit;
  background: linear-gradient(
    140deg,
    rgba(255, 255, 255, 0.5) 0%,
    rgba(255, 255, 255, 0.07) 24%,
    rgba(255, 255, 255, 0) 48%,
    rgba(148, 213, 255, 0.18) 72%,
    rgba(255, 255, 255, 0.24) 100%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0.86;
}

.bubble-glass,
.glass-glint {
  position: absolute;
  inset: 0;
  display: block;
  border-radius: inherit;
  pointer-events: none;
}

.bubble-glass {
  z-index: 0;
  overflow: hidden;
  background: var(--gt-surface);
  -webkit-backdrop-filter: var(--gt-filter);
  backdrop-filter: var(--gt-filter);
}

.glass-glint {
  z-index: 6;
  background: radial-gradient(
    240px circle at var(--glass-x, 50%) var(--glass-y, -12%),
    rgba(255, 255, 255, 0.16),
    rgba(190, 228, 255, 0.045) 40%,
    transparent 68%
  );
  opacity: 0;
  transition: opacity 0.28s ease;
}

.bubble.glass-hover .glass-glint {
  opacity: 1;
}

.bubble-top {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 42px;
  padding: 12px var(--bubble-side-pad, 13px) 5px;
}

.bubble-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.bubble-mark {
  width: 23px;
  height: 23px;
  display: grid;
  place-items: center;
  flex: 0 0 23px;
  border: 1px solid var(--gt-border);
  border-radius: 8px;
  background: transparent;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
  color: var(--gt-fg-strong);
  font-size: 11px;
  font-weight: 650;
}

.bubble-name {
  color: var(--gt-fg-strong);
  font-size: 11.5px;
  font-weight: 640;
  letter-spacing: -0.005em;
}

.lang-pill {
  max-width: 120px;
  overflow: hidden;
  padding: 2px 7px;
  border: 1px solid var(--gt-border);
  border-radius: 20px;
  background: transparent;
  color: var(--gt-fg-muted);
  font-size: 8.5px;
  font-weight: 520;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.close-button {
  width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  flex: 0 0 25px;
  border: 1px solid var(--gt-border-soft);
  border-radius: 8px;
  background: transparent;
  color: var(--gt-fg-muted);
  transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.close-button:hover {
  color: var(--gt-fg-strong);
  border-color: var(--gt-border-strong);
  background: var(--gt-surface-hover);
}

.close-button svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-width: 1.5;
}

.bubble-body {
  position: relative;
  z-index: 3;
  max-height: 380px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 7px 15px 12px;
  scrollbar-width: thin;
  scrollbar-color: var(--gt-track) transparent;
}

.bubble-body::-webkit-scrollbar {
  width: 4px;
}

.bubble-body::-webkit-scrollbar-thumb {
  border-radius: 10px;
  background: var(--gt-track);
}

.translation {
  margin: 0;
  color: var(--gt-fg-strong);
  font-size: 13.5px;
  font-weight: 430;
  line-height: 1.72;
  letter-spacing: 0.005em;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* ===== \u53CC\u533A\u8BCD\u5178 ===== */
.dict {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dict-cn,
.dict-en {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dict-divider {
  height: 1px;
  margin: 2px 0;
  background: var(--gt-divider);
}

.dict-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dict-word {
  color: var(--gt-word);
  font-size: 24px;
  font-weight: 760;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

/* ===== \u56FD\u65D7 + \u5587\u53ED + \u97F3\u6807 ===== */
.dict-phonetics {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  row-gap: 6px;
  margin-top: 4px;
}

.phon-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 5px;
  border-radius: 6px;
  color: #0b74b8;
  font-size: 14px;
  line-height: 1;
  transition: background 0.15s ease, opacity 0.15s ease;
}

.phon-item:hover {
  background: rgba(11, 116, 184, 0.1);
}

.phon-item:active {
  opacity: 0.75;
}

.flag-icon,
.speaker-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.flag-icon svg {
  display: block;
  border-radius: 1.5px;
  box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.14);
}

.speaker-icon {
  margin-left: 1px;
}

.phon-text {
  font-family: "Lucida Sans Unicode", "Arial Unicode MS", "Noto Sans", sans-serif;
  font-size: 14px;
  line-height: 1;
  letter-spacing: 0.01em;
  color: inherit;
}

.speak-btn {
  padding: 2px 5px;
  border-radius: 6px;
}

.ex-speak {
  color: var(--gt-highlight);
  font-size: 12px;
  line-height: 1;
  padding: 0 1px;
  border-radius: 6px;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.ex-speak:hover {
  transform: scale(1.12);
  opacity: 0.85;
}

/* ===== \u91CA\u4E49 ===== */
.dict-defs {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 2px;
}

.def-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--gt-fg);
  font-size: 12px;
  line-height: 1.55;
}

.def-row .def-pos {
  margin-top: 1px;
}

.def-meaning {
  flex: 1;
  min-width: 0;
}

/* ===== \u82F1\u82F1\u533A ===== */
.dict-forms {
  color: var(--gt-fg-muted);
  font-size: 12px;
  line-height: 1.5;
}

.dict-forms strong {
  color: var(--gt-fg);
  font-weight: 700;
}

.dict-en-summary {
  margin: 2px 0;
  color: var(--gt-fg);
  font-size: 13px;
  line-height: 1.65;
}

.en-def-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.en-def-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.en-def-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  color: var(--gt-fg);
  font-size: 13px;
  line-height: 1.5;
}

.en-def-num {
  color: var(--gt-fg-muted);
  font-size: 12.5px;
}

/* ===== \u8BCD\u6027\u80F6\u56CA ===== */
.def-pos,
.en-pos-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 0 10px;
  border: 1px solid var(--pos-color, var(--gt-pill-border));
  border-radius: 999px;
  background: transparent;
  color: var(--pos-color, var(--gt-pill));
  font-weight: 500;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
  transform: translateY(-0.5px);
}

.def-pos {
  flex: 0 0 auto;
  height: 20px;
  padding: 0 8px;
  font-size: 11px;
}

.en-pos-pill {
  height: 22px;
  padding: 0 10px;
  font-size: 12.5px;
}

/* 8 \u79CD\u8BCD\u6027\u914D\u8272 */
.def-pos[data-pos="noun"],
.en-pos-pill[data-pos="noun"] {
  --pos-color: #0fa646;
}

.def-pos[data-pos="pronoun"],
.en-pos-pill[data-pos="pronoun"] {
  --pos-color: #44aa02;
}

.def-pos[data-pos="adjective"],
.en-pos-pill[data-pos="adjective"] {
  --pos-color: #007bc4;
}

.def-pos[data-pos="adverb"],
.en-pos-pill[data-pos="adverb"] {
  --pos-color: #7b61ff;
}

.def-pos[data-pos="verb"],
.en-pos-pill[data-pos="verb"] {
  --pos-color: #cd4d03;
}

.def-pos[data-pos="preposition"],
.en-pos-pill[data-pos="preposition"] {
  --pos-color: #be6dcf;
}

.def-pos[data-pos="conjunction"],
.en-pos-pill[data-pos="conjunction"] {
  --pos-color: #cf8300;
}

.def-pos[data-pos="article"],
.en-pos-pill[data-pos="article"] {
  --pos-color: #ed5362;
}

/* \u6DF1\u8272\u4E3B\u9898\u63D0\u4EAE */
.bubble[data-theme="dark"] .def-pos[data-pos="noun"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="noun"] {
  --pos-color: #34d37a;
}

.bubble[data-theme="dark"] .def-pos[data-pos="pronoun"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="pronoun"] {
  --pos-color: #6ed12d;
}

.bubble[data-theme="dark"] .def-pos[data-pos="adjective"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="adjective"] {
  --pos-color: #40aef2;
}

.bubble[data-theme="dark"] .def-pos[data-pos="adverb"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="adverb"] {
  --pos-color: #a08fff;
}

.bubble[data-theme="dark"] .def-pos[data-pos="verb"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="verb"] {
  --pos-color: #ff7d3b;
}

.bubble[data-theme="dark"] .def-pos[data-pos="preposition"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="preposition"] {
  --pos-color: #d592e3;
}

.bubble[data-theme="dark"] .def-pos[data-pos="conjunction"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="conjunction"] {
  --pos-color: #f0a92e;
}

.bubble[data-theme="dark"] .def-pos[data-pos="article"],
.bubble[data-theme="dark"] .en-pos-pill[data-pos="article"] {
  --pos-color: #ff7b88;
}

.en-def-meaning {
  flex: 1;
  min-width: 0;
  color: var(--gt-fg);
  font-size: 13px;
  line-height: 1.5;
}

.en-phrase {
  margin-left: 20px;
  color: var(--gt-fg);
  font-size: 12.5px;
  font-style: italic;
  font-weight: 650;
  line-height: 1.5;
}

.en-synonyms {
  margin-left: 20px;
  color: var(--gt-fg-muted);
  font-size: 11.5px;
  line-height: 1.55;
}

.en-synonym {
  color: var(--gt-pill);
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* ===== \u4F8B\u53E5 ===== */
.dict-examples {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 4px;
}

.ex-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ex-en {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: var(--gt-fg);
  font-size: 11.5px;
  line-height: 1.55;
}

.ex-num {
  flex: 0 0 auto;
  opacity: 0.6;
}

.ex-text {
  flex: 1;
  min-width: 0;
}

.ex-speak {
  flex: 0 0 auto;
}

.ex-zh {
  margin-left: 16px;
  color: var(--gt-fg);
  font-size: 11.5px;
  line-height: 1.55;
  opacity: 0.9;
}

.ex-source {
  margin-left: 16px;
  color: var(--gt-fg-faint);
  font-size: 9.5px;
  line-height: 1.4;
}

.dict-hl {
  color: var(--gt-highlight);
}

/* ===== loading / error ===== */
.loading-title {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 9px;
  color: var(--gt-fg-muted);
  font-size: 10px;
  font-weight: 520;
  letter-spacing: 0.02em;
}

.mini-spinner {
  width: 10px;
  height: 10px;
  border: 1.2px solid var(--gt-spinner-border);
  border-top-color: var(--gt-spinner-top);
  border-radius: 50%;
  animation: gt-spin 0.7s linear infinite;
}

.skeleton {
  height: 7px;
  margin-bottom: 7px;
  overflow: hidden;
  border-radius: 20px;
  background: var(--gt-skeleton);
}

.skeleton::after {
  display: block;
  width: 42%;
  height: 100%;
  content: "";
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  animation: gt-shimmer 1.2s ease-in-out infinite;
}

.skeleton.s1 {
  width: 92%;
}

.skeleton.s2 {
  width: 76%;
}

.skeleton.s3 {
  width: 46%;
}

.error-message {
  margin: 0 0 9px;
  color: var(--gt-fg);
  font-size: 11.5px;
  line-height: 1.55;
}

.error-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.retry,
.open-settings {
  height: 25px;
  padding: 0 10px;
  border: 1px solid var(--gt-border);
  border-radius: 8px;
  background: transparent;
  color: var(--gt-fg);
  font-size: 10px;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.retry:hover,
.open-settings:hover {
  border-color: var(--gt-border-strong);
  background: var(--gt-surface-hover);
}

.open-settings {
  border-color: transparent;
  background: transparent;
  color: var(--gt-fg);
}

/* ===== footer ===== */
.bubble-foot {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding: 7px var(--bubble-side-pad, 14px) 9px;
}

.meta {
  overflow: hidden;
  color: var(--gt-fg-muted);
  font-size: 8.5px;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy {
  height: 22px;
  flex: 0 0 auto;
  padding: 0 7px;
  border: 1px solid var(--gt-border-soft);
  border-radius: 7px;
  background: transparent;
  color: var(--gt-fg-muted);
  font-size: 9px;
  transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.copy:hover {
  color: var(--gt-fg-strong);
  border-color: var(--gt-border-strong);
  background: var(--gt-surface-hover);
}

@keyframes gt-trigger-in {
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes gt-bubble-in {
  from {
    opacity: 0;
    transform: translateY(5px) scale(0.985);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes gt-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes gt-shimmer {
  from {
    transform: translateX(-120%);
  }

  to {
    transform: translateX(350%);
  }
}

/* ===== dark theme ===== */
.bubble[data-theme="dark"] {
  color: var(--gt-fg);
  --gt-fg: rgba(247, 250, 255, 0.95);
  --gt-fg-strong: rgba(255, 255, 255, 1);
  --gt-fg-muted: rgba(228, 238, 252, 0.74);
  --gt-fg-faint: rgba(228, 238, 252, 0.52);
  --gt-border: rgba(255, 255, 255, 0.22);
  --gt-border-strong: rgba(255, 255, 255, 0.38);
  --gt-border-soft: rgba(255, 255, 255, 0.16);
  --gt-divider: rgba(255, 255, 255, 0.14);
  --gt-word: #8fd1ff;
  --gt-pill: #7cc4ff;
  --gt-pill-border: #5ab0ff;
  --gt-highlight: #ff9b4a;
  --gt-surface: rgba(16, 18, 24, 0.62);
  --gt-surface-hover: rgba(255, 255, 255, 0.14);
  --gt-filter: blur(22px) saturate(1.45) brightness(0.92);
  --gt-track: rgba(255, 255, 255, 0.22);
  --gt-skeleton: rgba(255, 255, 255, 0.14);
  --gt-spinner-border: rgba(255, 255, 255, 0.2);
  --gt-spinner-top: rgba(255, 255, 255, 0.85);
}

.bubble[data-theme="dark"] .phon-item {
  color: #6cc4ff;
}

.bubble[data-theme="dark"] .phon-item:hover {
  background: rgba(108, 196, 255, 0.14);
}

@media (prefers-reduced-transparency: reduce),
(prefers-contrast: more) {
  .bubble-glass,
  .glass-glint {
    display: none;
  }

  .bubble {
    background: rgba(248, 250, 252, 0.96);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`;(function(de){"use strict";let G="http://www.w3.org/2000/svg",ee="http://www.w3.org/1999/xlink",te=Object.freeze({x:0,y:0,width:120,height:64,radius:32,refraction:18,bezel:.6,curvature:4,ior:1.5,invert:!1,chroma:.12,blur:0,specular:.45,specularWidth:2,lightAngle:-120,mapScale:0}),ue=["width","height","radius","bezel","curvature","ior","invert","specular","specularWidth","lightAngle"],B=Se();function Se(){if(typeof navigator>"u")return"unknown";if(navigator.userAgentData?.brands?.some(s=>/Chromium/.test(s.brand)))return"blink";let c=navigator.userAgent;return/Firefox\//.test(c)?"gecko":/AppleWebKit\//.test(c)&&!/Chrome\/|Chromium\/|Edg\//.test(c)?"webkit":/Chrome\//.test(c)?"blink":"unknown"}let ge=new Map;function n(d,c){let s=`${d}|${c}`,u=ge.get(s);if(u)return u;let m=512;u=new Float32Array(m+1);let a=0;for(let b=0;b<=m;b++){let E=Math.min(b/m,.999999),y=Math.pow(1-E,d),A=Math.pow(1-E,d-1)*Math.pow(Math.max(1-y,1e-9),1/d-1),h=Math.atan(A),M=Math.asin(Math.sin(h)/c),k=Math.tan(h-M);u[b]=k,k>a&&(a=k)}for(let b=0;b<=m;b++)u[b]/=a||1;return u[m]=0,ge.set(s,u),u}function pe(d={},c=1){let s={...te,...d},u=Math.max(2,Math.round(s.width*c)),m=Math.max(2,Math.round(s.height*c)),a=document.createElement("canvas");a.width=u,a.height=m;let b=a.getContext("2d"),E=b.createImageData(u,m),y=E.data,A=s.width/u,h=s.height/m,M=s.width/2,k=s.height/2,L=Math.max(0,Math.min(s.radius,M,k)),$=Math.max(.5,s.bezel*Math.min(M,k)),re=n(s.curvature,s.ior),_=re.length-1,V=Math.max(.5,s.specularWidth),Z=Math.max(A,h),j=s.lightAngle*Math.PI/180,I=Math.cos(j),H=Math.sin(j),Q=s.invert?-1:1,J=Math.ceil(u/2),O=Math.ceil(m/2);for(let g=0;g<O;g++){let C=(g+.5)*h-k;for(let N=0;N<J;N++){let D=-((N+.5)*A-M)-(M-L),q=-C-(k-L),e=Math.max(D,0),t=Math.max(q,0),o=Math.hypot(e,t),r=o+Math.min(Math.max(D,q),0)-L,i=Math.min(1,Math.max(0,.5-r/Z));if(i<=0)continue;let l,p;D>0&&q>0?(l=e/o,p=t/o):D>q?(l=1,p=0):(l=0,p=1);let w=Math.max(0,-r),S=w/$,v=S>=1?0:re[Math.min(_,Math.round(S*_))],f=Math.round(127*v*l*Q),T=Math.round(127*v*p*Q),ie=Math.max(0,1-w/V),oe=Math.max(0,1-w/(V*5)),W=s.specular*(ie*ie+.3*oe*oe),se=Math.round(i*255),ae=u-1-N,le=m-1-g;Y(y,(g*u+N)*4,128+f,128+T,F(W,-l*I-p*H),se),ae!==N&&Y(y,(g*u+ae)*4,128-f,128+T,F(W,l*I-p*H),se),le!==g&&Y(y,(le*u+N)*4,128+f,128-T,F(W,-l*I+p*H),se),ae!==N&&le!==g&&Y(y,(le*u+ae)*4,128-f,128-T,F(W,l*I+p*H),se)}}return b.putImageData(E,0,0),{canvas:a,width:u,height:m,scale:c}}function F(d,c){let s=.12+.88*(c>0?c:-.4*c);return 128+Math.round(127*Math.min(1,d*s))}function Y(d,c,s,u,m,a){d[c]=s,d[c+1]=u,d[c+2]=m,d[c+3]=a}let U=new Map;function fe(d,c){return ue.map(s=>d[s]).join("|")+"|"+c}function Me(d,c,s){let u=U.get(s);if(u)U.delete(s);else{let m=pe(d,c).canvas.toDataURL("image/png");u={key:s,url:m,decoded:!1,ready:null};let a=new Image;a.src=m,u.ready=a.decode().catch(()=>{}).then(()=>{u.decoded=!0}),U.size>=48&&U.delete(U.keys().next().value)}return U.set(s,u),u}let P=null,be=new WeakMap;function Te(d){let c=d?.getRootNode?.();if(c&&c.nodeType===11){let s=be.get(c);return s?.isConnected||(s=document.createElementNS(G,"svg"),s.setAttribute("aria-hidden","true"),s.setAttribute("width","0"),s.setAttribute("height","0"),s.style.cssText="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none",s.appendChild(document.createElementNS(G,"defs")),c.appendChild(s),be.set(c,s)),s.firstChild}return P?.isConnected||(P=document.createElementNS(G,"svg"),P.setAttribute("aria-hidden","true"),P.setAttribute("width","0"),P.setAttribute("height","0"),P.style.cssText="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none",P.appendChild(document.createElementNS(G,"defs")),document.body.appendChild(P)),P.firstChild}function me(d,c){let s=document.createElementNS(G,d);for(let u in c)s.setAttribute(u,c[u]);return s}let Ee=["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0","0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0","0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"];function ne(d,c){d.replaceChildren();let s=[],u=(M,k,L)=>{let $=me(M,k);return d.appendChild($),L&&s.push($),$};u("feFlood",{"flood-color":"rgb(128,128,128)","flood-opacity":"1",result:"neutral"},!0);let m=u("feImage",{preserveAspectRatio:"none",result:"lensShape"},!0);u("feComposite",{in:"lensShape",in2:"neutral",operator:"over",result:"map"},!0);let a=B==="webkit"?u("feColorMatrix",{in:"map",type:"matrix",result:"bend"},!0):null,b=a?"bend":"map",E="SourceGraphic",y=null;c.blur>0&&(y=u("feGaussianBlur",{in:"SourceGraphic",result:"frosted"}),E="frosted");let A=[];c.chroma>0?(Ee.forEach((M,k)=>{A.push(u("feDisplacementMap",{in:E,in2:b,xChannelSelector:"R",yChannelSelector:"G"},!0)),u("feColorMatrix",{type:"matrix",values:M,result:`ch${k}`},!0)}),u("feComposite",{in:"ch0",in2:"ch1",operator:"arithmetic",k1:0,k2:1,k3:1,k4:0,result:"rg"},!0),u("feComposite",{in:"rg",in2:"ch2",operator:"arithmetic",k1:0,k2:1,k3:1,k4:0,result:"refracted"},!0)):A.push(u("feDisplacementMap",{in:E,in2:b,xChannelSelector:"R",yChannelSelector:"G",result:"refracted"},!0));let h="refracted";return c.specular>0&&(u("feColorMatrix",{in:"map",type:"matrix",values:`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 2 0 ${-(2*128)/255}`,result:"rim"},!0),u("feComposite",{in:"rim",in2:"refracted",operator:"arithmetic",k1:0,k2:1,k3:1,k4:0,result:"lit"},!0),h="lit"),u("feComposite",{in:h,in2:"lensShape",operator:"in",result:"lens"},!0),u("feComposite",{in:"SourceGraphic",in2:"lensShape",operator:"out",result:"outside"}),u("feComposite",{in:"lens",in2:"outside",operator:"over"}),{image:m,aspect:a,blur:y,displace:A,lensRect:s}}function xe(d,c,s){if(B==="webkit"){let u=Math.min(c,s);return{scale:2*d/u,kx:u/c,ky:u/s}}return B==="gecko"?{scale:2*d/Math.sqrt((c*c+s*s)/2),kx:1,ky:1}:{scale:2*d/c,kx:1,ky:1}}function he(d,c,s,u,m){d.setAttribute("x",c),d.setAttribute("y",s),d.setAttribute("width",u),d.setAttribute("height",m)}let ye=0;function ve(d,c={}){let s=`lg${++ye}`,u=c.mode??"content",m=c.fallback??"blur(12px) saturate(1.6)",a={...te,...we(c)},b={fit:!!c.fit,clip:!!c.clip,sync:!!c.sync,hidden:!!c.hidden},E=u==="backdrop"&&B==="blink",y=u!=="backdrop"||E;y||(d.style.backdropFilter=m,d.style.webkitBackdropFilter=m);let A=me("filter",{filterUnits:"objectBoundingBox",x:0,y:0,width:1,height:1,primitiveUnits:"objectBoundingBox","color-interpolation-filters":"sRGB"});y&&Te(d).appendChild(A);let h=null,M="",k="",L=0,$={key:"",seq:-1},re=0,_=0,V=[],Z=!1,j={width:d.offsetWidth,height:d.offsetHeight},I=y?new ResizeObserver(()=>{j={width:d.offsetWidth,height:d.offsetHeight},O()}):null;I?.observe(d);function H(){V.forEach(clearTimeout),V=[60,250].map(g=>setTimeout(O,g))}function Q(g,C){return C<=$.seq||!h?!1:(h.image.setAttribute("href",g.url),h.image.setAttributeNS(ee,"xlink:href",g.url),$={key:g.key,seq:C},H(),!0)}function J(){if(_=0,Z||!y)return;if(b.hidden){E?d.style.backdropFilter="":d.style.filter="",b.clip&&(d.style.clipPath="inset(50%)");return}let g=j.width,C=j.height;if(g<1||C<1||(b.fit&&(a.x=0,a.y=0,a.width=g,a.height=C),a.width<1||a.height<1))return;let N=`${a.chroma>0}|${a.blur>0}|${a.specular>0}`;N!==M&&(h=ne(A,a),M=N,$={key:"",seq:-1},k="");let z=window.devicePixelRatio||1,D=a.mapScale>0?a.mapScale:Math.min(z,2),q=f=>Math.round(f*z)/z,e=q(a.x),t=q(a.y),o=q(a.width),r=q(a.height),i=fe(a,D);if(k!==i){k=i;let f=Me(a,D,i),T=++L;f.decoded?Q(f,T):f.ready.then(()=>!Z&&Q(f,T)&&O())}if(b.clip){let f=Math.min(a.radius,o/2,r/2);d.style.clipPath=`inset(${t}px ${g-e-o}px ${C-t-r}px ${e}px round ${f}px)`}if(!$.key)return;for(let f of h.lensRect)he(f,e/g,t/C,o/g,r/C);let{scale:l,kx:p,ky:w}=xe(a.refraction,g,C),S=h.displace.length===3?[l,l*(1+a.chroma/2),l*(1+a.chroma)]:[l];if(h.displace.forEach((f,T)=>f.setAttribute("scale",S[T])),h.aspect&&h.aspect.setAttribute("values",`${p} 0 0 0 ${(1-p)/2}  0 ${w} 0 0 ${(1-w)/2}  0 0 1 0 0  0 0 0 1 0`),h.blur){h.blur.setAttribute("stdDeviation",`${a.blur/g} ${a.blur/C}`);let f=Math.ceil(a.refraction*(1+a.chroma)+3*a.blur);he(h.blur,(e-f)/g,(t-f)/C,(o+2*f)/g,(r+2*f)/C)}A.id=`${s}-v${++re}`;let v=`url(#${A.id})`;E?d.style.backdropFilter=v:d.style.filter=v}function O(){b.sync?J():_||(_=requestAnimationFrame(J))}return O(),{update(g={}){let C=we(g),N=g.hidden===void 0?b.hidden:!!g.hidden;N===b.hidden&&Object.keys(C).every(z=>C[z]===a[z])||(Object.assign(a,C),b.hidden=N,O())},flush(){_&&cancelAnimationFrame(_),J()},get params(){return{...a}},get filterId(){return A.id},destroy(){Z=!0,_&&cancelAnimationFrame(_),V.forEach(clearTimeout),I?.disconnect(),A.remove(),d.style.filter="",d.style.backdropFilter="",d.style.webkitBackdropFilter="",b.clip&&(d.style.clipPath="")}}}function we(d){let c={};for(let s in te)d[s]!==void 0&&(c[s]=d[s]);return c}let X=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):{matches:!1};function ke(d,c,{stiffness:s=520,damping:u=38,mass:m=1}={}){let a=d,b=0,E=d,y=0,A=0;function h(M){let k=Math.min(.1,(M-A)/1e3||.016666666666666666);for(A=M;k>1e-6;){let L=Math.min(.008333333333333333,k),$=-s*(a-E)-u*b;b+=$/m*L,a+=b*L,k-=L}if(Math.abs(b)<.01&&Math.abs(a-E)<.01){a=E,b=0,y=0,c(a,0);return}c(a,b),y=requestAnimationFrame(h)}return{set(M,{immediate:k=!1}={}){if(E=M,k||X.matches){y&&cancelAnimationFrame(y),y=0,a=M,b=0,c(a,0);return}y||(A=performance.now(),y=requestAnimationFrame(h))},get value(){return a},get target(){return E},stop(){y&&cancelAnimationFrame(y),y=0}}}de.LiquidGlassWeb={DEFAULTS:te,engine:B,renderLensMap:pe,createGlass:ve,reducedMotion:X,createSpring:ke}})(typeof globalThis<"u"?globalThis:window);(()=>{if(window.__glassTransContentLoaded)return;window.__glassTransContentLoaded=!0;let de=5e3,G="glasstrans:settings",ee={TRANSLATE:"glasstrans:translate",OPEN_OPTIONS:"glasstrans:openOptions",TRANSLATE_SELECTION:"glasstrans:translateSelection",PING:"glasstrans:ping"},Le=new Set(["ENGINE_NOT_CONFIGURED","PERMISSION_REQUIRED","AUTH_ERROR","INVALID_CONFIG"]),$e=`
<svg viewBox="0 0 20 14" width="18" height="12.6" aria-hidden="true">
  <rect width="20" height="14" fill="#fff"/>
  <g fill="#d80027">
    <rect width="20" height="1.08"/>
    <rect y="2.15" width="20" height="1.08"/>
    <rect y="4.31" width="20" height="1.08"/>
    <rect y="6.46" width="20" height="1.08"/>
    <rect y="8.62" width="20" height="1.08"/>
    <rect y="10.77" width="20" height="1.08"/>
    <rect y="12.92" width="20" height="1.08"/>
  </g>
  <rect width="8.5" height="7.54" fill="#0052b4"/>
  <g fill="#fff">
    <circle cx="1.5" cy="1.4" r="0.55"/><circle cx="4.25" cy="1.4" r="0.55"/><circle cx="7" cy="1.4" r="0.55"/>
    <circle cx="2.87" cy="2.5" r="0.55"/><circle cx="5.62" cy="2.5" r="0.55"/>
    <circle cx="1.5" cy="3.6" r="0.55"/><circle cx="4.25" cy="3.6" r="0.55"/><circle cx="7" cy="3.6" r="0.55"/>
    <circle cx="2.87" cy="4.7" r="0.55"/><circle cx="5.62" cy="4.7" r="0.55"/>
    <circle cx="1.5" cy="5.8" r="0.55"/><circle cx="4.25" cy="5.8" r="0.55"/><circle cx="7" cy="5.8" r="0.55"/>
  </g>
</svg>`,te=`
<svg viewBox="0 0 20 14" width="18" height="12.6" aria-hidden="true">
  <rect width="20" height="14" fill="#012169"/>
  <path d="M0 0L20 14M20 0L0 14" stroke="#fff" stroke-width="2.8"/>
  <path d="M0 0L8.5 5.95M20 0L11.5 5.95M0 14L8.5 8.05M20 14L11.5 8.05" stroke="#c8102e" stroke-width="1.1"/>
  <path d="M10 0V14M0 7H20" stroke="#fff" stroke-width="4.6"/>
  <path d="M10 0V14M0 7H20" stroke="#c8102e" stroke-width="2.8"/>
</svg>`,ue=`
<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
  <path d="M3 9v6h4l5 4.5V4.5L7 9H3z" fill="currentColor"/>
  <path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <path d="M18.4 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`,B={width:360,height:98,radius:80,refraction:28,bezel:.6,curvature:4.5,chroma:.15,blur:1,specular:.5},Se={width:[280,480],height:[80,240],radius:[0,120],refraction:[0,48],bezel:[.2,1],curvature:[2,8],chroma:[0,.4],blur:[0,12],specular:[0,1]};function ge(e){let t=e&&typeof e=="object"?e:{},o={};for(let r of Object.keys(B)){let[i,l]=Se[r],p=Number(t[r]);o[r]=Math.min(l,Math.max(i,Number.isFinite(p)?p:B[r]))}return o}let n={host:null,shadow:null,ui:null,resizeObserver:null,phase:"closed",currentText:"",anchor:null,pointer:null,selectionMode:"button",bubbleGlass:{...B},requestSeq:0,translation:"",copyTimer:0,hoverTimer:0},pe=null;function F(e,t,o){return Math.min(Math.max(e,t),Math.max(t,o))}function Y(e){let t=String(e||"").match(/rgba?\(([^)]+)\)/i);if(!t)return null;let o=t[1].split(/[,\s/]+/).filter(Boolean).map(Number);return o.length<3||o.some(r=>!Number.isFinite(r))?null:[o[0],o[1],o[2],o.length>3?o[3]:1]}function U(e,t){let o=Math.max(0,Math.min(1,e[3]??1));return[e[0]*o+t[0]*(1-o),e[1]*o+t[1]*(1-o),e[2]*o+t[2]*(1-o),1]}function fe(e){let t=o=>{let r=Math.max(0,Math.min(255,o))/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4};return .2126*t(e[0])+.7152*t(e[1])+.0722*t(e[2])}function Me(e){if(!e||e==="none"||/url\(/i.test(e))return null;let t=e.match(/rgba?\([^)]*\)/gi)||[];if(!t.length)return null;let o=0,r=0,i=0,l=0,p=0;for(let w of t){let S=Y(w);if(!S)continue;let v=Math.max(.05,S[3]);o+=S[0]*v,r+=S[1]*v,i+=S[2]*v,l+=S[3]*v,p+=v}return p?[o/p,r/p,i/p,l/p]:null}function P(e){let t=[],o=e;for(;o;)t.push(o),o=o.parentElement;let r=[255,255,255,1],i=!1,l=!1;for(let p=t.length-1;p>=0;p-=1){let w=getComputedStyle(t[p]),S=Y(w.backgroundColor);if(S&&S[3]>.01&&(r=U(S,r),i=!0),w.backgroundImage&&w.backgroundImage!=="none"){l=!0;let v=Me(w.backgroundImage);v&&(r=U(v,r),i=!0)}}return{color:r,known:i,hasImage:l}}function be(e){try{let t=e.tagName;if(t!=="IMG"&&t!=="VIDEO"&&t!=="CANVAS"||t==="IMG"&&(!e.complete||!e.naturalWidth)||t==="VIDEO"&&(e.readyState<2||!e.videoWidth)||t==="CANVAS"&&!e.width)return null;let o=document.createElement("canvas");o.width=1,o.height=1;let r=o.getContext("2d",{willReadFrequently:!0});if(!r)return null;r.drawImage(e,0,0,1,1);let i=r.getImageData(0,0,1,1).data;return[i[0],i[1],i[2],i[3]/255]}catch{return null}}function Te(e){return e instanceof Element?n.host?e===n.host||n.host.contains(e)?!0:!!(n.shadow&&e.getRootNode?.()===n.shadow):!1:!0}function me(e,t){if(typeof document.elementsFromPoint!="function")return null;let o=[...document.elementsFromPoint(e,t)].filter(r=>r instanceof Element&&!Te(r));for(let r of o){let i=be(r);if(i)return fe(i);let l=P(r);if(!(l.hasImage&&!l.known)&&l.known)return fe(l.color)}return null}function Ee(){let e=n.ui?.bubble;if(!e)return"light";let t=e.getBoundingClientRect();if(!t.width||!t.height)return"light";let o=[.15,.5,.85],r=[.15,.5,.85],i=[],l=0;for(let f of r)for(let T of o){let ie=Math.min(window.innerWidth-1,Math.max(0,t.left+t.width*T)),oe=Math.min(window.innerHeight-1,Math.max(0,t.top+t.height*f)),W=me(ie,oe);W===null?l+=1:i.push(W)}if(!i.length||l>=5)return"dark";i.sort((f,T)=>f-T);let p=i[0],w=i[i.length-1],S=i[Math.floor(i.length/2)],v=i.reduce((f,T)=>f+T,0)/i.length;return w-p>.45?"dark":v>.66&&S>.62&&p>.35?"light":"dark"}let ne=0;function xe(){let e=n.ui?.bubble;e&&(ne&&cancelAnimationFrame(ne),ne=requestAnimationFrame(()=>{ne=0;let t=window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches||window.matchMedia?.("(prefers-contrast: more)").matches;e.dataset.theme=t?"light":Ee()}))}function he(e){n.selectionMode=e==="button"?"button":"auto"}function ye(e,t){if(!e)return;let o=Math.max(13,Math.round(t.radius*.45));e.style.setProperty("--bubble-width",`${t.width}px`),e.style.setProperty("--bubble-min-height",`${t.height}px`),e.style.setProperty("--bubble-radius",`${t.radius}px`),e.style.setProperty("--bubble-side-pad",`${o}px`)}function ve(e,{live:t=!1}={}){let o=ge(e);n.bubbleGlass=o,n.ui?.bubble&&(ye(n.ui.bubble,o),pe?.update({radius:o.radius,refraction:o.refraction,bezel:o.bezel,curvature:o.curvature,chroma:o.chroma,blur:o.blur,specular:o.specular}),t&&n.host?.isConnected&&!n.ui.bubble.hidden&&m())}function we(){try{chrome.storage.local.get(G,e=>{if(chrome.runtime.lastError)return;let t=e?.[G];he(t?.selectionMode),ve(t?.bubbleGlass)})}catch{}}function X(e){return{left:Number(e.left)||0,top:Number(e.top)||0,right:Number(e.right)||0,bottom:Number(e.bottom)||0,width:Number(e.width)||0,height:Number(e.height)||0}}function ke(){let e=Math.min(360,window.innerWidth-24),t=(window.innerWidth-e)/2,o=window.innerHeight/2-40;return X({left:t,top:o,right:t+e,bottom:o,width:e,height:0})}function d(){if(n.host?.isConnected)return;let e=document.createElement("div");e.setAttribute("data-glasstrans-root",""),e.setAttribute("data-glasstrans-ready","true"),e.style.cssText="all:initial!important;position:fixed!important;inset:0 auto auto 0!important;width:0!important;height:0!important;z-index:2147483647!important;pointer-events:none!important;display:block!important;";let t=e.attachShadow({mode:"open"});try{let i=new CSSStyleSheet;i.replaceSync(Ce),t.adoptedStyleSheets=[i]}catch{let i=document.createElement("style");i.textContent=Ce,t.append(i)}let o=document.createElement("div");o.innerHTML=`
      <button class="trigger" type="button" aria-label="\u4F7F\u7528 glassTrans \u7FFB\u8BD1\u6240\u9009\u6587\u5B57" title="\u60AC\u505C\u6216\u70B9\u51FB\u7FFB\u8BD1" hidden>\u8BD1</button>
      <section class="bubble" role="dialog" aria-label="glassTrans \u5212\u8BCD\u7FFB\u8BD1" hidden>
        <span class="bubble-glass" aria-hidden="true"></span>
        <div class="bubble-top">
          <div class="bubble-brand">
            <span class="bubble-mark" aria-hidden="true">\u8BD1</span>
            <span class="bubble-name">glassTrans</span>
            <span class="lang-pill" hidden></span>
          </div>
          <button class="close-button" type="button" aria-label="\u5173\u95ED\u7FFB\u8BD1\u6C14\u6CE1">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8"/>
            </svg>
          </button>
        </div>
        <div class="bubble-body">
          <div class="loading" data-view="loading">
            <div class="loading-title"><span class="mini-spinner"></span>\u6B63\u5728\u7FFB\u8BD1</div>
            <div class="skeleton s1"></div>
            <div class="skeleton s2"></div>
            <div class="skeleton s3"></div>
          </div>
          <div class="dict" data-view="dict" hidden></div>
          <p class="translation" data-view="translation" hidden></p>
          <div class="error" data-view="error" hidden>
            <p class="error-message"></p>
            <div class="error-actions">
              <button class="retry" type="button">\u91CD\u8BD5</button>
              <button class="open-settings" type="button" hidden>\u6253\u5F00\u8BBE\u7F6E</button>
            </div>
          </div>
        </div>
        <div class="bubble-foot" hidden>
          <span class="meta"></span>
          <button class="copy" type="button">\u590D\u5236</button>
        </div>
        <span class="glass-glint" aria-hidden="true"></span>
      </section>
    `,t.append(o),document.documentElement.append(e);let r={layer:o,dict:t.querySelector('[data-view="dict"]'),trigger:t.querySelector(".trigger"),bubble:t.querySelector(".bubble"),bubbleGlass:t.querySelector(".bubble-glass"),langPill:t.querySelector(".lang-pill"),close:t.querySelector(".close-button"),body:t.querySelector(".bubble-body"),loading:t.querySelector('[data-view="loading"]'),translation:t.querySelector('[data-view="translation"]'),error:t.querySelector('[data-view="error"]'),errorMessage:t.querySelector(".error-message"),retry:t.querySelector(".retry"),openSettings:t.querySelector(".open-settings"),foot:t.querySelector(".bubble-foot"),meta:t.querySelector(".meta"),copy:t.querySelector(".copy")};if(ye(r.bubble,n.bubbleGlass),r.bubbleGlass&&globalThis.LiquidGlassWeb?.createGlass)try{let i=n.bubbleGlass;pe=globalThis.LiquidGlassWeb.createGlass(r.bubbleGlass,{mode:"backdrop",fit:!0,clip:!0,radius:i.radius,refraction:i.refraction,bezel:i.bezel,curvature:i.curvature,chroma:i.chroma,blur:i.blur,specular:i.specular,specularWidth:1.8,lightAngle:-120,fallback:"blur(16px) saturate(1.5) brightness(1.02)"})}catch(i){console.warn("[glassTrans] could not create the liquid-glass bubble",i)}if(r.bubble.addEventListener("pointermove",i=>{let l=r.bubble.getBoundingClientRect();!l.width||!l.height||(r.bubble.style.setProperty("--glass-x",`${(i.clientX-l.left)/l.width*100}%`),r.bubble.style.setProperty("--glass-y",`${(i.clientY-l.top)/l.height*100}%`))},{passive:!0}),r.bubble.addEventListener("pointerenter",()=>{r.bubble.classList.add("glass-hover")}),r.bubble.addEventListener("pointerleave",()=>{r.bubble.classList.remove("glass-hover")}),r.trigger.addEventListener("pointerdown",i=>{i.preventDefault(),a()}),r.trigger.addEventListener("pointerenter",i=>{i.pointerType&&!["mouse","pen"].includes(i.pointerType)||b()}),r.trigger.addEventListener("pointerleave",a),r.trigger.addEventListener("pointercancel",a),r.trigger.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),a(),z(n.currentText,n.anchor)}),r.close.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),g()}),r.retry.addEventListener("click",()=>{z(n.currentText,n.anchor)}),r.openSettings.addEventListener("click",()=>{chrome.runtime.sendMessage({type:ee.OPEN_OPTIONS}).catch(()=>{})}),r.copy.addEventListener("click",()=>{D()}),n.host=e,n.shadow=t,n.ui=r,typeof ResizeObserver<"u"){let i=new ResizeObserver(()=>{n.phase==="closed"||!n.ui||n.ui.bubble.hidden||xe()});i.observe(r.bubble),n.resizeObserver=i}}function c(e){return n.host?(typeof e.composedPath=="function"?e.composedPath():[]).includes(n.host):!1}function s(){let e=window.getSelection();if(!e||e.isCollapsed||e.rangeCount===0)return null;let t=e.toString().trim();if(!t||t.length>de)return null;try{let o=e.getRangeAt(0),r=o.commonAncestorContainer.getRootNode?.();if(n.shadow&&r===n.shadow)return null;let i=X(o.getBoundingClientRect());return!i.width&&!i.height?null:{text:t,rect:i}}catch{return null}}function u(){if(!n.ui||!n.anchor)return;let{trigger:e}=n.ui,t=10,o=8;e.style.visibility="hidden",e.style.left="0px",e.style.top="0px";let r=e.getBoundingClientRect(),i=F(n.anchor.right+o,t,window.innerWidth-r.width-t),l=n.anchor.bottom-r.height;l<t&&(l=n.anchor.top+o),l=F(l,t,window.innerHeight-r.height-t),e.style.left=`${Math.round(i)}px`,e.style.top=`${Math.round(l)}px`,e.style.visibility=""}function m(){if(!n.ui)return;let{bubble:e}=n.ui,t=12,o=14;e.style.visibility="hidden",e.style.left="0px",e.style.top="0px";let r=e.getBoundingClientRect(),i,l;if(n.pointer){let{x:p,y:w}=n.pointer;i=p+o,i+r.width>window.innerWidth-t&&(i=p-r.width-o),l=w-r.height/2}else if(n.anchor)i=n.anchor.right+o,i+r.width>window.innerWidth-t&&(i=n.anchor.left-r.width-o),l=n.anchor.top;else return;i=F(i,t,window.innerWidth-r.width-t),l=F(l,t,window.innerHeight-r.height-t),e.style.left=`${Math.round(i)}px`,e.style.top=`${Math.round(l)}px`,e.style.visibility="",xe()}function a(){n.hoverTimer&&(window.clearTimeout(n.hoverTimer),n.hoverTimer=0)}function b(){a(),!(n.phase!=="trigger"||!n.currentText)&&(n.hoverTimer=window.setTimeout(()=>{n.hoverTimer=0,!(n.phase!=="trigger"||!n.currentText)&&z(n.currentText,n.anchor)},140))}function E(e){d(),a(),n.phase="trigger",n.currentText=e.text,n.anchor=X(e.rect),n.requestSeq+=1,n.ui.bubble.hidden=!0,n.ui.trigger.hidden=!1,u()}function y(e){let{ui:t}=n;t&&(t.loading.hidden=e!=="loading",t.dict.hidden=e!=="dict",t.translation.hidden=e!=="translation",t.error.hidden=e!=="error",t.foot.hidden=e!=="translation"&&e!=="dict",t.body.scrollTop=0)}function A(){d(),n.phase="loading",n.ui.dict.innerHTML="",n.ui.translation.textContent="",n.ui.trigger.hidden=!0,n.ui.bubble.hidden=!1,n.ui.langPill.hidden=!0,n.ui.langPill.textContent="",y("loading"),m()}function h(e){return String(e??"").replace(/[&<>"']/g,t=>{switch(t){case"&":return"&amp;";case"<":return"&lt;";case">":return"&gt;";case'"':return"&quot;";case"'":return"&#39;";default:return t}})}function M(e,t){let o=String(e??""),r=String(t??"").trim();if(!r)return h(o);let i=o.toLowerCase().indexOf(r.toLowerCase());if(i<0)return h(o);let l=o.slice(0,i),p=o.slice(i,i+r.length),w=o.slice(i+r.length);return h(l)+`<span class="dict-hl">${h(p)}</span>`+h(w)}function k(e){let t=[];e.entry&&t.push(e.entry),Array.isArray(e.other_forms)&&e.other_forms.length&&t.push(`Other forms: ${e.other_forms.join("; ")}`),e.en_summary&&(t.push(""),t.push(e.en_summary));for(let r of e.definitions||[]){let i=String(r.pos||"").trim(),l=String(r.meaning||"").trim();l&&t.push(i?`${i} ${l}`:l)}for(let r of e.en_definitions||[])t.push(""),t.push(`${r.pos||""} ${r.meaning||""}`.trim()),r.phrase&&t.push(`"${r.phrase}"`),Array.isArray(r.synonyms)&&r.synonyms.length&&t.push(`synonyms: ${r.synonyms.join(", ")}`);let o=Array.isArray(e.examples)?e.examples:[];return o.length&&(t.push(""),o.forEach((r,i)=>{r.en&&t.push(`${i+1}. ${r.en}`),r.zh&&t.push(r.zh),r.source&&t.push(r.source),t.push("")})),t.join(`
`).trim()}let L={voices:[]};function $(){if("speechSynthesis"in window)try{let e=window.speechSynthesis.getVoices();e.length&&(L.voices=e)}catch{}}function re(){if("speechSynthesis"in window){$();try{window.speechSynthesis.addEventListener("voiceschanged",$)}catch{}}}function _(e){return String(e||"").replace("_","-").toLowerCase()}function V(e){let t=L.voices.length?L.voices:window.speechSynthesis?.getVoices?.()||[],o=e==="uk"?"en-gb":"en-us",r=v=>String(v.lang||"").replace("_","-").toLowerCase(),p=e==="uk"?["Google UK English Female","Google UK English Male","Daniel","Microsoft Libby Online (Natural) - English (United Kingdom)"]:["Google US English","Samantha","Alex","Microsoft Zira - English (United States)","Microsoft Aria Online (Natural) - English (United States)"];for(let v of p){let f=t.find(T=>T.name===v||T.name.includes(v));if(f)return f}let w=t.filter(v=>r(v)===o),S=w.find(v=>v.localService===!1);return S||w[0]||t.find(v=>r(v).startsWith("en"))||null}function Z(e){let t=String(e||"").trim();if(!t)return"";let o=/^(NATO|NASA|UNESCO|FIFA|AIDS|LASER|RADAR|SCUBA|SIM)$/;return/^[A-Z]{2,5}$/.test(t)&&!o.test(t)?t.split("").join(" "):t}function j(e,t="us"){if(!e||!("speechSynthesis"in window))return;let o=window.speechSynthesis,r=t==="uk"?"en-GB":"en-US",i=Z(e);if(!i)return;$();let l=V(t);if(!l&&L.voices.length){console.warn(`[glassTrans] \u6CA1\u6709\u53EF\u7528\u7684 ${r} \u82F1\u6587\u8BED\u97F3\u5305`);let p=n.ui?.dict?.querySelector(`.phon-item[data-accent="${t}"]`);if(p){let w=p.title;p.title="\u7F3A\u5C11\u82F1\u6587\u8BED\u97F3\u5305",setTimeout(()=>{p.title=w},1500)}return}try{o.cancel(),window.setTimeout(()=>{let p=new SpeechSynthesisUtterance(i);p.lang=r,l&&(p.voice=l),p.rate=.95,p.pitch=1,o.speak(p)},30)}catch(p){console.warn("[glassTrans] speechSynthesis failed",p)}}function I(e){let t=String(e||"").trim().toLowerCase().replace(/\.$/,"");return t?t==="adv"||t.includes("adverb")?"adverb":t==="adj"||t.includes("adjective")?"adjective":t==="pron"||t.includes("pronoun")?"pronoun":t==="n"||t.includes("noun")?"noun":t==="v"||t.includes("verb")?"verb":t==="prep"||t.includes("preposition")?"preposition":t==="conj"||t.includes("conjunction")?"conjunction":t==="art"||t.includes("article")?"article":"other":"other"}function H(e){let t=String(e||"").trim();return t?t.startsWith("/")||t.startsWith("[")?t:`/${t}/`:""}function Q(e,t){let{ui:o}=n;if(!o?.dict)return;let r=String(e.entry||t||n.currentText||"").trim(),i=e.phonetics||{},l=Array.isArray(e.definitions)?e.definitions:[],p=Array.isArray(e.en_definitions)?e.en_definitions:[],w=Array.isArray(e.examples)?e.examples:[],S=Array.isArray(e.other_forms)?e.other_forms:[],v=String(e.en_summary||"").trim(),f=H(i.us),T=H(i.uk),ie=`
      <div class="dict-phonetics">
        <button class="phon-item speak-btn" type="button" data-accent="us"
          title="${h(f||"\u7F8E\u5F0F\u53D1\u97F3")}" aria-label="\u64AD\u653E\u7F8E\u5F0F\u53D1\u97F3">
          <span class="flag-icon">${$e}</span>
          <span class="speaker-icon">${ue}</span>
          ${f?`<span class="phon-text">${h(f)}</span>`:""}
        </button>
        <button class="phon-item speak-btn" type="button" data-accent="uk"
          title="${h(T||"\u82F1\u5F0F\u53D1\u97F3")}" aria-label="\u64AD\u653E\u82F1\u5F0F\u53D1\u97F3">
          <span class="flag-icon">${te}</span>
          <span class="speaker-icon">${ue}</span>
          ${T?`<span class="phon-text">${h(T)}</span>`:""}
        </button>
      </div>
    `,oe=l.length?`<div class="dict-defs">${l.map(x=>`
          <div class="def-row">
            ${x.pos?`<span class="def-pos" data-pos="${I(x.pos)}">${h(x.pos)}</span>`:""}
            <span class="def-meaning">${h(x.meaning||"")}</span>
          </div>`).join("")}</div>`:"",W=S.length?`<div class="dict-forms">Other forms: <strong>${S.map(x=>h(x)).join("; ")}</strong></div>`:"",se=v?`<p class="dict-en-summary">${h(v)}</p>`:"",ae=p.length?`<div class="en-def-list">${p.map((x,R)=>{let K=x.pos?`<span class="en-pos-pill" data-pos="${I(x.pos)}">${h(x.pos)}</span>`:"",ce=x.phrase?`<div class="en-phrase">\u201C${h(x.phrase)}\u201D</div>`:"",Ae=Array.isArray(x.synonyms)&&x.synonyms.length?`<div class="en-synonyms">synonyms: ${x.synonyms.map(Ne=>`<button class="en-synonym" type="button" data-synonym="${h(Ne)}">${h(Ne)}</button>`).join(", ")}</div>`:"";return`
              <div class="en-def-item">
                <div class="en-def-line">
                  <span class="en-def-num">${R+1}.</span>
                  ${K}
                  <span class="en-def-meaning">${h(x.meaning||"")}</span>
                </div>
                ${ce}
                ${Ae}
              </div>`}).join("")}</div>`:"",le=w.length?`<div class="dict-examples">${w.map((x,R)=>{let K=M(x.en||"",x.hl_en||r),ce=M(x.zh||"",x.hl_zh||""),Ae=x.source?`<div class="ex-source">${h(x.source)}</div>`:"";return`
              <div class="ex-item">
                <div class="ex-en">
                  <span class="ex-num">${R+1}.</span>
                  <span class="ex-text">${K}</span>
                  <button class="ex-speak" type="button" data-index="${R}" aria-label="\u64AD\u653E\u4F8B\u53E5"><span class="speaker-icon">${ue}</span></button>
                </div>
                <div class="ex-zh">${ce}</div>
                ${Ae}
              </div>`}).join("")}</div>`:"";o.dict.innerHTML=`
      <div class="dict-cn">
        <div class="dict-head">
          <div class="dict-word">${h(r)}</div>
          ${ie}
        </div>
        ${oe}
        ${le}
      </div>

      <div class="dict-divider"></div>

      <div class="dict-en">
        ${W}
        ${se}
        ${ae}
      </div>
    `,o.dict.querySelectorAll(".phon-item").forEach(x=>{x.addEventListener("click",R=>{R.preventDefault(),R.stopPropagation(),j(r,x.dataset.accent||"us")})}),o.dict.querySelectorAll(".ex-speak").forEach(x=>{x.addEventListener("click",R=>{R.preventDefault(),R.stopPropagation();let K=Number(x.dataset.index),ce=w[K];ce?.en&&j(ce.en,"us")})}),o.dict.querySelectorAll(".en-synonym").forEach(x=>{x.addEventListener("click",R=>{R.preventDefault(),R.stopPropagation();let K=x.dataset.synonym;K&&z(K,n.anchor)})})}function J(e){let{ui:t}=n;n.phase="result";let o=e?.structured&&typeof e.structured=="object"?e.structured:null,r=o?.mode==="word",i=e?.translation||o?.translation||"";n.translation=r?k(o):i,t.langPill.textContent=e.targetLanguageName||"",t.langPill.hidden=!e.targetLanguageName,t.meta.textContent=`${e.engineName||""} \xB7 ${e.provider||""}${e.targetLanguageName?` \u2192 ${e.targetLanguageName}`:""}`,t.copy.textContent="\u590D\u5236",r?(Q(o,n.currentText),y("dict")):(t.translation.textContent=i,y("translation")),m()}function O(e){let{ui:t}=n,o=e?.code||"UNKNOWN_ERROR",r=e?.retryable!==!1,i=Le.has(o);n.phase="result",t.errorMessage.textContent=e?.message||"\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",t.retry.hidden=!r,t.openSettings.hidden=!i,t.langPill.hidden=!0,y("error"),m()}function g(){a(),n.requestSeq+=1,n.phase="closed",n.currentText="",n.anchor=null,n.pointer=null,n.translation="",n.ui&&(n.ui.bubble.classList.remove("glass-hover"),n.ui.trigger.hidden=!0,n.ui.trigger.style.left="0px",n.ui.trigger.style.top="0px",n.ui.bubble.hidden=!0,n.ui.langPill.hidden=!0,n.ui.langPill.textContent="",n.ui.translation.textContent="",n.ui.errorMessage.textContent="",n.ui.meta.textContent="",n.ui.copy.textContent="\u590D\u5236",n.ui.foot.hidden=!0,n.ui.body.scrollTop=0,n.ui.dict.innerHTML="")}function C(e){return new Promise((t,o)=>{chrome.runtime.sendMessage(e,r=>{let i=chrome.runtime.lastError;if(i){o(new Error(i.message));return}t(r)})})}function N(e,t,o){let r,i=new Promise((l,p)=>{r=setTimeout(()=>p(new Error(o)),t)});return Promise.race([e,i]).finally(()=>clearTimeout(r))}async function z(e,t){let o=String(e||"").trim();if(!o)return;n.currentText=o.slice(0,de),n.anchor=t?X(t):ke(),n.requestSeq+=1;let r=n.requestSeq;A();try{let i=await N(C({type:ee.TRANSLATE,text:n.currentText,scene:"selection"}),5e4,"\u7FFB\u8BD1\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002");if(r!==n.requestSeq||n.phase==="closed")return;if(i?.success&&i.data){J(i.data);return}O(i?.error||{code:"UNKNOWN_ERROR",message:"\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",retryable:!0})}catch(i){if(r!==n.requestSeq||n.phase==="closed")return;O({code:"NETWORK_ERROR",message:i?.message||"\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",retryable:!0})}}async function D(){if(!n.translation)return;let e=!1;try{await navigator.clipboard.writeText(n.translation),e=!0}catch{try{let t=document.createElement("textarea");t.value=n.translation,t.setAttribute("readonly",""),t.style.cssText="position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;",(n.shadow||document.body).append(t),t.select(),e=document.execCommand("copy"),t.remove()}catch{e=!1}}n.ui&&(window.clearTimeout(n.copyTimer),n.ui.copy.textContent=e?"\u5DF2\u590D\u5236":"\u590D\u5236\u5931\u8D25",n.copyTimer=window.setTimeout(()=>{n.ui&&(n.ui.copy.textContent="\u590D\u5236")},1500))}function q(e="mouse"){window.setTimeout(()=>{let t=s();if(!t){n.phase==="trigger"&&g();return}if(e==="mouse"&&n.selectionMode==="auto"){if((n.phase==="loading"||n.phase==="result")&&t.text===n.currentText)return;z(t.text,t.rect);return}if(!(n.phase==="loading"||n.phase==="result")){if(n.phase==="trigger"&&t.text===n.currentText){n.anchor=t.rect,u();return}E(t)}},0)}document.addEventListener("mouseup",e=>{e.button!==0||c(e)||(n.pointer={x:e.clientX,y:e.clientY},q("mouse"))},!0),document.addEventListener("keyup",e=>{(e.key==="Shift"||e.key.startsWith("Arrow")||(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="a")&&q("keyboard")},!0),document.addEventListener("pointerdown",e=>{if(n.host&&e.button===0&&!c(e)){if(n.phase==="trigger"){g();return}(n.phase==="loading"||n.phase==="result")&&g()}},!0),document.addEventListener("keydown",e=>{e.key==="Escape"&&n.host&&(e.preventDefault(),e.stopPropagation(),g())},!0),window.addEventListener("scroll",e=>{n.host&&(c(e)||g())},!0),window.addEventListener("resize",()=>{n.host&&(n.phase==="trigger"?u():m())}),window.addEventListener("pagehide",()=>{n.host&&g()}),re(),d(),we();try{chrome.storage.onChanged.addListener((e,t)=>{if(t!=="local"||!e[G])return;let o=e[G].newValue||{};he(o.selectionMode),ve(o.bubbleGlass,{live:!0})})}catch{}chrome.runtime.onMessage.addListener((e,t,o)=>{if(!e||typeof e!="object")return!1;if(e.type===ee.PING)return o({ready:!0,selectionMode:n.selectionMode}),!1;if(e.type!==ee.TRANSLATE_SELECTION)return!1;let r=String(e.text||"").trim().slice(0,de);if(!r)return!1;let i=s(),l=i&&i.text.includes(r.slice(0,20))?i.rect:ke();return z(r,l),o({success:!0}),!1})})();})();
