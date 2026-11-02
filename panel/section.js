"use strict";(()=>{var _="openchamber.sdk";var Ke="data-oc-scrolling",At=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${Ke}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${Ke}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${Ke}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${Ke}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function yt(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let r=new WeakMap;e.addEventListener("scroll",s=>{let a=s.target===e?t:s.target;if(!(a instanceof Element))return;a.hasAttribute("data-oc-scrolling")||a.setAttribute("data-oc-scrolling","");let p=r.get(a);p!==void 0&&clearTimeout(p),r.set(a,setTimeout(()=>{r.delete(a),a.removeAttribute("data-oc-scrolling")},1e3))},{capture:!0,passive:!0})}var qr=`(${yt.toString()})(document);`;var Do=/^[a-z][a-z0-9-]{0,39}$/;var No=e=>Object(e)===e&&!Array.isArray(e),Ot=(e,t)=>Object.keys(e).every(r=>t.includes(r)),Po=e=>String(e)===e&&e.length>=1&&e.length<=60,Go=e=>String(e)===e&&e.length>=1&&e.length<=80,Ho=e=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let r of e){if(!No(r)||!Do.test(r.id)||!Po(r.label)||r.disabled!==void 0&&r.disabled!==!0&&r.disabled!==!1||t.has(r.id))return!1;if(t.add(r.id),r.kind==="button"){if(!Ot(r,["kind","id","label","disabled"]))return!1;continue}if(r.kind!=="select"||!Ot(r,["kind","id","label","value","options","disabled"])||!Go(r.value)||!Array.isArray(r.options)||r.options.length<1||r.options.length>16)return!1;let s=new Set;for(let a of r.options){if(!No(a)||!Ot(a,["value","label"])||!Go(a.value)||!Po(a.label)||s.has(a.value))return!1;s.add(a.value)}if(!s.has(r.value))return!1}return!0};var vt=e=>"bytes"in e?e.bytes.byteLength:e.content.length,$o=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let r=0;r<e.bytes.byteLength;r+=1)if(e.bytes[r]!==t.bytes[r])return!1;return!0};var Xo=/^[A-Za-z0-9_-]{1,80}$/;var Fo=["left","right","top","bottom"];var Bo=(e,t=0,r={remaining:16e3})=>{if(--r.remaining<0||t>=32)return!1;if(e===null)return!0;let s=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let a of s)if(!Bo(a,t+1,r))return!1;return!0},Rt=e=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every(t=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(Rt);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(Rt)}return String(e)===e||Number.isFinite(e)},kt=e=>{try{return String(e.id)!==e.id||!Xo.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!Fo.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Bo(e.data)||!Rt(e.data)?!1:JSON.stringify(e.data).length<=16e3}catch{return!1}};var zo=["file","directory","other","missing"],Ct=e=>!!(e&&"sessionId"in e),Ut=e=>!!(e&&"sent"in e&&!("sessionId"in e));var jo=/^[0-9a-f]{7,64}$/i,It=e=>jo.test(e),We=500,Je=32e3,Ko=16e3,Wo=128,Jo=200,qo=2e3,Yo=16e3,Zo=80,Qo=200,er=16e3;var tr=2e3;var Mt=2e4,qe=1024,Ye=2e6;var Ze=64e3,Qe=8e3,Lt=4e3;var Nt=96e4,Zr=60*6e4;var or=999,rr=1e4,ke=500,nr=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],sr=["stopped","starting","ready","failed"],Qr=new Set(nr),ar=e=>Qr.has(e),ir=e=>e&&ar(e)?e:"HOST_REJECTED",de=e=>e===void 0?!1:e===null||e===!0||e===!1||String(e)===e?!0:Number(e)===e?Number.isFinite(e):Array.isArray(e)?e.every(de):Object(e)===e?Object.values(e).every(de):!1,cr=e=>de(e)&&JSON.stringify(e).length<=er,Vo=e=>e?.trim().slice(0,Qo)??"",pe=e=>{let t=e.id.trim().slice(0,Wo),r=e.title.trim().slice(0,Jo),s=e.url.trim().slice(0,qo),a=e.text?.trim().slice(0,Yo),p=e.author?.trim().slice(0,Zo),S=e.kind==="pull"?"pull":"issue",g={providerId:e.providerId.trim(),id:t,title:r||t,url:s,kind:S};if(a&&(g.text=a),p&&(g.author=p),S==="pull"){let C=Vo(e.branches?.head),N=Vo(e.branches?.base);C&&N&&(g.branches={head:C,base:N})}return cr(e.data)&&(g.data=e.data),g},Pt=e=>{let t=pe(e);return e.projectId&&(t.projectId=e.projectId),e.navigation&&(t.navigation=e.navigation),e.worktree&&(t.worktree=e.worktree),t},Gt=e=>{let t={text:e.text.trim().slice(0,Ko)};return e.send&&(t.send=!0),t},Dt=e=>e===null||!Number.isFinite(e)?null:Math.min(or,Math.max(0,Math.round(e))),Ht=e=>Number.isFinite(e)?Math.min(rr,Math.max(0,Math.ceil(e))):0;var ue=e=>e.length>0&&e.length<=qe&&!e.includes("\0")&&!e.includes("\\");var et=e=>!e.startsWith("/")||e.includes("\0")||e.includes("\\")||e.includes("://")||e.length>tr?!1:!e.split("/").some(r=>r==="."||r===".."),en=new Set(sr),$t=e=>!!(e&&"status"in e&&en.has(String(e.status))&&!("body"in e)),tt=e=>!!(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),Xt=e=>!!(e&&"content"in e&&String(e.content)===e.content),Ft=e=>!!(e&&"written"in e&&e.written===!0),Bt=e=>!!(e&&"entries"in e&&Array.isArray(e.entries)),tn=new Set(zo),Vt=e=>!!(e&&"kind"in e&&"size"in e&&tn.has(String(e.kind))&&Number.isFinite(e.size)),zt=e=>!!(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),on=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late"]),rn=e=>Object(e)===e?e:null,wt=e=>String(e)===e&&e.length>0,nn=e=>{if(!wt(e.id))return null;if(e.ok===!0){let t={channel:_,v:1,type:"result",id:e.id,ok:!0};return Object(e.payload)===e.payload&&(t.payload=e.payload),t}return e.ok===!1&&wt(e.error)?{channel:_,v:1,type:"result",id:e.id,ok:!1,error:e.error,code:ir(wt(e.code)?e.code:void 0)}:null},jt=e=>{let t=rn(e);return!t||t.channel!==_||t.v!==1?null:t.type==="result"?nn(t):!on.has(String(t.type))||Object(t.payload)!==t.payload?null:t};var lr=e=>"key"in e&&"metaKey"in e&&"ctrlKey"in e,sn=e=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s",l=class extends Error{code;constructor(t,r){super(r),this.name="HostRequestError",this.code=t}},dr=()=>Promise.reject(new l("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),ot=()=>Promise.reject(new l("BAD_PATH",`File path must be 1 to ${qe} characters without NUL or backslash.`)),rt=e=>{if(e!==void 0){if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new l("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0}},E=e=>(e.value+=1,`oc-${e.value}`),Yt=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new l("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let r=e.acceptSource??(o=>o===t.parent),s=e.requestTimeoutMs??Mt,a=new Set,p=new Set,S=new Set,g=new Set,C=new Set,N=new Set,x=new Set,se=new Set,ae=new Set,Y=new Set,xt=[],ge=null,Ae=null,Fe=new Set,Be=new Set,ye=null,Oe=null,bt=!1,ie=new Map,ce=new Map,le=new Map,B=!1,f={value:0},d=null,V=null,ve=!1,Re=!1,Ao=null,yo=o=>o?{sessionId:o.id,phase:o.busy?"started":"completed"}:null,D=o=>{t.parent.postMessage(o,"*")},Oo=()=>{B||t.parent===t||Y.size===0||d?.features?.lateGenerateResults!==!0||D({channel:_,v:1,type:"generate-late-listen"})},O=(o,n)=>{for(let i of o)try{i(n)}catch(c){console.error(c)}},vo=o=>{if(!(o instanceof MessageEvent)||!r(o.source))return;let n=jt(o.data);if(!n)return;if(n.type==="workspace"){let c=ce.get(n.payload.subscriptionId);c&&O([c],n.payload.snapshot);return}if(n.type==="shells"){let c=le.get(n.payload.subscriptionId);c&&O([c],n.payload.snapshot);return}if(n.type==="ready"){d=n.payload,V=yo(n.payload.session),O(a,n.payload),O(p,n.payload.directory),O(S,n.payload.session),V&&O(g,V),O(C,n.payload.connection),O(N,n.payload.settings),O(x,n.payload.item),Oo();return}if(n.type==="generate-late"){Y.size===0?xt.push(n.payload):O(Y,n.payload);return}if(n.type==="directory"){d&&(d={...d,directory:n.payload.directory}),O(p,n.payload.directory);return}if(n.type==="session"){d&&(d={...d,session:n.payload.session}),n.payload.session?V?.sessionId!==n.payload.session.id&&(V=yo(n.payload.session)):V=null,O(S,n.payload.session);return}if(n.type==="session-lifecycle"){V=n.payload,O(g,n.payload);return}if(n.type==="connection"){d&&(d={...d,connection:n.payload.connection}),O(C,n.payload.connection);return}if(n.type==="settings"){d&&(d={...d,settings:n.payload.settings}),O(N,n.payload.settings);return}if(n.type==="item"){d&&(d={...d,item:n.payload.item}),O(x,n.payload.item);return}if(n.type==="status-control-event"){O(se,n.payload);return}if(n.type==="popover-closed"){O(ae,n.payload);return}if(n.type==="action"){let c=b=>{B||D({channel:_,v:1,type:"action-result",id:n.id,payload:b})},T=Ae;if(!T){c({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>T(n.payload)).then(()=>c({ok:!0}),b=>{let w=(b instanceof Error?b.message:String(b)).trim();c({ok:!1,error:(w||"Action failed.").slice(0,ke)})});return}if(n.type==="file-open"){let c=n.payload;if(Oe&&$o(Oe,c))return;Oe=c,O(Fe,n.payload);return}if(n.type==="file-saved"){O(Be,n.payload.version);return}if(n.type==="file-snapshot"){let c=w=>{B||D({channel:_,v:1,type:"file-snapshot-result",id:n.id,payload:w})},T=w=>c({error:(w.trim()||"Could not read the edited file.").slice(0,ke)}),b=ye;if(!b){T("This extension does not edit files.");return}Promise.resolve().then(()=>b(n.payload.purpose)).then(w=>{if(vt(w)>2e7){T(`The file is over ${2e7} ${"bytes"in w?"bytes":"characters"}.`);return}if(w.version.length>256){T(`The snapshot version is over ${256} characters.`);return}c({snapshot:"bytes"in w?{bytes:w.bytes,version:w.version}:{content:w.content,version:w.version}})},w=>T(w instanceof Error?w.message:String(w)));return}if(n.type==="resolve"){let c=b=>{D({channel:_,v:1,type:"resolve-result",id:n.id,payload:b})},T=ge;if(!T){c({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>T(n.payload)).then(b=>c({item:b?pe(b):null}),b=>{let w=(b instanceof Error?b.message:String(b)).trim();c({error:(w||"Command failed.").slice(0,ke)})});return}let i=ie.get(n.id);if(i){if(clearTimeout(i.timer),ie.delete(n.id),n.ok){i.resolve(n.payload);return}i.reject(new l(n.code,n.error))}};t.addEventListener("message",vo),D({channel:_,v:1,type:"hello"});let M=(o,n=s)=>B||t.parent===t?Promise.reject(new l("HOST_UNAVAILABLE","No host frame. This page is not in an iframe.")):new Promise((i,c)=>{let T=setTimeout(()=>{ie.delete(o.id),c(new l("HOST_TIMEOUT","Host did not answer in time."))},n);ie.set(o.id,{resolve:i,reject:c,timer:T}),D(o)}),R=o=>M(o).then(()=>{}),k={channel:_,v:1},Tt=o=>{!B&&t.parent!==t&&D(o)},Ro=()=>Tt({...k,type:"file-save"}),ko=o=>{!lr(o)||!sn(o)||(o.preventDefault(),Ro())},wo=o=>{!lr(o)||o.key!=="Escape"||d?.surface!=="popover"||!d.popover||(o.preventDefault(),Mo(d.popover.id,"escape").catch(()=>{}))},Ve=()=>{let o=d?.surface==="popover"?d.popover:void 0;if(!o)return;let n=ve||Re;Ao!==n&&(Ao=n,Lo(o.id,n).catch(()=>{}))},ze=()=>{d?.surface!=="popover"||ve||(ve=!0,Ve())},Co=o=>{d?.surface!=="popover"||o.relatedTarget!==null||!ve||(ve=!1,Ve())},Uo=()=>{d?.surface!=="popover"||Re||(Re=!0,Ve())},Io=()=>{d?.surface!=="popover"||!Re||(Re=!1,Ve())},F=(o,n=1024)=>{if(!o.trim()||o.length>n)throw new l("HOST_REJECTED",`Identity must contain 1 to ${n} characters.`)},ht=async o=>{o.kind!=="projects"&&F(o.projectId);let n=await M({...k,type:"workspace-read",id:E(f),payload:o});if(!n||!("kind"in n)||!("state"in n)||n.kind!==o.kind)throw new l("HOST_REJECTED","Host did not return workspace data.");return n},gt=async(o,n)=>{o.kind!=="projects"&&F(o.projectId);let i=E(f);ce.set(i,n);try{await R({...k,type:"workspace-subscribe",id:E(f),payload:{subscriptionId:i,query:o}})}catch(c){throw ce.delete(i),B||D({...k,type:"workspace-unsubscribe",id:E(f),payload:{subscriptionId:i}}),c}return()=>{!ce.delete(i)||B||D({...k,type:"workspace-unsubscribe",id:E(f),payload:{subscriptionId:i}})}},Jr=async(o,n)=>{o.kind==="session"&&F(o.sessionId),o.kind==="project"&&F(o.projectId);let i=E(f);le.set(i,n);try{await R({...k,type:"shells-subscribe",id:E(f),payload:{subscriptionId:i,scope:o}})}catch(c){throw le.delete(i),B||D({...k,type:"shells-unsubscribe",id:E(f),payload:{subscriptionId:i}}),c}return()=>{!le.delete(i)||B||D({...k,type:"shells-unsubscribe",id:E(f),payload:{subscriptionId:i}})}},je=async o=>{if("key"in o&&(o.key.length===0||o.key.length>128))throw new l("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(o.op==="set"&&!de(o.value))throw new l("HOST_REJECTED","Storage values must be JSON.");if(o.op==="set"&&new TextEncoder().encode(JSON.stringify(o.value)).length>65536)throw new l("HOST_REJECTED","Storage value exceeds 64 KiB.");if(o.scope==="device"&&d?.features?.deviceStorage!==!0)throw new l("UNSUPPORTED","This host does not support device storage.");let n=await M({...k,type:"storage",id:E(f),payload:o});if(!n||!("storage"in n)||n.op!==o.op)throw new l("HOST_REJECTED","Host did not return storage data.");return n},Mo=(o,n)=>d?.features?.popovers!==!0&&!(d?.surface==="popover"&&d.popover?.id===o)?Promise.reject(new l("UNSUPPORTED","This host does not support popovers.")):R({...k,type:"popover-close",id:E(f),payload:n?{id:o,reason:n}:{id:o}}),Lo=(o,n)=>d?.features?.popovers!==!0&&!(d?.surface==="popover"&&d.popover?.id===o)?Promise.reject(new l("UNSUPPORTED","This host does not support popovers.")):R({...k,type:"popover-anchor",id:E(f),payload:{id:o,active:n}});return t.addEventListener("keydown",wo,!0),t.addEventListener("pointerover",ze),t.addEventListener("pointermove",ze),t.addEventListener("pointerout",Co),t.addEventListener("focus",Uo),t.addEventListener("blur",Io),{onAction:o=>(Ae=o,()=>{Ae===o&&(Ae=null)}),listProjects:async()=>{let o=await ht({kind:"projects"});if(o.kind!=="projects")throw new l("HOST_REJECTED","Expected projects.");return o},listWorktrees:async o=>{let n=await ht({kind:"worktrees",projectId:o});if(n.kind!=="worktrees")throw new l("HOST_REJECTED","Expected worktrees.");return n},listSessions:async o=>{let n=await ht({kind:"sessions",projectId:o});if(n.kind!=="sessions")throw new l("HOST_REJECTED","Expected sessions.");return n},onProjects:o=>gt({kind:"projects"},n=>{n.kind==="projects"&&o(n)}),onWorktrees:(o,n)=>gt({kind:"worktrees",projectId:o},i=>{i.kind==="worktrees"&&n(i)}),onSessions:(o,n)=>gt({kind:"sessions",projectId:o},i=>{i.kind==="sessions"&&n(i)}),onRunningShells:(o,n)=>Jr(o,n),readShellOutput:async(o,n)=>{F(o,128);let i=n?.cursor;if(i!==void 0&&(!Number.isInteger(i)||i<0))throw new l("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let c=n?.tailBytes;if(c!==void 0&&(!Number.isInteger(c)||c<1||c>65536))throw new l("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${65536}.`);let b=await M({...k,type:"shell-output",id:E(f),payload:{shellId:o,cursor:i,tailBytes:c}});if(!b||typeof b.output!="string"||!Number.isFinite(b.cursor))throw new l("HOST_REJECTED","Host did not return shell output.");return b},stopShell:async o=>{if(F(o,128),(await M({...k,type:"shell-stop",id:E(f),payload:{shellId:o}}))?.stopped!==!0)throw new l("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async o=>{F(o),await R({...k,type:"open-session",id:E(f),payload:{sessionId:o}})},storage:{get:async(o,n)=>{let i=rt(n),c={op:"get",key:o};i&&(c.scope=i);let T=await je(c);return T.op==="get"&&T.found?T.value:void 0},set:async(o,n,i)=>{let c=rt(i),T={op:"set",key:o,value:n};c&&(T.scope=c),await je(T)},delete:async(o,n)=>{let i=rt(n),c={op:"delete",key:o};i&&(c.scope=i),await je(c)},keys:async o=>{let n=rt(o),i={op:"keys"};n&&(i.scope=n);let c=await je(i);if(c.op!=="keys")throw new l("HOST_REJECTED","Expected storage keys.");return c.keys}},onReady:o=>(a.add(o),d&&o(d),()=>{a.delete(o)}),onDirectory:o=>(p.add(o),d&&o(d.directory),()=>{p.delete(o)}),onSession:o=>(S.add(o),d&&o(d.session),()=>{S.delete(o)}),onSessionLifecycle:o=>(g.add(o),V&&o(V),()=>{g.delete(o)}),onConnection:o=>(C.add(o),d&&o(d.connection),()=>{C.delete(o)}),onSettings:o=>(N.add(o),d&&o(d.settings),()=>{N.delete(o)}),onItem:o=>(x.add(o),d&&o(d.item),()=>{x.delete(o)}),onStatusControl:o=>(se.add(o),()=>{se.delete(o)}),onPopoverClosed:o=>(ae.add(o),()=>{ae.delete(o)}),setStatusControls:o=>d?.features?.statusControls!==!0?Promise.reject(new l("UNSUPPORTED","This host does not support status controls.")):Ho(o)?R({...k,type:"status-controls",id:E(f),payload:{controls:o}}):Promise.reject(new l("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options.")),openPopover:o=>d?.features?.popovers!==!0?Promise.reject(new l("UNSUPPORTED","This host does not support popovers.")):kt(o)?R({...k,type:"popover-open",id:E(f),payload:o}):Promise.reject(new l("HOST_REJECTED","Popover requests need bounded geometry and JSON data.")),closePopover:Mo,setPopoverAnchorActive:Lo,onResolve:o=>(ge=o,()=>{ge===o&&(ge=null)}),toast:o=>{let n=o.message.trim();return!n||n.length>We?Promise.reject(new l("HOST_REJECTED",`Toast message must contain 1 to ${We} characters.`)):o.copy&&o.copy!==!0&&(!o.copy.text.length||o.copy.text.length>Je)?Promise.reject(new l("HOST_REJECTED",`Toast copy text must contain 1 to ${Je} characters.`)):R({channel:_,v:1,type:"toast",id:E(f),payload:{...o,message:n}})},openUrl:o=>R({channel:_,v:1,type:"open-url",id:E(f),payload:{url:o}}),openCommit:o=>It(o)?R({channel:_,v:1,type:"open-commit",id:E(f),payload:{sha:o}}):Promise.reject(new l("HOST_REJECTED","Commit id must be 7 to 64 hex characters.")),openSurface:o=>R({channel:_,v:1,type:"open-surface",id:E(f),payload:{surfaceId:o}}),writeClipboard:o=>R({channel:_,v:1,type:"clipboard-write",id:E(f),payload:{text:o}}),compose:o=>R({channel:_,v:1,type:"compose",id:E(f),payload:o}),attach:o=>R({channel:_,v:1,type:"attach",id:E(f),payload:pe(o)}),startSession:async o=>{o.projectId!==void 0&&F(o.projectId);let n=o.worktree;n&&n!==!0&&(n.kind==="existing"?F(n.directory):(n.name!==void 0&&F(n.name,200),n.baseBranch!==void 0&&F(n.baseBranch,200)));let i=await M({channel:_,v:1,type:"start-session",id:E(f),payload:Pt(o)},e.requestTimeoutMs??18e4);if(!Ct(i))throw new l("HOST_REJECTED","Host did not return a session.");return i},prompt:o=>M({channel:_,v:1,type:"prompt",id:E(f),payload:Gt(o)}).then(n=>{if(!Ut(n))throw new l("HOST_REJECTED","Host did not return a prompt result.");return n}),sessionLink:o=>R({channel:_,v:1,type:"session-link",id:E(f),payload:pe(o)}),close:()=>R({channel:_,v:1,type:"close",id:E(f)}),oauthStart:()=>R({channel:_,v:1,type:"oauth-start",id:E(f)}),oauthDisconnect:()=>R({channel:_,v:1,type:"oauth-disconnect",id:E(f)}),request:o=>(et(o.path)?M({channel:_,v:1,type:"request",id:E(f),payload:o}):dr()).then(n=>{if(!tt(n))throw new l("HOST_REJECTED","Host request result was empty.");return n}),serviceRequest:o=>(et(o.path)?M({channel:_,v:1,type:"service-request",id:E(f),payload:o}):dr()).then(n=>{if(!tt(n))throw new l("HOST_REJECTED","Host service request result was empty.");return n}),serviceStatus:()=>M({channel:_,v:1,type:"service-status",id:E(f)}).then(o=>{if(!$t(o))throw new l("HOST_REJECTED","Host did not return service status.");return o}),readFile:o=>(ue(o)?M({channel:_,v:1,type:"file-read",id:E(f),payload:{path:o}}):ot()).then(n=>{if(!Xt(n))throw new l("HOST_REJECTED","Host did not return file content.");return n}),writeFile:(o,n)=>ue(o)?n.length>Ye?Promise.reject(new l("FILE_TOO_LARGE",`Content is over ${Ye} characters.`)):M({channel:_,v:1,type:"file-write",id:E(f),payload:{path:o,content:n}}).then(i=>{if(!Ft(i))throw new l("HOST_REJECTED","Host did not confirm the write.");return i}):ot(),listDir:o=>(ue(o)?M({channel:_,v:1,type:"file-list",id:E(f),payload:{path:o}}):ot()).then(n=>{if(!Bt(n))throw new l("HOST_REJECTED","Host did not return directory entries.");return n}),stat:o=>(ue(o)?M({channel:_,v:1,type:"file-stat",id:E(f),payload:{path:o}}):ot()).then(n=>{if(!Vt(n))throw new l("HOST_REJECTED","Host did not return file status.");return n}),generate:o=>{let n=o.prompt.trim(),i=o.system?.trim();if(n.length===0||n.length>Ze)return Promise.reject(new l("HOST_REJECTED",`Prompt must be 1 to ${Ze} characters.`));if(i!==void 0&&(i.length===0||i.length>Qe))return Promise.reject(new l("HOST_REJECTED",`System prompt must be 1 to ${Qe} characters.`));let c=o.maxOutputTokens===void 0?void 0:Math.min(Lt,Math.max(1,Math.floor(o.maxOutputTokens)));if(c!==void 0&&!Number.isFinite(c))return Promise.reject(new l("HOST_REJECTED","maxOutputTokens must be a number."));let T={prompt:n};return i!==void 0&&(T.system=i),c!==void 0&&(T.maxOutputTokens=c),M({channel:_,v:1,type:"generate",id:E(f),payload:T},e.requestTimeoutMs??Nt).then(b=>{if(!zt(b))throw new l("HOST_REJECTED","Host did not return generated text.");return b})},onLateGenerateResult:o=>{Y.add(o);for(let n of xt.splice(0))O([o],n);return Oo(),()=>{Y.delete(o)}},setBadge:o=>R({channel:_,v:1,type:"badge",id:E(f),payload:{count:Dt(o)}}),setHeight:o=>R({channel:_,v:1,type:"resize",id:E(f),payload:{height:Ht(o)}}),onFileOpen:o=>(Fe.add(o),bt||(bt=!0,t.addEventListener("keydown",ko,!0)),Oe&&o(Oe),()=>{Fe.delete(o)}),onFileSnapshot:o=>(ye=o,()=>{ye===o&&(ye=null)}),onFileSaved:o=>(Be.add(o),()=>{Be.delete(o)}),reportFileChange:o=>Tt({...k,type:"file-change",payload:{dirty:o.dirty,edited:o.edited}}),requestFileSave:Ro,reportFileUnsupported:()=>Tt({...k,type:"file-unsupported"}),dispose:()=>{for(let o of ce.keys())D({...k,type:"workspace-unsubscribe",id:E(f),payload:{subscriptionId:o}});ce.clear();for(let o of le.keys())D({...k,type:"shells-unsubscribe",id:E(f),payload:{subscriptionId:o}});le.clear(),B=!0,ge=null,Ae=null,ye=null,Fe.clear(),Be.clear(),bt&&t.removeEventListener("keydown",ko,!0),t.removeEventListener("message",vo),t.removeEventListener("keydown",wo,!0),t.removeEventListener("pointerover",ze),t.removeEventListener("pointermove",ze),t.removeEventListener("pointerout",Co),t.removeEventListener("focus",Uo),t.removeEventListener("blur",Io);for(let o of ie.values())clearTimeout(o.timer),o.reject(new l("HOST_UNAVAILABLE","Host client was disposed."));ie.clear(),a.clear(),p.clear(),S.clear(),g.clear(),C.clear(),N.clear(),x.clear(),se.clear(),ae.clear(),Y.clear(),xt.length=0}}};var fr=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var ps=new Set(fr);var an=10*6e4;var Er=["none","agent","user"];var fs=new Set(Er);var cn=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],ln=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],_r=(e,t)=>{t.style.colorScheme=e.mode;for(let[r,s]of cn)t.style.setProperty(r,e.tokens[s]);for(let[r,s,a]of ln){let p=e.tokens[a]??"";t.style.setProperty(r,p),t.style.setProperty(s,p)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size","0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},Zt=(e,t)=>{_r(e.theme,t),t.dataset&&(t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode)};var dn={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},y=(e,t)=>`var(--${e}, var(--oc-${dn[e]}, ${t}))`,j=y("surface-background","transparent"),st=y("surface-elevated","transparent"),fe=y("surface-elevated-foreground","inherit"),X=y("surface-foreground","inherit"),A=y("surface-muted-foreground","gray"),pn=y("surface-muted","transparent"),Z=y("interactive-border","currentColor"),L=y("interactive-hover","transparent"),te=y("interactive-active","transparent"),Qt=y("interactive-selection","transparent"),eo=y("interactive-selection-foreground","inherit"),z=y("primary","currentColor"),to=y("primary-text","inherit"),oo=y("error-text","inherit"),un=y("font-sans","inherit"),ro=y("font-mono","monospace"),Tr=y("radius","9px"),no=`calc(${Tr} - 2px)`,mr=`calc(${Tr} - 4px)`,v=(e,t,r="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${r})`,Sr=`background-image: linear-gradient(${L}, ${L});`,so=e=>`box-shadow: inset 0 0 0 1px ${e}, var(--oc-sdk-field-lift);`,ao="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",xr="box-shadow: var(--oc-sdk-lit);",br=`inset 0 1px 0 0 ${v(X,1.5)}, 0 1px 1px 0 rgb(0 0 0 / 0.28), 0 2px 3px -2px rgb(0 0 0 / 0.2)`,fn=`
:root {
  --oc-sdk-edge: ${v(X,10)};
  --oc-sdk-field-bg: ${st};
  --oc-sdk-raised-bg: ${j};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 2px 0 rgb(0 0 0 / 0.06);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.45), 0 1px 2px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.1);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.8), inset 0 0 0 1px rgb(0 0 0 / 0.04), 0 1px 2px -0.5px rgb(0 0 0 / 0.08), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.08);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${v(X,6)};
  --oc-sdk-field-bg: ${v(j,50,st)};
  --oc-sdk-raised-bg: ${st};
  --oc-sdk-field-lift: ${br};
  --oc-sdk-raised-lift: ${br};
  --oc-sdk-lit: inset 0 1px 0 0 ${v(X,1.5)}, 0 1px 1px 0 rgb(0 0 0 / 0.28), 0 2px 3px -2px rgb(0 0 0 / 0.2);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.36);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.06), inset 0 0 0 1px rgb(255 255 255 / 0.08), 0 1px 1px -0.5px rgb(0 0 0 / 0.22), 0 3px 3px -1.5px rgb(0 0 0 / 0.2), 0 6px 6px -3px rgb(0 0 0 / 0.16);
}`,nt=e=>{let t=y(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${t}; --oc-sdk-tone-text: ${y(`${e}-text`,"inherit")}; }`},En=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 32px; padding: 0 12px; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: 6px; height: 28px; padding: 0 10px; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: 4px; height: 24px; padding: 0 8px; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: 14px; height: 14px; }

.oc-sdk-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: 32px; padding: 0 10px; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: 8px 10px; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: 34px; padding-right: 34px; }
.oc-sdk-search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: 24px; height: 24px; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: 28px; padding: 0 10px; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: 2px; min-width: 160px; max-width: calc(100vw - 16px); max-height: min(320px, calc(100vh - 16px)); overflow: auto; padding: 4px; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: 2px 2px 4px; }
.oc-sdk-popup-search .oc-sdk-input { height: 28px; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: 14px; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: 8px; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: 8px; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; margin-top: 3px; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: 36px; height: 20px; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: 2px; padding: 2px; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: 1px 6px; font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: 64px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: 16px 8px; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 40px 16px; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: 12px; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: 8px; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: 16px; height: 16px; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: 12px; height: 12px; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: 12px; padding: 8px 12px; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: 8px; width: 100%; margin: 8px 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: 4px 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: 6px; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: 8px 0; }
`,hr=`${fn}
.oc-sdk { color: ${X}; font-family: ${un}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${Sr} }
.oc-sdk-mono { font-family: ${ro}; }
.oc-sdk-muted { color: ${A}; }
${nt("success")}${nt("warning")}${nt("error")}${nt("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${z}; --oc-sdk-tone-text: ${to}; }

.oc-sdk-btn { border-radius: ${no}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${mr}; }
.oc-sdk-btn[data-variant="default"] { color: ${to}; background: ${v(z,10,j)}; border-color: ${v(z,12)}; ${xr} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${v(z,16,j)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${v(z,22,j)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${pn}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${te}, ${te}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${fe}; ${ao} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${te}, ${te}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${L}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${te}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${y("status-error","red")}; color: ${oo}; background: ${v("var(--oc-sdk-tone)",7,j)}; border-color: ${v("var(--oc-sdk-tone)",12)}; ${xr} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${v("var(--oc-sdk-tone)",9,j)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${v("var(--oc-sdk-tone)",11,j)}; box-shadow: none; }

.oc-sdk-field-note { color: ${A}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${oo}; }
.oc-sdk-input { border-radius: ${no}; background: var(--oc-sdk-field-bg); color: ${fe}; ${so("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${A}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${so(v(X,26))} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${so(y("status-error","red"))} }
.oc-sdk-input[data-mono="true"] { font-family: ${ro}; }

.oc-sdk-search-icon { color: ${A}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${z}; }
.oc-sdk-search-clear { border-radius: ${mr}; color: ${A}; }
.oc-sdk-search-clear:hover { background: ${L}; color: ${X}; }

.oc-sdk-trigger { border-radius: ${no}; background: var(--oc-sdk-raised-bg); color: ${fe}; ${ao} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${te}, ${te}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${A}; }
.oc-sdk-trigger-chevron { color: ${A}; }
/* The app's dropdown light: lit top, hairline rings and a layered shadow. Its outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${fe}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${st}; background-clip: padding-box; color: ${fe}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${L}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${Qt}; color: ${eo}; }
.oc-sdk-option-check { color: ${X}; }
.oc-sdk-option[data-destructive="true"] { color: ${oo}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${v(y("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${A}; }
.oc-sdk-popup-empty { color: ${A}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${Z}; border-radius: 4px; color: ${X}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${v(X,60,Z)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${Z}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${j}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${z}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(16px); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${Sr} }
.oc-sdk-check-desc { color: ${A}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${v(X,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${A}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${X}; }
.oc-sdk-tab[aria-selected="true"] { color: ${eo}; background: ${Qt}; border-color: ${Z}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${fe}; background: var(--oc-sdk-raised-bg); ${ao} }
.oc-sdk-tab-count { color: ${A}; }

.oc-sdk-badge { border-radius: 9999px; background: ${L}; color: ${A}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${v("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${L}; }
.oc-sdk-row[aria-selected="true"] { background: ${Qt}; color: ${eo}; }
.oc-sdk-row-lead { font-family: ${ro}; color: ${A}; }
.oc-sdk-row-sub { color: ${A}; }
.oc-sdk-row-meta { color: ${A}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${A}; }

.oc-sdk-empty-body { color: ${A}; }

.oc-sdk-spinner { color: ${A}; }
.oc-sdk-spinner-ring { border-color: ${Z}; border-top-color: ${z}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${v("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${A}; }

.oc-sdk-separator { color: ${A}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${v(Z,40)}; }

.oc-sdk-progress-label { color: ${A}; }
.oc-sdk-progress-track { border-radius: 9999px; background: ${Z}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${z}); }

.oc-sdk-text a { color: ${to}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${v(Z,60)}; }
`,U=`
${At}
${En}
${hr}`;var gr="oc-sdk-ui-style";var I=e=>{let t=document.getElementById(gr);if(t instanceof HTMLStyleElement){t.textContent!==e&&(t.textContent=e);return}yt(document);let r=document.createElement("style");r.id=gr,r.textContent=e,document.head.appendChild(r)},h=(e,t)=>{let r=document.createElement(e);return t&&(r.className=t),r},Q=e=>{let t=h("button",e);return t.type="button",t},P=(e,t)=>{let r=t??"";e.textContent!==r&&(e.textContent=r)},Ee=(e,t,r)=>{r==null||r===""?e.removeAttribute(t):e.getAttribute(t)!==r&&e.setAttribute(t,r)};var _n=()=>{let e=document.createElement("span");return e.className="oc-sdk-spinner-ring",e.setAttribute("aria-hidden","true"),e},H=(e,t)=>{I(U);let r=t,s=Q("oc-sdk oc-sdk-btn"),a=_n(),p=document.createElement("span");s.append(p),e.append(s);let S=()=>{s.dataset.variant=r.variant??"default",s.dataset.size=r.size??"default",s.disabled=!!r.disabled||!!r.loading,s.dataset.loading=r.loading?"true":"false",s.setAttribute("aria-busy",r.loading?"true":"false"),r.loading&&a.parentNode!==s?s.prepend(a):!r.loading&&a.parentNode===s&&a.remove(),P(p,r.label)},g=()=>{r.disabled||r.loading||r.onClick()};return s.addEventListener("click",g),S(),{update:C=>{r={...r,...C},S()},dispose:()=>{s.removeEventListener("click",g),s.remove()}}};var we=(e,t)=>{I(U);let r=t,s=h("label","oc-sdk oc-sdk-field"),a=h("span","oc-sdk-field-label"),p=r.multiline?h("textarea","oc-sdk-input"):h("input","oc-sdk-input"),S=h("span","oc-sdk-field-note");s.append(a,p,S),e.append(s);let g=()=>{P(a,r.label),a.hidden=!r.label,p instanceof HTMLInputElement?p.type=r.password?"password":"text":p.rows=r.rows??3,p.value!==r.value&&(p.value=r.value),p.disabled=!!r.disabled,Ee(p,"placeholder",r.placeholder),p.dataset.mono=r.mono?"true":"false";let N=!!r.error;s.dataset.invalid=N?"true":"false",p.setAttribute("aria-invalid",N?"true":"false");let x=r.error??r.helper??"";P(S,x),S.hidden=x===""},C=()=>{r.onChange(p.value)};return p.addEventListener("input",C),g(),{update:N=>{r={...r,...N},g()},dispose:()=>{p.removeEventListener("input",C),s.remove()}}};var co=(e,t={})=>{I(U);let r=t,s=h("span","oc-sdk oc-sdk-spinner");s.setAttribute("role","status");let a=h("span","oc-sdk-spinner-ring");a.setAttribute("aria-hidden","true");let p=h("span");s.append(a,p),e.append(s);let S=()=>{s.dataset.size=r.size??"default",P(p,r.label),p.hidden=!r.label,s.setAttribute("aria-label",r.label??"Loading")};return S(),{update:g=>{r={...r,...g},S()},dispose:()=>{s.remove()}}};var lt=e=>{let t=e.trim();if(!t)throw new Error("Enter a service URL");let r;try{r=new URL(t.includes("://")?t:`https://${t}`)}catch{throw new Error("Enter a valid service URL, for example https://relay.example.com")}if(!["https:","http:"].includes(r.protocol)||!r.hostname)throw new Error("The service URL must use HTTP or HTTPS");if(r.username||r.password||r.search||r.hash)throw new Error("The service URL must not contain credentials, query parameters or a fragment");let s=r.pathname.replace(/\/+$/,"").replace(/\/v1$/i,"");return`${r.origin}${s}`},Ar=(e,t)=>new URL(lt(e)).origin!==new URL(lt(t)).origin;var K=e=>typeof e=="number"&&Number.isFinite(e)?e:null,Tn=e=>{if(!e||typeof e!="object")return null;let t=e,r=K(t.usedPercent);return typeof t.key!="string"||typeof t.label!="string"||r===null?null:{key:t.key,label:t.label,usedPercent:r,remainingPercent:K(t.remainingPercent)??Math.max(0,100-r),resetAt:K(t.resetAt),resetAtText:typeof t.resetAtText=="string"?t.resetAtText:null,detail:typeof t.detail=="string"?t.detail:null}},yr=e=>{if(!e||typeof e!="object")return null;let t=e;if(typeof t.id!="string"||typeof t.name!="string")return null;let r=t.balance&&typeof t.balance=="object"?t.balance:null;return{id:t.id,name:t.name,ok:t.ok!==!1,plan:typeof t.plan=="string"?t.plan:null,balance:r&&typeof r.label=="string"?{value:K(r.value),label:r.label,unit:typeof r.unit=="string"?r.unit:""}:null,detail:typeof t.detail=="string"?t.detail:null,windows:Array.isArray(t.windows)?t.windows.map(Tn).filter(s=>s!==null):[],updatedAt:K(t.updatedAt),stale:t.stale===!0,error:typeof t.error=="string"?t.error:void 0}},Or=e=>{if(!e||typeof e!="object")return null;let t=e;return typeof t.id!="string"||typeof t.name!="string"||typeof t.baseUrl!="string"?null:{id:t.id,name:t.name,baseUrl:t.baseUrl,hasKey:t.hasKey===!0}};var Ce=(e,t="en-US",r=!1)=>new Intl.DateTimeFormat(t,{...r?{month:"numeric",day:"numeric"}:{},hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(e),vr=(e,t="en-US",r=Date.now())=>{if(!e||!Number.isFinite(e))return null;if(e<=r)return"Reset time reached. Refresh.";let s=new Date(e),a=new Date(r),p=new Date(r);p.setDate(p.getDate()+1);let S=s.toDateString()===a.toDateString()?"Today ":s.toDateString()===p.toDateString()?"Tomorrow ":"";return`${S}${Ce(e,t,!S)} reset`},Rr=(e,t="en-US",r=Date.now())=>{if(!e||!Number.isFinite(e)||e<=r)return null;let s=new Date(e).toDateString()===new Date(r).toDateString();return new Intl.DateTimeFormat(t,s?{hour:"numeric",minute:"2-digit",hourCycle:"h23"}:{month:"short",day:"numeric",weekday:"short",hour:"numeric",minute:"2-digit",hourCycle:"h23"}).format(e)},lo=(e,t,r="en-US")=>{if(e===null||!Number.isFinite(e))return"\u2014";let s=t==="USD"||t==="$"?"USD":t==="CNY"||t==="\xA5"?"CNY":null,a=new Intl.NumberFormat(r,{minimumFractionDigits:s?2:0,maximumFractionDigits:s?2:1}).format(e);return`${s==="USD"?"$":s==="CNY"?"\xA5":""}${a}${s?"":` ${t}`}`};var kr=`:root {\r
  --bx-bg: var(--surface-background, var(--oc-bg, transparent));\r
  --bx-border: var(--oc-border);\r
  --ext-bg: var(--bx-bg);\r
}\r
.bx { height: 100%; display: flex; flex-direction: column; color: var(--oc-fg); font-size: 13px; line-height: 1.5; }\r
.bx-top { flex: none; padding: 12px 16px 8px; border-bottom: 1px solid var(--bx-border); }\r
.bx-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 36px; }\r
.bx-meta { min-width: 0; display: flex; flex-wrap: wrap; column-gap: 8px; align-items: baseline; }\r
.bx-count { font-weight: 500; white-space: nowrap; }\r
.bx-time { color: var(--oc-muted); font-size: 11px; }\r
.bx-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }\r
.bx-tabs { margin-bottom: 4px; }\r
.bx-tabs .oc-sdk-tabs { width: 100%; }\r
.bx-view { min-height: 0; flex: 1; overflow: auto; padding: 0 16px 20px; scrollbar-gutter: stable; }\r
.bx-provider { padding: 18px 0; }\r
.bx-provider + .bx-provider { border-top: 1px solid var(--bx-border); }\r
.bx-provider-head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, auto); align-items: start; gap: 16px; }\r
.bx-name { margin: 0; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; line-height: 1.5; }\r
.bx-plan { margin-top: 2px; color: var(--oc-muted); font-size: 11px; overflow-wrap: anywhere; }\r
.bx-balance { text-align: right; min-width: 0; }\r
.bx-amount { display: block; font-size: 18px; font-weight: 600; line-height: 1.25; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }\r
.bx-amount-label { display: block; margin-top: 3px; color: var(--oc-muted); font-size: 11px; }\r
.bx-detail { margin: 8px 0 0; color: var(--oc-muted); font-size: 12px; overflow-wrap: anywhere; }\r
.bx-windows { margin-top: 14px; display: grid; gap: 12px; }\r
.bx-window-head { display: flex; gap: 8px; align-items: baseline; justify-content: space-between; }\r
.bx-window-label { font-size: 12px; }\r
.bx-percent { flex: none; font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }\r
.bx-track { height: 4px; margin-top: 6px; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--oc-fg) 9%, var(--bx-bg)); }\r
.bx-fill { height: 100%; border-radius: inherit; background: var(--oc-primary); }\r
.bx-window[data-tone="warning"] .bx-fill { background: var(--oc-warning); }\r
.bx-window[data-tone="error"] .bx-fill { background: var(--oc-error); }\r
.bx-window[data-tone="warning"] .bx-percent { color: var(--oc-warning-text); }\r
.bx-window[data-tone="error"] .bx-percent { color: var(--oc-error-text); }\r
.bx-window-foot { display: flex; justify-content: space-between; flex-wrap: wrap; column-gap: 12px; margin-top: 4px; color: var(--oc-muted); font-size: 11px; font-variant-numeric: tabular-nums; }\r
.bx-reset { margin-left: auto; }\r
.bx-notice { margin-top: 12px; padding: 9px 10px; border-radius: var(--oc-radius, 6px); background: color-mix(in srgb, var(--oc-warning) 8%, var(--bx-bg)); color: var(--oc-warning-text); font-size: 12px; overflow-wrap: anywhere; }\r
.bx-notice[data-tone="error"] { background: color-mix(in srgb, var(--oc-error) 7%, var(--bx-bg)); color: var(--oc-error-text); }\r
.bx-notice[data-tone="success"] { background: color-mix(in srgb, var(--oc-success) 7%, var(--bx-bg)); color: var(--oc-success-text); }\r
.bx-notice p { margin: 2px 0 0; }\r
.bx-notice .bx-actions { margin-top: 8px; }\r
.bx-empty { padding: 32px 4px; text-align: left; }\r
.bx-empty h2 { font-size: 14px; margin: 0 0 6px; font-weight: 600; }\r
.bx-empty p { color: var(--oc-muted); margin: 0 0 16px; max-width: 36em; font-size: 12px; }\r
.bx-loading { padding: 24px 0; display: flex; align-items: center; gap: 8px; color: var(--oc-muted); }\r
.bx-footer { margin: 2px 0 8px; color: var(--oc-muted); font-size: 11px; line-height: 1.6; }\r
.bx-management-head { padding: 16px 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; }\r
.bx-management-head p { margin: 0; color: var(--oc-muted); font-size: 12px; }\r
.bx-relay { padding: 14px 0; border-bottom: 1px solid var(--bx-border); }\r
.bx-relay-line { display: flex; align-items: center; gap: 12px; }\r
.bx-relay-info { min-width: 0; flex: 1; }\r
.bx-relay-name { margin: 0; font-size: 13px; font-weight: 500; overflow-wrap: anywhere; }\r
.bx-relay-url { margin: 3px 0 0; font-size: 11px; color: var(--oc-muted); overflow-wrap: anywhere; }\r
.bx-relay-actions { flex: none; display: flex; gap: 2px; }\r
.bx-editor { padding-top: 16px; max-width: 560px; }\r
.bx-editor-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 6px; }\r
.bx-editor-title { font-size: 14px; font-weight: 600; margin: 0; }\r
.bx-editor-intro { color: var(--oc-muted); font-size: 12px; margin: 0 0 22px; }\r
.bx-form { display: grid; gap: 18px; }\r
.bx-field .oc-sdk-field-label { font-size: 12px; margin-bottom: 3px; }\r
.bx-field .oc-sdk-input { min-height: 38px; font-size: 13px; }\r
.bx-field .oc-sdk-field-note { font-size: 11px; margin-top: 3px; overflow-wrap: anywhere; }\r
.bx-key-actions { display: flex; justify-content: flex-end; margin-top: 2px; }\r
.bx-form-actions { display: flex; justify-content: flex-end; align-items: center; flex-wrap: wrap; gap: 8px; padding-top: 4px; }\r
.bx-form-actions .oc-sdk-btn { min-width: 84px; }\r
.bx-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\r
html[data-oc-surface="status"] { --bx-bg: transparent; height: auto; background: transparent; }\r
html[data-oc-surface="status"] body { overflow: auto; height: auto; background: transparent; }\r
html[data-oc-surface="status"] #root, html[data-oc-surface="status"] .bx { height: auto; }\r
html[data-oc-surface="status"] .bx-top { padding: 0 2px 2px; border: 0; }\r
html[data-oc-surface="status"] .bx-view { padding: 0; overflow: visible; flex: none; }\r
html[data-oc-surface="status"] .bx-status-provider { padding: 0; }\r
html[data-oc-surface="status"] .bx-status-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; padding: 0; border-radius: 6px; font-size: 13px; }\r
html[data-oc-surface="status"] .bx-status-provider-head { color: var(--oc-fg); font-weight: 600; }\r
html[data-oc-surface="status"] .bx-status-name-wrap { display: flex; flex: 1; min-width: 0; align-items: center; gap: 8px; }\r
html[data-oc-surface="status"] .bx-status-provider-icon { width: 14px; height: 14px; flex: none; color: var(--oc-fg); }\r
html[data-oc-surface="status"] .bx-status-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r
html[data-oc-surface="status"] .bx-status-label-wrap { display: flex; flex: 1; min-width: 0; align-items: baseline; gap: 6px; overflow: hidden; }\r
html[data-oc-surface="status"] .bx-status-label { min-width: 0; color: var(--oc-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r
html[data-oc-surface="status"] .bx-status-reset { flex: none; color: var(--oc-muted); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r
html[data-oc-surface="status"] .bx-status-value { flex: none; color: var(--oc-muted); font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }\r
html[data-oc-surface="status"] .bx-status-value[data-tone="warning"] { color: var(--oc-warning); }\r
html[data-oc-surface="status"] .bx-status-value[data-tone="error"] { color: var(--oc-error); }\r
html[data-oc-surface="status"] .bx-status-value[data-muted="true"] { color: var(--oc-muted); }\r
html[data-oc-surface="status"] .bx-status-status { flex: none; max-width: calc(100% - 2rem); min-width: 0; color: var(--oc-muted); font-size: 13px; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r
html[data-oc-surface="status"] .bx-status-error { color: var(--oc-muted); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r
html[data-oc-surface="status"] .bx-notice { margin: 2px 0 4px; padding: 0 4px; background: transparent; color: var(--oc-muted); font-size: 13px; }\r
html[data-oc-surface="status"] .bx-notice[data-tone="error"] { background: transparent; color: var(--oc-muted); }\r
html[data-oc-surface="status"] .bx-notice[data-tone="success"] { background: transparent; color: var(--oc-muted); }\r
html[data-oc-surface="status"] .bx-loading { padding: 8px 4px; font-size: 13px; }\r
html[data-oc-surface="status"] .bx-empty { padding: 8px 4px; }\r
html[data-oc-surface="status"] .bx-empty h2 { margin-bottom: 3px; font-size: 13px; font-weight: 600; }\r
html[data-oc-surface="status"] .bx-empty p { margin-bottom: 0; font-size: 13px; }\r
@media (max-width: 320px) {\r
  .bx-top { padding-left: 12px; padding-right: 12px; }\r
  .bx-view { padding-left: 12px; padding-right: 12px; }\r
  .bx-provider-head { gap: 10px; }\r
  .bx-amount { font-size: 16px; }\r
  .bx-relay-line { flex-wrap: wrap; }\r
  .bx-relay-actions { margin-left: auto; }\r
}\r
@media (forced-colors: active) {\r
  .bx-track { border: 1px solid CanvasText; }\r
  .bx-fill { background: Highlight; }\r
}\r
`;var wr='<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Command Code</title><path d="M8 2.4C5.7 2.45 4.35 2.75 3.45 3.7C2.55 4.65 2.3 6.1 2.25 8.35C2.2 10.15 2.2 13.85 2.25 15.65C2.3 17.9 2.55 19.35 3.45 20.3C4.35 21.25 5.7 21.55 8 21.6C9.9 21.65 14.1 21.65 16 21.6C18.3 21.55 19.65 21.25 20.55 20.3C21.45 19.35 21.7 17.9 21.75 15.65C21.8 13.85 21.8 10.15 21.75 8.35C21.7 6.1 21.45 4.65 20.55 3.7C19.65 2.75 18.3 2.45 16 2.4C14.1 2.35 9.9 2.35 8 2.4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 8H14V6.5C14 4.567 15.567 3 17.5 3C19.433 3 21 4.567 21 6.5C21 8.433 19.433 10 17.5 10H16V14H17.5C19.433 14 21 15.567 21 17.5C21 19.433 19.433 21 17.5 21C15.567 21 14 19.433 14 17.5V16H10V17.5C10 19.433 8.433 21 6.5 21C4.567 21 3 19.433 3 17.5C3 15.567 4.567 14 6.5 14H8V10H6.5C4.567 10 3 8.433 3 6.5C3 4.567 4.567 3 6.5 3C8.433 3 10 4.567 10 6.5V8ZM8 8V6.5C8 5.67157 7.32843 5 6.5 5C5.67157 5 5 5.67157 5 6.5C5 7.32843 5.67157 8 6.5 8H8ZM8 16H6.5C5.67157 16 5 16.6716 5 17.5C5 18.3284 5.67157 19 6.5 19C7.32843 19 8 18.3284 8 17.5V16ZM16 8H17.5C18.3284 8 19 7.32843 19 6.5C19 5.67157 18.3284 5 17.5 5C16.6716 5 16 5.67157 16 6.5V8ZM16 16V17.5C16 18.3284 16.6716 19 17.5 19C18.3284 19 19 18.3284 19 17.5C19 16.6716 18.3284 16 17.5 16H16ZM10 10V14H14V10H10Z" fill="currentColor" transform="translate(4.56 4.56) scale(.62)"/></svg>',Cr='<svg viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg"><path d="M14 0C6.272 0 0 6.272 0 14C0 21.728 6.272 28 14 28C21.728 28 28 21.728 28 14C28 6.272 21.728 0 14 0ZM10.22 22.876H5.11V17.766H10.22V22.876ZM16.548 22.876H11.438V17.766H16.548V22.876ZM16.548 16.562H11.438V11.438H16.548V16.562ZM16.548 10.234H11.438V5.124H16.548V10.234ZM22.876 10.234H17.766V5.11H22.876V10.234Z" fill="currentColor"/></svg>';var Ur=`/* Shared foundation for OpenChamber extensions. Colors and fonts belong to the host. */\r
:root {\r
  --ext-bg: var(--surface-background, var(--oc-bg, transparent));\r
  --ext-space-1: 4px;\r
  --ext-space-2: 8px;\r
  --ext-space-3: 12px;\r
  --ext-space-4: 16px;\r
  --ext-space-6: 24px;\r
  --ext-text-small: 11px;\r
  --ext-text-body: 13px;\r
  --ext-text-title: 14px;\r
}\r
* { box-sizing: border-box; }\r
html, body { margin: 0; height: 100%; background: var(--ext-bg); }\r
body { overflow: hidden; }\r
#root { height: 100%; }\r
[hidden] { display: none !important; }\r
button, input, textarea, select { font: inherit; }\r
.ext { color: var(--oc-fg); font-family: var(--oc-font); font-size: var(--ext-text-body); line-height: 1.5; }\r
.ext button:focus-visible, .ext [tabindex]:focus-visible { outline: 2px solid var(--oc-focus); outline-offset: 2px; }\r
.ext-actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--ext-space-2); }\r
.ext-muted { color: var(--oc-muted); font-size: var(--ext-text-small); }\r
.ext-notice { margin: 0; padding: 10px 12px; border-radius: var(--oc-radius, 6px); font-size: 12px; overflow-wrap: anywhere; background: color-mix(in srgb, var(--oc-info) 7%, var(--ext-bg)); color: var(--oc-info-text); }\r
.ext-notice[data-tone="success"] { background: color-mix(in srgb, var(--oc-success) 7%, var(--ext-bg)); color: var(--oc-success-text); }\r
.ext-notice[data-tone="warning"] { background: color-mix(in srgb, var(--oc-warning) 8%, var(--ext-bg)); color: var(--oc-warning-text); }\r
.ext-notice[data-tone="error"] { background: color-mix(in srgb, var(--oc-error) 7%, var(--ext-bg)); color: var(--oc-error-text); }\r
.ext .oc-sdk-btn[data-size="sm"], .ext .oc-sdk-tab { font-size: 12px; }\r
.ext .oc-sdk-field-note { font-size: var(--ext-text-small); }\r
@media (prefers-reduced-motion: reduce) {\r
  .ext *, .ext *::before, .ext *::after { animation: none !important; transition: none !important; }\r
}\r
`;async function Ir(e,t){try{await e.openSurface(`plugin:${t.id}`)}catch{throw new Error(`Could not open \u201C${t.name}\u201D. Reload the interface and try again.`)}}var he=Yt({requestTimeoutMs:3e4}),Lr=document.querySelector("#root");if(!Lr)throw new Error("Missing #root");var Nr=document.createElement("style");Nr.textContent=Ur+kr;document.head.append(Nr);var u=(e,t="",r)=>{let s=document.createElement(e);return s.className=t,r!==void 0&&(s.textContent=r),s},_e=[],An=[],me=null,W="en-US",oe=!1,J=!1,Pr=!1,xe=null,Gr=null,dt=0,yn=0,Dr="overview";var G=null,On=null,$=null,Ne="",pt="",Te="",Ue=!1,Me=null,uo=null,ut=!1,po="",Hr=()=>{Me=null,go(!0)},$r=()=>{Ir(he,{id:"balance",name:"Balance"}).catch(e=>{uo=e.message,q()})};he.onStatusControl(e=>{e.id==="refresh"?Hr():e.id==="manage"&&$r()});var Et=e=>e instanceof l?e.code==="NO_SERVICE"?"Allow \u201CBalance\u201D to run its local service in Settings \u2192 Extensions.":e.code==="SERVICE_FAILED"?"The local service is not ready. Reload the extension and try again.":e.code==="HOST_TIMEOUT"?"The query took too long. Try again in a moment.":e.code==="DISABLED"?"The Balance extension is disabled. Enable it in the extension settings.":"Cannot reach the local service. Try again in a moment.":e instanceof Error?e.message:"The action failed. Try again.",Eo=async(e,t,r={})=>{let s=await he.serviceRequest({method:e,path:t,...r.query?{query:r.query}:{},...r.body===void 0?{}:{body:JSON.stringify(r.body)}}),a;try{a=JSON.parse(s.body)}catch{throw new Error("The service returned unreadable data. Try again.")}if(!a||typeof a!="object"||Array.isArray(a))throw new Error("The service returned data in an unexpected format.");if(s.status>=400)throw new Error(typeof a.error=="string"?a.error:`Request failed (${s.status})`);return a},be=(e,t="warning")=>{let r=u("div","bx-notice",e);return r.dataset.tone=t,r.setAttribute("role",t==="error"?"alert":"status"),r},re=u("main","ext bx");re.setAttribute("aria-label","Balances and quotas");var Pe=u("header","bx-top"),dp=u("div","bx-tabs"),Xr=u("div","bx-toolbar"),Fr=u("div","bx-meta"),Br=u("span","bx-count"),ft=u("span","bx-time");ft.setAttribute("role","status");Fr.append(Br,ft);var _o=u("div","bx-actions"),vn=H(_o,{label:"Refresh",variant:"ghost",size:"sm",onClick:Hr});H(_o,{label:"Manage",variant:"ghost",size:"sm",onClick:$r});Xr.append(Fr,_o);Pe.append(Xr);var $e=u("section","bx-view");$e.id="balance-overview";$e.setAttribute("aria-label","Balance overview");var Ie=u("div"),Se=u("div"),Vr=u("p","bx-footer","Balances are shown per service. Select Refresh to fetch the latest data.");$e.append(Ie,Se,Vr);var Xe=u("section","bx-view");Xe.id="balance-relays";Xe.setAttribute("aria-label","Relay management");var zr=u("div"),_t=u("div","bx-management-head");_t.append(u("p","","Manage the connections used to query balances"));var Rn=H(_t,{label:"Add relay",size:"sm",onClick:()=>Ln("new")}),kn=u("div");zr.append(_t,kn);var jr=u("div","bx-editor"),mo=u("div","bx-editor-head"),wn=u("h2","bx-editor-title"),Cn=H(mo,{label:"Cancel",variant:"ghost",size:"sm",onClick:()=>Nn()});mo.prepend(wn);var Un=u("p","bx-editor-intro","Enter the connection details; you can test before saving."),mt=u("form","bx-form");mt.noValidate=!0;mt.addEventListener("submit",e=>{e.preventDefault(),Gn()});var So=u("div","bx-field"),xo=u("div","bx-field"),St=u("div","bx-field"),Ge=we(So,{label:"Name",placeholder:"For example: Daily use",value:"",onChange:e=>{Ne=e,Ge.update({value:e,error:void 0}),ne()}}),De=we(xo,{label:"Service URL",placeholder:"https://relay.example.com",value:"",helper:"Paste the site address or an API URL ending in /v1.",onChange:e=>{pt=e,De.update({value:e,error:void 0}),ne()}}),ee=we(St,{label:"API Key",placeholder:"Enter this site's API Key",password:!0,mono:!0,value:"",onChange:e=>{Te=e,ee.update({value:e,error:void 0}),ne()}}),Kr=u("div","bx-key-actions"),bo=H(Kr,{label:"Show key",variant:"ghost",size:"xs",onClick:()=>{Ue=!Ue,ee.update({password:!Ue}),bo.update({label:Ue?"Hide key":"Show key"})}});St.append(Kr);var He=u("div"),To=u("div","bx-form-actions"),In=H(To,{label:"Test connection",variant:"outline",size:"sm",onClick:()=>{Pn()}}),ho=u("span"),Mn=H(ho,{label:"Save",size:"sm",onClick:()=>{}});ho.querySelector("button").type="submit";To.append(ho);mt.append(So,xo,St,He,To);jr.append(mo,Un,mt);Xe.append(zr,jr);re.append($e);Lr.append(re);var Le=[So,xo,St].map((e,t)=>{let r=e.querySelector("input"),s=e.querySelector(".oc-sdk-field-note");return r.id=["relay-name","relay-url","relay-key"][t],r.name=r.id,r.setAttribute("aria-label",["Name","Service URL","API Key"][t]),r.autocomplete=t===2?"new-password":"off",r.spellcheck=!1,r.maxLength=[60,2048,4096][t],s.id=`${r.id}-hint`,r.setAttribute("aria-describedby",s.id),r});Le[1].inputMode="url";var ne=()=>{He.replaceChildren()},fo=()=>{let e=$!==null;Ge.update({disabled:e}),De.update({disabled:e}),ee.update({disabled:e}),Cn.update({disabled:e}),bo.update({disabled:e}),Rn.update({disabled:e||!!Gr||Pr}),In.update({disabled:e,loading:$==="test",label:$==="test"?"Testing\u2026":"Test connection"}),Mn.update({disabled:e,loading:$==="save",label:$==="save"?"Saving\u2026":G==="new"?"Add relay":"Save changes"})};function Ln(e){$||(G=e,On=null,Ne=e==="new"?"":e.name,pt=e==="new"?"":e.baseUrl,Te="",Ue=!1,Ge.update({value:Ne,error:void 0}),De.update({value:pt,error:void 0}),ee.update({value:"",error:void 0,password:!0,placeholder:e==="new"?"Enter this site's API Key":"Leave blank to keep the existing key",helper:e==="new"?"The full key is not shown after saving.":"Leave blank to keep the existing key; re-enter it when changing sites."}),bo.update({label:"Show key"}),ne(),Dr="relays",q(),Xe.scrollTop=0,Le[0].focus())}function Nn(){$||(G=null,Te="",ee.update({value:"",password:!0}),ne(),q(),_t.querySelector("button")?.focus())}var Wr=e=>{Ge.update({error:void 0}),De.update({error:void 0}),ee.update({error:void 0});let t=null;e&&!Ne.trim()&&(Ge.update({error:"Give this connection a recognizable name."}),t=Le[0]);let r="";try{r=lt(pt)}catch(a){De.update({error:Et(a)}),t??=Le[1]}let s=G==="new";return r&&G&&G!=="new"&&(s=Ar(G.baseUrl,r)),s&&!Te.trim()&&(ee.update({error:G==="new"?"Enter an API Key.":"When changing sites, enter the new site's API Key."}),t??=Le[2]),t?(t.focus(),null):{name:Ne.trim(),baseUrl:r,apiKey:Te.trim(),...G&&G!=="new"?{id:G.id}:{}}};async function Pn(){if($||!G)return;let e=Wr(!1);if(e){$="test",ne(),fo();try{let t=await Eo("POST","/relays/test",{body:e});if(t.ok!==!0)throw new Error(typeof t.error=="string"?t.error:"Connection failed. Check the address and key.");let r=t.balance,s=r&&K(r.value)!==null?` \xB7 available ${lo(K(r.value),typeof r.unit=="string"?r.unit:"USD",W)}`:"";He.replaceChildren(be(`Connected${s}. Not saved yet.`,"success"))}catch(t){He.replaceChildren(be(Et(t),"error"))}finally{$=null,fo()}}}async function Gn(){if($||!G)return;let e=Wr(!0);if(e){$="save",ne(),fo();try{let t=await Eo("POST","/relays",{body:e});yn+=1,Pr=!1,Dn(t),G=null,Te="",ee.update({value:"",password:!0}),Dr="overview",Me={text:`Saved \u201C${e.name}\u201D.`,tone:"success"},q(),await go(!0)}catch(t){He.replaceChildren(be(Et(t),"error"))}finally{$=null,q()}}}var Dn=e=>{if(!Array.isArray(e.relays))throw new Error("The service did not return a relay list. Try again.");An=e.relays.map(Or).filter(t=>t!==null),Gr=null};var Hn=e=>{let t=e==="command-code"?wr:e.startsWith("stepfun")?Cr:null;if(!t)return null;let r=document.createElement("template");r.innerHTML=t;let s=r.content.firstElementChild;return s instanceof SVGSVGElement?(s.setAttribute("class","bx-status-provider-icon"),s.setAttribute("aria-hidden","true"),s.setAttribute("focusable","false"),s):null},Mr=(e,t,r={})=>{let s=u("div","bx-status-row");r.title&&(s.title=r.title);let a=u("span","bx-status-label-wrap");a.append(u("span","bx-status-label",e)),r.reset&&a.append(u("span","bx-status-reset",r.reset));let p=u("span","bx-status-value",t);return r.tone&&(p.dataset.tone=r.tone),r.muted&&(p.dataset.muted="true"),s.append(a,p),s},$n=e=>{let t=u("article","bx-status-provider");t.setAttribute("aria-label",e.name);let r=u("div","bx-status-row bx-status-provider-head"),s=u("span","bx-status-name-wrap"),a=Hn(e.id);a&&s.append(a),s.append(u("span","bx-status-name",e.name)),r.append(s);let p=!!(e.balance||e.windows.length),S=e.ok?p?null:"Connected, but the API does not provide a balance or quota yet.":e.error??"Query failed. Refresh to try again.";if(S){let x=u("span","bx-status-status",S);x.title=S,e.ok||(x.setAttribute("role","alert"),e.stale&&e.updatedAt&&(x.title=`${S} \xB7 Showing the last successful result from ${Ce(e.updatedAt,W,!0)}.`)),r.append(x)}let g=[e.plan,S].filter(Boolean).join(" \xB7 ");g&&(r.title=g),t.append(r);for(let x of e.windows){let se=vr(x.resetAt,W),ae=Rr(x.resetAt,W),Y=x.usedPercent>=80?"error":x.usedPercent>=50?"warning":void 0;t.append(Mr(x.label,`${Math.round(x.usedPercent)}%`,{reset:ae??void 0,tone:Y,title:[x.detail,se].filter(Boolean).join(" \xB7 ")||void 0}))}let C=e.balance;if(!!(C&&C.value!==null&&!(e.id==="command-code"&&e.windows.length>0))&&C&&t.append(Mr("Balance",lo(C.value,C.unit,W),{title:e.stale?"Balance from the last successful query":void 0})),!e.ok&&p){let x=u("div","bx-status-row bx-status-error",e.error??"Query failed. Refresh to try again.");x.setAttribute("role","alert"),e.stale&&e.updatedAt&&(x.title=`Showing the last successful result from ${Ce(e.updatedAt,W,!0)}.`),t.append(x)}return t};var Xn=(e,t,r,s="Add relay")=>{let a=u("div","bx-empty");return a.append(u("h2","",e),u("p","",t)),r&&H(a,{label:s,size:"sm",onClick:r}),a};var Fn=()=>{if(!ut)return;let e=[{kind:"button",id:"refresh",label:"Refresh",disabled:J||!oe},{kind:"button",id:"manage",label:"Manage",disabled:!oe}],t=JSON.stringify(e);t!==po&&(po=t,he.setStatusControls(e).catch(()=>{ut=!1,po="",Pe.isConnected||re.prepend(Pe)}))};function q(){let e=_e.filter(t=>!t.ok).length;if(Br.textContent="",ft.textContent=J?"Updating\u2026":me?`Updated ${Ce(me,W,new Date(me).toDateString()!==new Date().toDateString())}`:"",ft.title=me?new Date(me).toLocaleString(W):"",vn.update({loading:J,disabled:!oe,label:J?"Refreshing":"Refresh"}),$e.hidden=!1,Xe.hidden=!0,Vr.hidden=!0,Se.setAttribute("aria-busy",String(J)),Ie.replaceChildren(),uo&&Ie.append(be(uo)),Me&&Ie.append(be(Me.text,Me.tone)),xe&&Ie.append(be(`${xe}${_e.length?" The last data remains visible.":""}`,"error")),Se.replaceChildren(),!oe||J&&!_e.length){let t=u("div","bx-loading");co(t,{label:oe?"Loading balances\u2026":"Connecting to OpenChamber\u2026"}),Se.append(t)}else _e.length?Se.append(..._e.map($n)):Se.append(Xn(xe?"Balances are unavailable":"No balances to show",xe?"Select Refresh to try again, or check the extension's local service permission.":"Configure Command Code or StepFun in OpenCode, or add a relay.",void 0));Fn()}async function go(e=!1){if(J&&!e)return;let t=++dt;J=!0,xe=null,q();try{let r=await Eo("GET","/balances",e?{query:{refresh:"1"}}:{});if(t!==dt)return;if(!Array.isArray(r.providers))throw new Error("The service did not return a valid balance list.");_e=r.providers.map(yr).filter(s=>s!==null),me=K(r.fetchedAt)}catch(r){t===dt&&(xe=Et(r))}finally{t===dt&&(J=!1,q())}}he.onReady(e=>{if(Zt(e,document.documentElement),W=e.locale||"en-US",document.documentElement.lang="en",ut=e.features?.statusControls===!0,!ut&&!Pe.isConnected&&re.prepend(Pe),oe){q();return}oe=!0,go()});{let e=-1;new ResizeObserver(()=>{let t=Math.ceil(re.getBoundingClientRect().height);t>0&&t!==e&&(e=t,he.setHeight(t).catch(()=>{}))}).observe(re)}q();})();
