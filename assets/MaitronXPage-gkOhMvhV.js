import{c as o,u as N,r as a,j as e,H as z}from"./index-BZOSiibe.js";import{M as A,a as S}from"./MaitronXAssistant-D9SgTABd.js";import{A as E}from"./arrow-left-BtgEAW3l.js";import{X as M}from"./x-CyeMvOMp.js";import{C as H}from"./camera-Cdd-8ceP.js";import{F as I}from"./file-text-1BG-uFzs.js";import"./shield-check-CpTEsknN.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R=o("Image",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2",key:"1m3agn"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=o("MessageSquare",[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",key:"1lielz"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=o("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P=o("Send",[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]]),X=["Help me improve my chess.","Teach me chess openings.","Explain chess tactics.","How can I improve my endgames?","Help me prepare for tournaments.","Give me a chess training plan."];function J(){const y=N(),[n,r]=a.useState(""),[c,x]=a.useState([]),[j,p]=a.useState(!1),[d,i]=a.useState(!1),[v,k]=a.useState(0),[m,l]=a.useState([]),h=a.useRef(null),g=a.useRef(null),u=a.useRef(null);function b(t=n){const s=t.trim();s&&(x(C=>[...C,{id:Date.now(),role:"user",text:s}]),r(""))}function w(){x([]),r(""),p(!1)}return e.jsxs("main",{className:"mx-page",children:[e.jsx("style",{children:`
        .mx-page {
          width: 100%;
          max-width: 1000px;
          min-height: 80vh;
          margin: 0 auto;
          padding: 20px 16px 40px;
          color: #f3f1eb;
        }

        .mx-page * {
          box-sizing: border-box;
        }

        .mx-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 24px;
        }

        .mx-page-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #e5bd68;
          font-size: 17px;
          font-weight: 850;
        }

        .mx-page-actions {
          display: flex;
          gap: 8px;
        }

        .mx-page-icon {
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          border: 1px solid #A67C1E35;
          border-radius: 11px;
          color: #e5bd68;
          background: #191713;
          cursor: pointer;
        }

        .mx-page-icon:hover {
          border-color: #A67C1E;
          background: #292216;
        }

        .mx-page-intro {
          margin: 0 auto 24px;
          text-align: center;
        }

        .mx-page-intro h1 {
          margin: 0 0 7px;
          color: #f3e4bd;
          font-size: clamp(22px, 4vw, 30px);
          font-weight: 850;
        }

        .mx-page-intro p {
          margin: 0;
          color: #aaa39a;
          font-size: 12px;
          line-height: 1.7;
        }

        .mx-page-assistant {
          margin-bottom: 28px;
          padding: 18px;
          border: 1px solid #A67C1E25;
          border-radius: 18px;
          background:
            radial-gradient(circle at top, #6c4b2025, transparent 55%),
            #111114;
        }

        .mx-conversation {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 180px;
          max-height: 430px;
          overflow-y: auto;
          padding: 16px;
          border: 1px solid #ffffff12;
          border-radius: 15px;
          background: #0d0d10;
        }

        .mx-conversation-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 145px;
          text-align: center;
        }

        .mx-conversation-empty strong {
          color: #e5bd68;
          font-size: 13px;
        }

        .mx-conversation-empty span {
          max-width: 300px;
          color: #99938a;
          font-size: 11px;
          line-height: 1.6;
        }

        .mx-user-message {
          align-self: flex-end;
          max-width: 85%;
          padding: 11px 14px;
          border: 1px solid #A67C1E40;
          border-radius: 14px 14px 4px 14px;
          background: #292216;
          color: #f1e5ca;
          font-size: 12px;
          line-height: 1.65;
          overflow-wrap: anywhere;
        }

        .mx-backend-notice {
          margin-top: 12px;
          padding: 11px 13px;
          border: 1px solid #A67C1E25;
          border-radius: 10px;
          color: #aaa39a;
          background: #A67C1E09;
          font-size: 10px;
          line-height: 1.6;
        }

        .mx-topics {
          margin-top: 24px;
        }

        .mx-topics-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          color: #e5bd68;
          font-size: 12px;
          font-weight: 800;
        }

        .mx-topic-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 9px;
        }

        .mx-topic {
          display: flex;
          align-items: center;
          min-height: 47px;
          padding: 11px 13px;
          border: 1px solid #A67C1E30;
          border-radius: 11px;
          color: #d9c69f;
          background: #191713;
          font-size: 11px;
          text-align: left;
          cursor: pointer;
          transition: border-color .2s, background .2s;
        }

        .mx-topic:hover {
          border-color: #A67C1E;
          background: #292216;
        }

        .mx-composer {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 14px;
          padding: 7px 8px 7px 14px;
          border: 1px solid #A67C1E55;
          border-radius: 14px;
          background: #191713;
        }

        .mx-composer input {
          flex: 1;
          width: 100%;
          min-width: 0;
          border: 0;
          outline: none;
          color: #f3f1eb;
          background: transparent;
          font: inherit;
          font-size: 12px;
        }

        .mx-composer input::placeholder {
          color: #777168;
        }

        .mx-composer-action {
          display: grid;
          place-items: center;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          border: 1px solid #A67C1E40;
          border-radius: 10px;
          color: #e5bd68;
          background: #211d16;
          cursor: pointer;
        }

        .mx-composer-action:hover,
        .mx-composer-action[aria-expanded="true"] {
          border-color: #A67C1E;
          background: #292216;
        }

        .mx-attachment-menu {
          position: absolute;
          z-index: 20;
          left: 0;
          bottom: calc(100% + 10px);
          display: grid;
          gap: 4px;
          width: 170px;
          padding: 7px;
          border: 1px solid #A67C1E55;
          border-radius: 12px;
          background: #191713;
          box-shadow: 0 12px 30px #0009;
        }

        .mx-attachment-option {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px;
          border: 0;
          border-radius: 8px;
          color: #e6d4aa;
          background: transparent;
          font: inherit;
          font-size: 12px;
          text-align: left;
          cursor: pointer;
        }

        .mx-attachment-option:hover {
          background: #292216;
        }

        .mx-selected-files {
          margin-top: 8px;
          color: #aaa39a;
          font-size: 10px;
          overflow-wrap: anywhere;
        }

        .mx-send {
          display: grid;
          place-items: center;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          border: 0;
          border-radius: 10px;
          color: #17130c;
          background: #A67C1E;
          cursor: pointer;
        }

        .mx-send:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .mx-history-panel {
          margin-bottom: 16px;
          padding: 15px;
          border: 1px solid #A67C1E35;
          border-radius: 13px;
          background: #191713;
        }

        .mx-history-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          color: #e5bd68;
          font-size: 12px;
          font-weight: 800;
        }

        .mx-history-empty {
          color: #99938a;
          font-size: 11px;
          line-height: 1.6;
        }

        .mx-history-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #c9c1b3;
          font-size: 11px;
        }

        @media(max-width: 520px) {
          .mx-page {
            padding: 14px 11px 30px;
          }

          .mx-page-assistant {
            padding: 11px;
          }

          .mx-topic-grid {
            grid-template-columns: 1fr;
          }

          .mx-conversation {
            padding: 11px;
          }
        }
      `}),e.jsxs("header",{className:"mx-page-header",children:[e.jsx("button",{type:"button",className:"mx-page-icon","aria-label":"Back to homepage",onClick:()=>y("/"),children:e.jsx(E,{size:19})}),e.jsx("div",{className:"mx-page-brand",children:"MaîtronX"}),e.jsxs("div",{className:"mx-page-actions",children:[e.jsx("button",{type:"button",className:"mx-page-icon","aria-label":"Conversation history",onClick:()=>p(t=>!t),children:e.jsx(z,{size:18})}),e.jsx("button",{type:"button",className:"mx-page-icon","aria-label":"New conversation",onClick:w,children:e.jsx(f,{size:19})})]})]}),j&&e.jsxs("section",{className:"mx-history-panel",children:[e.jsxs("div",{className:"mx-history-heading",children:[e.jsx("span",{children:"Conversation History"}),e.jsx("button",{type:"button",className:"mx-page-icon","aria-label":"Close history",onClick:()=>p(!1),children:e.jsx(M,{size:16})})]}),c.length>0?e.jsxs("div",{className:"mx-history-item",children:[e.jsx(T,{size:15}),"Current conversation"]}):e.jsx("div",{className:"mx-history-empty",children:"No conversations in this session yet."})]}),e.jsxs("section",{className:"mx-page-intro",children:[e.jsx("h1",{children:"Think Beyond the Board."}),e.jsx("p",{children:"Explore chess through deeper insights, strategic thinking, and meaningful conversation."})]}),e.jsx("section",{className:"mx-page-assistant",children:e.jsx(A,{fullPage:!0,voiceRequestSignal:v})}),e.jsx("section",{className:"mx-conversation",children:c.length===0?e.jsxs("div",{className:"mx-conversation-empty",children:[e.jsx("strong",{children:"Start a conversation"}),e.jsx("span",{children:"Type a question or choose a topic below."})]}):c.map(t=>e.jsx("div",{className:"mx-user-message",children:t.text},t.id))}),e.jsx("div",{className:"mx-backend-notice",children:"Preview: The message composer and conversation interface are currently a prototype. AI responses and synced chat history will be available when the backend is connected."}),e.jsxs("section",{className:"mx-topics",children:[e.jsx("div",{className:"mx-topics-title",children:"Explore Chess Topics"}),e.jsx("div",{className:"mx-topic-grid",children:X.map(t=>e.jsx("button",{type:"button",className:"mx-topic",onClick:()=>b(t),children:t},t))})]}),e.jsxs("form",{className:"mx-composer",onSubmit:t=>{t.preventDefault(),b()},children:[e.jsxs("div",{className:"mx-attachment-wrap",children:[e.jsx("button",{type:"button",className:"mx-composer-action","aria-label":"Add attachment","aria-expanded":d,"aria-haspopup":"menu",onClick:()=>i(t=>!t),children:e.jsx(f,{size:19})}),d&&e.jsxs("div",{className:"mx-attachment-menu",role:"menu","aria-label":"Add attachment",children:[e.jsxs("button",{type:"button",className:"mx-attachment-option",role:"menuitem",onClick:()=>{var t;i(!1),(t=h.current)==null||t.click()},children:[e.jsx(H,{size:17})," Camera"]}),e.jsxs("button",{type:"button",className:"mx-attachment-option",role:"menuitem",onClick:()=>{var t;i(!1),(t=g.current)==null||t.click()},children:[e.jsx(R,{size:17})," Photos"]}),e.jsxs("button",{type:"button",className:"mx-attachment-option",role:"menuitem",onClick:()=>{var t;i(!1),(t=u.current)==null||t.click()},children:[e.jsx(I,{size:17})," Files"]})]})]}),e.jsx("input",{ref:h,type:"file",accept:"image/*",capture:"environment",hidden:!0,onChange:t=>l(Array.from(t.target.files??[]).map(s=>s.name))}),e.jsx("input",{ref:g,type:"file",accept:"image/*",multiple:!0,hidden:!0,onChange:t=>l(Array.from(t.target.files??[]).map(s=>s.name))}),e.jsx("input",{ref:u,type:"file",multiple:!0,hidden:!0,onChange:t=>l(Array.from(t.target.files??[]).map(s=>s.name))}),e.jsx("input",{value:n,onChange:t=>r(t.target.value),placeholder:"Ask MaîtronX about chess...","aria-label":"Message MaîtronX"}),e.jsx("button",{type:"button",className:"mx-composer-action","aria-label":"Start voice conversation",onClick:()=>k(t=>t+1),children:e.jsx(S,{size:18})}),e.jsx("button",{type:"submit",className:"mx-send","aria-label":"Send message",disabled:!n.trim(),children:e.jsx(P,{size:17})})]}),m.length>0&&e.jsxs("div",{className:"mx-selected-files","aria-live":"polite",children:["Selected: ",m.join(", ")]})]})}export{J as default};
