(()=>{var Me=`:host {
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
  border: 0.5px solid rgba(255, 255, 255, 0.14);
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
  color: rgba(9, 14, 22, 0.94);
  opacity: 1;
  transform: none;
  transform-origin: 20% 0;
  animation: gt-bubble-in 0.26s cubic-bezier(0.25, 1, 0.5, 1);
  -webkit-font-smoothing: antialiased;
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
  background: transparent;
  -webkit-backdrop-filter: blur(14px) saturate(1.4) brightness(1.02);
  backdrop-filter: blur(14px) saturate(1.4) brightness(1.02);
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
  border: 1px solid rgba(9, 14, 22, 0.26);
  border-radius: 8px;
  background: transparent;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
  color: rgba(8, 13, 21, 0.94);
  font-size: 11px;
  font-weight: 650;
}

.bubble-name {
  color: rgba(8, 13, 21, 0.94);
  font-size: 11.5px;
  font-weight: 640;
  letter-spacing: -0.005em;
}

.lang-pill {
  max-width: 120px;
  overflow: hidden;
  padding: 2px 7px;
  border: 1px solid rgba(9, 14, 22, 0.22);
  border-radius: 20px;
  background: transparent;
  color: rgba(9, 14, 22, 0.78);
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
  border: 1px solid rgba(9, 14, 22, 0.18);
  border-radius: 8px;
  background: transparent;
  color: rgba(9, 14, 22, 0.72);
  transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.close-button:hover {
  color: rgba(8, 13, 21, 0.96);
  border-color: rgba(9, 14, 22, 0.32);
  background: rgba(255, 255, 255, 0.28);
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
  scrollbar-color: rgba(9, 14, 22, 0.24) transparent;
}

.bubble-body::-webkit-scrollbar {
  width: 4px;
}

.bubble-body::-webkit-scrollbar-thumb {
  border-radius: 10px;
  background: rgba(9, 14, 22, 0.22);
}

.translation {
  margin: 0;
  color: rgba(8, 13, 21, 0.96);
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
  background: rgba(9, 14, 22, 0.12);
}

.dict-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dict-word {
  color: #0b4f8a;
  font-size: 24px;
  font-weight: 760;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.dict-phonetics {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  row-gap: 4px;
  margin-top: 2px;
  color: rgba(9, 14, 22, 0.62);
  font-size: 10px;
}

.phon-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.phon-label {
  flex: 0 0 auto;
}

.phon-text {
  font-family: "Lucida Sans Unicode", "Arial Unicode MS", "Noto Sans", sans-serif;
  font-size: 11px;
  line-height: 1.4;
  letter-spacing: 0.01em;
  opacity: 0.82;
}

.speak-btn,
.ex-speak {
  color: #ff7a18;
  font-size: 12px;
  line-height: 1;
  padding: 0 1px;
  border-radius: 6px;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.speak-btn:hover,
.ex-speak:hover {
  transform: scale(1.12);
  opacity: 0.85;
}

.dict-defs {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 2px;
}

.def-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: inherit;
  font-size: 12px;
  line-height: 1.55;
}

.def-pos {
  flex: 0 0 auto;
  min-width: 30px;
  color: inherit;
  font-weight: 600;
  opacity: 0.78;
}

.def-meaning {
  flex: 1;
  min-width: 0;
}

/* ===== \u82F1\u82F1\u533A ===== */
.dict-forms {
  color: rgba(9, 14, 22, 0.64);
  font-size: 12px;
  line-height: 1.5;
}

.dict-forms strong {
  color: rgba(9, 14, 22, 0.9);
  font-weight: 700;
}

.dict-en-summary {
  margin: 2px 0;
  color: rgba(9, 14, 22, 0.86);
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
  color: rgba(9, 14, 22, 0.92);
  font-size: 13px;
  line-height: 1.5;
}

.en-def-num {
  color: rgba(9, 14, 22, 0.72);
  font-size: 12.5px;
}

.en-pos-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 11px;
  border: 1.5px solid #0a7ce8;
  border-radius: 999px;
  background: transparent;
  color: #0a7ce8;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  white-space: nowrap;
}

.en-def-meaning {
  flex: 1;
  min-width: 0;
  color: rgba(9, 14, 22, 0.9);
  font-size: 13px;
  line-height: 1.5;
}

.en-phrase {
  margin-left: 20px;
  color: rgba(9, 14, 22, 0.86);
  font-size: 12.5px;
  font-style: italic;
  font-weight: 650;
  line-height: 1.5;
}

.en-synonyms {
  margin-left: 20px;
  color: rgba(9, 14, 22, 0.62);
  font-size: 11.5px;
  line-height: 1.55;
}

.en-synonym {
  color: #0a7ce8;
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
  color: inherit;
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
  color: inherit;
  font-size: 11.5px;
  line-height: 1.55;
  opacity: 0.9;
}

.ex-source {
  margin-left: 16px;
  color: inherit;
  font-size: 9.5px;
  line-height: 1.4;
  opacity: 0.48;
}

.dict-hl {
  color: #ff7a18;
}

/* ===== loading / error ===== */
.loading-title {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 9px;
  color: rgba(9, 14, 22, 0.62);
  font-size: 10px;
  font-weight: 520;
  letter-spacing: 0.02em;
}

.mini-spinner {
  width: 10px;
  height: 10px;
  border: 1.2px solid rgba(9, 14, 22, 0.16);
  border-top-color: rgba(9, 14, 22, 0.82);
  border-radius: 50%;
  animation: gt-spin 0.7s linear infinite;
}

.skeleton {
  height: 7px;
  margin-bottom: 7px;
  overflow: hidden;
  border-radius: 20px;
  background: rgba(9, 14, 22, 0.1);
}

.skeleton::after {
  display: block;
  width: 42%;
  height: 100%;
  content: "";
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  animation: gt-shimmer 1.2s ease-in-out infinite;
}

.skeleton.s1 { width: 92%; }
.skeleton.s2 { width: 76%; }
.skeleton.s3 { width: 46%; }

.error-message {
  margin: 0 0 9px;
  color: rgba(8, 13, 21, 0.94);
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
  border: 1px solid rgba(9, 14, 22, 0.2);
  border-radius: 8px;
  background: transparent;
  color: rgba(8, 13, 21, 0.92);
  font-size: 10px;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.retry:hover,
.open-settings:hover {
  border-color: rgba(9, 14, 22, 0.34);
  background: rgba(255, 255, 255, 0.28);
}

.open-settings {
  border-color: transparent;
  background: transparent;
  color: rgba(8, 13, 21, 0.92);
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
  color: rgba(9, 14, 22, 0.6);
  font-size: 8.5px;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy {
  height: 22px;
  flex: 0 0 auto;
  padding: 0 7px;
  border: 1px solid rgba(9, 14, 22, 0.18);
  border-radius: 7px;
  background: transparent;
  color: rgba(9, 14, 22, 0.76);
  font-size: 9px;
  transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.copy:hover {
  color: rgba(8, 13, 21, 0.96);
  border-color: rgba(9, 14, 22, 0.32);
  background: rgba(255, 255, 255, 0.28);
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
  color: rgba(247, 250, 255, 0.94);
}

.bubble[data-theme="dark"] .dict-word {
  color: #8fd1ff;
}

.bubble[data-theme="dark"] .dict-phonetics {
  color: rgba(228, 238, 252, 0.72);
}

.bubble[data-theme="dark"] .phon-text {
  color: rgba(228, 238, 252, 0.78);
}

.bubble[data-theme="dark"] .dict-divider {
  background: rgba(255, 255, 255, 0.12);
}

.bubble[data-theme="dark"] .dict-forms {
  color: rgba(228, 238, 252, 0.66);
}

.bubble[data-theme="dark"] .dict-forms strong {
  color: rgba(247, 250, 255, 0.94);
}

.bubble[data-theme="dark"] .dict-en-summary {
  color: rgba(240, 246, 255, 0.9);
}

.bubble[data-theme="dark"] .en-def-line,
.bubble[data-theme="dark"] .en-def-meaning {
  color: rgba(247, 250, 255, 0.94);
}

.bubble[data-theme="dark"] .en-def-num {
  color: rgba(228, 238, 252, 0.68);
}

.bubble[data-theme="dark"] .en-pos-pill {
  border-color: #5ab0ff;
  color: #7cc4ff;
}

.bubble[data-theme="dark"] .en-phrase {
  color: rgba(240, 246, 255, 0.9);
}

.bubble[data-theme="dark"] .en-synonyms {
  color: rgba(228, 238, 252, 0.66);
}

.bubble[data-theme="dark"] .en-synonym {
  color: #7cc4ff;
}

.bubble[data-theme="dark"] .bubble-name,
.bubble[data-theme="dark"] .bubble-mark,
.bubble[data-theme="dark"] .translation,
.bubble[data-theme="dark"] .loading-title,
.bubble[data-theme="dark"] .error-message,
.bubble[data-theme="dark"] .retry,
.bubble[data-theme="dark"] .open-settings {
  color: rgba(247, 250, 255, 0.94);
}

.bubble[data-theme="dark"] .lang-pill,
.bubble[data-theme="dark"] .close-button,
.bubble[data-theme="dark"] .copy,
.bubble[data-theme="dark"] .meta {
  color: rgba(228, 238, 252, 0.74);
}

.bubble[data-theme="dark"] .bubble-mark,
.bubble[data-theme="dark"] .lang-pill,
.bubble[data-theme="dark"] .close-button,
.bubble[data-theme="dark"] .copy,
.bubble[data-theme="dark"] .retry {
  border-color: rgba(255, 255, 255, 0.22);
}

.bubble[data-theme="dark"] .close-button:hover,
.bubble[data-theme="dark"] .copy:hover,
.bubble[data-theme="dark"] .retry:hover,
.bubble[data-theme="dark"] .open-settings:hover {
  color: rgba(255, 255, 255, 0.98);
  border-color: rgba(255, 255, 255, 0.38);
  background: rgba(255, 255, 255, 0.14);
}

.bubble[data-theme="dark"] .bubble-body {
  scrollbar-color: rgba(255, 255, 255, 0.22) transparent;
}

.bubble[data-theme="dark"] .bubble-body::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.22);
}

.bubble[data-theme="dark"] .mini-spinner {
  border-color: rgba(255, 255, 255, 0.2);
  border-top-color: rgba(255, 255, 255, 0.85);
}

.bubble[data-theme="dark"] .skeleton {
  background: rgba(255, 255, 255, 0.14);
}

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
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
}`;(function(oe){"use strict";let O="http://www.w3.org/2000/svg",ee="http://www.w3.org/1999/xlink",te=Object.freeze({x:0,y:0,width:120,height:64,radius:32,refraction:18,bezel:.6,curvature:4,ior:1.5,invert:!1,chroma:.12,blur:0,specular:.45,specularWidth:2,lightAngle:-120,mapScale:0}),ye=["width","height","radius","bezel","curvature","ior","invert","specular","specularWidth","lightAngle"],n=pe();function pe(){if(typeof navigator>"u")return"unknown";if(navigator.userAgentData?.brands?.some(l=>/Chromium/.test(l.brand)))return"blink";let a=navigator.userAgent;return/Firefox\//.test(a)?"gecko":/AppleWebKit\//.test(a)&&!/Chrome\/|Chromium\/|Edg\//.test(a)?"webkit":/Chrome\//.test(a)?"blink":"unknown"}let V=new Map;function he(s,a){let l=`${s}|${a}`,c=V.get(l);if(c)return c;let m=512;c=new Float32Array(m+1);let u=0;for(let p=0;p<=m;p++){let T=Math.min(p/m,.999999),w=Math.pow(1-T,s),v=Math.pow(1-T,s-1)*Math.pow(Math.max(1-w,1e-9),1/s-1),y=Math.atan(v),E=Math.asin(Math.sin(y)/a),M=Math.tan(y-E);c[p]=M,M>u&&(u=M)}for(let p=0;p<=m;p++)c[p]/=u||1;return c[m]=0,V.set(l,c),c}function ae(s={},a=1){let l={...te,...s},c=Math.max(2,Math.round(l.width*a)),m=Math.max(2,Math.round(l.height*a)),u=document.createElement("canvas");u.width=c,u.height=m;let p=u.getContext("2d"),T=p.createImageData(c,m),w=T.data,v=l.width/c,y=l.height/m,E=l.width/2,M=l.height/2,z=Math.max(0,Math.min(l.radius,E,M)),N=Math.max(.5,l.bezel*Math.min(E,M)),X=he(l.curvature,l.ior),R=X.length-1,H=Math.max(.5,l.specularWidth),Z=Math.max(v,y),B=l.lightAngle*Math.PI/180,L=Math.cos(B),D=Math.sin(B),Q=l.invert?-1:1,_=Math.ceil(c/2),U=Math.ceil(m/2);for(let x=0;x<U;x++){let e=(x+.5)*y-M;for(let t=0;t<_;t++){let r=-((t+.5)*v-E)-(E-z),o=-e-(M-z),d=Math.max(r,0),h=Math.max(o,0),b=Math.hypot(d,h),k=b+Math.min(Math.max(r,o),0)-z,g=Math.min(1,Math.max(0,.5-k/Z));if(g<=0)continue;let A,C;r>0&&o>0?(A=d/b,C=h/b):r>o?(A=1,C=0):(A=0,C=1);let W=Math.max(0,-k),ie=W/N,J=ie>=1?0:X[Math.min(R,Math.round(ie*R))],S=Math.round(127*J*A*Q),G=Math.round(127*J*C*Q),xe=Math.max(0,1-W/H),f=Math.max(0,1-W/(H*5)),$=l.specular*(xe*xe+.3*f*f),P=Math.round(g*255),I=c-1-t,j=m-1-x;ne(w,(x*c+t)*4,128+S,128+G,K($,-A*L-C*D),P),I!==t&&ne(w,(x*c+I)*4,128-S,128+G,K($,A*L-C*D),P),j!==x&&ne(w,(j*c+t)*4,128+S,128-G,K($,-A*L+C*D),P),I!==t&&j!==x&&ne(w,(j*c+I)*4,128-S,128-G,K($,A*L+C*D),P)}}return p.putImageData(T,0,0),{canvas:u,width:c,height:m,scale:a}}function K(s,a){let l=.12+.88*(a>0?a:-.4*a);return 128+Math.round(127*Math.min(1,s*l))}function ne(s,a,l,c,m,u){s[a]=l,s[a+1]=c,s[a+2]=m,s[a+3]=u}let F=new Map;function we(s,a){return ye.map(l=>s[l]).join("|")+"|"+a}function ke(s,a,l){let c=F.get(l);if(c)F.delete(l);else{let m=ae(s,a).canvas.toDataURL("image/png");c={key:l,url:m,decoded:!1,ready:null};let u=new Image;u.src=m,c.ready=u.decode().catch(()=>{}).then(()=>{c.decoded=!0}),F.size>=48&&F.delete(F.keys().next().value)}return F.set(l,c),c}let q=null,be=new WeakMap;function ve(s){let a=s?.getRootNode?.();if(a&&a.nodeType===11){let l=be.get(a);return l?.isConnected||(l=document.createElementNS(O,"svg"),l.setAttribute("aria-hidden","true"),l.setAttribute("width","0"),l.setAttribute("height","0"),l.style.cssText="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none",l.appendChild(document.createElementNS(O,"defs")),a.appendChild(l),be.set(a,l)),l.firstChild}return q?.isConnected||(q=document.createElementNS(O,"svg"),q.setAttribute("aria-hidden","true"),q.setAttribute("width","0"),q.setAttribute("height","0"),q.style.cssText="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none",q.appendChild(document.createElementNS(O,"defs")),document.body.appendChild(q)),q.firstChild}function se(s,a){let l=document.createElementNS(O,s);for(let c in a)l.setAttribute(c,a[c]);return l}let ge=["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0","0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0","0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"];function fe(s,a){s.replaceChildren();let l=[],c=(E,M,z)=>{let N=se(E,M);return s.appendChild(N),z&&l.push(N),N};c("feFlood",{"flood-color":"rgb(128,128,128)","flood-opacity":"1",result:"neutral"},!0);let m=c("feImage",{preserveAspectRatio:"none",result:"lensShape"},!0);c("feComposite",{in:"lensShape",in2:"neutral",operator:"over",result:"map"},!0);let u=n==="webkit"?c("feColorMatrix",{in:"map",type:"matrix",result:"bend"},!0):null,p=u?"bend":"map",T="SourceGraphic",w=null;a.blur>0&&(w=c("feGaussianBlur",{in:"SourceGraphic",result:"frosted"}),T="frosted");let v=[];a.chroma>0?(ge.forEach((E,M)=>{v.push(c("feDisplacementMap",{in:T,in2:p,xChannelSelector:"R",yChannelSelector:"G"},!0)),c("feColorMatrix",{type:"matrix",values:E,result:`ch${M}`},!0)}),c("feComposite",{in:"ch0",in2:"ch1",operator:"arithmetic",k1:0,k2:1,k3:1,k4:0,result:"rg"},!0),c("feComposite",{in:"rg",in2:"ch2",operator:"arithmetic",k1:0,k2:1,k3:1,k4:0,result:"refracted"},!0)):v.push(c("feDisplacementMap",{in:T,in2:p,xChannelSelector:"R",yChannelSelector:"G",result:"refracted"},!0));let y="refracted";return a.specular>0&&(c("feColorMatrix",{in:"map",type:"matrix",values:`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 2 0 ${-(2*128)/255}`,result:"rim"},!0),c("feComposite",{in:"rim",in2:"refracted",operator:"arithmetic",k1:0,k2:1,k3:1,k4:0,result:"lit"},!0),y="lit"),c("feComposite",{in:y,in2:"lensShape",operator:"in",result:"lens"},!0),c("feComposite",{in:"SourceGraphic",in2:"lensShape",operator:"out",result:"outside"}),c("feComposite",{in:"lens",in2:"outside",operator:"over"}),{image:m,aspect:u,blur:w,displace:v,lensRect:l}}function Se(s,a,l){if(n==="webkit"){let c=Math.min(a,l);return{scale:2*s/c,kx:c/a,ky:c/l}}return n==="gecko"?{scale:2*s/Math.sqrt((a*a+l*l)/2),kx:1,ky:1}:{scale:2*s/a,kx:1,ky:1}}function Y(s,a,l,c,m){s.setAttribute("x",a),s.setAttribute("y",l),s.setAttribute("width",c),s.setAttribute("height",m)}let me=0;function le(s,a={}){let l=`lg${++me}`,c=a.mode??"content",m=a.fallback??"blur(12px) saturate(1.6)",u={...te,...re(a)},p={fit:!!a.fit,clip:!!a.clip,sync:!!a.sync,hidden:!!a.hidden},T=c==="backdrop"&&n==="blink",w=c!=="backdrop"||T;w||(s.style.backdropFilter=m,s.style.webkitBackdropFilter=m);let v=se("filter",{filterUnits:"objectBoundingBox",x:0,y:0,width:1,height:1,primitiveUnits:"objectBoundingBox","color-interpolation-filters":"sRGB"});w&&ve(s).appendChild(v);let y=null,E="",M="",z=0,N={key:"",seq:-1},X=0,R=0,H=[],Z=!1,B={width:s.offsetWidth,height:s.offsetHeight},L=w?new ResizeObserver(()=>{B={width:s.offsetWidth,height:s.offsetHeight},U()}):null;L?.observe(s);function D(){H.forEach(clearTimeout),H=[60,250].map(x=>setTimeout(U,x))}function Q(x,e){return e<=N.seq||!y?!1:(y.image.setAttribute("href",x.url),y.image.setAttributeNS(ee,"xlink:href",x.url),N={key:x.key,seq:e},D(),!0)}function _(){if(R=0,Z||!w)return;if(p.hidden){T?s.style.backdropFilter="":s.style.filter="",p.clip&&(s.style.clipPath="inset(50%)");return}let x=B.width,e=B.height;if(x<1||e<1||(p.fit&&(u.x=0,u.y=0,u.width=x,u.height=e),u.width<1||u.height<1))return;let t=`${u.chroma>0}|${u.blur>0}|${u.specular>0}`;t!==E&&(y=fe(v,u),E=t,N={key:"",seq:-1},M="");let i=window.devicePixelRatio||1,r=u.mapScale>0?u.mapScale:Math.min(i,2),o=S=>Math.round(S*i)/i,d=o(u.x),h=o(u.y),b=o(u.width),k=o(u.height),g=we(u,r);if(M!==g){M=g;let S=ke(u,r,g),G=++z;S.decoded?Q(S,G):S.ready.then(()=>!Z&&Q(S,G)&&U())}if(p.clip){let S=Math.min(u.radius,b/2,k/2);s.style.clipPath=`inset(${h}px ${x-d-b}px ${e-h-k}px ${d}px round ${S}px)`}if(!N.key)return;for(let S of y.lensRect)Y(S,d/x,h/e,b/x,k/e);let{scale:A,kx:C,ky:W}=Se(u.refraction,x,e),ie=y.displace.length===3?[A,A*(1+u.chroma/2),A*(1+u.chroma)]:[A];if(y.displace.forEach((S,G)=>S.setAttribute("scale",ie[G])),y.aspect&&y.aspect.setAttribute("values",`${C} 0 0 0 ${(1-C)/2}  0 ${W} 0 0 ${(1-W)/2}  0 0 1 0 0  0 0 0 1 0`),y.blur){y.blur.setAttribute("stdDeviation",`${u.blur/x} ${u.blur/e}`);let S=Math.ceil(u.refraction*(1+u.chroma)+3*u.blur);Y(y.blur,(d-S)/x,(h-S)/e,(b+2*S)/x,(k+2*S)/e)}v.id=`${l}-v${++X}`;let J=`url(#${v.id})`;T?s.style.backdropFilter=J:s.style.filter=J}function U(){p.sync?_():R||(R=requestAnimationFrame(_))}return U(),{update(x={}){let e=re(x),t=x.hidden===void 0?p.hidden:!!x.hidden;t===p.hidden&&Object.keys(e).every(i=>e[i]===u[i])||(Object.assign(u,e),p.hidden=t,U())},flush(){R&&cancelAnimationFrame(R),_()},get params(){return{...u}},get filterId(){return v.id},destroy(){Z=!0,R&&cancelAnimationFrame(R),H.forEach(clearTimeout),L?.disconnect(),v.remove(),s.style.filter="",s.style.backdropFilter="",s.style.webkitBackdropFilter="",p.clip&&(s.style.clipPath="")}}}function re(s){let a={};for(let l in te)s[l]!==void 0&&(a[l]=s[l]);return a}let ce=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):{matches:!1};function de(s,a,{stiffness:l=520,damping:c=38,mass:m=1}={}){let u=s,p=0,T=s,w=0,v=0;function y(E){let M=Math.min(.1,(E-v)/1e3||.016666666666666666);for(v=E;M>1e-6;){let z=Math.min(.008333333333333333,M),N=-l*(u-T)-c*p;p+=N/m*z,u+=p*z,M-=z}if(Math.abs(p)<.01&&Math.abs(u-T)<.01){u=T,p=0,w=0,a(u,0);return}a(u,p),w=requestAnimationFrame(y)}return{set(E,{immediate:M=!1}={}){if(T=E,M||ce.matches){w&&cancelAnimationFrame(w),w=0,u=E,p=0,a(u,0);return}w||(v=performance.now(),w=requestAnimationFrame(y))},get value(){return u},get target(){return T},stop(){w&&cancelAnimationFrame(w),w=0}}}oe.LiquidGlassWeb={DEFAULTS:te,engine:n,renderLensMap:ae,createGlass:le,reducedMotion:ce,createSpring:de}})(typeof globalThis<"u"?globalThis:window);(()=>{if(window.__glassTransContentLoaded)return;window.__glassTransContentLoaded=!0;let oe=5e3,O="glasstrans:settings",ee={TRANSLATE:"glasstrans:translate",OPEN_OPTIONS:"glasstrans:openOptions",TRANSLATE_SELECTION:"glasstrans:translateSelection",PING:"glasstrans:ping"},Te=new Set(["ENGINE_NOT_CONFIGURED","PERMISSION_REQUIRED","AUTH_ERROR","INVALID_CONFIG"]),ue={width:360,height:98,radius:80,refraction:28,bezel:.6,curvature:4.5,chroma:.15,blur:1,specular:.5},te={width:[280,480],height:[80,240],radius:[0,120],refraction:[0,48],bezel:[.2,1],curvature:[2,8],chroma:[0,.4],blur:[0,12],specular:[0,1]};function ye(e){let t=e&&typeof e=="object"?e:{},i={};for(let r of Object.keys(ue)){let[o,d]=te[r],h=Number(t[r]);i[r]=Math.min(d,Math.max(o,Number.isFinite(h)?h:ue[r]))}return i}let n={host:null,shadow:null,ui:null,phase:"closed",currentText:"",anchor:null,pointer:null,selectionMode:"button",bubbleGlass:{...ue},requestSeq:0,translation:"",copyTimer:0,hoverTimer:0},pe=null;function V(e,t,i){return Math.min(Math.max(e,t),Math.max(t,i))}function he(e){let t=String(e||"").match(/rgba?\(([^)]+)\)/i);if(!t)return null;let i=t[1].split(/[,\s/]+/).filter(Boolean).map(Number);return i.length<3||i.some(r=>!Number.isFinite(r))?null:[i[0],i[1],i[2],i.length>3?i[3]:1]}function ae(e,t){let i=Math.max(0,Math.min(1,e[3]??1));return[e[0]*i+t[0]*(1-i),e[1]*i+t[1]*(1-i),e[2]*i+t[2]*(1-i),1]}function K(e){let t=i=>{let r=Math.max(0,Math.min(255,i))/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4};return .2126*t(e[0])+.7152*t(e[1])+.0722*t(e[2])}function ne(e){if(!e||e==="none"||/url\(/i.test(e))return null;let t=e.match(/rgba?\([^)]*\)/gi)||[];if(!t.length)return null;let i=0,r=0,o=0,d=0,h=0;for(let b of t){let k=he(b);if(!k)continue;let g=Math.max(.05,k[3]);i+=k[0]*g,r+=k[1]*g,o+=k[2]*g,d+=k[3]*g,h+=g}return h?[i/h,r/h,o/h,d/h]:null}function F(e){let t=[],i=e;for(;i;)t.push(i),i=i.parentElement;let r=[255,255,255,1],o=!1,d=!1;for(let h=t.length-1;h>=0;h-=1){let b=getComputedStyle(t[h]),k=he(b.backgroundColor);if(k&&k[3]>.01&&(r=ae(k,r),o=!0),b.backgroundImage&&b.backgroundImage!=="none"){d=!0;let g=ne(b.backgroundImage);g&&(r=ae(g,r),o=!0)}}return{color:r,known:o,hasImage:d}}function we(e){try{let t=e.tagName;if(t!=="IMG"&&t!=="VIDEO"&&t!=="CANVAS"||t==="IMG"&&(!e.complete||!e.naturalWidth)||t==="VIDEO"&&(e.readyState<2||!e.videoWidth)||t==="CANVAS"&&!e.width)return null;let i=document.createElement("canvas");i.width=1,i.height=1;let r=i.getContext("2d",{willReadFrequently:!0});if(!r)return null;r.drawImage(e,0,0,1,1);let o=r.getImageData(0,0,1,1).data;return[o[0],o[1],o[2],o[3]/255]}catch{return null}}function ke(e){return e instanceof Element?n.host?e===n.host||n.host.contains(e)?!0:!!(n.shadow&&e.getRootNode?.()===n.shadow):!1:!0}function q(e,t){if(typeof document.elementsFromPoint!="function")return null;let i=[...document.elementsFromPoint(e,t)].filter(r=>r instanceof Element&&!ke(r));for(let r of i){let o=we(r);if(o)return K(o);let d=F(r);if(!(d.hasImage&&!d.known)&&d.known)return K(d.color)}return null}function be(){let e=n.ui?.bubble;if(!e)return"light";let t=e.getBoundingClientRect();if(!t.width||!t.height)return"light";let i=[.5,.25,.75,.3,.7],r=[.5,.32,.32,.72,.72],o=[];for(let h=0;h<i.length;h+=1){let b=Math.min(window.innerWidth-1,Math.max(0,t.left+t.width*i[h])),k=Math.min(window.innerHeight-1,Math.max(0,t.top+t.height*r[h])),g=q(b,k);g!==null&&o.push(g)}let d;return o.length?(o.sort((h,b)=>h-b),d=o[Math.floor(o.length/2)]):d=window.matchMedia?.("(prefers-color-scheme: dark)").matches?.16:.9,d>.52?"light":"dark"}function ve(){let e=n.ui?.bubble;if(!e)return;let t=window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches||window.matchMedia?.("(prefers-contrast: more)").matches;e.dataset.theme=t?"light":be()}function se(e){n.selectionMode=e==="button"?"button":"auto"}function ge(e,t){if(!e)return;let i=Math.max(13,Math.round(t.radius*.45));e.style.setProperty("--bubble-width",`${t.width}px`),e.style.setProperty("--bubble-min-height",`${t.height}px`),e.style.setProperty("--bubble-radius",`${t.radius}px`),e.style.setProperty("--bubble-side-pad",`${i}px`)}function fe(e,{live:t=!1}={}){let i=ye(e);n.bubbleGlass=i,n.ui?.bubble&&(ge(n.ui.bubble,i),pe?.update({radius:i.radius,refraction:i.refraction,bezel:i.bezel,curvature:i.curvature,chroma:i.chroma,blur:i.blur,specular:i.specular}),t&&n.host?.isConnected&&!n.ui.bubble.hidden&&s())}function Se(){try{chrome.storage.local.get(O,e=>{if(chrome.runtime.lastError)return;let t=e?.[O];se(t?.selectionMode),fe(t?.bubbleGlass)})}catch{}}function Y(e){return{left:Number(e.left)||0,top:Number(e.top)||0,right:Number(e.right)||0,bottom:Number(e.bottom)||0,width:Number(e.width)||0,height:Number(e.height)||0}}function me(){let e=Math.min(360,window.innerWidth-24),t=(window.innerWidth-e)/2,i=window.innerHeight/2-40;return Y({left:t,top:i,right:t+e,bottom:i,width:e,height:0})}function le(){if(n.host?.isConnected)return;let e=document.createElement("div");e.setAttribute("data-glasstrans-root",""),e.setAttribute("data-glasstrans-ready","true"),e.style.cssText="all:initial!important;position:fixed!important;inset:0 auto auto 0!important;width:0!important;height:0!important;z-index:2147483647!important;pointer-events:none!important;display:block!important;";let t=e.attachShadow({mode:"open"});try{let o=new CSSStyleSheet;o.replaceSync(Me),t.adoptedStyleSheets=[o]}catch{let o=document.createElement("style");o.textContent=Me,t.append(o)}let i=document.createElement("div");i.innerHTML=`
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
    `,t.append(i),document.documentElement.append(e);let r={layer:i,dict:t.querySelector('[data-view="dict"]'),trigger:t.querySelector(".trigger"),bubble:t.querySelector(".bubble"),bubbleGlass:t.querySelector(".bubble-glass"),langPill:t.querySelector(".lang-pill"),close:t.querySelector(".close-button"),body:t.querySelector(".bubble-body"),loading:t.querySelector('[data-view="loading"]'),translation:t.querySelector('[data-view="translation"]'),error:t.querySelector('[data-view="error"]'),errorMessage:t.querySelector(".error-message"),retry:t.querySelector(".retry"),openSettings:t.querySelector(".open-settings"),foot:t.querySelector(".bubble-foot"),meta:t.querySelector(".meta"),copy:t.querySelector(".copy")};if(ge(r.bubble,n.bubbleGlass),r.bubbleGlass&&globalThis.LiquidGlassWeb?.createGlass)try{let o=n.bubbleGlass;pe=globalThis.LiquidGlassWeb.createGlass(r.bubbleGlass,{mode:"backdrop",fit:!0,clip:!0,radius:o.radius,refraction:o.refraction,bezel:o.bezel,curvature:o.curvature,chroma:o.chroma,blur:o.blur,specular:o.specular,specularWidth:1.8,lightAngle:-120,fallback:"blur(16px) saturate(1.5) brightness(1.02)"})}catch(o){console.warn("[glassTrans] could not create the liquid-glass bubble",o)}r.bubble.addEventListener("pointermove",o=>{let d=r.bubble.getBoundingClientRect();!d.width||!d.height||(r.bubble.style.setProperty("--glass-x",`${(o.clientX-d.left)/d.width*100}%`),r.bubble.style.setProperty("--glass-y",`${(o.clientY-d.top)/d.height*100}%`))},{passive:!0}),r.bubble.addEventListener("pointerenter",()=>{r.bubble.classList.add("glass-hover")}),r.bubble.addEventListener("pointerleave",()=>{r.bubble.classList.remove("glass-hover")}),r.trigger.addEventListener("pointerdown",o=>{o.preventDefault(),a()}),r.trigger.addEventListener("pointerenter",o=>{o.pointerType&&!["mouse","pen"].includes(o.pointerType)||l()}),r.trigger.addEventListener("pointerleave",a),r.trigger.addEventListener("pointercancel",a),r.trigger.addEventListener("click",o=>{o.preventDefault(),o.stopPropagation(),a(),_(n.currentText,n.anchor)}),r.close.addEventListener("click",o=>{o.preventDefault(),o.stopPropagation(),L()}),r.retry.addEventListener("click",()=>{_(n.currentText,n.anchor)}),r.openSettings.addEventListener("click",()=>{chrome.runtime.sendMessage({type:ee.OPEN_OPTIONS}).catch(()=>{})}),r.copy.addEventListener("click",()=>{U()}),n.host=e,n.shadow=t,n.ui=r}function re(e){return n.host?(typeof e.composedPath=="function"?e.composedPath():[]).includes(n.host):!1}function ce(){let e=window.getSelection();if(!e||e.isCollapsed||e.rangeCount===0)return null;let t=e.toString().trim();if(!t||t.length>oe)return null;try{let i=e.getRangeAt(0),r=i.commonAncestorContainer.getRootNode?.();if(n.shadow&&r===n.shadow)return null;let o=Y(i.getBoundingClientRect());return!o.width&&!o.height?null:{text:t,rect:o}}catch{return null}}function de(){if(!n.ui||!n.anchor)return;let{trigger:e}=n.ui,t=10,i=8;e.style.visibility="hidden",e.style.left="0px",e.style.top="0px";let r=e.getBoundingClientRect(),o=V(n.anchor.right+i,t,window.innerWidth-r.width-t),d=n.anchor.bottom-r.height;d<t&&(d=n.anchor.top+i),d=V(d,t,window.innerHeight-r.height-t),e.style.left=`${Math.round(o)}px`,e.style.top=`${Math.round(d)}px`,e.style.visibility=""}function s(){if(!n.ui)return;let{bubble:e}=n.ui,t=12,i=14;e.style.visibility="hidden",e.style.left="0px",e.style.top="0px";let r=e.getBoundingClientRect(),o,d;if(n.pointer){let{x:h,y:b}=n.pointer;o=h+i,o+r.width>window.innerWidth-t&&(o=h-r.width-i),d=b-r.height/2}else if(n.anchor)o=n.anchor.right+i,o+r.width>window.innerWidth-t&&(o=n.anchor.left-r.width-i),d=n.anchor.top;else return;o=V(o,t,window.innerWidth-r.width-t),d=V(d,t,window.innerHeight-r.height-t),e.style.left=`${Math.round(o)}px`,e.style.top=`${Math.round(d)}px`,e.style.visibility="",ve()}function a(){n.hoverTimer&&(window.clearTimeout(n.hoverTimer),n.hoverTimer=0)}function l(){a(),!(n.phase!=="trigger"||!n.currentText)&&(n.hoverTimer=window.setTimeout(()=>{n.hoverTimer=0,!(n.phase!=="trigger"||!n.currentText)&&_(n.currentText,n.anchor)},140))}function c(e){le(),a(),n.phase="trigger",n.currentText=e.text,n.anchor=Y(e.rect),n.requestSeq+=1,n.ui.bubble.hidden=!0,n.ui.trigger.hidden=!1,de()}function m(e){let{ui:t}=n;t&&(t.loading.hidden=e!=="loading",t.dict.hidden=e!=="dict",t.translation.hidden=e!=="translation",t.error.hidden=e!=="error",t.foot.hidden=e!=="translation"&&e!=="dict",t.body.scrollTop=0)}function u(){le(),n.phase="loading",n.ui.dict.innerHTML="",n.ui.translation.textContent="",n.ui.trigger.hidden=!0,n.ui.bubble.hidden=!1,n.ui.langPill.hidden=!0,n.ui.langPill.textContent="",m("loading"),s()}function p(e){return String(e??"").replace(/[&<>"']/g,t=>{switch(t){case"&":return"&amp;";case"<":return"&lt;";case">":return"&gt;";case'"':return"&quot;";case"'":return"&#39;";default:return t}})}function T(e,t){let i=String(e??""),r=String(t??"").trim();if(!r)return p(i);let o=i.toLowerCase().indexOf(r.toLowerCase());if(o<0)return p(i);let d=i.slice(0,o),h=i.slice(o,o+r.length),b=i.slice(o+r.length);return p(d)+`<span class="dict-hl">${p(h)}</span>`+p(b)}function w(e){let t=[];e.entry&&t.push(e.entry),Array.isArray(e.other_forms)&&e.other_forms.length&&t.push(`Other forms: ${e.other_forms.join("; ")}`),e.en_summary&&(t.push(""),t.push(e.en_summary));for(let r of e.definitions||[]){let o=String(r.pos||"").trim(),d=String(r.meaning||"").trim();d&&t.push(o?`${o} ${d}`:d)}for(let r of e.en_definitions||[])t.push(""),t.push(`${r.pos||""} ${r.meaning||""}`.trim()),r.phrase&&t.push(`"${r.phrase}"`),Array.isArray(r.synonyms)&&r.synonyms.length&&t.push(`synonyms: ${r.synonyms.join(", ")}`);let i=Array.isArray(e.examples)?e.examples:[];return i.length&&(t.push(""),i.forEach((r,o)=>{r.en&&t.push(`${o+1}. ${r.en}`),r.zh&&t.push(r.zh),r.source&&t.push(r.source),t.push("")})),t.join(`
`).trim()}let v={voices:[]};function y(){if("speechSynthesis"in window)try{let e=window.speechSynthesis.getVoices();e.length&&(v.voices=e)}catch{}}function E(){if("speechSynthesis"in window){y();try{window.speechSynthesis.addEventListener("voiceschanged",y)}catch{}}}function M(e){return String(e||"").replace("_","-").toLowerCase()}function z(e){let t=v.voices.length?v.voices:window.speechSynthesis?.getVoices?.()||[],i=e==="uk"?"en-gb":"en-us",r=g=>String(g.lang||"").replace("_","-").toLowerCase(),h=e==="uk"?["Google UK English Female","Google UK English Male","Daniel","Microsoft Libby Online (Natural) - English (United Kingdom)"]:["Google US English","Samantha","Alex","Microsoft Zira - English (United States)","Microsoft Aria Online (Natural) - English (United States)"];for(let g of h){let A=t.find(C=>C.name===g||C.name.includes(g));if(A)return A}let b=t.filter(g=>r(g)===i),k=b.find(g=>g.localService===!1);return k||b[0]||t.find(g=>r(g).startsWith("en"))||null}function N(e){let t=String(e||"").trim();if(!t)return"";let i=/^(NATO|NASA|UNESCO|FIFA|AIDS|LASER|RADAR|SCUBA|SIM)$/;return/^[A-Z]{2,5}$/.test(t)&&!i.test(t)?t.split("").join(" "):t}function X(e,t="us"){if(!e||!("speechSynthesis"in window))return;let i=window.speechSynthesis,r=t==="uk"?"en-GB":"en-US",o=N(e);if(!o)return;y();let d=z(t);if(!d&&v.voices.length){console.warn(`[glassTrans] \u6CA1\u6709\u53EF\u7528\u7684 ${r} \u82F1\u6587\u8BED\u97F3\u5305`);let h=n.ui?.dict?.querySelector(`.speak-btn[data-accent="${t}"]`);if(h){let b=h.title;h.title="\u7F3A\u5C11\u82F1\u6587\u8BED\u97F3\u5305",setTimeout(()=>{h.title=b},1500)}return}try{i.cancel(),window.setTimeout(()=>{let h=new SpeechSynthesisUtterance(o);h.lang=r,d&&(h.voice=d),h.rate=.95,h.pitch=1,i.speak(h)},30)}catch(h){console.warn("[glassTrans] speechSynthesis failed",h)}}function R(e){let t=String(e||"").trim();return t?t.startsWith("/")||t.startsWith("[")?t:`/${t}/`:""}function H(e,t){let{ui:i}=n;if(!i?.dict)return;let r=String(e.entry||t||n.currentText||"").trim(),o=e.phonetics||{},d=Array.isArray(e.definitions)?e.definitions:[],h=Array.isArray(e.en_definitions)?e.en_definitions:[],b=Array.isArray(e.examples)?e.examples:[],k=Array.isArray(e.other_forms)?e.other_forms:[],g=String(e.en_summary||"").trim(),A=R(o.us),C=R(o.uk),W=`
      <div class="dict-phonetics">
        <span class="phon-item">
          <span class="phon-label">\u7F8E\u56FD:</span>
          ${A?`<span class="phon-text">${p(A)}</span>`:""}
          <button class="speak-btn" type="button" data-accent="us"
            title="${p(A||"\u7F8E\u5F0F\u53D1\u97F3")}" aria-label="\u64AD\u653E\u7F8E\u5F0F\u53D1\u97F3">\u{1F50A}</button>
        </span>
        <span class="phon-item">
          <span class="phon-label">\u82F1\u56FD:</span>
          ${C?`<span class="phon-text">${p(C)}</span>`:""}
          <button class="speak-btn" type="button" data-accent="uk"
            title="${p(C||"\u82F1\u5F0F\u53D1\u97F3")}" aria-label="\u64AD\u653E\u82F1\u5F0F\u53D1\u97F3">\u{1F50A}</button>
        </span>
      </div>
    `,ie=d.length?`<div class="dict-defs">${d.map(f=>`
              <div class="def-row">
                <span class="def-pos">${p(f.pos||"")}</span>
                <span class="def-meaning">${p(f.meaning||"")}</span>
              </div>`).join("")}</div>`:"",J=k.length?`<div class="dict-forms">Other forms: <strong>${k.map(f=>p(f)).join("; ")}</strong></div>`:"",S=g?`<p class="dict-en-summary">${p(g)}</p>`:"",G=h.length?`<div class="en-def-list">${h.map((f,$)=>{let P=f.pos?`<span class="en-pos-pill">${p(f.pos)}</span>`:"",I=f.phrase?`<div class="en-phrase">\u201C${p(f.phrase)}\u201D</div>`:"",j=Array.isArray(f.synonyms)&&f.synonyms.length?`<div class="en-synonyms">synonyms: ${f.synonyms.map(Ee=>`<button class="en-synonym" type="button" data-synonym="${p(Ee)}">${p(Ee)}</button>`).join(", ")}</div>`:"";return`
              <div class="en-def-item">
                <div class="en-def-line">
                  <span class="en-def-num">${$+1}.</span>
                  ${P}
                  <span class="en-def-meaning">${p(f.meaning||"")}</span>
                </div>
                ${I}
                ${j}
              </div>`}).join("")}</div>`:"",xe=b.length?`<div class="dict-examples">${b.map((f,$)=>{let P=T(f.en||"",f.hl_en||r),I=T(f.zh||"",f.hl_zh||""),j=f.source?`<div class="ex-source">${p(f.source)}</div>`:"";return`
              <div class="ex-item">
                <div class="ex-en">
                  <span class="ex-num">${$+1}.</span>
                  <span class="ex-text">${P}</span>
                  <button class="ex-speak" type="button" data-index="${$}" aria-label="\u64AD\u653E\u4F8B\u53E5">\u{1F50A}</button>
                </div>
                <div class="ex-zh">${I}</div>
                ${j}
              </div>`}).join("")}</div>`:"";i.dict.innerHTML=`
      <div class="dict-cn">
        <div class="dict-head">
          <div class="dict-word">${p(r)}</div>
          ${W}
        </div>
        ${ie}
      </div>

      <div class="dict-divider"></div>

      <div class="dict-en">
        ${J}
        ${S}
        ${G}
        ${xe}
      </div>
    `,i.dict.querySelectorAll(".speak-btn").forEach(f=>{f.addEventListener("click",$=>{$.preventDefault(),$.stopPropagation(),X(r,f.dataset.accent||"us")})}),i.dict.querySelectorAll(".ex-speak").forEach(f=>{f.addEventListener("click",$=>{$.preventDefault(),$.stopPropagation();let P=Number(f.dataset.index),I=b[P];I?.en&&X(I.en,"us")})}),i.dict.querySelectorAll(".en-synonym").forEach(f=>{f.addEventListener("click",$=>{$.preventDefault(),$.stopPropagation();let P=f.dataset.synonym;P&&_(P,n.anchor)})})}function Z(e){let{ui:t}=n;n.phase="result";let i=e?.structured&&typeof e.structured=="object"?e.structured:null,r=i?.mode==="word",o=e?.translation||i?.translation||"";n.translation=r?w(i):o,t.langPill.textContent=e.targetLanguageName||"",t.langPill.hidden=!e.targetLanguageName,t.meta.textContent=`${e.engineName||""} \xB7 ${e.provider||""}${e.targetLanguageName?` \u2192 ${e.targetLanguageName}`:""}`,t.copy.textContent="\u590D\u5236",r?(H(i,n.currentText),m("dict")):(t.translation.textContent=o,m("translation")),s()}function B(e){let{ui:t}=n,i=e?.code||"UNKNOWN_ERROR",r=e?.retryable!==!1,o=Te.has(i);n.phase="result",t.errorMessage.textContent=e?.message||"\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",t.retry.hidden=!r,t.openSettings.hidden=!o,t.langPill.hidden=!0,m("error"),s()}function L(){a(),n.requestSeq+=1,n.phase="closed",n.currentText="",n.anchor=null,n.pointer=null,n.translation="",n.ui&&(n.ui.bubble.classList.remove("glass-hover"),n.ui.trigger.hidden=!0,n.ui.trigger.style.left="0px",n.ui.trigger.style.top="0px",n.ui.bubble.hidden=!0,n.ui.langPill.hidden=!0,n.ui.langPill.textContent="",n.ui.translation.textContent="",n.ui.errorMessage.textContent="",n.ui.meta.textContent="",n.ui.copy.textContent="\u590D\u5236",n.ui.foot.hidden=!0,n.ui.body.scrollTop=0,n.ui.dict.innerHTML="")}function D(e){return new Promise((t,i)=>{chrome.runtime.sendMessage(e,r=>{let o=chrome.runtime.lastError;if(o){i(new Error(o.message));return}t(r)})})}function Q(e,t,i){let r,o=new Promise((d,h)=>{r=setTimeout(()=>h(new Error(i)),t)});return Promise.race([e,o]).finally(()=>clearTimeout(r))}async function _(e,t){let i=String(e||"").trim();if(!i)return;n.currentText=i.slice(0,oe),n.anchor=t?Y(t):me(),n.requestSeq+=1;let r=n.requestSeq;u();try{let o=await Q(D({type:ee.TRANSLATE,text:n.currentText,scene:"selection"}),5e4,"\u7FFB\u8BD1\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002");if(r!==n.requestSeq||n.phase==="closed")return;if(o?.success&&o.data){Z(o.data);return}B(o?.error||{code:"UNKNOWN_ERROR",message:"\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",retryable:!0})}catch(o){if(r!==n.requestSeq||n.phase==="closed")return;B({code:"NETWORK_ERROR",message:o?.message||"\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",retryable:!0})}}async function U(){if(!n.translation)return;let e=!1;try{await navigator.clipboard.writeText(n.translation),e=!0}catch{try{let t=document.createElement("textarea");t.value=n.translation,t.setAttribute("readonly",""),t.style.cssText="position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;",(n.shadow||document.body).append(t),t.select(),e=document.execCommand("copy"),t.remove()}catch{e=!1}}n.ui&&(window.clearTimeout(n.copyTimer),n.ui.copy.textContent=e?"\u5DF2\u590D\u5236":"\u590D\u5236\u5931\u8D25",n.copyTimer=window.setTimeout(()=>{n.ui&&(n.ui.copy.textContent="\u590D\u5236")},1500))}function x(e="mouse"){window.setTimeout(()=>{let t=ce();if(!t){n.phase==="trigger"&&L();return}if(e==="mouse"&&n.selectionMode==="auto"){if((n.phase==="loading"||n.phase==="result")&&t.text===n.currentText)return;_(t.text,t.rect);return}if(!(n.phase==="loading"||n.phase==="result")){if(n.phase==="trigger"&&t.text===n.currentText){n.anchor=t.rect,de();return}c(t)}},0)}document.addEventListener("mouseup",e=>{e.button!==0||re(e)||(n.pointer={x:e.clientX,y:e.clientY},x("mouse"))},!0),document.addEventListener("keyup",e=>{(e.key==="Shift"||e.key.startsWith("Arrow")||(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="a")&&x("keyboard")},!0),document.addEventListener("pointerdown",e=>{if(n.host&&e.button===0&&!re(e)){if(n.phase==="trigger"){L();return}(n.phase==="loading"||n.phase==="result")&&L()}},!0),document.addEventListener("keydown",e=>{e.key==="Escape"&&n.host&&(e.preventDefault(),e.stopPropagation(),L())},!0),window.addEventListener("scroll",e=>{n.host&&(re(e)||L())},!0),window.addEventListener("resize",()=>{n.host&&(n.phase==="trigger"?de():s())}),window.addEventListener("pagehide",()=>{n.host&&L()}),E(),le(),Se();try{chrome.storage.onChanged.addListener((e,t)=>{if(t!=="local"||!e[O])return;let i=e[O].newValue||{};se(i.selectionMode),fe(i.bubbleGlass,{live:!0})})}catch{}chrome.runtime.onMessage.addListener((e,t,i)=>{if(!e||typeof e!="object")return!1;if(e.type===ee.PING)return i({ready:!0,selectionMode:n.selectionMode}),!1;if(e.type!==ee.TRANSLATE_SELECTION)return!1;let r=String(e.text||"").trim().slice(0,oe);if(!r)return!1;let o=ce(),d=o&&o.text.includes(r.slice(0,20))?o.rect:me();return _(r,d),i({success:!0}),!1})})();})();
