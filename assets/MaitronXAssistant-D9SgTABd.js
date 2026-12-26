import{c as C,u as ae,r,j as e}from"./index-BZOSiibe.js";import{S as oe}from"./shield-check-CpTEsknN.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const se=C("MicOff",[["line",{x1:"2",x2:"22",y1:"2",y2:"22",key:"a6p6uj"}],["path",{d:"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2",key:"80xlxr"}],["path",{d:"M5 10v2a7 7 0 0 0 12 5",key:"p2k8kg"}],["path",{d:"M15 9.34V5a3 3 0 0 0-5.68-1.33",key:"1gzdoj"}],["path",{d:"M9 9v3a3 3 0 0 0 5.12 2.12",key:"r2i35w"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ie=C("Mic",[["path",{d:"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z",key:"131961"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2",key:"1vc78b"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const le=C("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);function M(o){return o?{game:"I noticed your recent game activity. ",puzzle:"I noticed your recent puzzle activity. ",lesson:"I noticed your recent chess lesson activity. ",tournament:"I noticed your recent tournament activity. "}[o.type]+o.summary+" Would you like to review it together?":"Hello! I'm here. What would you like to discuss about chess?"}function ce(o){return o?{game:["Review my recent game.","What should I improve?","Find my possible mistakes."],puzzle:["Explain the puzzle tactic.","Give me another challenge.","Teach me the pattern."],lesson:["Quiz me about this lesson.","Explain the main concept.","Give me a practical example."],tournament:["Help me prepare for a tournament.","Give me a preparation plan.","What should I focus on?"]}[o.type]:["Help me improve my chess.","Give me a chess tip.","Teach me a new opening."]}function xe({status:o}){const d={online:"ONLINE",listening:"LISTENING",thinking:"THINKING",speaking:"SPEAKING",connecting:"CONNECTING",sleep:"SLEEP MODE",offline:"OFFLINE",error:"ERROR"};return e.jsxs("span",{className:`mx-status mx-status-${o}`,children:[e.jsx("span",{className:"mx-status-dot"}),d[o]]})}function pe({recentActivity:o=null,fullPage:d=!1,homepageMode:g=!1,voiceRequestSignal:N=0}){const Q=ae(),[V,a]=r.useState(navigator.onLine?"online":"offline"),[G,l]=r.useState(()=>M(o)),[L,h]=r.useState(""),[W,z]=r.useState(!1),[O,p]=r.useState(!1),[S,u]=r.useState(""),[f,R]=r.useState(!1),[$,D]=r.useState(0),[b,X]=r.useState(0),w=r.useRef(null),s=r.useRef(!1),x=r.useRef(null),c=r.useRef(null),v=r.useRef(!1),I=r.useRef(null),T=r.useRef(0);r.useEffect(()=>{l(M(o))},[o]),r.useEffect(()=>{const t=()=>{!s.current&&!f&&a("online")},n=()=>{a("offline")};return window.addEventListener("online",t),window.addEventListener("offline",n),()=>{window.removeEventListener("online",t),window.removeEventListener("offline",n)}},[f]),r.useEffect(()=>{N>0&&(s.current?y():(u(""),p(!0)))},[N]),r.useEffect(()=>()=>{var t;s.current=!1,x.current!==null&&window.clearTimeout(x.current),c.current!==null&&window.clearTimeout(c.current),(t=w.current)==null||t.abort()},[]);function y(){var t;s.current=!1,(t=w.current)==null||t.stop(),w.current=null,a(navigator.onLine?"online":"offline"),h(""),l("Voice session ended. I'm here whenever you'd like to continue.")}function Z(){const t=window.SpeechRecognition||window.webkitSpeechRecognition;if(!t){a("error"),l("Voice recognition is not available in this environment. Try an updated environment that supports speech recognition.");return}try{const n=new t;n.continuous=!0,n.interimResults=!0,n.lang="en-US",w.current=n,s.current=!0,a("listening"),h(""),l("I'm listening. You can speak naturally."),n.onresult=i=>{let j="",E="";for(let m=i.resultIndex;m<i.results.length;m++){const Y=i.results[m],P=Y[0].transcript;Y.isFinal?E+=P:j+=P}if(j&&h(j),E.trim()){const m=E.trim();h(m),a("thinking"),l(`I heard you say: “${m}”. AI responses are not connected to the backend yet.`),window.setTimeout(()=>{s.current&&a("listening")},1200)}},n.onerror=i=>{i.error==="not-allowed"||i.error==="service-not-allowed"?(s.current=!1,a("error"),l("Microphone permission was not granted."),u("Microphone access was denied. You can change this in your device or app permissions.")):i.error==="no-speech"?a("listening"):(a("error"),l("Voice input was interrupted. Please try again."))},n.onend=()=>{if(s.current)try{n.start(),a("listening")}catch{s.current=!1,a("error")}},n.start()}catch{s.current=!1,a("error"),l("The voice session could not be started.")}}async function U(){var t;if(u(""),!((t=navigator.mediaDevices)!=null&&t.getUserMedia)){u("Microphone access is not supported here. Use a secure connection and an up-to-date environment.");return}try{a("connecting"),(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(i=>i.stop()),p(!1),Z()}catch{a("error"),u("Microphone permission was not granted. Check your device or app settings and try again.")}}function H(){if(s.current){y();return}f&&(R(!1),a("online")),p(!0)}function F(){const t=Date.now();t-T.current<1100||(T.current=t,D(n=>(n+1)%120),X(n=>n+1))}function K(t){v.current=!1,I.current={x:t.clientX,y:t.clientY},x.current=window.setTimeout(()=>{v.current=!0,c.current!==null&&(window.clearTimeout(c.current),c.current=null),d||Q("/maitronx")},650)}function B(t){if(x.current!==null&&(window.clearTimeout(x.current),x.current=null),v.current)return;const n=I.current;if(!(n&&Math.hypot(t.clientX-n.x,t.clientY-n.y)>15)){if(c.current!==null){window.clearTimeout(c.current),c.current=null,H();return}c.current=window.setTimeout(()=>{c.current=null,g?F():z(i=>!i)},270)}}function q(){x.current!==null&&(window.clearTimeout(x.current),x.current=null)}function J(t){l(t),z(!1),a("online")}function _(){s.current&&y();const t=!f;R(t),a(t?"sleep":navigator.onLine?"online":"offline"),l(t?"Naka-Sleep Mode ako. Maaari mo akong i-activate anumang oras.":M(o))}const k=$%120,ee=[-6,-3,0,3,6],te=[5,7,9,11],ne=[560,680,800],re=[18,26],A={"--mx-tilt":`${ee[k%5]}deg`,"--mx-lift":`${te[Math.floor(k/5)%4]}px`,"--mx-duration":`${ne[Math.floor(k/20)%3]}ms`,"--mx-glow":`${re[Math.floor(k/60)%2]}px`};return e.jsxs("section",{className:`mx-assistant ${d?"mx-full-page":""}`,children:[e.jsx("style",{children:`
        .mx-assistant {
          width: 100%;
          color: #f3f1eb;
          font-family: inherit;
        }

        .mx-assistant * {
          box-sizing: border-box;
        }

        .mx-widget {
          display: flex;
          align-items: center;
          gap: 16px;
          width: 100%;
          max-width: 760px;
          margin: auto;
        }

        .mx-chat {
          flex: 1;
          min-width: 0;
        }

        .mx-bubble {
          padding: 15px;
          border: 1px solid rgba(179, 135, 36,.38);
          border-radius: 16px 16px 16px 5px;
          background: linear-gradient(145deg,#211e1c,#111114);
          color: #e8e1d3;
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
          box-shadow: 0 7px 24px #0004;
        }

        .mx-bubble-name {
          display: block;
          margin-bottom: 6px;
          color: #e5bd68;
          font-size: 11px;
          font-weight: 800;
        }

        .mx-bubble-reacting {
          animation:
            mx-bubble-reaction
            var(--mx-duration)
            cubic-bezier(.22,.8,.25,1);
          transform-origin: left bottom;
        }

        .mx-prompts {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 10px;
        }

        .mx-prompt {
          padding: 8px 10px;
          border: 1px solid #A67C1E45;
          border-radius: 20px;
          color: #e7d4a7;
          background: #1a1712;
          font-size: 10px;
          text-align: left;
        }

        .mx-prompt:hover {
          border-color: #A67C1E;
          background: #292216;
        }

        .mx-transcript {
          margin-top: 9px;
          padding: 9px 11px;
          border-radius: 9px;
          background: #ffffff08;
          color: #c5bfae;
          font-size: 10px;
          overflow-wrap: anywhere;
        }

        .mx-character {
          flex: 0 0 140px;
          width: 140px;
          text-align: center;
        }

        .mx-head-button {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          border-radius: 18px;
          background: transparent;
          cursor: pointer;
          touch-action: pan-y;
          -webkit-tap-highlight-color: transparent;
          user-select: none;
        }

        .mx-head-button:focus {
          outline: none;
        }

        .mx-head-button:focus-visible .mx-stage {
          outline: 2px solid #A67C1E;
          outline-offset: 4px;
        }

        .mx-stage {
          display: grid;
          place-items: center;
          width: 100%;
          aspect-ratio: 1;
          border: 1px solid #A67C1E55;
          border-radius: 18px;
          background: radial-gradient(circle,#8a632b44,#161316 70%,#0b0b0d);
          transition: box-shadow .3s, border-color .3s;
      }
              .mx-stage-reacting {
          animation:
            mx-stage-reaction
            var(--mx-duration)
            cubic-bezier(.22,.8,.25,1);
        }

        .mx-stage-reacting .mx-avatar {
          animation:
            mx-head-reaction
            var(--mx-duration)
            cubic-bezier(.22,.8,.25,1);
        }

        .mx-status-listening .mx-stage {
          box-shadow: 0 0 25px #A67C1E55;
          border-color: #A67C1E;
        }

        .mx-status-thinking .mx-stage {
          box-shadow: 0 0 24px #8b75c955;
        }

        .mx-status-sleep .mx-stage {
          opacity: .55;
          filter: saturate(.4);
        }

        .mx-avatar {
          width: 96%;
          animation: mx-float 3.5s ease-in-out infinite;
        }

        .mx-eyes {
          animation: mx-eyes 3s ease-in-out infinite;
        }

        .mx-mouth {
          transform-box: fill-box;
          transform-origin: center;
          animation: mx-mouth 2s ease-in-out infinite;
        }

        .mx-meta {
          margin-top: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
        }

        .mx-name {
          color: #e5bd68;
          font-size: 12px;
          font-weight: 800;
        }

        .mx-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #a9a39a;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .mx-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #999;
        }

        .mx-status-online .mx-status-dot {
          background: #55bd83;
        }

        .mx-status-listening .mx-status-dot {
          background: #A67C1E;
        }

        .mx-status-thinking .mx-status-dot {
          background: #a48be5;
        }

        .mx-status-speaking .mx-status-dot {
          background: #55bd83;
        }

        .mx-status-connecting .mx-status-dot {
          background: #A67C1E;
        }

        .mx-status-offline .mx-status-dot {
          background: #888;
        }

        .mx-status-error .mx-status-dot {
          background: #e16d6d;
        }

        .mx-full-page {
          max-width: 900px;
          margin: 0 auto;
        }

        .mx-full-page .mx-widget {
          align-items: flex-start;
          gap: 28px;
        }

        .mx-full-page .mx-character {
          flex-basis: 220px;
          width: 220px;
        }

        .mx-full-page .mx-bubble {
          font-size: 14px;
          padding: 20px;
        }

        .mx-full-page .mx-prompt {
          font-size: 12px;
          padding: 10px 13px;
        }

        .mx-tools {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
        }

        .mx-tool {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border: 1px solid #A67C1E40;
          border-radius: 10px;
          color: #e6d4aa;
          background: #1a1712;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .mx-tool:disabled {
          opacity: .5;
        }

        .mx-permission-backdrop {
          position: fixed;
          z-index: 999;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 20px;
          background: #000b;
          backdrop-filter: blur(8px);
        }

        .mx-permission-card {
          width: 100%;
          max-width: 360px;
          padding: 24px;
          border: 1px solid #A67C1E66;
          border-radius: 18px;
          background: linear-gradient(145deg,#211e1c,#101013);
          box-shadow: 0 20px 70px #0009;
        }

        .mx-permission-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin-bottom: 16px;
          border: 1px solid #A67C1E66;
          border-radius: 14px;
          color: #e5bd68;
          background: #A67C1E13;
        }

        .mx-permission-card h3 {
          margin: 0 0 8px;
          color: #f3e4bd;
          font-size: 17px;
        }

        .mx-permission-card p {
          color: #aaa39a;
          font-size: 12px;
          line-height: 1.7;
        }

        .mx-permission-actions {
          display: flex;
          gap: 9px;
          margin-top: 18px;
        }

        .mx-permission-actions button {
          flex: 1;
          padding: 11px;
          border: 1px solid #A67C1E66;
          border-radius: 10px;
          color: #16120b;
          background: #A67C1E;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
        }

        .mx-permission-actions .mx-cancel {
          color: #c9c1b3;
          background: #ffffff08;
          border-color: #ffffff20;
        }

        .mx-error {
          margin-top: 10px;
          color: #e58c8c;
          font-size: 11px;
          line-height: 1.5;
        }

        @keyframes mx-float {
          0%,100% {
            transform: translateY(2px);
          }

          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes mx-eyes {
          0%,100% {
            opacity: .8;
          }

          50% {
            opacity: 1;
          }
        }

        @keyframes mx-mouth {
          0%,100% {
            transform: scaleY(1);
          }

          50% {
            transform: scaleY(.65);
          }
        }

        @keyframes mx-bubble-reaction {
          0% {
            transform: scale(1) translateY(0);
            box-shadow: 0 7px 24px #0004;
          }

          35% {
            transform: scale(1.035) translateY(-3px);
            box-shadow: 0 0 var(--mx-glow) #A67C1E55;
          }

          65% {
            transform: scale(.985) translateY(1px);
          }

          100% {
            transform: scale(1) translateY(0);
            box-shadow: 0 7px 24px #0004;
          }
        }

        @keyframes mx-stage-reaction {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 transparent;
          }

          35% {
            transform: scale(1.045);
            box-shadow: 0 0 var(--mx-glow) #A67C1E88;
          }

          70% {
            transform: scale(.985);
          }

          100% {
            transform: scale(1);
            box-shadow: 0 0 0 transparent;
          }
        }

        @keyframes mx-head-reaction {
          0% {
            transform: translateY(0) rotate(0deg) scale(1);
          }

          30% {
            transform:
              translateY(calc(var(--mx-lift) * -1))
              rotate(var(--mx-tilt))
              scale(1.045);
          }

          60% {
            transform:
              translateY(2px)
              rotate(calc(var(--mx-tilt) * -0.5))
              scale(.985);
          }
                    100% {
            transform: translateY(0) rotate(0deg) scale(1);
          }
        }

        @media(max-width:600px) {
          .mx-widget {
            gap: 10px;
          }

          .mx-character {
            flex-basis: 105px;
            width: 105px;
          }

          .mx-bubble {
            padding: 11px;
            font-size: 10px;
          }

          .mx-full-page .mx-widget {
            flex-direction: column-reverse;
            align-items: stretch;
          }

          .mx-full-page .mx-character {
            flex-basis: auto;
            width: 145px;
            margin: 0 auto;
          }

          .mx-full-page .mx-bubble {
            font-size: 12px;
          }
        }

        @media(max-width:380px) {
          .mx-widget {
            gap: 7px;
          }

          .mx-character {
            flex-basis: 88px;
            width: 88px;
          }

          .mx-bubble {
            padding: 9px;
            font-size: 9px;
          }
        }

        @media(prefers-reduced-motion:reduce) {
          .mx-avatar,
          .mx-eyes,
          .mx-mouth,
          .mx-bubble-reacting,
          .mx-stage-reacting,
          .mx-stage-reacting .mx-avatar {
            animation: none !important;
          }
        }
      `}),e.jsxs("div",{className:"mx-widget",children:[e.jsxs("div",{className:"mx-chat",children:[e.jsxs("div",{className:`mx-bubble ${g&&b>0?"mx-bubble-reacting":""}`,style:A,"aria-live":"polite",children:[e.jsx("span",{className:"mx-bubble-name",children:"MaîtronX"}),G]},b),W&&e.jsx("div",{className:"mx-prompts",children:ce(o).map(t=>e.jsx("button",{type:"button",className:"mx-prompt",onClick:()=>J(t),children:t},t))}),L&&e.jsxs("div",{className:"mx-transcript","aria-live":"polite",children:[e.jsx("strong",{children:"Voice input:"})," ",L]}),e.jsxs("div",{className:"mx-tools",children:[!g&&(s.current?e.jsxs("button",{type:"button",className:"mx-tool",onClick:y,children:[e.jsx(se,{size:14}),"End voice"]}):e.jsxs("button",{type:"button",className:"mx-tool",onClick:()=>p(!0),children:[e.jsx(ie,{size:14}),"Voice"]})),d&&e.jsxs("button",{type:"button",className:"mx-tool",onClick:_,children:[e.jsx(le,{size:14}),f?"Wake MaîtronX":"Sleep Mode"]})]})]}),e.jsxs("div",{className:"mx-character",children:[e.jsx("button",{type:"button",className:"mx-head-button","aria-label":"Single tap for animation, double tap for voice, long press for full page",onPointerDown:K,onPointerUp:B,onPointerCancel:q,onContextMenu:t=>t.preventDefault(),children:e.jsx("div",{className:`mx-stage ${g&&b>0?"mx-stage-reacting":""}`,style:A,children:e.jsxs("svg",{className:"mx-avatar",viewBox:"0 0 240 190",role:"img","aria-label":"MaîtronX animated head",children:[e.jsxs("defs",{children:[e.jsxs("linearGradient",{id:"mx-metal",x2:"1",y2:"1",children:[e.jsx("stop",{offset:"0%",stopColor:"#51402b"}),e.jsx("stop",{offset:"55%",stopColor:"#171419"}),e.jsx("stop",{offset:"100%",stopColor:"#08080a"})]}),e.jsxs("linearGradient",{id:"mx-gold",x2:"1",y2:"1",children:[e.jsx("stop",{offset:"0%",stopColor:"#fff0b0"}),e.jsx("stop",{offset:"50%",stopColor:"#A67C1E"}),e.jsx("stop",{offset:"100%",stopColor:"#8b6228"})]})]}),e.jsx("path",{d:"M43 142 L34 91 Q31 35 82 24 L120 10 L158 24 Q209 35 206 91 L197 142 L177 162 L63 162 Z",fill:"url(#mx-metal)",stroke:"url(#mx-gold)",strokeWidth:"3"}),e.jsx("path",{d:"M83 27 L92 9 L108 22 L120 4 L132 22 L148 9 L157 27",fill:"#171419",stroke:"url(#mx-gold)",strokeWidth:"3"}),e.jsx("path",{d:"M60 66 Q60 47 82 43 L120 36 L158 43 Q180 47 180 66 L174 126 Q170 151 120 157 Q70 151 66 126 Z",fill:"#211e25",stroke:"#80602e",strokeWidth:"2"}),e.jsxs("g",{className:"mx-eyes",children:[e.jsx("path",{d:"M76 86 Q91 72 108 87 L104 100 Q90 108 78 98 Z",fill:"#A67C1E"}),e.jsx("path",{d:"M132 87 Q149 72 164 86 L162 98 Q149 108 136 100 Z",fill:"#A67C1E"}),e.jsx("ellipse",{cx:"93",cy:"91",rx:"5",ry:"7",fill:"#fff5cf"}),e.jsx("ellipse",{cx:"147",cy:"91",rx:"5",ry:"7",fill:"#fff5cf"})]}),e.jsx("path",{d:"M116 99 L111 113 L120 117 L129 113 L124 99",fill:"none",stroke:"#9a783c",strokeWidth:"1.5"}),e.jsx("path",{className:"mx-mouth",d:"M103 132 Q120 140 137 132",fill:"none",stroke:"#e2bb68",strokeWidth:"3",strokeLinecap:"round"}),e.jsx("path",{d:"M66 143 Q120 169 174 143",fill:"none",stroke:"url(#mx-gold)",strokeWidth:"3"}),e.jsx("path",{d:"M120 25 L127 32 L120 39 L113 32 Z",fill:"#A67C1E"})]})},b)}),e.jsxs("div",{className:"mx-meta",children:[e.jsx("span",{className:"mx-name",children:"MaîtronX"}),e.jsx(xe,{status:V})]})]})]}),O&&e.jsx("div",{className:"mx-permission-backdrop",children:e.jsxs("div",{className:"mx-permission-card",role:"dialog","aria-modal":"true","aria-labelledby":"mx-permission-title",children:[e.jsx("div",{className:"mx-permission-icon",children:e.jsx(oe,{size:25})}),e.jsx("h3",{id:"mx-permission-title",children:"Enable Voice Conversation"}),e.jsx("p",{children:"MaîtronX needs microphone access to hear your voice. Your device will ask for permission after you continue."}),S&&e.jsx("div",{className:"mx-error",children:S}),e.jsxs("div",{className:"mx-permission-actions",children:[e.jsx("button",{type:"button",onClick:U,children:"Enable Microphone"}),e.jsx("button",{type:"button",className:"mx-cancel",onClick:()=>{p(!1),a(navigator.onLine?"online":"offline")},children:"Cancel"})]})]})})]})}export{pe as M,ie as a};
