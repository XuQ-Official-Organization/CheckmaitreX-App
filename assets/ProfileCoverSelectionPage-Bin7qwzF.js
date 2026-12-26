import{c as j,u as x,r as h,j as e}from"./index-BZOSiibe.js";/* empty css              */import{S as u}from"./search-BFr1JT3d.js";import{C as f}from"./check-sLCmffH8.js";import{A as L}from"./arrow-left-BtgEAW3l.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=j("CircleOff",[["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M8.35 2.69A10 10 0 0 1 21.3 15.65",key:"1pfsoa"}],["path",{d:"M19.08 19.08A10 10 0 1 1 4.92 4.92",key:"1ablyi"}]]),y=[{id:"ccc-golden-empire",name:"Golden Empire",category:"CheckmaîtréX",background:"#17130b",accent:"#c9a34d",pattern:"gold"},{id:"ccc-royal-board",name:"Royal Board",category:"CheckmaîtréX",background:"#171717",accent:"#A67C1E",pattern:"chess"},{id:"ccc-dark-knight",name:"Dark Knight",category:"CheckmaîtréX",background:"#101216",accent:"#9e854c",pattern:"knight"},{id:"ccc-champions",name:"Champions",category:"CheckmaîtréX",background:"#282014",accent:"#e4bd65",pattern:"crown"},{id:"abstract-aurora",name:"Aurora",category:"Abstract",background:"#17252b",accent:"#76b9bd",pattern:"aurora"},{id:"abstract-midnight",name:"Midnight",category:"Abstract",background:"#151725",accent:"#777fae",pattern:"midnight"},{id:"abstract-violet",name:"Violet Horizon",category:"Abstract",background:"#241b32",accent:"#aa85c9",pattern:"violet"},{id:"abstract-silver",name:"Silver Lines",category:"Abstract",background:"#25282b",accent:"#aeb8c0",pattern:"silver"},{id:"nature-mountains",name:"Mountain Range",category:"Nature",background:"#17252d",accent:"#91b3c1",pattern:"mountains"},{id:"nature-forest",name:"Deep Forest",category:"Nature",background:"#14251d",accent:"#78a987",pattern:"forest"},{id:"nature-ocean",name:"Ocean Calm",category:"Nature",background:"#10232d",accent:"#6eb5c9",pattern:"ocean"},{id:"nature-sunset",name:"Sunset",category:"Nature",background:"#38231f",accent:"#e6a16c",pattern:"sunset"},{id:"minimal-dark",name:"Pure Dark",category:"Minimalist",background:"#151515",accent:"#777777",pattern:"minimal"},{id:"minimal-gold",name:"Soft Gold",category:"Minimalist",background:"#292216",accent:"#c5a45e",pattern:"minimal-gold"},{id:"minimal-blue",name:"Deep Blue",category:"Minimalist",background:"#172332",accent:"#7598bc",pattern:"minimal-blue"},{id:"minimal-stone",name:"Stone",category:"Minimalist",background:"#292929",accent:"#999999",pattern:"stone"}],C=["All","CheckmaîtréX","Abstract","Nature","Minimalist"];function g(t){let a="";switch(t.pattern){case"gold":a=`
        <circle cx="760" cy="70" r="230" fill="none" stroke="${t.accent}" stroke-width="2" opacity=".35"/>
        <circle cx="760" cy="70" r="170" fill="none" stroke="${t.accent}" stroke-width="2" opacity=".3"/>
        <path d="M0 250 L420 0 M180 300 L620 0 M480 300 L800 0" stroke="${t.accent}" stroke-width="2" opacity=".25"/>
      `;break;case"chess":a=`
        <g fill="${t.accent}" opacity=".16">
          ${Array.from({length:24},(s,o)=>{const r=o%8*110,d=Math.floor(o/8)*110;return(o+Math.floor(o/8))%2===0?`<rect x="${r}" y="${d}" width="110" height="110"/>`:""}).join("")}
        </g>
      `;break;case"knight":a=`
        <path d="M550 270 L590 130 L650 85 L730 110 L790 200 L760 270 Z" fill="${t.accent}" opacity=".22"/>
        <path d="M610 145 L655 100 L710 130 L680 165 Z" fill="${t.accent}" opacity=".5"/>
        <path d="M540 270 H800" stroke="${t.accent}" stroke-width="3" opacity=".5"/>
      `;break;case"crown":a=`
        <path d="M530 235 L565 100 L640 175 L700 70 L755 175 L815 100 L845 235 Z" fill="${t.accent}" opacity=".24" stroke="${t.accent}" stroke-width="4"/>
        <path d="M555 260 H820" stroke="${t.accent}" stroke-width="5" opacity=".6"/>
      `;break;case"aurora":a=`
        <path d="M0 230 Q180 40 360 170 T800 80 L800 300 H0Z" fill="${t.accent}" opacity=".18"/>
        <path d="M0 260 Q200 100 400 200 T800 110" fill="none" stroke="${t.accent}" stroke-width="18" opacity=".3"/>
      `;break;case"midnight":a=`
        <circle cx="680" cy="100" r="75" fill="${t.accent}" opacity=".5"/>
        <circle cx="715" cy="75" r="75" fill="${t.background}"/>
        <g fill="${t.accent}" opacity=".45">
          <circle cx="120" cy="70" r="3"/><circle cx="270" cy="160" r="4"/>
          <circle cx="460" cy="55" r="3"/><circle cx="570" cy="220" r="3"/>
        </g>
      `;break;case"violet":a=`
        <path d="M380 300 L650 0 L800 0 L800 300Z" fill="${t.accent}" opacity=".18"/>
        <path d="M520 300 L730 0" stroke="${t.accent}" stroke-width="3" opacity=".45"/>
      `;break;case"silver":a=`
        <path d="M450 300 L800 0 M550 300 L800 80 M650 300 L800 160" stroke="${t.accent}" stroke-width="3" opacity=".3"/>
      `;break;case"mountains":a=`
        <path d="M0 280 L180 95 L300 220 L440 65 L650 280Z" fill="${t.accent}" opacity=".35"/>
        <path d="M350 280 L560 110 L800 280Z" fill="${t.accent}" opacity=".5"/>
        <path d="M180 95 L230 155 L195 145Z M440 65 L500 145 L455 125Z" fill="#ffffff" opacity=".45"/>
      `;break;case"forest":a=`
        <g fill="${t.accent}" opacity=".35">
          <path d="M500 280 L590 65 L680 280Z"/>
          <path d="M620 280 L700 100 L780 280Z"/>
          <path d="M420 280 L490 130 L560 280Z"/>
        </g>
      `;break;case"ocean":a=`
        <path d="M0 170 Q180 100 360 170 T800 170 V300 H0Z" fill="${t.accent}" opacity=".28"/>
        <path d="M0 220 Q180 150 360 220 T800 220" fill="none" stroke="${t.accent}" stroke-width="5" opacity=".6"/>
        <path d="M0 260 Q180 190 360 260 T800 260" fill="none" stroke="${t.accent}" stroke-width="3" opacity=".4"/>
      `;break;case"sunset":a=`
        <circle cx="650" cy="110" r="90" fill="${t.accent}" opacity=".5"/>
        <path d="M0 230 Q200 160 400 230 T800 230 V300 H0Z" fill="${t.accent}" opacity=".2"/>
      `;break;case"minimal-gold":case"minimal-blue":case"stone":a=`
        <circle cx="690" cy="140" r="100" fill="none" stroke="${t.accent}" stroke-width="2" opacity=".3"/>
        <path d="M500 300 L800 0" stroke="${t.accent}" stroke-width="2" opacity=".2"/>
      `;break;default:a=`
        <path d="M500 300 L800 0" stroke="${t.accent}" stroke-width="2" opacity=".25"/>
      `}const l=`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="300" viewBox="0 0 800 300">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${t.background}"/>
          <stop offset="100%" stop-color="#080808"/>
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill="url(#bg)"/>
      ${a}
      <path d="M0 295 H800" stroke="${t.accent}" stroke-width="3" opacity=".5"/>
    </svg>
  `;return`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(l)}`}function $({title:t}){const a=x();return e.jsxs("header",{className:"cx-profile-page-header",children:[e.jsx("button",{type:"button",className:"cx-profile-back",onClick:()=>a("/profile/edit"),"aria-label":"Back to edit profile",children:e.jsx(L,{size:21})}),e.jsx("h1",{children:t}),e.jsx("span",{className:"cx-profile-header-spacer"})]})}function w(){try{const t=localStorage.getItem("cx-profile-cover");if(t!==null)return t;const a=localStorage.getItem("cx-profile-preview");return a&&JSON.parse(a).coverPhoto||""}catch{return""}}function I(){const t=x(),[a,l]=h.useState(""),[s,o]=h.useState("All"),[r,d]=h.useState(w),m=h.useMemo(()=>y.filter(c=>{const i=s==="All"||c.category===s,p=`${c.name} ${c.category}`.toLowerCase().includes(a.trim().toLowerCase());return i&&p}),[s,a]),n=y.find(c=>g(c)===r),k=()=>{try{localStorage.setItem("cx-profile-cover",r),t("/profile/edit")}catch{window.alert("Unable to save this selection. Please check your browser storage settings and try again.")}},b=()=>{d("")};return e.jsxs("div",{className:"cx-profile-subpage",children:[e.jsx($,{title:"Choose Cover"}),e.jsxs("main",{className:"cx-profile-selection-content",children:[e.jsxs("div",{className:"cx-profile-country-intro",children:[e.jsx("span",{className:"cx-profile-country-eyebrow",children:"PROFILE CUSTOMIZATION"}),e.jsx("h2",{children:"Cover Library"}),e.jsx("p",{children:"Choose a cover design for your profile. You can also upload your own cover photo from Edit Profile."})]}),e.jsxs("div",{className:"cx-profile-country-search",children:[e.jsx(u,{size:18}),e.jsx("input",{type:"search",value:a,onChange:c=>l(c.target.value),placeholder:"Search cover designs...","aria-label":"Search cover designs"})]}),e.jsx("div",{className:"cx-profile-avatar-categories",children:C.map(c=>e.jsx("button",{type:"button",className:s===c?"active":"",onClick:()=>o(c),children:c},c))}),e.jsxs("section",{className:"cx-profile-cover-selected",children:[e.jsx("span",{className:"cx-profile-country-section-label",children:"COVER PREVIEW"}),n?e.jsx("img",{src:g(n),alt:`${n.name} cover preview`}):r?e.jsx("img",{src:r,alt:"Custom cover preview"}):e.jsxs("div",{className:"cx-profile-cover-empty",children:[e.jsx(M,{size:25}),e.jsx("span",{children:"No cover selected"})]}),e.jsx("strong",{children:(n==null?void 0:n.name)||(r?"Custom Cover":"No Cover")}),n&&e.jsx("span",{children:n.category}),r!==""&&e.jsx("button",{type:"button",className:"cx-profile-cover-remove-selection",onClick:b,children:"Remove Selection"})]}),e.jsxs("section",{className:"cx-profile-cover-results",children:[e.jsxs("div",{className:"cx-profile-country-results-heading",children:[e.jsx("h2",{children:"Available Covers"}),e.jsxs("span",{children:[m.length," designs"]})]}),e.jsx("div",{className:"cx-profile-cover-grid",children:m.map(c=>{const i=g(c),p=r===i;return e.jsxs("button",{type:"button",className:`cx-profile-cover-option ${p?"selected":""}`,onClick:()=>d(i),children:[e.jsx("img",{src:i,alt:c.name}),e.jsxs("span",{className:"cx-profile-cover-option-info",children:[e.jsx("strong",{children:c.name}),e.jsx("small",{children:c.category})]}),p&&e.jsx("span",{className:"cx-profile-avatar-check",children:e.jsx(f,{size:15})})]},c.id)})}),m.length===0&&e.jsxs("div",{className:"cx-profile-country-empty",children:[e.jsx(u,{size:25}),e.jsx("strong",{children:"No matching covers"}),e.jsx("span",{children:"Try another search term or category."})]})]}),e.jsxs("div",{className:"cx-profile-avatar-actions",children:[e.jsx("button",{type:"button",className:"cx-profile-secondary-button",onClick:()=>t("/profile/edit"),children:"Cancel"}),e.jsxs("button",{type:"button",className:"cx-profile-primary-button",onClick:k,children:[e.jsx(f,{size:17}),"Use Selected Cover"]})]})]})]})}export{I as default};
