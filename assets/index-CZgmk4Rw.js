var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var{sin:n,cos:r,atan2:i,hypot:a,abs:o,sign:s,PI:c}=Math,l=c/180,u=(e,t)=>((e-t)%360+540)%360-180;function d({alpha:e,beta:t,gamma:o}){if(![e,t,o].every(Number.isFinite))return null;let s=-n(o*l),c=n(t*l)*r(o*l);return a(s,c)<.08?null:{az:i(s,c)/l-e,alt:i(-r(t*l)*r(o*l),a(s,c))/l}}function f(e,t){return!e||!t?null:{pan:u(t.az,e.az),tilt:t.alt-e.alt}}function p(){let e=0,t=0,n=!1,r=!1;return(i,a,c,l,d,f)=>{let p=f&&!r;if(f?r=!0:o(l)>.2&&(r=!1),f||!c||o(a)>150)e=0,n=!1;else if(o(a)<30&&e)n=!0;else if(o(a)>42&&l>.8&&d>.3){let r=n&&s(a)===-e&&u(i,t)*e>25;if(e=s(a),t=i,n=!1,r)return`tack`}return p?`ground`:``}}function m(e,t,n){let r=document.getElementById(`motionLook`),i=document.getElementById(`motionNote`),a=window.DeviceOrientationEvent;if(!window.isSecureContext||!a)return()=>!1;r.parentElement.hidden=!1;let o=null,s,c,l=()=>{o=null},u=n=>{let r=d(n);r&&clearTimeout(c);let i=e(),a=i&&i===s&&f(o,r);s=i,o=r,a&&t(a)};function p(e){clearTimeout(c),window.removeEventListener(`deviceorientation`,u),l(),r.checked=!1,i.textContent=e,i.hidden=!e}return r.onchange=async()=>{if(!r.checked)return p(``);r.disabled=!0;try{if(a.requestPermission&&await a.requestPermission()!==`granted`){p(`Motion access denied. Drag to look around.`);return}window.addEventListener(`deviceorientation`,u),i.hidden=!1,i.textContent=`Hold the screen upright. Turn to look around in the cockpit or binoculars. Double-tap the view to face forward.`,c=setTimeout(()=>p(`No motion readings. Hold the screen upright and try again, or drag to look around.`),8e3)}catch{p(`Motion unavailable. Drag to look around.`)}finally{r.disabled=!1}},document.addEventListener(`visibilitychange`,l),()=>!r.checked||!e()?!1:(l(),n(),!0)}function h(e){let t=e=>document.getElementById(e),n=t(`offlineLakes`),r=t(`lakeList`),i=t(`packageNote`);if(window.sailingAssets||!window.isSecureContext||!(`serviceWorker`in navigator)||!(`caches`in window))return;let a=new URL(`./`,location.href).href,o=`sailing-sim:offline:`+a;async function s(){if(!navigator.onLine){try{let e=await(await caches.open(o)).keys();if(navigator.onLine)return;for(let n of t(`water`).options)n.disabled=!e.some(e=>e.url===a+`saved/`+n.value)}catch{for(let e of t(`water`).options)e.disabled=!0}t(`launch`).disabled=t(`water`).selectedOptions[0]?.disabled}}addEventListener(`online`,()=>{for(let e of t(`water`).options)e.disabled=!1;t(`launch`).disabled=!1}),addEventListener(`offline`,s),t(`water`).addEventListener(`change`,s),t(`settings`).addEventListener(`click`,s),s();let c=!1;n.hidden=!1,n.ontoggle=()=>{n.open&&!c&&l()};async function l(){c=!0,r.replaceChildren(),i.textContent=`Checking downloads…`;try{let t=await caches.open(o),n=await fetch(`lake-packages.json`,{cache:`no-cache`});if(!n.ok)throw Error();let u=await n.json();for(let[n,{name:d}]of Object.entries(e)){let e=a+`saved/`+n,f=await t.match(e),p=f&&await f.json(),m=u[n],h=document.createElement(`div`),g=document.createElement(`span`);h.append(g);let _=(m.bytes/1e6).toFixed(1)+` MB`,v=p&&p.version!==m.version;g.textContent=d+` · `+_;let y=document.createElement(`small`);y.textContent=v?`Update available`:p?`Downloaded`:``,g.append(y);function b(e,t){let n=document.createElement(`button`);n.textContent=e,n.setAttribute(`aria-label`,e+` `+d),n.onclick=async()=>{if(!c){c=!0;for(let e of r.querySelectorAll(`button`))e.disabled=!0;try{await t(),await s(),await l()}catch{i.textContent=`Could not finish. Check your connection and free space, then retry.`;for(let e of r.querySelectorAll(`button`))e.disabled=!1}finally{c=!1}}},h.append(n)}b(p?`Update`:`Download`,async()=>{i.textContent=`Downloading `+d+`…`,await navigator.serviceWorker.register(`./offline-worker.js`,{scope:`./`}),await navigator.serviceWorker.ready;let r=o+`:`+n+`:`+crypto.randomUUID();try{let i=await caches.open(r);await i.addAll([...m.files,`lake-packages.json`].map(e=>new Request(new URL(e,a),{cache:`no-store`})));let o=await(await i.match(new URL(`index.html`,a))).text();if((await(await i.match(new URL(`lake-packages.json`,a))).json())[n].version!==m.version||!m.files.filter(e=>e.startsWith(`assets/index-`)).every(e=>o.includes(e)))throw Error(`Build changed`);await t.put(e,Response.json({name:r,version:m.version}))}catch(e){throw await caches.delete(r),e}p&&await caches.delete(p.name)}),p&&b(`Remove`,async()=>{await t.delete(e),await caches.delete(p.name)}),h.dataset.lake=n,r.append(h)}i.textContent=`Each lake includes the app and textures. Live weather and AIS require a connection.`}catch{i.textContent=`Downloads unavailable. Reconnect and reopen this list.`}finally{c=!1}}}function g(e,t){let n=document.querySelector(`.readouts`),r=document.getElementById(`gaugeList`),i=new Map([...n.children].map(e=>[e.querySelector(`strong`).id,e])),a=[...i.keys()],o,s;function c(){let e=!1;for(let t of o){let n=i.get(t);n.hidden=s.has(t)&&!n.classList.contains(`shallow`),n.hidden||(e=!0)}n.hidden=!e}function l(){r.replaceChildren();for(let[e,a]of o.entries()){n.append(i.get(a));let u=document.createElement(`div`),d=document.createElement(`label`),f=document.createElement(`input`),p=a[0].toUpperCase()+a.slice(1);f.type=`checkbox`,f.checked=!s.has(a),f.onchange=()=>{f.checked?s.delete(a):s.add(a),c(),t()},d.append(f,p),u.append(d);for(let n of[-1,1]){let i=document.createElement(`button`),a=e+n;i.type=`button`,i.textContent=n<0?`↑`:`↓`,i.setAttribute(`aria-label`,`Move `+p+(n<0?` up`:` down`)),i.disabled=!o[a],i.onclick=()=>{o.splice(a,0,...o.splice(e,1)),l();let i=r.children[a].querySelectorAll(`button`)[n<0?0:1];i.disabled?r.children[a].querySelector(`input`).focus():i.focus(),t()},u.append(i)}r.append(u)}c()}function u(){o=a.slice(),s=new Set,l()}return document.getElementById(`resetGauges`).onclick=()=>{u(),t()},e?(o=e.order.slice(),s=new Set(e.hidden),l()):u(),{display:c,choice:()=>s.size||o.some((e,t)=>e!==a[t])?{order:o,hidden:[...s]}:void 0}}var _=(e,t)=>(e-t+540)%360-180;function v(e,{x:t,z:n,a:r,turn:i,speed:a,heading:o,mark:s,manual:c,blocked:l,wind:u,direction:d,motor:f,close:p=0}){if(c||l||e===`off`||e===`route`&&!s)return{mode:`off`,rudder:0};let m=e===`route`?(Math.atan2(s[0]-t,n-s[1])*180/Math.PI+360)%360:o,h=f?``:u<1?`No wind`:Math.abs(_(m,d))<34+p?`Target into wind`:``,g=_(m,r)*.055-i*.04;return{mode:e,target:m,warning:h,rudder:Math.max(-.75,Math.min(.75,g))*(a<0?-1:1)}}function y(e,t,n,r){if(!r||Math.abs(t)<22)return 0;let i=Math.sign(t);return i*(Math.max(0,i*e)+n)}var b=e=>Math.abs(e)>=3,x=Math.PI/180;function S(e,t,n){return{x:e-14*Math.sin(n*x),z:t+14*Math.cos(n*x),track:[[e,t]],elapsed:0,closest:14,range:14,done:!1}}function C(e,{x:t,z:n,speed:r,wind:i,direction:a},o,s){if(e.done)return;let c=.0102888*i*o,l=e.x-c*Math.sin(a*x),u=e.z+c*Math.cos(a*x);s(l,u)&&(e.x=l,e.z=u),e.elapsed+=o,e.range=Math.hypot(e.x-t,e.z-n),e.closest=Math.min(e.closest,e.range),e.done=e.range<=5&&Math.abs(r)<=1.5;let[d,f]=e.track.at(-1);(e.done||Math.hypot(t-d,n-f)>=2)&&(e.track.push([t,n]),e.track.length>3e3&&e.track.shift())}var w=t({along:()=>P,at:()=>F,avenues:()=>_e,beacons:()=>ie,boats:()=>ce,docks:()=>le,dredged:()=>pe,dredgedArea:()=>me,facing:()=>ee,ferry:()=>ae,fingers:()=>se,floats:()=>re,foot:()=>M,hazards:()=>ue,heightOn:()=>ge,inTown:()=>te,landmarks:()=>ye,out:()=>N,piers:()=>ne,place:()=>I,streets:()=>ve,town:()=>be,wooded:()=>he}),{sin:T,cos:E,atan2:D,hypot:O,floor:k,PI:A}=Math,j=56*A/180,M=[-6532,29957],N=[T(j),E(j)],P=[E(j),-T(j)],F=(e,t)=>[M[0]+N[0]*e+P[0]*t,M[1]+N[1]*e+P[1]*t],I=(e,t)=>[(e-M[0])*N[0]+(t-M[1])*N[1],(e-M[0])*P[0]+(t-M[1])*P[1]],ee=D(N[0],N[1]),te=(e,t)=>{let[n,r]=I(e,t);return n>-880&&n<190&&r>-470&&r<570},ne=[{name:`City Dock`,from:F(-8,0),to:F(150,0),width:9},{name:`City Dock head`,from:F(150,-42),to:F(150,42),width:8}],re=[{from:[-6567,30030],to:[-6476,30030],sides:[1,-1]},{from:[-6567,30068],to:[-6456,30068],sides:[1,-1]},{from:[-6556,30106],to:[-6462,30106],sides:[1]}],ie=[{at:F(150,-42),color:`green`,height:5.2},{at:[-6447,30137],color:`red`,height:7.2}],ae={at:F(19,110),heading:(D(-N[0],N[1])*180/A+360)%360,length:27,beam:9};function oe(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}var se=[],ce=[];{let e=oe(54814),t=[0xf4f1e8,0xf4f1e8,0xf4f1e8,0xe9e2cf,2045266,2045266,8071717,3103301,0xdfe6ea];for(let{from:n,to:r,sides:i}of re){let a=O(r[0]-n[0],r[1]-n[1]),o=(r[0]-n[0])/a,s=(r[1]-n[1])/a;for(let r of i){let i=s*r,c=-o*r;for(let r=15;r<a-2;r+=8){se.push({from:[n[0]+o*r,n[1]+s*r],to:[n[0]+o*r+i*9.4,n[1]+s*r+c*9.4]});for(let l of[-2.05,2.05]){if(r+l>a-1||e()<.22)continue;let u=7.4+e()*4.3,d=e()<.72,f=e()<.55,p=1.5+u/2;ce.push({x:n[0]+o*(r+l)+i*p,z:n[1]+s*(r+l)+c*p,heading:(D(i,-c)*180/A+(f?180:0)+360)%360,length:u,beam:u*.31,sail:d,color:t[k(e()*t.length)]})}}}}}var le=[[...F(30,3),...F(141,3)],[...F(152.5,-40),...F(152.5,40)]],ue=[...le,[...F(6,-3),...F(143,-3)],[...F(147.5,-40),...F(147.5,-7)],[...F(147.5,7),...F(147.5,40)]];for(let{from:e,to:t,sides:n}of re){ue.push([...e,...t]);for(let r of n)ue.push([e[0]+12,e[1]-r*11,t[0],t[1]-r*11]);ue.push([t[0]+2,t[1]-(n.includes(1)?11:0),t[0]+2,t[1]+(n.includes(-1)?11:0)])}{let e=ae.heading*A/180,t=ae.length/2;ue.push([ae.at[0]-T(e)*t,ae.at[1]+E(e)*t,ae.at[0]+T(e)*t,ae.at[1]-E(e)*t])}var de=[[-6418,29794],[-6290,29758],[-6232,29790],[-6228,30100],[-6290,30118],[-6432,30128],[-6567,30128],[-6567,29990],[-6521,29940],[-6500,29880],[-6462,29842]];function fe(e,t,n){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let[o,s]=e[i],[c,l]=e[a];s>n!=l>n&&t<o+(c-o)*(n-s)/(l-s)&&(r=!r)}return r}var pe=(e,t)=>e>-6570&&e<-6225&&t>29755&&t<30130&&fe(de,e,t)?3.6:0,me=de;function he(e,t){if(e>-7110&&e<-6790&&t>30188&&t<30395)return 0;if(!te(e,t))return 1;let[n,r]=I(e,t);return n>-70&&r>-330&&r<330?0:.14}function ge({verts:e,faces:t}){let n=[];for(let r=0;r<t.length;r+=3){let i=[e[t[r]],e[t[r+1]],e[t[r+2]]];i.some(([e,t])=>O(e-M[0]+300,t-M[1]+150)<1500)&&n.push(i)}return(e,t)=>{for(let[[r,i,a],[o,s,c],[l,u,d]]of n){let n=(s-u)*(r-l)+(l-o)*(i-u);if(!n)continue;let f=((s-u)*(e-l)+(l-o)*(t-u))/n,p=((u-i)*(e-l)+(r-l)*(t-u))/n;if(f>=-1e-6&&p>=-1e-6&&f+p<=1.000001)return f*a+p*c+(1-f-p)*d}return 2}}var _e=[-448,-336,-224,-112,0,112,224,336,448,560],ve=[-48,-156,-264,-372,-480,-588,-696,-804],ye=[{name:`Holy Family Church`,kind:`steeple`,at:F(-212,262),w:15,d:31},{name:`Christ Episcopal Church`,kind:`chapel`,at:F(-453,60),w:8,d:17},{name:`Old Courthouse`,kind:`courthouse`,at:F(-534,166),w:26,d:20},{name:`Old Rittenhouse Inn`,kind:`mansion`,at:F(-452,-28),w:19,d:15},{name:`Waterfront inn`,kind:`inn`,at:F(-30,44),w:30,d:13},{name:`Ferry landing`,kind:`booth`,at:F(-27,113),w:7,d:6},{name:`Marina shed`,kind:`shed`,at:F(-30,-104),w:18,d:22},{name:`Coast Guard station`,kind:`station`,at:F(-34,-176),w:22,d:11}];function be(e,t){let n=oe(1856),r=[],i=[],a=(t,n,r)=>e(t,n)&&[0,1,2,3,4,5,6,7].every(i=>e(t+r*E(i*A/4),n+r*T(i*A/4)));for(let e of ye){let[n,i]=e.at;r.push({...e,x:n,z:i,y:t(n,i),yaw:ee,tone:0})}let o=(e,t,n)=>r.every(r=>O(r.x-e,r.z-t)>n+Math.max(r.w,r.d)*.6);for(let e=0;e<ve.length-1;e++)for(let i=0;i<_e.length-1;i++){let s=ve[e]-9,c=ve[e+1]+9,l=_e[i]+9,u=_e[i+1]-9,d=e<2&&_e[i]>=-224&&_e[i+1]<=224,f=(_e[i]+_e[i+1])/2,p=Math.max(0,(Math.abs(f-56)-240)/330)+e*.055,m=d?5:4;for(let e=0;e<3;e++)for(let i=0;i<m;i++){if(n()<(d?.1:.24+p*.75))continue;let[f,h]=F(s+(c-s)*(e+.5+(n()-.5)*.3)/3,l+(u-l)*(i+.5+(n()-.5)*.3)/m);if(!a(f,h,16))continue;let g=d&&n()<.8,_=g?9+n()*7:7.5+n()*3.5,v=g?15+n()*8:8.5+n()*4;o(f,h,Math.max(_,v)*.62)&&r.push({kind:g?`store`:`house`,x:f,z:h,y:t(f,h),w:_,d:v,yaw:ee+(g||n()<.6?0:A/2)+(n()-.5)*.05,tone:k(n()*8),floors:g?2+(n()<.3):1+(n()<.62)})}}for(let e=0;e<4200&&i.length<760;e++){let e=-860+n()*800,o=-450+n()*1e3,[s,c]=F(e,o);a(s,c,10)&&(ve.some(t=>Math.abs(t-e)<6.5)||_e.some(e=>Math.abs(e-o)<6.5)||r.some(e=>O(e.x-s,e.z-c)<Math.max(e.w,e.d)*.75+2.5)||i.push({x:s,z:c,y:t(s,c),h:8+n()*9,pine:n()<.3}))}return{buildings:r,trees:i}}function xe(e){let[t,n]=F(235,0);return{x:t,z:n,heading:e===`upwind`?304:244,direction:e===`upwind`?124:304}}function L(e,t,n,r,i=!1){let[a,o]=I(e,t),s=Math.abs((n-34+450)%180-90),c=Math.hypot(a-152.5,Math.max(0,Math.abs(o)-40)),l=Math.abs(r),u=!i&&c>=7&&c<=9&&o>-36&&o<40&&s<=30&&l<=1;return{distance:c,angle:s,knots:l,ready:u,score:u?Math.round(100-40*l-40*s/30):0}}var Se=([e,t],[n,r],[i,a])=>(n-e)*(a-t)-(r-t)*(i-e),Ce=([e,t],[n,r])=>Math.hypot(e-n,t-r),we=([e,t])=>[(e[0]+t[0])/2,(e[1]+t[1])/2];function R(e,t,n){if(!n(...t)||e.some(e=>Ce(e,t)<35))return!1;if(e.length===1){let[r,i]=e[0],a=Math.ceil(Ce(e[0],t)/3);for(let e=1;e<a;e++)if(!n(r+(t[0]-r)*e/a,i+(t[1]-i)*e/a))return!1}return!0}function Te(e,t,n){let[r,i]=e;return{course:e,prev:t,side:Math.sign(Se(r,i,t)),last:n,gun:n+10,next:0,sweep:0,penalties:[],elapsed:0,finished:!1}}function Ee(e){return e.next>=2&&e.next<e.course.length?e.course[e.next]:we(e.course)}function De(e,t){e.penalties.at(-1)!==t&&e.penalties.push(t),e.message=t}function Oe(e,t,n){if(e.finished)return;let{course:r,prev:i,side:a,next:o}=e,[s,c]=r;e.prev=t;let l=Se(s,c,i)*a,u=Se(s,c,t)*a,d=Se(i,t,s)*Se(i,t,c)<=0;if(e.elapsed=Math.max(0,n-e.gun),o===0){l>=0&&u<0&&d&&(n-(n-e.last)*u/(u-l)<e.gun?De(e,`Early start · Return and cross again`):(e.next=2,e.message=``)),e.last=n,u>0&&(e.message=``);return}if(o===r.length){l<=0&&u>0&&d&&(e.finished=!0,e.message=``);return}let f=r[o];if(Ce(f,t)>25){e.sweep=0,e.message=``;for(let n=o+1;n<r.length;n++)if(Ce(r[n],t)<12){De(e,`Skipped mark `+(o-1));break}return}if(Ce(f,i)>25)return;if(Ce(f,t)<1.2||Ce(f,i)<1.2){e.sweep=0,De(e,`Touch · Round mark `+(o-1)+` again`);return}let[p,m,h]=f,g=Math.atan2(Se(f,i,t),(i[0]-p)*(t[0]-p)+(i[1]-m)*(t[1]-m));e.sweep+=g*h,e.sweep<-Math.PI/3&&De(e,`Wrong side · Round mark `+(o-1)+` again`),e.sweep>=Math.PI*.4&&(e.next++,e.message=``,e.sweep=0)}function ke(e,t){if(e.finished)return`Finished · `+e.elapsed.toFixed(1)+` s · `+e.penalties.length+` faults`;if(e.message)return e.message;if(t<e.gun)return`Start in `+Math.ceil(e.gun-t)+` s`;let n=e.course[e.next];return(e.next?n?`Mark `+(e.next-1)+` to `+(n[2]<0?`port`:`starboard`):`Cross finish`:`Cross start`)+` · `+e.elapsed.toFixed(1)+` s`}var Ae=Math.PI/180,je=e=>(e+360)%360,{sin:Me,cos:Ne,atan2:Pe,hypot:Fe,abs:Ie}=Math;function Le(e,t){let{course:n,side:r,gun:i}=e,[[a,o],[s,c]]=n,l=Fe(s-a,c-o),u=(o-c)*r/l,d=(s-a)*r/l;return[`Kite`,`Swift`,`Tern`].map((e,r)=>{let l=(r+1)/4,f=a+(s-a)*l,p=o+(c-o)*l,m=[f+u*9,p+d*9];return t(...m)?{name:e,id:`race-`+r,x:m[0],z:m[1],speed:0,sail:!0,length:6,course:je(Pe(-u,d)/Ae),tack:r===1?-1:1,pace:.45+.024*r,gate:[f,p],nx:u,nz:d,run:Te(n,m,i-10)}:null}).filter(Boolean)}function Re(e){let{run:t,nx:n,nz:r,x:i,z:a}=e;if(!t.next||t.next===t.course.length){let[i,a]=t.next?we(t.course):e.gate,o=t.next?8:-8;return[i+n*o,a+r*o]}let[o,s,c]=Ee(t),l=i-o,u=a-s;if(Fe(l,u)>24)return[o,s];let d=Pe(u,l)+c*.86;return[o+14*Ne(d),s+14*Me(d)]}function ze(e,t,n,r,i,a){let{run:o,x:s,z:c}=e;if(o.finished||i<o.gun){e.speed=0;return}let[l,u]=Re(e),d=je(Pe(l-s,c-u)/Ae),f=(d-n+540)%360-180,p=d;Ie(f)<46?(f*e.tack<-28&&(e.tack*=-1),p=je(n+e.tack*46)):e.tack=Math.sign(f);let m=(p-e.course+540)%360-180;e.course=je(e.course+Math.max(-32*r,Math.min(32*r,m)));let h=Ie((e.course-n+540)%360-180),g=Math.min(1,Math.max(0,(h-28)/24)),_=Math.min(7,t*e.pace)*g*(.74+.26*Me(h*Ae));e.speed+=(_-e.speed)*(1-Math.exp(-r*.8));let v=e.speed*.51444*r,y=s+v*Me(e.course*Ae),b=c-v*Ne(e.course*Ae);a(y,b)?(e.x=y,e.z=b):(e.speed=0,e.tack*=-1,e.course=je(e.course+90)),Oe(o,[e.x,e.z],i)}function Be(e,t){return[{name:`You`,run:e},...t].map(({name:e,run:t})=>{let[n,r]=Ee(t);return{name:e,leg:t.next,remaining:Fe(n-t.prev[0],r-t.prev[1]),time:t.finished?t.elapsed:1/0,faults:t.penalties.length}}).sort((e,t)=>e.time-t.time||t.leg-e.leg||e.remaining-t.remaining)}var Ve=1e3,He=1001,Ue=1002,We=1003,Ge=1004,Ke=1005,qe=1006,Je=1007,Ye=1008,Xe=1009,Ze=1010,Qe=1011,$e=1012,et=1013,tt=1014,nt=1015,rt=1016,it=1017,at=1018,ot=1020,st=35902,ct=35899,lt=1021,ut=1022,dt=1023,ft=1026,pt=1027,mt=1028,ht=1029,gt=1030,_t=1031,vt=1033,yt=33776,bt=33777,xt=33778,St=33779,Ct=35840,wt=35841,Tt=35842,Et=35843,Dt=36196,Ot=37492,kt=37496,At=37488,jt=37489,Mt=37490,Nt=37491,Pt=37808,Ft=37809,It=37810,Lt=37811,Rt=37812,zt=37813,Bt=37814,Vt=37815,Ht=37816,Ut=37817,Wt=37818,Gt=37819,Kt=37820,qt=37821,Jt=36492,Yt=36494,Xt=36495,Zt=36283,Qt=36284,$t=36285,en=36286,tn=2300,nn=2301,rn=2302,an=2303,on=2400,sn=2401,cn=2402,ln=3200,un=`srgb`,dn=`srgb-linear`,fn=`linear`,pn=`srgb`,mn=7680,hn=35044,gn=2e3;function _n(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function vn(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function yn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function bn(){let e=yn(`canvas`);return e.style.display=`block`,e}var xn={};function Sn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Cn(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function z(...e){e=Cn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function B(...e){e=Cn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function wn(...e){let t=e.join(` `);t in xn||(xn[t]=!0,z(...e))}function Tn(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var En={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Dn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},On=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),kn=1234567,An=Math.PI/180,jn=180/Math.PI;function Mn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(On[e&255]+On[e>>8&255]+On[e>>16&255]+On[e>>24&255]+`-`+On[t&255]+On[t>>8&255]+`-`+On[t>>16&15|64]+On[t>>24&255]+`-`+On[n&63|128]+On[n>>8&255]+`-`+On[n>>16&255]+On[n>>24&255]+On[r&255]+On[r>>8&255]+On[r>>16&255]+On[r>>24&255]).toLowerCase()}function Nn(e,t,n){return Math.max(t,Math.min(n,e))}function Pn(e,t){return(e%t+t)%t}function Fn(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function In(e,t,n){return e===t?0:(n-e)/(t-e)}function Ln(e,t,n){return(1-n)*e+n*t}function Rn(e,t,n,r){return Ln(e,t,1-Math.exp(-n*r))}function zn(e,t=1){return t-Math.abs(Pn(e,t*2)-t)}function Bn(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Vn(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function Hn(e,t){return e+Math.floor(Math.random()*(t-e+1))}function Un(e,t){return e+Math.random()*(t-e)}function Wn(e){return e*(.5-Math.random())}function Gn(e){e!==void 0&&(kn=e);let t=kn+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Kn(e){return e*An}function qn(e){return e*jn}function Jn(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Yn(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Xn(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Zn(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:z(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Qn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function $n(e,t){if(t.constructor===Float32Array)return e;let n=Qn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function er(e,t){if(t.constructor===Float32Array)return e;let n=Qn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var tr={DEG2RAD:An,RAD2DEG:jn,generateUUID:Mn,clamp:Nn,euclideanModulo:Pn,mapLinear:Fn,inverseLerp:In,lerp:Ln,damp:Rn,pingpong:zn,smoothstep:Bn,smootherstep:Vn,randInt:Hn,randFloat:Un,randFloatSpread:Wn,seededRandom:Gn,degToRad:Kn,radToDeg:qn,isPowerOfTwo:Jn,ceilPowerOfTwo:Yn,floorPowerOfTwo:Xn,setQuaternionFromProperEuler:Zn,normalize:er,denormalize:$n},V=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Nn(this.x,e.x,t.x),this.y=Nn(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Nn(this.x,e,t),this.y=Nn(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Nn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Nn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},nr=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:z(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Nn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ir.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ir.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Nn(this.x,e.x,t.x),this.y=Nn(this.y,e.y,t.y),this.z=Nn(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Nn(this.x,e,t),this.y=Nn(this.y,e,t),this.z=Nn(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Nn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return rr.copy(this).projectOnVector(e),this.sub(rr)}reflect(e){return this.sub(rr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Nn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rr=new H,ir=new nr,ar=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return wn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(or.makeScale(e,t)),this}rotate(e){return wn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(or.makeRotation(-e)),this}translate(e,t){return wn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(or.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},or=new ar,sr=new ar().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cr=new ar().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function lr(){let e={enabled:!0,workingColorSpace:dn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=dr(e.r),e.g=dr(e.g),e.b=dr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=fr(e.r),e.g=fr(e.g),e.b=fr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?fn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[dn]:{primaries:t,whitePoint:r,transfer:fn,toXYZ:sr,fromXYZ:cr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:un},outputColorSpaceConfig:{drawingBufferColorSpace:un}},[un]:{primaries:t,whitePoint:r,transfer:pn,toXYZ:sr,fromXYZ:cr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:un}}}),e}var ur=lr();function dr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function fr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var pr,mr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{pr===void 0&&(pr=yn(`canvas`)),pr.width=e.width,pr.height=e.height;let t=pr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=pr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=yn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=dr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(dr(t[e]/255)*255):t[e]=dr(t[e]);return{data:t,width:e.width,height:e.height}}return z(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},hr=0,gr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:hr++}),this.uuid=Mn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(_r(r[t].image)):e.push(_r(r[t]))}else e=_r(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function _r(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?mr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(z(`Texture: Unable to serialize Texture.`),{})}var vr=0,yr=new H,br=class e extends Dn{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=He,i=He,a=qe,o=Ye,s=dt,c=Xe,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vr++}),this.uuid=Mn(),this.name=``,this.source=new gr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new V(0,0),this.repeat=new V(1,1),this.center=new V(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ar,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(yr).x}get height(){return this.source.getSize(yr).y}get depth(){return this.source.getSize(yr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){z(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ve:e.x-=Math.floor(e.x);break;case He:e.x=e.x<0?0:1;break;case Ue:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Ve:e.y-=Math.floor(e.y);break;case He:e.y=e.y<0?0:1;break;case Ue:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};br.DEFAULT_IMAGE=null,br.DEFAULT_MAPPING=300,br.DEFAULT_ANISOTROPY=1;var xr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Nn(this.x,e.x,t.x),this.y=Nn(this.y,e.y,t.y),this.z=Nn(this.z,e.z,t.z),this.w=Nn(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Nn(this.x,e,t),this.y=Nn(this.y,e,t),this.z=Nn(this.z,e,t),this.w=Nn(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Nn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Sr=class extends Dn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:qe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new xr(0,0,e,t),this.scissorTest=!1,this.viewport=new xr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new br({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:qe,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new gr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Cr=class extends Sr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},wr=class extends br{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=We,this.minFilter=We,this.wrapR=He,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Tr=class extends br{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=We,this.minFilter=We,this.wrapR=He,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Er=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Dr.setFromMatrixColumn(e,0).length(),i=1/Dr.setFromMatrixColumn(e,1).length(),a=1/Dr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(kr,e,Ar)}lookAt(e,t,n){let r=this.elements;return Nr.subVectors(e,t),Nr.lengthSq()===0&&(Nr.z=1),Nr.normalize(),jr.crossVectors(n,Nr),jr.lengthSq()===0&&(Math.abs(n.z)===1?Nr.x+=1e-4:Nr.z+=1e-4,Nr.normalize(),jr.crossVectors(n,Nr)),jr.normalize(),Mr.crossVectors(Nr,jr),r[0]=jr.x,r[4]=Mr.x,r[8]=Nr.x,r[1]=jr.y,r[5]=Mr.y,r[9]=Nr.y,r[2]=jr.z,r[6]=Mr.z,r[10]=Nr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Dr.set(r[0],r[1],r[2]).length(),o=Dr.set(r[4],r[5],r[6]).length(),s=Dr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Or.copy(this);let c=1/a,l=1/o,u=1/s;return Or.elements[0]*=c,Or.elements[1]*=c,Or.elements[2]*=c,Or.elements[4]*=l,Or.elements[5]*=l,Or.elements[6]*=l,Or.elements[8]*=u,Or.elements[9]*=u,Or.elements[10]*=u,t.setFromRotationMatrix(Or),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=gn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=gn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Dr=new H,Or=new Er,kr=new H(0,0,0),Ar=new H(1,1,1),jr=new H,Mr=new H,Nr=new H,Pr=new Er,Fr=new nr,Ir=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Nn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Nn(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Nn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Nn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Nn(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Nn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:z(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Pr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Pr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Fr.setFromEuler(this),this.setFromQuaternion(Fr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ir.DEFAULT_ORDER=`XYZ`;var Lr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Rr=0,zr=new H,Br=new nr,Vr=new Er,Hr=new H,Ur=new H,Wr=new H,Gr=new nr,Kr=new H(1,0,0),qr=new H(0,1,0),Jr=new H(0,0,1),Yr={type:`added`},Xr={type:`removed`},Zr={type:`childadded`,child:null},Qr={type:`childremoved`,child:null},$r=class e extends Dn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Rr++}),this.uuid=Mn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new Ir,r=new nr,i=new H(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Er},normalMatrix:{value:new ar}}),this.matrix=new Er,this.matrixWorld=new Er,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Lr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Br.setFromAxisAngle(e,t),this.quaternion.multiply(Br),this}rotateOnWorldAxis(e,t){return Br.setFromAxisAngle(e,t),this.quaternion.premultiply(Br),this}rotateX(e){return this.rotateOnAxis(Kr,e)}rotateY(e){return this.rotateOnAxis(qr,e)}rotateZ(e){return this.rotateOnAxis(Jr,e)}translateOnAxis(e,t){return zr.copy(e).applyQuaternion(this.quaternion),this.position.add(zr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Kr,e)}translateY(e){return this.translateOnAxis(qr,e)}translateZ(e){return this.translateOnAxis(Jr,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Hr.copy(e):Hr.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vr.lookAt(Ur,Hr,this.up):Vr.lookAt(Hr,Ur,this.up),this.quaternion.setFromRotationMatrix(Vr),r&&(Vr.extractRotation(r.matrixWorld),Br.setFromRotationMatrix(Vr),this.quaternion.premultiply(Br.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(B(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Yr),Zr.child=e,this.dispatchEvent(Zr),Zr.child=null):B(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Xr),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vr.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Yr),Zr.child=e,this.dispatchEvent(Zr),Zr.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,e,Wr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,Gr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};$r.DEFAULT_UP=new H(0,1,0),$r.DEFAULT_MATRIX_AUTO_UPDATE=!0,$r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ei=class extends $r{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ti={type:`move`},ni=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ei,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ei,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ei,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ti)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ei;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ri={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ii={h:0,s:0,l:0},ai={h:0,s:0,l:0};function oi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=un){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ur.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=ur.workingColorSpace){return this.r=e,this.g=t,this.b=n,ur.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=ur.workingColorSpace){if(e=Pn(e,1),t=Nn(t,0,1),n=Nn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=oi(i,r,e+1/3),this.g=oi(i,r,e),this.b=oi(i,r,e-1/3)}return ur.colorSpaceToWorking(this,r),this}setStyle(e,t=un){function n(t){t!==void 0&&parseFloat(t)<1&&z(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:z(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);z(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=un){let n=ri[e.toLowerCase()];return n===void 0?z(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=dr(e.r),this.g=dr(e.g),this.b=dr(e.b),this}copyLinearToSRGB(e){return this.r=fr(e.r),this.g=fr(e.g),this.b=fr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=un){return ur.workingToColorSpace(si.copy(this),e),Math.round(Nn(si.r*255,0,255))*65536+Math.round(Nn(si.g*255,0,255))*256+Math.round(Nn(si.b*255,0,255))}getHexString(e=un){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ur.workingColorSpace){ur.workingToColorSpace(si.copy(this),t);let n=si.r,r=si.g,i=si.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ur.workingColorSpace){return ur.workingToColorSpace(si.copy(this),t),e.r=si.r,e.g=si.g,e.b=si.b,e}getStyle(e=un){ur.workingToColorSpace(si.copy(this),e);let t=si.r,n=si.g,r=si.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ii),this.setHSL(ii.h+e,ii.s+t,ii.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ii),e.getHSL(ai);let n=Ln(ii.h,ai.h,t),r=Ln(ii.s,ai.s,t),i=Ln(ii.l,ai.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},si=new U;U.NAMES=ri;var ci=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new U(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},li=class extends $r{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ir,this.environmentIntensity=1,this.environmentRotation=new Ir,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ui=new H,di=new H,fi=new H,pi=new H,mi=new H,hi=new H,gi=new H,_i=new H,vi=new H,yi=new H,bi=new xr,xi=new xr,Si=new xr,Ci=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ui.subVectors(e,t),r.cross(ui);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ui.subVectors(r,t),di.subVectors(n,t),fi.subVectors(e,t);let a=ui.dot(ui),o=ui.dot(di),s=ui.dot(fi),c=di.dot(di),l=di.dot(fi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,pi)!==null&&pi.x>=0&&pi.y>=0&&pi.x+pi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,pi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,pi.x),s.addScaledVector(a,pi.y),s.addScaledVector(o,pi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return bi.setScalar(0),xi.setScalar(0),Si.setScalar(0),bi.fromBufferAttribute(e,t),xi.fromBufferAttribute(e,n),Si.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(bi,i.x),a.addScaledVector(xi,i.y),a.addScaledVector(Si,i.z),a}static isFrontFacing(e,t,n,r){return ui.subVectors(n,t),di.subVectors(e,t),ui.cross(di).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ui.subVectors(this.c,this.b),di.subVectors(this.a,this.b),ui.cross(di).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;mi.subVectors(r,n),hi.subVectors(i,n),_i.subVectors(e,n);let s=mi.dot(_i),c=hi.dot(_i);if(s<=0&&c<=0)return t.copy(n);vi.subVectors(e,r);let l=mi.dot(vi),u=hi.dot(vi);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(mi,a);yi.subVectors(e,i);let f=mi.dot(yi),p=hi.dot(yi);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(hi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return gi.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(gi,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(mi,a).addScaledVector(hi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wi=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ei.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ei.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ei.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Ei):Ei.fromBufferAttribute(r,t),Ei.applyMatrix4(e.matrixWorld),this.expandByPoint(Ei);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Di.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Di.copy(e.boundingBox)),Di.applyMatrix4(e.matrixWorld),this.union(Di)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ei),Ei.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Pi),Fi.subVectors(this.max,Pi),Oi.subVectors(e.a,Pi),ki.subVectors(e.b,Pi),Ai.subVectors(e.c,Pi),ji.subVectors(ki,Oi),Mi.subVectors(Ai,ki),Ni.subVectors(Oi,Ai);let t=[0,-ji.z,ji.y,0,-Mi.z,Mi.y,0,-Ni.z,Ni.y,ji.z,0,-ji.x,Mi.z,0,-Mi.x,Ni.z,0,-Ni.x,-ji.y,ji.x,0,-Mi.y,Mi.x,0,-Ni.y,Ni.x,0];return!Ri(t,Oi,ki,Ai,Fi)||(t=[1,0,0,0,1,0,0,0,1],!Ri(t,Oi,ki,Ai,Fi))?!1:(Ii.crossVectors(ji,Mi),t=[Ii.x,Ii.y,Ii.z],Ri(t,Oi,ki,Ai,Fi))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ei).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ei).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ti)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ti=[new H,new H,new H,new H,new H,new H,new H,new H],Ei=new H,Di=new wi,Oi=new H,ki=new H,Ai=new H,ji=new H,Mi=new H,Ni=new H,Pi=new H,Fi=new H,Ii=new H,Li=new H;function Ri(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Li.fromArray(e,a);let o=i.x*Math.abs(Li.x)+i.y*Math.abs(Li.y)+i.z*Math.abs(Li.z),s=t.dot(Li),c=n.dot(Li),l=r.dot(Li);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var zi=new H,Bi=new V,Vi=0,Hi=class extends Dn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vi++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=hn,this.updateRanges=[],this.gpuType=nt,this.version=0,this._normalizationScale=e===void 0?void 0:Qn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Bi.fromBufferAttribute(this,t),Bi.applyMatrix3(e),this.setXY(t,Bi.x,Bi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zi.fromBufferAttribute(this,t),zi.applyMatrix3(e),this.setXYZ(t,zi.x,zi.y,zi.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zi.fromBufferAttribute(this,t),zi.applyMatrix4(e),this.setXYZ(t,zi.x,zi.y,zi.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zi.fromBufferAttribute(this,t),zi.applyNormalMatrix(e),this.setXYZ(t,zi.x,zi.y,zi.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zi.fromBufferAttribute(this,t),zi.transformDirection(e),this.setXYZ(t,zi.x,zi.y,zi.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?$n(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?er(e,this.array):Math.round(e*t)}},Ui=class extends Hi{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Wi=class extends Hi{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Gi=class extends Hi{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ki=new wi,qi=new H,Ji=new H,Yi=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Ki.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;qi.subVectors(e,this.center);let t=qi.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(qi,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ji.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(qi.copy(e.center).add(Ji)),this.expandByPoint(qi.copy(e.center).sub(Ji))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Xi=0,Zi=new Er,Qi=new $r,$i=new H,ea=new wi,ta=new wi,na=new H,ra=class e extends Dn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xi++}),this.uuid=Mn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(_n(e)?Wi:Ui)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new ar().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Zi.makeRotationFromQuaternion(e),this.applyMatrix4(Zi),this}rotateX(e){return Zi.makeRotationX(e),this.applyMatrix4(Zi),this}rotateY(e){return Zi.makeRotationY(e),this.applyMatrix4(Zi),this}rotateZ(e){return Zi.makeRotationZ(e),this.applyMatrix4(Zi),this}translate(e,t,n){return Zi.makeTranslation(e,t,n),this.applyMatrix4(Zi),this}scale(e,t,n){return Zi.makeScale(e,t,n),this.applyMatrix4(Zi),this}lookAt(e){return Qi.lookAt(e),Qi.updateMatrix(),this.applyMatrix4(Qi.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($i).negate(),this.translate($i.x,$i.y,$i.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Gi(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&z(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ea.setFromBufferAttribute(n),this.morphTargetsRelative?(na.addVectors(this.boundingBox.min,ea.min),this.boundingBox.expandByPoint(na),na.addVectors(this.boundingBox.max,ea.max),this.boundingBox.expandByPoint(na)):(this.boundingBox.expandByPoint(ea.min),this.boundingBox.expandByPoint(ea.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&B(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(ea.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ta.setFromBufferAttribute(n),this.morphTargetsRelative?(na.addVectors(ea.min,ta.min),ea.expandByPoint(na),na.addVectors(ea.max,ta.max),ea.expandByPoint(na)):(ea.expandByPoint(ta.min),ea.expandByPoint(ta.max))}ea.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)na.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(na));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)na.fromBufferAttribute(a,t),o&&($i.fromBufferAttribute(e,t),na.add($i)),r=Math.max(r,n.distanceToSquared(na))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&B(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){B(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Hi(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let l=new H,u=new H,d=new H,f=new V,p=new V,m=new V,h=new H,g=new H;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new H,b=new H,x=new H,S=new H;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Hi(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)na.fromBufferAttribute(e,t),na.normalize(),e.setXYZ(t,na.x,na.y,na.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Hi(a,r,i)}if(this.index===null)return z(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ia=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=hn,this.updateRanges=[],this.version=0,this.uuid=Mn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=aa(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=aa(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function aa(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=Mn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var oa=new H,sa=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Qn(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)oa.fromBufferAttribute(this,t),oa.applyMatrix4(e),this.setXYZ(t,oa.x,oa.y,oa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)oa.fromBufferAttribute(this,t),oa.applyNormalMatrix(e),this.setXYZ(t,oa.x,oa.y,oa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)oa.fromBufferAttribute(this,t),oa.transformDirection(e),this.setXYZ(t,oa.x,oa.y,oa.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Sn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Hi(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Sn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?$n(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?er(e,this.data.array):Math.round(e*t)}},ca=new H,la=new H,ua=new ar,da=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ca.subVectors(n,t).cross(la.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ca),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ua.getNormalMatrix(e),r=this.coplanarPoint(ca).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},fa=0,pa=class extends Dn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fa++}),this.uuid=Mn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mn,this.stencilZFail=mn,this.stencilZPass=mn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){z(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new da().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new V().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new V().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ma=class extends pa{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ha,ga=new H,_a=new H,va=new H,ya=new V,ba=new V,xa=new Er,Sa=new H,Ca=new H,wa=new H,Ta=new V,Ea=new V,Da=new V,Oa=class extends $r{constructor(e=new ma){if(super(),this.isSprite=!0,this.type=`Sprite`,ha===void 0){ha=new ra;let e=new ia(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);ha.setIndex([0,1,2,0,2,3]),ha.setAttribute(`position`,new sa(e,3,0,!1)),ha.setAttribute(`uv`,new sa(e,2,3,!1))}this.geometry=ha,this.material=e,this.center=new V(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&B(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),_a.setFromMatrixScale(this.matrixWorld),xa.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),va.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&_a.multiplyScalar(-va.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ka(Sa.set(-.5,-.5,0),va,a,_a,r,i),ka(Ca.set(.5,-.5,0),va,a,_a,r,i),ka(wa.set(.5,.5,0),va,a,_a,r,i),Ta.set(0,0),Ea.set(1,0),Da.set(1,1);let o=e.ray.intersectTriangle(Sa,Ca,wa,!1,ga);if(o===null&&(ka(Ca.set(-.5,.5,0),va,a,_a,r,i),Ea.set(0,1),o=e.ray.intersectTriangle(Sa,wa,Ca,!1,ga),o===null))return;let s=e.ray.origin.distanceTo(ga);s<e.near||s>e.far||t.push({distance:s,point:ga.clone(),uv:Ci.getInterpolation(ga,Sa,Ca,wa,Ta,Ea,Da,new V),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ka(e,t,n,r,i,a){ya.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?ba.copy(ya):(ba.x=a*ya.x-i*ya.y,ba.y=i*ya.x+a*ya.y),e.copy(t),e.x+=ba.x,e.y+=ba.y,e.applyMatrix4(xa)}var Aa=new H,ja=new H,Ma=new H,Na=new H,Pa=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Aa)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Aa.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Aa.copy(this.origin).addScaledVector(this.direction,t),Aa.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ja.copy(e).add(t).multiplyScalar(.5),Ma.copy(t).sub(e).normalize(),Na.copy(this.origin).sub(ja);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Ma),o=Na.dot(this.direction),s=-Na.dot(Ma),c=Na.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ja).addScaledVector(Ma,d),f}intersectSphere(e,t){if(e.radius<0)return null;Aa.subVectors(e.center,this.origin);let n=Aa.dot(this.direction),r=Aa.dot(Aa)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Aa)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,ne=O-P*A,re=k-F*A,ie=j-P*N,ae=M-F*N,oe=ie*re-ae*ne,se=ee*ae-te*ie,ce=ne*te-re*ee;if(r){if(oe<0||se<0||ce<0)return null}else if((oe<0||se<0||ce<0)&&(oe>0||se>0||ce>0))return null;let le=oe+se+ce;if(le===0)return null;let ue=I*(oe*D+se*A+ce*N);return(le>0?ue<0:ue>0)?null:this.at(ue/le,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Fa=class extends pa{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ir,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ia=new Er,La=new Pa,Ra=new Yi,za=new H,Ba=new H,Va=new H,Ha=new H,Ua=new H,Wa=new H,Ga=new H,Ka=new H,qa=class extends $r{constructor(e=new ra,t=new Fa){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Wa.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ua.fromBufferAttribute(s,e),a?Wa.addScaledVector(Ua,r):Wa.addScaledVector(Ua.sub(t),r))}t.add(Wa)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ra.copy(n.boundingSphere),Ra.applyMatrix4(i),La.copy(e.ray).recast(e.near),Ra.containsPoint(La.origin)===!1&&(La.intersectSphere(Ra,za)===null||La.origin.distanceToSquared(za)>(e.far-e.near)**2)||(Ia.copy(i).invert(),La.copy(e.ray).applyMatrix4(Ia),(n.boundingBox===null||La.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,La)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Ya(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Ya(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Ya(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Ya(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ja(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Ka.copy(s),Ka.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Ka);return l<n.near||l>n.far?null:{distance:l,point:Ka.clone(),object:e}}function Ya(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Ba),e.getVertexPosition(c,Va),e.getVertexPosition(l,Ha);let u=Ja(e,t,n,r,Ba,Va,Ha,Ga);if(u){let e=new H;Ci.getBarycoord(Ga,Ba,Va,Ha,e),i&&(u.uv=Ci.getInterpolatedAttribute(i,s,c,l,e,new V)),a&&(u.uv1=Ci.getInterpolatedAttribute(a,s,c,l,e,new V)),o&&(u.normal=Ci.getInterpolatedAttribute(o,s,c,l,e,new H),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new H,materialIndex:0};Ci.getNormal(Ba,Va,Ha,t.normal),u.face=t,u.barycoord=e}return u}var Xa=class extends br{constructor(e=null,t=1,n=1,r,i,a,o,s,c=We,l=We,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Za=class extends Hi{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Qa=new Er,$a=new Er,eo=[],to=new wi,no=new Er,ro=new qa,io=new Yi,ao=class extends qa{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Za(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,no)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new wi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qa),to.copy(e.boundingBox).applyMatrix4(Qa),this.boundingBox.union(to)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Yi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qa),io.copy(e.boundingSphere).applyMatrix4(Qa),this.boundingSphere.union(io)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ro.geometry=this.geometry,ro.material=this.material,ro.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),io.copy(this.boundingSphere),io.applyMatrix4(n),e.ray.intersectsSphere(io)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Qa),$a.multiplyMatrices(n,Qa),ro.matrixWorld=$a,ro.raycast(e,eo);for(let e=0,n=eo.length;e<n;e++){let n=eo[e];n.instanceId=i,n.object=this,t.push(n)}eo.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Za(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Xa(new Float32Array(r*this.count),r,this.count,mt,nt));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},oo=new Yi,so=new V(.5,.5),co=new H,lo=class{constructor(e=new da,t=new da,n=new da,r=new da,i=new da,a=new da){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=gn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),oo.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),oo.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(oo)}intersectsSprite(e){return oo.center.set(0,0,0),oo.radius=.7071067811865476+so.distanceTo(e.center),oo.applyMatrix4(e.matrixWorld),this.intersectsSphere(oo)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(co.x=r.normal.x>0?e.max.x:e.min.x,co.y=r.normal.y>0?e.max.y:e.min.y,co.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(co)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},uo=new Er,fo=class e{constructor(){this.coordinateSystem=gn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];uo.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new lo),n[e].setFromProjectionMatrix(uo,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new lo),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},po=class extends pa{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},mo=new H,ho=new H,go=new Er,_o=new Pa,vo=new Yi,yo=new H,bo=new H,xo=class extends $r{constructor(e=new ra,t=new po){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)mo.fromBufferAttribute(t,e-1),ho.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=mo.distanceTo(ho);e.setAttribute(`lineDistance`,new Gi(n,1))}else z(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),vo.copy(n.boundingSphere),vo.applyMatrix4(r),vo.radius+=i,e.ray.intersectsSphere(vo)===!1)return;go.copy(r).invert(),_o.copy(e.ray).applyMatrix4(go);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=So(this,e,_o,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=So(this,e,_o,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=So(this,e,_o,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=So(this,e,_o,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function So(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(mo.fromBufferAttribute(s,i),ho.fromBufferAttribute(s,a),n.distanceSqToSegment(mo,ho,yo,bo)>r)return;yo.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(yo);if(!(c<t.near||c>t.far))return{distance:c,point:bo.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Co=new H,wo=new H,To=class extends xo{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Co.fromBufferAttribute(t,e),wo.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Co.distanceTo(wo);e.setAttribute(`lineDistance`,new Gi(n,1))}else z(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Eo=class extends pa{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Do=new Er,Oo=new Pa,ko=new Yi,Ao=new H,jo=class extends $r{constructor(e=new ra,t=new Eo){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ko.copy(n.boundingSphere),ko.applyMatrix4(r),ko.radius+=i,e.ray.intersectsSphere(ko)===!1)return;Do.copy(r).invert(),Oo.copy(e.ray).applyMatrix4(Do);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Ao.fromBufferAttribute(l,n),Mo(Ao,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Ao.fromBufferAttribute(l,a),Mo(Ao,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Mo(e,t,n,r,i,a,o){let s=Oo.distanceSqToPoint(e);if(s<n){let n=new H;Oo.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var No=class extends br{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Po=class extends br{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Fo=class extends br{constructor(e,t,n=tt,r,i,a,o=We,s=We,c,l=ft,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new gr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Io=class extends Fo{constructor(e,t=tt,n=301,r,i,a=We,o=We,s,c=ft){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Lo=class extends br{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ro=class e extends ra{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Gi(c,3)),this.setAttribute(`normal`,new Gi(l,3)),this.setAttribute(`uv`,new Gi(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},zo=class e extends ra{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new H,l=new V;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new Gi(a,3)),this.setAttribute(`normal`,new Gi(o,3)),this.setAttribute(`uv`,new Gi(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Bo=class e extends ra{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new Gi(u,3)),this.setAttribute(`normal`,new Gi(d,3)),this.setAttribute(`uv`,new Gi(f,2));function _(){let a=new H,_=new H,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new V,m=new H,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Vo=class e extends Bo{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ho=class e extends ra{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new Gi(i,3)),this.setAttribute(`normal`,new Gi(i.slice(),3)),this.setAttribute(`uv`,new Gi(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new H,r=new H,i=new H;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new H;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new H;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new H,t=new H,n=new H,r=new H,o=new V,s=new V,c=new V;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Uo=class e extends Ho{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Wo=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){z(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new V:new H);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new H,r=[],i=[],a=[],o=new H,s=new Er;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new H)}i[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(Nn(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(Nn(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Go=class extends Wo{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new V){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ko=class extends Go{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function qo(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Jo=new H,Yo=new H,Xo=new qo,Zo=new qo,Qo=new qo,$o=class extends Wo{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new H){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Yo.subVectors(r[0],r[1]).add(r[0]),c=Yo);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Jo.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Jo),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Xo.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Zo.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Qo.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Xo.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Zo.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Qo.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Xo.calc(s),Zo.calc(s),Qo.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function es(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function ts(e,t){let n=1-e;return n*n*t}function ns(e,t){return 2*(1-e)*e*t}function rs(e,t){return e*e*t}function is(e,t,n,r){return ts(e,t)+ns(e,n)+rs(e,r)}function as(e,t){let n=1-e;return n*n*n*t}function os(e,t){let n=1-e;return 3*n*n*e*t}function ss(e,t){return 3*(1-e)*e*e*t}function cs(e,t){return e*e*e*t}function ls(e,t,n,r,i){return as(e,t)+os(e,n)+ss(e,r)+cs(e,i)}var us=class extends Wo{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ls(e,r.x,i.x,a.x,o.x),ls(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ds=class extends Wo{constructor(e=new H,t=new H,n=new H,r=new H){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ls(e,r.x,i.x,a.x,o.x),ls(e,r.y,i.y,a.y,o.y),ls(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},fs=class extends Wo{constructor(e=new V,t=new V){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ps=class extends Wo{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new H){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ms=class extends Wo{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(is(e,r.x,i.x,a.x),is(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hs=class extends Wo{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(is(e,r.x,i.x,a.x),is(e,r.y,i.y,a.y),is(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},gs=class extends Wo{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new V){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(es(o,s.x,c.x,l.x,u.x),es(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this}},_s=Object.freeze({__proto__:null,ArcCurve:Ko,CatmullRomCurve3:$o,CubicBezierCurve:us,CubicBezierCurve3:ds,EllipseCurve:Go,LineCurve:fs,LineCurve3:ps,QuadraticBezierCurve:ms,QuadraticBezierCurve3:hs,SplineCurve:gs}),vs=class extends Wo{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new _s[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new _s[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},ys=class extends vs{constructor(e){super(),this.type=`Path`,this.currentPoint=new V,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new fs(this.currentPoint.clone(),new V(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new ms(this.currentPoint.clone(),new V(e,t),new V(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new us(this.currentPoint.clone(),new V(e,t),new V(n,r),new V(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new gs([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Go(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},bs=class extends ys{constructor(e){super(e),this.uuid=Mn(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ys().fromJSON(n))}return this}};function xs(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Ss(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=ks(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return ws(a,o,n,s,c,l,0),o}function Ss(e,t,n,r,i){let a;if(i===$s(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Xs(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Xs(i/r|0,e[i],e[i+1],a);return a&&Hs(a,a.next)&&(Zs(a),a=a.next),a}function Cs(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Hs(n,n.next)||Vs(n.prev,n,n.next)===0)){if(Zs(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function ws(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Ps(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?Es(e,r,i,a):Ts(e))t.push(c.i,e.i,l.i),Zs(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Ds(Cs(e),t),ws(e,t,n,r,i,a,2)):o===2&&Os(e,t,n,r,i,a):ws(Cs(e),t,n,r,i,a,1);break}}}function Ts(e){let t=e.prev,n=e,r=e.next;if(Vs(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&zs(i,s,a,c,o,l,m.x,m.y)&&Vs(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Es(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Vs(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=Is(p,m,t,n,r),v=Is(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&zs(s,u,c,d,l,f,y.x,y.y)&&Vs(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&zs(s,u,c,d,l,f,b.x,b.y)&&Vs(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&zs(s,u,c,d,l,f,y.x,y.y)&&Vs(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&zs(s,u,c,d,l,f,b.x,b.y)&&Vs(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Ds(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Hs(r,i)&&Us(r,n,n.next,i)&&qs(r,i)&&qs(i,r)&&(t.push(r.i,n.i,i.i),Zs(n),Zs(n.next),n=e=i),n=n.next}while(n!==e);return Cs(n)}function Os(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Bs(o,e)){let s=Ys(o,e);o=Cs(o,o.next),s=Cs(s,s.next),ws(o,t,n,r,i,a,0),ws(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function ks(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Ss(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Ls(o))}i.sort(As);for(let e=0;e<i.length;e++)n=js(i[e],n);return n}function As(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function js(e,t){let n=Ms(e,t);if(!n)return t;let r=Ys(n,e);return Cs(r,r.next),Cs(n,n.next)}function Ms(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Hs(e,n))return n;do{if(Hs(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&Rs(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);qs(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Ns(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Ns(e,t){return Vs(e.prev,e,t.prev)<0&&Vs(t.next,e,e.next)<0}function Ps(e,t,n,r){let i=e;do i.z===0&&(i.z=Is(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Fs(i)}function Fs(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function Is(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function Ls(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Rs(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function zs(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&Rs(e,t,n,r,i,a,o,s)}function Bs(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Ks(e,t)&&(qs(e,t)&&qs(t,e)&&Js(e,t)&&(Vs(e.prev,e,t.prev)||Vs(e,t.prev,t))||Hs(e,t)&&Vs(e.prev,e,e.next)>0&&Vs(t.prev,t,t.next)>0)}function Vs(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Hs(e,t){return e.x===t.x&&e.y===t.y}function Us(e,t,n,r){let i=Gs(Vs(e,t,n)),a=Gs(Vs(e,t,r)),o=Gs(Vs(n,r,e)),s=Gs(Vs(n,r,t));return!!(i!==a&&o!==s||i===0&&Ws(e,n,t)||a===0&&Ws(e,r,t)||o===0&&Ws(n,e,r)||s===0&&Ws(n,t,r))}function Ws(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Gs(e){return e>0?1:e<0?-1:0}function Ks(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Us(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function qs(e,t){return Vs(e.prev,e,e.next)<0?Vs(e,t,e.next)>=0&&Vs(e,e.prev,t)>=0:Vs(e,t,e.prev)<0||Vs(e,e.next,t)<0}function Js(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function Ys(e,t){let n=Qs(e.i,e.x,e.y),r=Qs(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Xs(e,t,n,r){let i=Qs(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Zs(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Qs(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function $s(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var ec=class{static triangulate(e,t,n=2){return xs(e,t,n)}},tc=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];nc(e),rc(n,e);let a=e.length;t.forEach(nc);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,rc(n,t[e]);let o=ec.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function nc(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function rc(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var ic=class e extends ra{constructor(e=new bs([new V(.5,.5),new V(-.5,.5),new V(-.5,-.5),new V(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new Gi(r,3)),this.setAttribute(`uv`,new Gi(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?ac:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new H,b=new H,x=new H}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!tc.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];tc.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||B(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new V(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new V(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let F;if(p===0)F=tc.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ie(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);ie(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}F=tc.triangulateShape(e,t)}let I=F.length,ee=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],ee):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ie(x.x,x.y,x.z)):ie(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],ee):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ie(x.x,x.y,x.z)):ie(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ie(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?ie(i.x,i.y+g[s-1].y,g[s-1].x+n):ie(i.x,i.y,c+n)}}}te(),ne();function te(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<I;e++){let n=F[e];ae(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<I;e++){let n=F[e];ae(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<I;e++){let t=F[e];ae(t[2],t[1],t[0])}for(let e=0;e<I;e++){let t=F[e];ae(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ne(){let e=r.length/3,t=0;re(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];re(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function re(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ie(e,t,n){a.push(e),a.push(t),a.push(n)}function ae(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ce(o[0]),ce(o[1]),ce(o[2])}function oe(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ce(s[0]),ce(s[1]),ce(s[3]),ce(s[1]),ce(s[2]),ce(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ce(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return oc(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new _s[i.type]().fromJSON(i)),new e(r,t.options)}},ac={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new V(a,o),new V(s,c),new V(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new V(o,1-c),new V(l,1-d),new V(f,1-m),new V(h,1-_)]:[new V(s,1-c),new V(u,1-d),new V(p,1-m),new V(g,1-_)]}};function oc(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var sc=class e extends ra{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Gi(p,3)),this.setAttribute(`normal`,new Gi(m,3)),this.setAttribute(`uv`,new Gi(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},cc=class e extends ra{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Gi(p,3)),this.setAttribute(`normal`,new Gi(m,3)),this.setAttribute(`uv`,new Gi(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},lc=class e extends ra{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new H,f=new H,p=new H;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new Gi(c,3)),this.setAttribute(`normal`,new Gi(l,3)),this.setAttribute(`uv`,new Gi(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function uc(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(fc(i))i.isRenderTargetTexture?(z(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(fc(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function dc(e){let t={};for(let n=0;n<e.length;n++){let r=uc(e[n]);for(let e in r)t[e]=r[e]}return t}function fc(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function pc(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function mc(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ur.workingColorSpace}var hc={clone:uc,merge:dc},gc=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_c=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vc=class extends pa{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gc,this.fragmentShader=_c,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=uc(e.uniforms),this.uniformsGroups=pc(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new xr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new ar().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Er().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},yc=class extends vc{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},bc=class extends pa{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ir,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},xc=class extends pa{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type=`MeshPhongMaterial`,this.color=new U(0xffffff),this.specular=new U(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ir,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Sc=class extends pa{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ir,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Cc=class extends pa{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ln,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},wc=class extends pa{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Tc(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Ec(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Dc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Oc=class extends Dc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:on,endingEnd:on}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case sn:i=e,o=2*t-n;break;case cn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case sn:a=e,s=2*n-t;break;case cn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},kc=class extends Dc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Ac=class extends Dc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},jc=class extends Dc{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Pc(n,t,g,y,r);i[p]=Mc(x,o,_,b,m)}return i}};function Mc(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Nc(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Pc(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Mc(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Nc(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Fc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Tc(t,this.TimeBufferType),this.values=Tc(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Tc(e.times,Array),values:Tc(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Ec(e.settings)&&(n.settings={inTangents:Tc(e.settings.inTangents,Array),outTangents:Tc(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new kc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Oc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new jc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case tn:t=this.InterpolantFactoryMethodDiscrete;break;case nn:t=this.InterpolantFactoryMethodLinear;break;case rn:t=this.InterpolantFactoryMethodSmooth;break;case an:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return z(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return tn;case this.InterpolantFactoryMethodLinear:return nn;case this.InterpolantFactoryMethodSmooth:return rn;case this.InterpolantFactoryMethodBezier:return an}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Ec(this.settings)&&(Ic(this.settings.inTangents,e),Ic(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Ec(this.settings)&&(Lc(this.settings.inTangents,e),Lc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(B(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(B(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){B(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){B(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&vn(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){B(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===rn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Ec(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Ic(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Lc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Fc.prototype.ValueTypeName=``,Fc.prototype.TimeBufferType=Float32Array,Fc.prototype.ValueBufferType=Float32Array,Fc.prototype.DefaultInterpolation=nn;var Rc=class extends Fc{constructor(e,t,n){super(e,t,n)}};Rc.prototype.ValueTypeName=`bool`,Rc.prototype.ValueBufferType=Array,Rc.prototype.DefaultInterpolation=tn,Rc.prototype.InterpolantFactoryMethodLinear=void 0,Rc.prototype.InterpolantFactoryMethodSmooth=void 0;var zc=class extends Fc{constructor(e,t,n,r){super(e,t,n,r)}};zc.prototype.ValueTypeName=`color`;var Bc=class extends Fc{constructor(e,t,n,r){super(e,t,n,r)}};Bc.prototype.ValueTypeName=`number`;var Vc=class extends Dc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)nr.slerpFlat(i,0,a,c-o,a,c,s);return i}},Hc=class extends Fc{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Vc(this.times,this.values,this.getValueSize(),e)}};Hc.prototype.ValueTypeName=`quaternion`,Hc.prototype.InterpolantFactoryMethodSmooth=void 0;var Uc=class extends Fc{constructor(e,t,n){super(e,t,n)}};Uc.prototype.ValueTypeName=`string`,Uc.prototype.ValueBufferType=Array,Uc.prototype.DefaultInterpolation=tn,Uc.prototype.InterpolantFactoryMethodLinear=void 0,Uc.prototype.InterpolantFactoryMethodSmooth=void 0;var Wc=class extends Fc{constructor(e,t,n,r){super(e,t,n,r)}};Wc.prototype.ValueTypeName=`vector`;var Gc={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(Kc(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!Kc(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function Kc(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var qc=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},Jc=class{constructor(e){this.manager=e===void 0?qc:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Jc.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var Yc=new WeakMap,Xc=class extends Jc{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=Gc.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=Yc.get(a);e===void 0&&(e=[],Yc.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=yn(`img`);function s(){l(),t&&t(this);let n=Yc.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}Yc.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),Gc.remove(`image:${e}`);let n=Yc.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}Yc.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Gc.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},Zc=class extends Jc{constructor(e){super(e)}load(e,t,n,r){let i=new br,a=new Xc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},Qc=class extends $r{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},$c=class extends Qc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy($r.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},el=new Er,tl=new H,nl=new H,rl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new V(512,512),this.mapType=Xe,this.map=null,this.mapPass=null,this.matrix=new Er,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new lo,this._frameExtents=new V(1,1),this._viewportCount=1,this._viewports=[new xr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;tl.setFromMatrixPosition(e.matrixWorld),t.position.copy(tl),nl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(nl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){el.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(el,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(el)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},il=new H,al=new nr,ol=new H,sl=class extends $r{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Er,this.projectionMatrix=new Er,this.projectionMatrixInverse=new Er,this.coordinateSystem=gn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(il,al,ol),ol.x===1&&ol.y===1&&ol.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(il,al,ol.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(il,al,ol),ol.x===1&&ol.y===1&&ol.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(il,al,ol.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},cl=new H,ll=new V,ul=new V,dl=class extends sl{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=jn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(An*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return jn*2*Math.atan(Math.tan(An*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){cl.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(cl.x,cl.y).multiplyScalar(-e/cl.z),cl.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(cl.x,cl.y).multiplyScalar(-e/cl.z)}getViewSize(e,t){return this.getViewBounds(e,ll,ul),t.subVectors(ul,ll)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(An*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},fl=class extends rl{constructor(){super(new dl(90,1,.5,500)),this.isPointLightShadow=!0}},pl=class extends Qc{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new fl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ml=class extends sl{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},hl=class extends rl{constructor(){super(new ml(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},gl=class extends Qc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy($r.DEFAULT_UP),this.updateMatrix(),this.target=new $r,this.shadow=new hl}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},_l=-90,vl=1,yl=class extends $r{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new dl(_l,vl,e,t);r.layers=this.layers,this.add(r);let i=new dl(_l,vl,e,t);i.layers=this.layers,this.add(i);let a=new dl(_l,vl,e,t);a.layers=this.layers,this.add(a);let o=new dl(_l,vl,e,t);o.layers=this.layers,this.add(o);let s=new dl(_l,vl,e,t);s.layers=this.layers,this.add(s);let c=new dl(_l,vl,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},bl=class extends dl{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},xl=`\\[\\]\\.:\\/`,Sl=RegExp(`[\\[\\]\\.:\\/]`,`g`),Cl=`[^\\[\\]\\.:\\/]`,wl=`[^`+xl.replace(`\\.`,``)+`]`,Tl=`((?:WC+[\\/:])*)`.replace(`WC`,Cl),El=`(WCOD+)?`.replace(`WCOD`,wl),Dl=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Cl),Ol=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Cl),kl=RegExp(`^`+Tl+El+Dl+Ol+`$`),Al=[`material`,`materials`,`bones`,`map`],jl=class{constructor(e,t,n){let r=n||Ml.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ml=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Sl,``)}static parseTrackName(e){let t=kl.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Al.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){z(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){B(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){B(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){B(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){B(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){B(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){B(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ml.Composite=jl,Ml.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ml.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ml.prototype.GetterByBindingType=[Ml.prototype._getValue_direct,Ml.prototype._getValue_array,Ml.prototype._getValue_arrayElement,Ml.prototype._getValue_toArray],Ml.prototype.SetterByBindingTypeAndVersioning=[[Ml.prototype._setValue_direct,Ml.prototype._setValue_direct_setNeedsUpdate,Ml.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ml.prototype._setValue_array,Ml.prototype._setValue_array_setNeedsUpdate,Ml.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ml.prototype._setValue_arrayElement,Ml.prototype._setValue_arrayElement_setNeedsUpdate,Ml.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ml.prototype._setValue_fromArray,Ml.prototype._setValue_fromArray_setNeedsUpdate,Ml.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Nl(e,t,n,r){let i=Pl(r);switch(n){case lt:return e*t;case mt:case ht:return e*t/i.components*i.byteLength;case gt:case _t:return e*t*2/i.components*i.byteLength;case ut:return e*t*3/i.components*i.byteLength;case dt:case vt:return e*t*4/i.components*i.byteLength;case yt:case bt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case xt:case St:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case wt:case Et:return Math.max(e,16)*Math.max(t,8)/4;case Ct:case Tt:return Math.max(e,8)*Math.max(t,8)/2;case Dt:case Ot:case At:case jt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case kt:case Mt:case Nt:case Pt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ft:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case It:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Lt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Rt:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case zt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Bt:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Vt:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Ht:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ut:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Wt:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Gt:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Kt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case qt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Jt:case Yt:case Xt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Zt:case Qt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case $t:case en:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Pl(e){switch(e){case Xe:case Ze:return{byteLength:1,components:1};case $e:case Qe:case rt:return{byteLength:2,components:1};case it:case at:return{byteLength:2,components:4};case tt:case et:case nt:return{byteLength:4,components:1};case st:case ct:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?z(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Fl(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Il(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Ll={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},W={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new ar},alphaMap:{value:null},alphaMapTransform:{value:new ar},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ar}},envmap:{envMap:{value:null},envMapRotation:{value:new ar},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ar}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ar}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ar},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ar},normalScale:{value:new V(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ar},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ar}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ar}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ar}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ar},alphaTest:{value:0},uvTransform:{value:new ar}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new V(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ar},alphaMap:{value:null},alphaMapTransform:{value:new ar},alphaTest:{value:0}}},Rl={basic:{uniforms:dc([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:Ll.meshbasic_vert,fragmentShader:Ll.meshbasic_frag},lambert:{uniforms:dc([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:Ll.meshlambert_vert,fragmentShader:Ll.meshlambert_frag},phong:{uniforms:dc([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ll.meshphong_vert,fragmentShader:Ll.meshphong_frag},standard:{uniforms:dc([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ll.meshphysical_vert,fragmentShader:Ll.meshphysical_frag},toon:{uniforms:dc([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new U(0)}}]),vertexShader:Ll.meshtoon_vert,fragmentShader:Ll.meshtoon_frag},matcap:{uniforms:dc([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:Ll.meshmatcap_vert,fragmentShader:Ll.meshmatcap_frag},points:{uniforms:dc([W.points,W.fog]),vertexShader:Ll.points_vert,fragmentShader:Ll.points_frag},dashed:{uniforms:dc([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ll.linedashed_vert,fragmentShader:Ll.linedashed_frag},depth:{uniforms:dc([W.common,W.displacementmap]),vertexShader:Ll.depth_vert,fragmentShader:Ll.depth_frag},normal:{uniforms:dc([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:Ll.meshnormal_vert,fragmentShader:Ll.meshnormal_frag},sprite:{uniforms:dc([W.sprite,W.fog]),vertexShader:Ll.sprite_vert,fragmentShader:Ll.sprite_frag},background:{uniforms:{uvTransform:{value:new ar},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ll.background_vert,fragmentShader:Ll.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ar}},vertexShader:Ll.backgroundCube_vert,fragmentShader:Ll.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ll.cube_vert,fragmentShader:Ll.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ll.equirect_vert,fragmentShader:Ll.equirect_frag},distance:{uniforms:dc([W.common,W.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ll.distance_vert,fragmentShader:Ll.distance_frag},shadow:{uniforms:dc([W.lights,W.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:Ll.shadow_vert,fragmentShader:Ll.shadow_frag}};Rl.physical={uniforms:dc([Rl.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ar},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ar},clearcoatNormalScale:{value:new V(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ar},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ar},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ar},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ar},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ar},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ar},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ar},transmissionSamplerSize:{value:new V},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ar},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ar},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ar},anisotropyVector:{value:new V},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ar}}]),vertexShader:Ll.meshphysical_vert,fragmentShader:Ll.meshphysical_frag};var zl={r:0,b:0,g:0},Bl=new Er,Vl=new ar;Vl.set(-1,0,0,0,1,0,0,0,1);function Hl(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new qa(new Ro(1,1,1),new vc({name:`BackgroundCubeMaterial`,uniforms:uc(Rl.backgroundCube.uniforms),vertexShader:Rl.backgroundCube.vertexShader,fragmentShader:Rl.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Bl.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Vl),l.material.toneMapped=ur.getTransfer(i.colorSpace)!==pn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new qa(new sc(2,2),new vc({name:`BackgroundMaterial`,uniforms:uc(Rl.background.uniforms),vertexShader:Rl.background.vertexShader,fragmentShader:Rl.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=ur.getTransfer(i.colorSpace)!==pn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(zl,mc(e)),n.buffers.color.setClear(zl.r,zl.g,zl.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Ul(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Wl(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Gl(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(z(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&z(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&z(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Kl(e){let t=this,n=null,r=0,i=!1,a=!1,o=new da,s=new ar,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var ql=class extends Cr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new No(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ro(5,5,5),i=new vc({name:`CubemapFromEquirect`,uniforms:uc(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new qa(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=qe),new yl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Jl=256,Yl=3,Xl=20,Zl=256,Ql=16,$l=3,eu=new H,tu=new U,nu=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new yl(1,10,null),this._boxMesh=new qa(new Ro(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=eu}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(tu));let h=new yl(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=lu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=cu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Jl,Xn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Jl:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ru(e,!1,!1),n=Math.log2(e)-Yl;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ru(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=lu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=cu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=au(),this._integrationMaterial=ou());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Ql);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-$l)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Zl*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=su());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function ru(e,t,n){return new ql(e,{minFilter:Ye,generateMipmaps:t,type:rt,colorSpace:dn,depthBuffer:n})}function iu(e,t,n){return new vc({name:e,uniforms:t,vertexShader:Ll.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function au(){return iu(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Zl}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ou(){return iu(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ql}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function su(){return iu(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Xl}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function cu(){return iu(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function lu(){return iu(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function uu(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new ql(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new nu(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new nu(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function du(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&wn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function fu(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Wi:Ui)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function pu(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function mu(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:B(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function hu(e,t,n){let r=new WeakMap,i=new xr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new wr(h,p,m,u);g.type=nt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new V(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function gu(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var _u={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function vu(e,t,n,r,i,a){let o=new Cr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ra;u.setAttribute(`position`,new Gi([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Gi([0,2,0,0,2,0],2));let d=new yc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new qa(u,d),p=new ml(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Cr(t,n,{type:rt,depthBuffer:!1,stencilBuffer:!1}),c=new Cr(t,n,{type:rt,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Fo(t,n),a===!0&&(l.format=pt,l.type=ot)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},ur.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=_u[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var yu=new br,bu=new Fo(1,1),xu=new Io(1),Su=new wr,Cu=new Tr,wu=new No,Tu=[],Eu=[],Du=new Float32Array(16),Ou=new Float32Array(9),ku=new Float32Array(4);function Au(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Tu[i];if(a===void 0&&(a=new Float32Array(i),Tu[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ju(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Mu(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Nu(e,t){let n=Eu[t];n===void 0&&(n=new Int32Array(t),Eu[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Pu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Fu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ju(n,t))return;e.uniform2fv(this.addr,t),Mu(n,t)}}function Iu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ju(n,t))return;e.uniform3fv(this.addr,t),Mu(n,t)}}function Lu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ju(n,t))return;e.uniform4fv(this.addr,t),Mu(n,t)}}function Ru(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ju(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Mu(n,t)}else{if(ju(n,r))return;ku.set(r),e.uniformMatrix2fv(this.addr,!1,ku),Mu(n,r)}}function zu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ju(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Mu(n,t)}else{if(ju(n,r))return;Ou.set(r),e.uniformMatrix3fv(this.addr,!1,Ou),Mu(n,r)}}function Bu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ju(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Mu(n,t)}else{if(ju(n,r))return;Du.set(r),e.uniformMatrix4fv(this.addr,!1,Du),Mu(n,r)}}function Vu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Hu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ju(n,t))return;e.uniform2iv(this.addr,t),Mu(n,t)}}function Uu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ju(n,t))return;e.uniform3iv(this.addr,t),Mu(n,t)}}function Wu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ju(n,t))return;e.uniform4iv(this.addr,t),Mu(n,t)}}function Gu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ku(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ju(n,t))return;e.uniform2uiv(this.addr,t),Mu(n,t)}}function qu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ju(n,t))return;e.uniform3uiv(this.addr,t),Mu(n,t)}}function Ju(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ju(n,t))return;e.uniform4uiv(this.addr,t),Mu(n,t)}}function Yu(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Xu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Yu(bu):yu,n.setTexture2D(t||a,i)}function Zu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Cu,i)}function Qu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Yu(xu):wu,n.setTextureCube(t||a,i)}function $u(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Su,i)}function ed(e){switch(e){case 5126:return Pu;case 35664:return Fu;case 35665:return Iu;case 35666:return Lu;case 35674:return Ru;case 35675:return zu;case 35676:return Bu;case 5124:case 35670:return Vu;case 35667:case 35671:return Hu;case 35668:case 35672:return Uu;case 35669:case 35673:return Wu;case 5125:return Gu;case 36294:return Ku;case 36295:return qu;case 36296:return Ju;case 35678:case 36198:case 36298:case 36306:case 35682:return Xu;case 35679:case 36299:case 36307:return Zu;case 35680:case 36300:case 36308:case 36293:return Qu;case 36289:case 36303:case 36311:case 36292:return $u}}function td(e,t){e.uniform1fv(this.addr,t)}function nd(e,t){let n=Au(t,this.size,2);e.uniform2fv(this.addr,n)}function rd(e,t){let n=Au(t,this.size,3);e.uniform3fv(this.addr,n)}function id(e,t){let n=Au(t,this.size,4);e.uniform4fv(this.addr,n)}function ad(e,t){let n=Au(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function od(e,t){let n=Au(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function sd(e,t){let n=Au(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function cd(e,t){e.uniform1iv(this.addr,t)}function ld(e,t){e.uniform2iv(this.addr,t)}function ud(e,t){e.uniform3iv(this.addr,t)}function dd(e,t){e.uniform4iv(this.addr,t)}function fd(e,t){e.uniform1uiv(this.addr,t)}function pd(e,t){e.uniform2uiv(this.addr,t)}function md(e,t){e.uniform3uiv(this.addr,t)}function hd(e,t){e.uniform4uiv(this.addr,t)}function gd(e,t,n){let r=this.cache,i=t.length,a=Nu(n,i);ju(r,a)||(e.uniform1iv(this.addr,a),Mu(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Yu(bu):yu;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function _d(e,t,n){let r=this.cache,i=t.length,a=Nu(n,i);ju(r,a)||(e.uniform1iv(this.addr,a),Mu(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Cu,a[e])}function vd(e,t,n){let r=this.cache,i=t.length,a=Nu(n,i);ju(r,a)||(e.uniform1iv(this.addr,a),Mu(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Yu(xu):wu;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function yd(e,t,n){let r=this.cache,i=t.length,a=Nu(n,i);ju(r,a)||(e.uniform1iv(this.addr,a),Mu(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Su,a[e])}function bd(e){switch(e){case 5126:return td;case 35664:return nd;case 35665:return rd;case 35666:return id;case 35674:return ad;case 35675:return od;case 35676:return sd;case 5124:case 35670:return cd;case 35667:case 35671:return ld;case 35668:case 35672:return ud;case 35669:case 35673:return dd;case 5125:return fd;case 36294:return pd;case 36295:return md;case 36296:return hd;case 35678:case 36198:case 36298:case 36306:case 35682:return gd;case 35679:case 36299:case 36307:return _d;case 35680:case 36300:case 36308:case 36293:return vd;case 36289:case 36303:case 36311:case 36292:return yd}}var xd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ed(t.type)}},Sd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=bd(t.type)}},Cd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},wd=/(\w+)(\])?(\[|\.)?/g;function Td(e,t){e.seq.push(t),e.map[t.id]=t}function Ed(e,t,n){let r=e.name,i=r.length;for(wd.lastIndex=0;;){let a=wd.exec(r),o=wd.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Td(n,l===void 0?new xd(s,e,t):new Sd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Cd(s),Td(n,e)),n=e}}}var Dd=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Ed(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Od(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var kd=37297,Ad=0;function jd(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Md=new ar;function Nd(e){ur._getMatrix(Md,ur.workingColorSpace,e);let t=`mat3( ${Md.elements.map(e=>e.toFixed(4))} )`;switch(ur.getTransfer(e)){case fn:return[t,`LinearTransferOETF`];case pn:return[t,`sRGBTransferOETF`];default:return z(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Pd(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+jd(e.getShaderSource(t),r)}return i}function Fd(e,t){let n=Nd(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Id={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Ld(e,t){let n=Id[t];return n===void 0?(z(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Rd=new H;function zd(){return ur.getLuminanceCoefficients(Rd),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Rd.x.toFixed(4)}, ${Rd.y.toFixed(4)}, ${Rd.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Bd(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Ud).join(`
`)}function Vd(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Hd(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Ud(e){return e!==``}function Wd(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Gd(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Kd=/^[ \t]*#include +<([\w\d./]+)>/gm;function qd(e){return e.replace(Kd,Jd)}function Jd(e,t){let n=Ll[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return qd(n)}var Yd=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Xd(e){return e.replace(Yd,Zd)}function Zd(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Qd(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var $d={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function ef(e){return $d[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var tf={302:`ENVMAP_MODE_REFRACTION`};function nf(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:tf[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var rf={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function af(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:rf[e.combine]||`ENVMAP_BLENDING_NONE`}function of(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=ef(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=nf(n),d=af(n),f=Bd(n),p=Vd(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Ud).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Ud).join(`
`),g.length>0&&(g+=`
`)):(h=[Qd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Ud).join(`
`),g=[Qd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Ll.tonemapping_pars_fragment,n.toneMapping===0?``:Ld(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Ll.colorspace_pars_fragment,Fd(`linearToOutputTexel`,n.outputColorSpace),zd(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Ud).join(`
`)),o=qd(o),o=Wd(o,n),o=Gd(o,n),s=qd(s),s=Wd(s,n),s=Gd(s,n),o=Xd(o),s=Xd(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Od(i,i.VERTEX_SHADER,v),x=Od(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Pd(i,b,`vertex`),n=Pd(i,x,`fragment`);B(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):z(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Dd(i,m),w=Hd(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,kd)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ad++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var sf=0,cf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new lf(e),t.set(e,n)),n}},lf=class{constructor(e){this.id=sf++,this.code=e,this.usedTimes=0}};function uf(e){return e===1030||e===37490||e===36285}function df(e,t,n,r,i,a){let o=new Lr,s=new cf,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&z(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Rl[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,ee=I&&b.isPMREMTexture===!0,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,ie=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=le&&!!i.anisotropyMap,ve=ue&&!!i.clearcoatMap,ye=ue&&!!i.clearcoatNormalMap,be=ue&&!!i.clearcoatRoughnessMap,xe=de&&!!i.diffuseRoughnessMap,L=me&&!!i.iridescenceMap,Se=me&&!!i.iridescenceThicknessMap,Ce=he&&!!i.sheenColorMap,we=he&&!!i.sheenRoughnessMap,R=!!i.specularMap,Te=!!i.specularColorMap,Ee=!!i.specularIntensityMap,De=ge&&!!i.transmissionMap,Oe=ge&&!!i.thicknessMap,ke=!!i.gradientMap,Ae=!!i.alphaMap,je=i.alphaTest>0,Me=!!i.alphaHash,Ne=!!i.extensions,Pe=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Pe=e.toneMapping);let Fe=ee?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ie={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:ur.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:ee,envMapMaxLod:ee?Fe.length-1:null,envMapSize:ee?Fe[0].width:null,aoMap:te,lightMap:ne,bumpMap:re,normalMap:ie,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,packedNormalMap:ie&&i.normalMapType===0&&uf(i.normalMap.format),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:_e,clearcoat:ue,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:de,diffuseRoughnessMap:xe,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:L,iridescenceThicknessMap:Se,sheen:he,sheenColorMap:Ce,sheenRoughnessMap:we,specularMap:R,specularColorMap:Te,specularIntensityMap:Ee,transmission:ge,transmissionMap:De,thicknessMap:Oe,gradientMap:ke,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ae,alphaTest:je,alphaHash:Me,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:te&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:ie&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:L&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Se&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ce&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:we&&p(i.sheenRoughnessMap.channel),specularMapUv:R&&p(i.specularMap.channel),specularColorMapUv:Te&&p(i.specularColorMap.channel),specularIntensityMapUv:Ee&&p(i.specularIntensityMap.channel),transmissionMapUv:De&&p(i.transmissionMap.channel),thicknessMapUv:Oe&&p(i.thicknessMap.channel),alphaMapUv:Ae&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ie||le),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Ae),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Pe,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&ur.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&ur.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ne&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ne&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ie.vertexUv1s=c.has(1),Ie.vertexUv2s=c.has(2),Ie.vertexUv3s=c.has(3),c.clear(),Ie}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Rl[t];n=hc.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new of(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function ff(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function pf(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function mf(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function hf(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||pf),r.length>1&&r.sort(t||mf),i.length>1&&i.sort(t||mf)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function gf(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new hf,e.set(t,[i])):n>=r.length?(i=new hf,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function _f(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new U};break;case`SpotLight`:n={position:new H,direction:new H,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}function vf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var yf=0;function bf(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function xf(e){let t=new _f,n=vf(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new H);let i=new H,a=new Er,o=new Er;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(bf);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=yf++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Sf(e){let t=new xf(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Cf(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Sf(e),t.set(n,[a])):r>=i.length?(a=new Sf(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var wf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Tf=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ef=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],Df=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],Of=new Er,kf=new H,Af=new H;function jf(e,t,n){let r=new lo,i=new V,a=new V,o=new xr,s=new Cc,c=new wc,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new vc({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new V},radius:{value:4}},vertexShader:wf,fragmentShader:Tf}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ra;m.setAttribute(`position`,new Hi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new qa(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(z(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){z(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){z(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Cr(i.x,i.y,{format:gt,type:rt,minFilter:qe,magFilter:qe,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Fo(i.x,i.y,nt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ft,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=We,d.map.depthTexture.magFilter=We}else l.isPointLight?(d.map=new ql(i.x),d.map.depthTexture=new Io(i.x,tt)):(d.map=new Cr(i.x,i.y),d.map.depthTexture=new Fo(i.x,i.y,tt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ft,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=qe,d.map.depthTexture.magFilter=qe):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=We,d.map.depthTexture.magFilter=We);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),kf.setFromMatrixPosition(l.matrixWorld),e.position.copy(kf),Af.copy(e.position),Af.add(Ef[t]),e.up.copy(Df[t]),e.lookAt(Af),e.updateMatrixWorld(),n.makeTranslation(-kf.x,-kf.y,-kf.z),Of.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Of,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Cr(i.x,i.y,{format:gt,type:rt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Mf(e,t){function n(){let t=!1,n=new xr,r=null,i=new xr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=En[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new U(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new xr().fromArray(te),ie=new xr().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),se(e.DEPTH_TEST),o.setFunc(3),ge(!1),_e(1),se(e.CULL_FACE),me(0);function se(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ce(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function le(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function ue(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function de(t){return h!==t&&(e.useProgram(t),h=t,!0)}let fe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};fe[103]=e.MIN,fe[104]=e.MAX;let pe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function me(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ce(e.BLEND),g=!1);else if(g===!1&&(se(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:B(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:B(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:B(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:B(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(fe[n],fe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(pe[r],pe[i],pe[o],pe[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function he(t,n){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ge(r),t.blending===1&&t.transparent===!1?me(0):me(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ye(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)}function ge(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function _e(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ve(t){t!==k&&(N&&e.lineWidth(t),k=t)}function ye(t,n,r){t?(se(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ce(e.POLYGON_OFFSET_FILL)}function be(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)}function xe(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function L(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)}function Se(){let t=ee[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ce(){try{e.compressedTexImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}}function we(){try{e.compressedTexImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}}function R(){try{e.texSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}}function Te(){try{e.texSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}}function Ee(){try{e.compressedTexSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}}function De(){try{e.compressedTexSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}}function Oe(){try{e.texStorage2D(...arguments)}catch(e){B(`WebGLState:`,e)}}function ke(){try{e.texStorage3D(...arguments)}catch(e){B(`WebGLState:`,e)}}function Ae(){try{e.texImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}}function je(){try{e.texImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}}function Me(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ne(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Pe(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))}function Fe(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))}function Ie(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Le(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Re(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,ee={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new U(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:se,disable:ce,bindFramebuffer:le,drawBuffers:ue,useProgram:de,setBlending:me,setMaterial:he,setFlipSided:ge,setCullFace:_e,setLineWidth:ve,setPolygonOffset:ye,setScissorTest:be,activeTexture:xe,bindTexture:L,unbindTexture:Se,compressedTexImage2D:Ce,compressedTexImage3D:we,texImage2D:Ae,texImage3D:je,pixelStorei:Ne,getParameter:Me,updateUBOMapping:Ie,uniformBlockBinding:Le,texStorage2D:Oe,texStorage3D:ke,texSubImage2D:R,texSubImage3D:Te,compressedTexSubImage2D:Ee,compressedTexSubImage3D:De,scissor:Pe,viewport:Fe,reset:Re}}function Nf(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new V,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):yn(`canvas`)}function v(e,t,n){let r=1,i=ye(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),z(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&z(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];z(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||z(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?fn:ur.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,z(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&_e(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)z(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)z(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ce(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let te={[Ve]:e.REPEAT,[He]:e.CLAMP_TO_EDGE,[Ue]:e.MIRRORED_REPEAT},ne={[We]:e.NEAREST,[Ge]:e.NEAREST_MIPMAP_NEAREST,[Ke]:e.NEAREST_MIPMAP_LINEAR,[qe]:e.LINEAR,[Je]:e.LINEAR_MIPMAP_NEAREST,[Ye]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ie(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&z(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ae(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function oe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function se(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=oe(n.start,r.width,4),c=oe(t.start,r.width,4);n.start<=i+1&&a===c&&oe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ce(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ae(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=ur.getPrimaries(ur.workingColorSpace),r=o.colorSpace===``?null:ur.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=ve(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ie(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===pt,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&se(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=Nl(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=Nl(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=ye(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=ye(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,o,s){if(o.image.length!==6)return;let c=ae(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=ur.getPrimaries(ur.workingColorSpace),r=o.colorSpace===``?null:ur.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ve(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);ie(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===pt,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ye(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,he(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function fe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ee(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=he(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function pe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)fe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?fe(i.__webglFramebuffer[0],t,0):fe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let me=[];function he(e){return Math.min(i.maxSamples,e.samples)}function ge(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function _e(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function ve(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(ur.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&z(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):B(`WebGLTextures: Unsupported texture color space:`,n)),t}function ye(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&z(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ee,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ue(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&pe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ge(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=he(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),de(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ie(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ue(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ue(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ie(c,a),ue(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ie(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ue(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ue(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&pe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ge(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(me.length=0,me.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&me.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,me))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=ge,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function Pf(e,t){function n(n,r=``){let i,a=ur.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Ff=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,If=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Lf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Lo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new vc({vertexShader:Ff,fragmentShader:If,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new qa(new sc(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Rf=class extends Dn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Lf,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new V,C=null,w=null,T=new dl;T.viewport=new xr;let E=new dl;E.viewport=new xr;let D=[T,E],O=new bl,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ni,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ni,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ni,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?pt:ft,a=_.stencil?ot:tt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Cr(d.textureWidth,d.textureHeight,{format:dt,type:Xe,depthTexture:new Fo(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Cr(f.framebufferWidth,f.framebufferHeight,{format:dt,type:Xe,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=jn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null;function ee(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new dl,o.layers.enable(n),o.viewport=new xr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Lo,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let te=new Fl;te.setAnimationLoop(ee),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},zf=new Er,Bf=new ar;Bf.set(-1,0,0,0,1,0,0,0,1);function Vf(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,mc(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(zf.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Bf),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Hf(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?z(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):z(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Uf=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Wf=null;function Gf(){return Wf===null&&(Wf=new Xa(Uf,16,16,gt,rt),Wf.name=`DFG_LUT`,Wf.minFilter=qe,Wf.magFilter=qe,Wf.wrapS=He,Wf.wrapT=He,Wf.generateMipmaps=!1,Wf.needsUpdate=!0),Wf}var Kf=class{constructor(e={}){let{canvas:t=bn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Xe}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([vt,_t,ht]),g=new Set([Xe,tt,$e,ot,it,at]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=un;let j=0,M=0,N=null,P=-1,F=null,I=new xr,ee=new xr,te=null,ne=new U(0),re=0,ie=t.width,ae=t.height,oe=1,se=null,ce=null,le=new xr(0,0,ie,ae),ue=new xr(0,0,ie,ae),de=!1,fe=new lo,pe=new fo,me=!1,he=!1,ge=new Er,_e=new H,ve=new xr,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},be=!1;function xe(){return N===null?oe:1}let L=n;function Se(e,n){return t.getContext(e,n)}let Ce,we,R,Te,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue,We;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,qe,!1),t.addEventListener(`webglcontextrestored`,Je,!1),t.addEventListener(`webglcontextcreationerror`,Ze,!1),L===null){let t=`webgl2`;if(L=Se(t,e),L===null)throw Se(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Ge()}catch(e){throw t.removeEventListener(`webglcontextlost`,qe,!1),t.removeEventListener(`webglcontextrestored`,Je,!1),t.removeEventListener(`webglcontextcreationerror`,Ze,!1),B(`WebGLRenderer: `+e.message),e}function Ge(){Ce=new du(L),Ce.init(),He=new Pf(L,Ce),we=new Gl(L,Ce,e,He),R=new Mf(L,Ce),we.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),O=L.createFramebuffer(),k=L.createFramebuffer(),A=L.createFramebuffer(),Te=new mu(L),Ee=new ff,De=new Nf(L,Ce,R,Ee,we,He,Te),Oe=new uu(T),ke=new Il(L),Ue=new Ul(L,ke),Ae=new fu(L,ke,Te,Ue),je=new gu(L,Ae,ke,Ue,Te),ze=new hu(L,we,De),Ie=new Kl(Ee),Me=new df(T,Oe,Ce,we,Ue,Ie),Ne=new Vf(T,Ee),Pe=new gf,Fe=new Cf(Ce),Re=new Hl(T,Oe,R,je,p,s),Le=new jf(T,je,we),We=new Hf(L,Te,we,R),Be=new Wl(L,Ce,Te),Ve=new pu(L,Ce,Te),Te.programs=Me.programs,T.capabilities=we,T.extensions=Ce,T.properties=Ee,T.renderLists=Pe,T.shadowMap=Le,T.state=R,T.info=Te}m!==1009&&(w=new vu(m,t.width,t.height,o,r,i));let Ke=new Rf(T,L);this.xr=Ke,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(e){e!==void 0&&(oe=e,this.setSize(ie,ae,!1))},this.getSize=function(e){return e.set(ie,ae)},this.setSize=function(e,n,r=!0){Ke.isPresenting?z(`WebGLRenderer: Can't change size while VR device is presenting.`):(ie=e,ae=n,t.width=Math.floor(e*oe),t.height=Math.floor(n*oe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ie*oe,ae*oe).floor()},this.setDrawingBufferSize=function(e,n,r){ie=e,ae=n,oe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)B(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){z(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(le)},this.setViewport=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),R.viewport(I.copy(le).multiplyScalar(xe()).round())},this.getScissor=function(e){return e.copy(ue)},this.setScissor=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),R.scissor(ee.copy(ue).multiplyScalar(xe()).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(e){R.setScissorTest(de=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){ce=e},this.getClearColor=function(e){return e.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor(...arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Re.getClearColor(),r=Re.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,L.clearBufferuiv(L.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,L.clearBufferiv(L.COLOR,0,v))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,qe,!1),t.removeEventListener(`webglcontextrestored`,Je,!1),t.removeEventListener(`webglcontextcreationerror`,Ze,!1),Re.dispose(),Pe.dispose(),Fe.dispose(),De.dispose(),Ee.dispose(),Oe.dispose(),je.dispose(),Ae.dispose(),Ue.dispose(),We.dispose(),Me.dispose(),Ke.dispose(),Ke.removeEventListener(`sessionstart`,ut),Ke.removeEventListener(`sessionend`,dt),ft.stop()};function qe(e){e.preventDefault(),Sn(`WebGLRenderer: Context Lost.`),E=!0}function Je(){Sn(`WebGLRenderer: Context Restored.`),E=!1;let e=Te.autoReset,t=Le.enabled,n=Le.autoUpdate,r=Le.needsUpdate,i=Le.type;Ge(),Te.autoReset=e,Le.enabled=t,Le.autoUpdate=n,Le.needsUpdate=r,Le.type=i}function Ze(e){B(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Qe(e){let t=e.target;t.removeEventListener(`dispose`,Qe),et(t)}function et(e){nt(e),Ee.remove(e)}function nt(e){let t=Ee.get(e).programs;t!==void 0&&(t.forEach(function(e){Me.releaseProgram(e)}),e.isShaderMaterial&&Me.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ye);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Et(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ae.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ue.setup(i,r,s,n,c);let h,g=Be;if(c!==null&&(h=ke.get(c),g=Ve,g.setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*xe()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*xe()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(Ce.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ke.get(c).bytesPerElement:1,o=Ee.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function st(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),me===!0&&Ie.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,St(e,t,r),e.side=0,e.needsUpdate=!0,St(e,t,r),e.side=2):St(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Fe.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),he=this.localClippingEnabled,me=Ie.init(this.clippingPlanes,he),me===!0&&Ie.setGlobalState(this.clippingPlanes,t),D!==null&&Le.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];st(o,n,t,e),r.add(o)}else st(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Ee.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ce.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ct=null;function lt(e){ct&&ct(e)}function ut(){ft.stop()}function dt(){ft.start()}let ft=new Fl;ft.setAnimationLoop(lt),typeof self<`u`&&ft.setContext(self),this.setAnimationLoop=function(e){ct=e,Ke.setAnimationLoop(e),e===null?ft.stop():ft.start()},Ke.addEventListener(`sessionstart`,ut),Ke.addEventListener(`sessionend`,dt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){B(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ke.enabled===!0&&Ke.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ke.enabled===!0&&Ke.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ke.cameraAutoUpdate===!0&&Ke.updateCamera(t),t=Ke.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Fe.get(e,C.length),x.init(t),x.state.textureUnits=De.getTextureUnits(),C.push(x),ge.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?pe.setFromArrayCamera(t):fe.setFromProjectionMatrix(ge,gn,t.reversedDepth),he=this.localClippingEnabled,me=Ie.init(this.clippingPlanes,he),b=Pe.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Ke.enabled===!0&&Ke.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&pt(e,t,-1/0,T.sortObjects)}pt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(se,ce),be=Ke.enabled===!1||Ke.isPresenting===!1||Ke.hasDepthSensing()===!1,be&&Re.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),me===!0&&Ie.beginShadows();let i=x.state.shadowsArray;if(Le.render(i,e,t),me===!0&&Ie.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)gt(n,r,e,i[t]);be&&Re.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];mt(b,e,n,n.viewport)}}else r.length>0&&gt(n,r,e,t),be&&Re.render(e),mt(b,e,t)}N!==null&&M===0&&(De.updateMultisampleRenderTarget(N),De.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Ue.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],De.setTextureUnits(x.state.textureUnits),me===!0&&Ie.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function pt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?pe:fe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ve.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ge);let i=je.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ve.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?pe:fe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=je.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ve.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ve.copy(e.boundingSphere.center)),ve.applyMatrix4(e.matrixWorld).applyMatrix4(ge)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ve.z,s,t)}}else a.visible&&b.push(e,i,a,n,ve.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)pt(i[e],t,n,r)}function mt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),me===!0&&Ie.setGlobalState(T.clippingPlanes,n),r&&R.viewport(I.copy(r)),i.length>0&&yt(i,t,n),a.length>0&&yt(a,t,n),o.length>0&&yt(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function gt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Ce.has(`EXT_color_buffer_half_float`)||Ce.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Cr(1,1,{generateMipmaps:!0,type:e?rt:Xe,minFilter:Ye,samples:Math.max(4,we.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ur.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ne),re=T.getClearAlpha(),re<1&&T.setClearColor(0xffffff,.5),T.clear(),be&&Re.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),me===!0&&Ie.setGlobalState(T.clippingPlanes,r),yt(e,n,r),De.updateMultisampleRenderTarget(a),De.updateRenderTargetMipmap(a),Ce.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,bt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(De.updateMultisampleRenderTarget(a),De.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ne,re),d!==void 0&&(r.viewport=d),T.toneMapping=u}function yt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&bt(o,t,n,s,l,c)}}function bt(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function xt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function St(e,t,n){t.isScene!==!0&&(t=ye);let r=Ee.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Me.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Me.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Oe.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Qe),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Tt(e,s),d}else s.uniforms=Me.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Me.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ie.uniform),Tt(e,s),r.needsLights=Ot(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=xt(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Ct(e,t,n,r,i){let a=Ee.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=St(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function wt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Dd.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Tt(e,t){let n=Ee.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Et(e,t,n,r,i){t.isScene!==!0&&(t=ye),De.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:ur.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Oe.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Ee.get(r),b=x.state.lights;if(me===!0&&(he===!0||e!==F)){let t=e===F&&r.id===P;Ie.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ie.numPlanes||v.numIntersection!==Ie.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===xt(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?Ct(r,t,i,s,h):St(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(R.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(L,`projectionMatrix`,e.projectionMatrix),A.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(L,_e.setFromMatrixPosition(e.matrixWorld)),we.logarithmicDepthBuffer&&A.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(L,`sunShadowMap`,b.state.sunShadowMap,De),b.state.directionalShadowMap.length>0&&A.setValue(L,`directionalShadowMap`,b.state.directionalShadowMap,De),b.state.spotShadowMap.length>0&&A.setValue(L,`spotShadowMap`,b.state.spotShadowMap,De),b.state.pointShadowMap.length>0&&A.setValue(L,`pointShadowMap`,b.state.pointShadowMap,De)),i.isSkinnedMesh){A.setOptional(L,i,`bindMatrix`),A.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(L,`boneTexture`,e.boneTexture,De))}i.isBatchedMesh&&(A.setOptional(L,i,`batchingTexture`),A.setValue(L,`batchingTexture`,i._matricesTexture,De),A.setOptional(L,i,`batchingIdTexture`),A.setValue(L,`batchingIdTexture`,i._indirectTexture,De),A.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(L,`batchingColorTexture`,i._colorsTexture,De));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&ze.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Gf()),O){if(A.setValue(L,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&Dt(j,k),a&&r.fog===!0&&Ne.refreshFogUniforms(j,a),Ne.refreshMaterialUniforms(j,r,oe,ae,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Dd.upload(L,wt(v),j,De)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Dd.upload(L,wt(v),j,De),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(L,`center`,i.center),A.setValue(L,`modelViewMatrix`,i.modelViewMatrix),A.setValue(L,`normalMatrix`,i.normalMatrix),A.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];We.update(n,w),We.bind(n,w)}}return w}function Dt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Ot(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=Ee.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Ee.get(e.texture).__webglTexture=t,Ee.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Ee.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=Ee.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,R.viewport(I),R.scissor(ee),R.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)De.setupRenderTarget(e);else if(o.__hasExternalTextures)De.rebindTextures(e,Ee.get(e.texture).__webglTexture,Ee.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Ee.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);De.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Ee.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&De.useMultisampledRTT(e)===!1?Ee.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(le).multiplyScalar(oe).floor(),ee.copy(ue).multiplyScalar(oe).floor(),te=de;if(n!==0&&(r=O),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(I),R.scissor(ee),R.setScissorTest(te),i){let r=Ee.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Ee.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Ee.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}P=-1};function kt(e){let t=Ee.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=we.textureFormatReadable(e.format),t.__typeReadable=we.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Ee.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){R.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=kt(o);if(u.__formatReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,He.convert(c),He.convert(l),a)}finally{let e=N===null?null:Ee.get(N).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Ee.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let d=kt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,He.convert(l),He.convert(u),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let p=N===null?null:Ee.get(N).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,p);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Tn(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(f),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;De.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=He.convert(t.format),_=He.convert(t.type),v;t.isData3DTexture?(De.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(De.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(De.setTexture2D(t,0),v=L.TEXTURE_2D),R.activeTexture(L.TEXTURE0),R.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(L.UNPACK_ROW_LENGTH),b=R.getParameter(L.UNPACK_IMAGE_HEIGHT),x=R.getParameter(L.UNPACK_SKIP_PIXELS),S=R.getParameter(L.UNPACK_SKIP_ROWS),C=R.getParameter(L.UNPACK_SKIP_IMAGES);R.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(L.UNPACK_SKIP_PIXELS,l),R.pixelStorei(L.UNPACK_SKIP_ROWS,u),R.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Ee.get(e),r=Ee.get(t),h=Ee.get(n.__renderTarget),g=Ee.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ee.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ee.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Ee.has(e)){let n=Ee.get(e),r=Ee.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,k),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(L.UNPACK_ROW_LENGTH,y),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(L.UNPACK_SKIP_PIXELS,x),R.pixelStorei(L.UNPACK_SKIP_ROWS,S),R.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){Ee.get(e).__webglFramebuffer===void 0&&De.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?De.setTextureCube(e,0):e.isData3DTexture?De.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?De.setTexture2DArray(e,0):De.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,R.reset(),Ue.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ur._getDrawingBufferColorSpace(e),t.unpackColorSpace=ur._getUnpackColorSpace()}},qf=e=>document.getElementById(e);function Jf(e,t,n,r,i,a){let o=[],s=new ei,c=new Vo(1.1,2.6,12),l=[0xffd548,0xff5324,2156460].map(e=>new Fa({color:e}));e.add(s);let u=null,d=!1,f=[],p=!0;function m(){qf(`standings`).hidden=!f.length,f.length&&qf(`standings`).replaceChildren(...Be(u,f).map(e=>{let t=document.createElement(`li`),n=Number.isFinite(e.time)?e.time.toFixed(1)+` s`:e.leg?e.leg===o.length?`Finish line`:`Mark `+(e.leg-1):`Start`;return t.textContent=e.name+` · `+n+` · `+e.faults+` faults`,t}))}function h(){m(),qf(`fleetRow`).hidden=!!u,qf(`raceStart`).disabled=o.length<3,qf(`raceStart`).textContent=u?`Restart race`:`Start race`,qf(`raceUndo`).disabled=!o.length||!!u,qf(`roundSide`).hidden=o.length<2||!!u,qf(`raceInfo`).textContent=u?ke(u,n().time):o.length<2?`Tap two points in open water for the start and finish line.`:`Tap to add mark `+(o.length-1)+`. Pass within 25 m and sweep at least 72° around each mark on its chosen side.`,r()}function g(e){d=e,document.body.classList.toggle(`racing`,e),qf(`raceTools`).hidden=!e,qf(`courseMode`).textContent=e?`End course`:`Buoy race`,e||(f=[],u=null,o.length=0,s.clear()),h()}return qf(`courseMode`).onclick=()=>g(!d),qf(`raceUndo`).onclick=()=>{o.pop(),s.remove(s.children.at(-1)),h()},qf(`raceStart`).onclick=()=>{let{x:e,z:r,time:s}=n(),c=Te(o,[e,r],s);if(!c.side)qf(`raceInfo`).textContent=`Move clear of the line before starting.`;else if(f=p&&qf(`regatta`).checked?Le(c,t):[],p&&qf(`regatta`).checked&&f.length<2)f=[],qf(`raceInfo`).textContent=`Leave more open water behind the start line.`;else{for(let e of f)e.wind=a();u=c,h(),i()}},{get fleet(){return f},mode(e){p=e===`sim`,qf(`regatta`).disabled=!p,p||(qf(`regatta`).checked=!1,f.length&&(f=[],u=null,h()))},get course(){return d?o:null},get run(){return u},get label(){return u?ke(u,n().time):`Set course on chart`},reset(){d&&g(!1)},tap(e,n){if(u)return;if(!R(o,[e,n],t)){qf(`raceInfo`).textContent=`Keep the line and buoys in open water, at least 35 m apart.`;return}let r=o.length<2?0:+qf(`roundSide`).value;o.push([e,n,r]);let i=new qa(c,l[r===0?0:r<0?1:2]);i.position.set(e,.8,n),s.add(i),h()},step(e,n,r,i,a){if(u){Oe(u,[e,n],r);for(let e of f){let n=e.wind(i,e.x,e.z,a.wind,a.direction),o=Math.max(1,Math.ceil(i/.2));for(let a=1;a<=o;a++)ze(e,n.wind,n.direction,i/o,r-i+a*i/o,t)}}},report(){u&&(qf(`raceInfo`).textContent=this.label,m())},flag(){if(!u||u.finished)return null;let[e,t]=Ee(u);return[e,t,u.next===0?`Start`:u.next===o.length?`Finish`:`M `+(u.next-1)]}}}var Yf=[[`Bayfield start`,-5300,29400],[`Basswood west`,-3150,24900],[`East Channel`,-1020,20700],[`Oak west`,-2760,17700],[`Raspberry Channel`,-3600,13600],[`York south`,-8100,12100],[`Sand southeast`,-13600,11500],[`Sand Passage`,-16e3,14950],[`Sand west`,-21e3,13400],[`Sand north`,-21100,6900],[`Devils northwest`,-1600,-850],[`Devils northeast`,2e3,-850],[`North Twin north`,11100,-850],[`Outer north`,25900,-850],[`Outer east`,27500,3500],[`Gull east`,26e3,19e3],[`Michigan south`,22400,26200],[`Madeline southeast`,1e4,35200],[`Long Island channel`,-1800,37500],[`Madeline southwest`,-6300,36900],[`Bayfield finish`,-5700,30400]],Xf=Yf.map(([e,t,n],r)=>{let[,i,a]=Yf[r?r-1:1],o=r?1:-1,s=Math.hypot(t-i,n-a),c=o*(t-i)/s,l=o*(n-a)/s;return{name:e,x:t,z:n,dx:c,dz:l,left:[t+l*160,n-c*160],right:[t-l*160,n+c*160]}});function Zf(e){let{next:t,metres:n,seconds:r,jumps:i}=e||{};return Number.isInteger(t)&&t>=0&&t<=Xf.length&&Number.isInteger(i)&&i>=0&&Number.isFinite(n)&&n>=0&&Number.isFinite(r)&&r>=0?{next:t,metres:n,seconds:r,jumps:i}:{next:0,metres:0,seconds:0,jumps:0}}function Qf(e,t,n,r,i,a){let o=Xf[e.next];if(!o)return!1;let s=Math.hypot(r-t,i-n);if(a<0||s>a*25+1)return e.next&&e.jumps++,!1;e.next&&(e.seconds+=a,e.metres+=s);let{x:c,z:l,dx:u,dz:d}=o,f=(t-c)*u+(n-l)*d,p=(r-c)*u+(i-l)*d;if(f>=0||p<0)return!1;let m=-f/(p-f);return Math.abs((t-c+(r-t)*m)*d-(n-l+(i-n)*m)*u)>160?!1:(e.next++,!0)}var $f=(e,t,n)=>Math.min(n,Math.max(t,e));function ep(e){let t=e?.trim;return{up:e?.up===!0,trim:Number.isFinite(t)&&t>=20&&t<=90?t:58}}function tp(e,t,n,r,i,a){let{up:o,trim:s}=t,c=$f((e?.hoist||0)+(o?1:-1)*n/2,0,1),l=Math.abs(i.angle),u=s-$f(l*.54,20,90),d=$f((r-75)/15,0,1)*$f((l-55)/15,0,1),f=d*Math.min(1,a,i.speed)*Math.exp(-((u/32)**2)),p=c*(1-f)*Math.min(1,i.speed/8,a),m=-Math.sign(i.angle)*s*Math.PI/180,h=e?.turn??m;return{hoist:c,flow:f,loose:p,error:u,turn:h+(m-h)*Math.min(1,n*3),drive:f*c*.32,collapsed:!d}}function np(e){let t=new bc({map:e,vertexColors:!0,side:2,roughness:.82,envMapIntensity:.55});return t.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <lights_fragment_end>`,`
  #include <lights_fragment_end>
  #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=pow(max(0.,-dot(normal,directionalLights[0].direction)),.8)*directionalLights[0].color*diffuseColor.rgb*vec3(.27,.25,.21);
  #endif`)},t.userData.sail=!0,t}var rp;function ip(){if(rp)return rp;let e=document.createElement(`canvas`),t=e.getContext(`2d`);e.width=e.height=256,t.fillStyle=`#e8e0d6`,t.fillRect(0,0,256,256);let n=91,r=()=>(n=n*16807%0x7fffffff)/0x7fffffff;for(let e=0;e<900;e++)t.fillStyle=r()<.7?`rgba(70,32,10,`+(.03+r()*.1)+`)`:`rgba(255,240,215,`+r()*.13+`)`,t.fillRect(0,r()*256,256,1+r()*2);return rp=new Po(e),rp.colorSpace=un,rp.wrapS=rp.wrapT=Ve,rp.anisotropy=4,rp}function ap(e){let t=new Map,n=new Set(e.userData.ports),r=[];e.traverse(e=>{let i=e.material;if(!e.isMesh||Array.isArray(i)||(e.castShadow=!i.isMeshBasicMaterial&&!i.transparent,e.receiveShadow=!i.isMeshBasicMaterial,!i.isMeshPhongMaterial))return;let{r:a,g:o,b:s}=i.color,c=i.color.getHSL({}),l=[i.color.getHex(),i.map?.uuid,i.side,i.vertexColors,i.opacity,i.specular.getHex(),n.has(i)&&i.uuid].join(),u=t.get(l);if(!u){let e=!i.map&&c.s<.16&&c.l>.2&&c.l<.75,d=!i.map&&a>o&&o>s&&a>s*2.4&&c.s>.2&&c.l<.45&&o>s*1.25;u=new bc({color:i.color.clone().multiplyScalar(d?1.25:1),map:i.map||(d?ip():null),side:i.side,vertexColors:i.vertexColors,transparent:i.transparent,opacity:i.opacity,metalness:e?.4:0,roughness:e?.3:d?.36:i.map?.48:.34,envMapIntensity:e?1.1:.8}),e&&u.color.lerp(new U(c.l,c.l,c.l),.7),n.has(i)&&(r.push(u),u.roughness=.07,u.envMapIntensity=1.3),i.transparent&&(u.roughness=.05),t.set(l,u)}e.material=u}),r.length&&(e.userData.ports=r)}var{sin:op,min:sp,max:cp}=Math;function lp(e,t,n=!1,r=!1){let{widthSegments:i,heightSegments:a}=e.geometry.parameters,o=e.geometry.attributes.position,s=r?null:o.array.slice(),c=(e,t)=>t*(i+1)+(n?i-e:e),l=[];for(let t of[-1,1])for(let n of[.22,.47]){let r=new qa(new sc(1,1,10,1),new Fa({color:t===1?33614:0xe01523,side:2}));r.name=t===1?`Starboard telltale`:`Port telltale`,r.frustumCulled=!1,e.parent.add(r),l.push({side:t,row:n,yarn:r})}let u=new H,d=new H;return(n,f,p,m,h,g,_,v=1)=>{let y=e.visible&&e.scale.y>.5,b=e.scale.x;if(r||(e.scale.x=1),e.visible){for(let e=0;e<=a;e++)for(let l=0;l<=i;l++){let u=c(l,e),d=l/i,f=e/a,m=op(13*d+5*f-19*n)+.44*op(27*d-11*f-31*n),h=p*t*v*.048*d*(1-f)*sp(1,f*10);o.setX(u,(r?o.getX(u):s[u*3]*b)+m*h)}o.needsUpdate=!0}for(let{side:r,row:s,yarn:f}of l){if(f.visible=y,!y)continue;let l=Math.round(i*.23),p=Math.round(a*s);u.fromBufferAttribute(o,c(l,p)),d.fromBufferAttribute(o,c(l+1,p)).sub(u),d.y=0,d.normalize();let b=sp(1,cp(0,(r*m>0?h:-h)/19)),x=cp(1-g,b),S=t*v*.225,C=cp(0,1-_/2),w=f.geometry.attributes.position;f.position.copy(e.position),f.scale.y=e.scale.y,f.scale.z=e.scale.z;let T=Math.atan2((1-C)*x*.68-C,(1-.65*x)*(1-.88*C)),E=-op(T),D=Math.cos(T);for(let e=0;e<=10;e++){let i=e/10,a=n*14+s*35+r-7*i,o=S*i*((1-C)*(x*(.68+.32*op(a))+.055*op(a))-C),c=S*i*(1-.65*x)*(1-.88*C),l=u.x+c*d.x+r*t*(.012+i*.047)*d.z,f=u.z+c*d.z-r*t*(.012+i*.047)*d.x;for(let n=0;n<2;n++){let r=(n-.5)*t*.035*(1-.36*i);w.setXYZ(e+11*n,l+r*E*d.x,u.y+o+r*D,f+r*E*d.z)}}w.needsUpdate=!0}}}var up=[1,.75,.5,.3];function dp(e){let t=Math.max(0,Math.min(3,Number(e))),n=Math.min(2,Math.floor(t));return Math.sqrt(up[n]+(up[n+1]-up[n])*(t-n))}function fp(e){return e===!0?1:Number.isInteger(e)&&e>=0&&e<=3?e:0}var pp=e=>[.25,.5,.75,1].includes(e)?e:1;function mp(e,t){if(!e.balance||t.speed<=0)return 0;let n=t.power[0]*dp(t.reef??0)**2,r=t.power[1]*(t.jibArea??1),i=e.drive.length===3?.82*r+.18*t.power[2]:r,a=Math.abs(t.heel),o=n-i+Math.max(0,a-17)*.035*n;return Math.sign(t.heel)*Math.min(1,t.speed/3)*Math.min(1,a/7)*o*(e.small?1.1:.8)}function hp(e,t,n,r,i){let a=dp(n),o=Math.max(.03,t)*a;e.visible=t>.03,e.scale.y=o,e.position.y=r*(1-o),e.scale.z=a,e.position.z=i*(1-a),e.material.map.repeat.y=a,e.material.map.offset.y=1-a}var gp=`sailing-sim:v1:`,_p=(e,t)=>gp+`sail:`+e+`:`+t;function vp(e){try{let t=localStorage.getItem(e);return t===null?null:JSON.parse(t)}catch{return bp(e),null}}function yp(e,t){try{return localStorage.setItem(e,t),!0}catch{return!1}}function bp(e){try{localStorage.removeItem(e)}catch{}}var xp=(e,t,n)=>typeof e==`number`&&Number.isFinite(e)&&e>=t&&e<=n,Sp=1e6,Cp=e=>typeof e==`object`&&!!e&&!Array.isArray(e);function wp(){let e=vp(gp+`settings`),t={};if(!Cp(e))return e!==null&&bp(gp+`settings`),t;typeof e.auto==`boolean`&&(t.auto=e.auto),[`hub`,`public`].includes(e.traffic)&&(t.traffic=e.traffic);let n=e.gauges;if(Cp(n)){let{order:e,hidden:r}=n;Array.isArray(e)&&e.length===4&&[`speed`,`wind`,`depth`,`heel`].every(t=>e.includes(t))&&Array.isArray(r)&&r.length<=4&&r.every(t=>e.includes(t))&&(t.gauges={order:e,hidden:r})}if(e.lesson===!0&&(t.lesson=!0),e.haptics===!0&&(t.haptics=!0),e.cues===!0&&(t.cues=!0),Cp(e.wind)){t.wind={};for(let n of Object.keys(e.wind).slice(0,12))n.length<24&&xp(e.wind[n],0,40)&&(t.wind[n]=e.wind[n])}if(e.capsize===!0&&(t.capsize=!0),e.heelAlert===!0&&(t.heelAlert=!0),e.lens===!0&&(t.lens=!0),xp(e.glow,25,100)&&(t.glow=e.glow),[1.15,1.3].includes(e.text)&&(t.text=e.text),Cp(e.units)){t.units={};for(let n of[`depth`,`distance`,`temperature`,`pressure`])typeof e.units[n]==`string`&&e.units[n].length<12&&(t.units[n]=e.units[n])}if(Cp(e.alarm)){let n={};for(let t of Object.keys(e.alarm).slice(0,12))t.length<24&&xp(e.alarm[t],0,99)&&(n[t]=e.alarm[t]);t.alarm=n}e.slow===!0&&(t.slow=!0);for(let n of[`rate`,`weather`,`clock`,`palette`,`graphics`])typeof e[n]==`string`&&e[n].length<24&&(t[n]=e[n]);return t}function Tp(){return vp(gp+`log`)}function Ep(e){return yp(gp+`log`,JSON.stringify(e))}function Dp(){return vp(gp+`routes`)}function Op(e){return yp(gp+`routes`,JSON.stringify(e))}function kp(e){return yp(gp+`settings`,JSON.stringify(e))}function Ap(e,t){let n=[],r=0,i=0;for(let a=(e.length-1)%t;a<e.length;a+=t){let t=Math.round(e[a][0]*10),o=Math.round(e[a][1]*10);n.push(t-r,o-i),r=t,i=o}return n}function jp(e){if(!Array.isArray(e)||e.length<2||e.length>12e3||e.length%2)return null;let t=[],n=0,r=0;for(let i=0;i<e.length;i+=2){if(n+=e[i],r+=e[i+1],!Number.isInteger(n)||!Number.isInteger(r)||Math.abs(n)>Sp*10||Math.abs(r)>Sp*10)return null;t.push([n/10,r/10])}return t}var Mp=()=>globalThis.navigator?.standalone||globalThis.matchMedia?.(`(display-mode: standalone)`).matches,Np=()=>gp+`home:`+new URL(`./`,location.href).pathname;function Pp(){if(!Mp())return null;let e=vp(Np());return typeof e?.lake==`string`&&typeof e.boat==`string`&&Rp(e.lake,e.boat)?e:null}function Fp(e,t,n){let{track:r,...i}=n;for(let n=1;n<64;n*=2){let a=JSON.stringify({...i,track:Ap(r,n)});if(a.length<15e4)return yp(_p(e,t),a)?!Mp()||yp(Np(),JSON.stringify({lake:e,boat:t})):!1}}function Ip(e,t){bp(_p(e,t))}function Lp(e){if(!Cp(e))return null;let t=(e,t)=>xp(e,-1e6,Sp)&&xp(t,-1e6,Sp);if(!t(e.x,e.z)||!xp(e.a,0,360)||!xp(e.speed,-10,40)||!xp(e.simTime,0,1e9)||!xp(e.epoch,0,1e14)||!Number.isInteger(e.locationId)||e.locationId<0||e.locationId>99||!Array.isArray(e.trims)||e.trims.length!==3||!e.trims.every(e=>xp(e,0,90))||!Array.isArray(e.waypoints)||e.waypoints.length>500||!e.waypoints.every(e=>Array.isArray(e)&&e.length===3&&t(e[0],e[1])&&Number.isInteger(e[2])&&e[2]>0&&e[2]<1e6))return null;let n=jp(e.track);if(!n)return null;let r=null;if(e.fix!=null){if(!Cp(e.fix)||!t(e.fix.x,e.fix.z)||!xp(e.fix.az,-360,360)||!xp(e.fix.brg,-360,360))return null;r={x:e.fix.x,z:e.fix.z,az:e.fix.az,brg:e.fix.brg}}let i=e.mooring,a=null;return i?.dock===!0?a={dock:!0}:i&&t(i.x,i.z)&&xp(i.rode,1,2e3)&&xp(i.radius,0,i.rode)&&(a={x:i.x,z:i.z,rode:i.rode,radius:i.radius}),{kite:e.kite,circuit:Cp(e.circuit)?Zf(e.circuit):null,capsized:[-1,1].includes(e.capsized)?e.capsized:0,mooring:a,reef:fp(e.reef),jibArea:pp(e.jibArea),x:e.x,z:e.z,a:e.a,speed:e.speed,simTime:e.simTime,epoch:e.epoch,locationId:e.locationId,strength:xp(e.strength,0,40)?e.strength:void 0,direction:xp(e.direction,0,359)?e.direction:void 0,trims:e.trims.slice(),waypoints:e.waypoints.map(e=>e.slice()),track:n,fix:r,weather:typeof e.weather==`string`&&e.weather.length<60?e.weather:void 0,totals:Cp(e.totals)?e.totals:null,leg:Array.isArray(e.leg)&&e.leg.length===2&&t(e.leg[0],e.leg[1])?e.leg.slice():null,raised:Array.isArray(e.raised)&&e.raised.length===3&&e.raised.every(e=>typeof e==`boolean`)?e.raised.slice():[!0,!0,!0],motor:e.motor===!0,throttle:xp(e.throttle,-1,1)?e.throttle:+(e.motor===!0)}}function Rp(e,t){let n=vp(_p(e,t)),r=null;try{r=Lp(n)}catch{}return!r&&n!==null&&bp(_p(e,t)),r}var zp=`modulepreload`,Bp=function(e,t){return new URL(e,t).href},Vp={},Hp={},Up=function(e){return e.pathname.endsWith(`.css`)},Wp=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Gp=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Bp(t,n);let r=s(t),i=Up(r);return Wp(Vp,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Hp[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:zp,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Hp[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Hp[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Kp={apostles:{name:`Apostle Islands`,region:`Lake Superior`,origin:[47.07945,-90.72804],scale:.0206,mini:.092,wind:13,defaultBoat:`cutter`},portage:{name:`Portage Lake`,region:`Houghton–Hancock, MI`,scale:.105,mini:.47,wind:12,defaultBoat:`cutter`,bounds:[-4700,-2890,5050,2990],starts:[[`Lift bridge · West approach`,-208,35,81,175],[`Lift bridge · East approach`,270,-40,279,9],[`Michigan Tech`,2300,257,283,18],[`West channel`,-3e3,-200,104,202],[`East channel`,4370,1050,295,35]],routes:[[-2070,55,235,46,11,2],[1490,13,205,52,7,3],[3030,570,235,90,14,1]],note:`NOAA Keweenaw Waterway · Interpolated depths. Steer between the towers. Joy triggers a simulated lift at 175 m. Wait for green. Smaller boats fit under the 35 ft span. Simulation only.`},harriet:{name:`Lake Harriet`,region:`Minneapolis, MN`,scale:.56,mini:.42,wind:9,defaultBoat:`sloop`,bounds:[-730,-750,720,750],starts:[[`Bandshell bay`,-204,-490,112,205],[`South basin`,-180,390,15,110],[`East shore`,432,-210,213,307]],routes:[[80,30,255,345,15,.6],[-180,42,190,274,28,1.6],[68,-265,316,186,-20,3.6]],note:`USGS shore · Minneapolis streets and trails · FEMA/ORNL buildings · USDA imagery. Green dashes mark trails. Minnesota DNR depth estimates under 10 ft are light blue.`},dowling:{name:`Dowling Lake`,region:`Douglas Co., WI`,scale:.735,mini:.53,wind:8,defaultBoat:`sloop`,bounds:[-420,-530,450,550],starts:[[`East shore`,212,-115,244,338],[`South basin`,-130,300,357,92],[`North basin`,48,-330,128,222]],routes:[[68,117,162,126,0,1.7],[-28,-305,159,64,0,4.1]],note:`USGS shore · FEMA/ORNL buildings · Census roads · USDA aerial imagery. Depths estimated from the 1971 Wisconsin DNR survey. Light blue marks depths under 4 ft.`}},qp={cutter:{name:`Joy`,model:`Island Packet 38`,description:`38 ft cutter · Wheel · Main, jib and staysail`,drive:[.51,.32,.17],draft:1.37,limit:8.3,motor:6.4,zoom:33.8,focus:6.38,eye:[0,2.82,5.73],size:1},sloop:{name:`Training sloop`,description:`12 ft · Tiller · Main and jib`,drive:[.69,.31],draft:.86,limit:5.6,motor:4.4,zoom:11.2,focus:2.02,eye:[.26,1.34,2.32],size:.324},hobie:{name:`Hobie 16`,description:`16 ft 7 in catamaran · Tiller · Main and jib · Trapeze`,drive:[.73,.27],draft:.6,limit:17,motor:5,zoom:14.5,focus:2.3,eye:[.78,1.62,1.35],size:.435,cat:{pace:.8,close:7,stiff:128,crew:1.38}},sunfish:{name:`Sunfish`,description:`13 ft 9 in · Tiller · One lateen sail`,drive:[1],draft:.83,limit:6.4,motor:4,zoom:11.7,focus:1.87,eye:[.26,1.23,2.5],size:.36}},Jp=new URLSearchParams(location.search),Yp=Jp.get(`offlineHome`)===`1`,Xp=!location.search||Yp?Pp():null;if(Xp&&Object.hasOwn(Kp,Xp.lake)&&Object.hasOwn(qp,Xp.boat)){if(Yp&&Xp.lake!==Jp.get(`lake`)){let e=new URL(`./`,location.href).href;try{await(await caches.open(`sailing-sim:offline:`+e)).match(e+`saved/`+Xp.lake)&&(location.replace(`?`+new URLSearchParams({lake:Xp.lake,boat:Xp.boat})),await new Promise(e=>setTimeout(e,5e3)))}catch{}}else Jp.set(`lake`,Xp.lake),Jp.set(`boat`,Xp.boat)}var Zp=Object.hasOwn(Kp,Jp.get(`lake`))?Jp.get(`lake`):`apostles`,Qp=Kp[Zp],$p=(...e)=>Promise.all(e).then(e=>e.map(e=>e.default)),em=Zp===`apostles`,[tm,nm]=em?await $p(Gp(()=>import(`./coast-tjAKE4wR.js`),[],import.meta.url),Gp(()=>import(`./depth-Dyu4u6fY.js`),[],import.meta.url)):[],rm=Zp===`portage`,[im,am]=em||rm?[]:await $p(Gp(()=>import(`./lakes-CfIDI3qw.js`),[],import.meta.url),Zp===`harriet`?Gp(()=>import(`./harriet-Bf64HA0o.js`),[],import.meta.url):Gp(()=>import(`./dowling-D1y9ip9G.js`),[],import.meta.url)),G=rm?(await Gp(()=>import(`./portage-C35mSgyE.js`),[],import.meta.url)).default:im?.[Zp],om=am||null,sm=Object.hasOwn(qp,Jp.get(`boat`))?Jp.get(`boat`):Qp.defaultBoat,K=qp[sm],cm=sm!==`cutter`,[lm,um]=G?.origin||Qp.origin,dm=Zp===`dowling`?4:cm?5:10,{land:fm,shoals:pm,lights:mm}=G||tm,hm=Qp.starts||[[`Devils Island • sea caves`,240,-178,271,7],[`Raspberry Island Light`,-6150,12210,330,66],[`Sand Island Light`,-15740,8160,260,356],[`Stockton • Presque Isle Bay`,13440,19240,90,186],[`Oak Island • west shore`,-3160,16350,350,86],[`Bayfield • East Channel`,-5840,29960,42,138],[`Outer Island Light`,23780,-70,260,356],[`Bayfield • off the City Dock`,-6253,29831,214,300]],gm=Qp.bounds||[-28300,-1620,30500,42900],_m=new Map,vm=[];for(let e of fm){let{edge:t}=e;e.outline=new Path2D;let n=0;t.forEach(([r,i,a],o)=>{o===0?e.outline.moveTo(r,i):e.outline.lineTo(r,i);let[s,c,l]=t[(o+1)%t.length],u=s-r,d=c-i,f=Math.hypot(u,d);if(!f)return;let p={x:r,z:i,h:a,H:l,dx:u,dz:d,len:f,distance:n,name:e.name};n+=f,vm.push(p);for(let e=Math.floor((Math.min(r,s)-55)/300);e<=Math.floor((Math.max(r,s)+55)/300);e++)for(let t=Math.floor((Math.min(i,c)-55)/300);t<=Math.floor((Math.max(i,c)+55)/300);t++){let n=e+t*1e3;_m.has(n)||_m.set(n,[]),_m.get(n).push(p)}}),e.outline.closePath()}var ym=fm.find(e=>e.surround)?.outline,bm=fm.filter(e=>!e.surround);function xm({x:e,z:t,dx:n,dz:r,len:i},a,o){let s=Math.max(0,Math.min(1,((a-e)*n+(o-t)*r)/(i*i)));return Math.hypot(a-e-s*n,o-t-s*r)}function Sm(e,t){let n=60;for(let r of _m.get(Math.floor(e/300)+1e3*Math.floor(t/300))||[])n=Math.min(n,xm(r,e,t));return n}function Cm(e,t){return e>gm[0]&&e<gm[2]&&t>gm[1]&&t<gm[3]}function wm(e,t){return fm.some(({edge:n,surround:r})=>{let i=!1;for(let r=0,a=n.length-1;r<n.length;a=r++){let[o,s]=n[r],[c,l]=n[a];s>t!=l>t&&e<o+(c-o)*(t-s)/(l-s)&&(i=!i)}return r?!i:i})}var Tm=G?.depth||nm,{points:Em,bands:Dm}=Tm,{triangles:Om,nodes:km}=Tm,Am=new Map,jm=(e,t)=>Math.floor(e/400)+1e3*Math.floor(t/400);function Mm(e,t,n){let r=1/0,i=1/0,a=-1/0,o=-1/0;for(let[t,n]of e)r=Math.min(r,t),a=Math.max(a,t),i=Math.min(i,n),o=Math.max(o,n);for(let e=Math.floor(r/400);e<=Math.floor(a/400);e++)for(let r=Math.floor(i/400);r<=Math.floor(o/400);r++){let i=e+1e3*r;Am.has(i)||Am.set(i,[[],[]]),Am.get(i)[t].push(n)}}for(let e=0;e<Om.length;e+=3){let t=[km[Om[e]],km[Om[e+1]],km[Om[e+2]]];Mm(t,0,t)}for(let e of Dm)e[1]<=9.1&&Mm(e[2][0],1,e);var Nm=new Path2D,Pm=document.createElement(`canvas`).getContext(`2d`);function Fm(e){let t=new Path2D;for(let n of e){t.moveTo(...n[0]);for(let e of n)t.lineTo(...e);t.closePath()}return t}for(let e of Dm)e.path=Fm(e[2]),Nm.addPath(e.path);var Im=new Set(Em.map(([e,t])=>e*1e5+t));function Lm(e,t,n,r){let i=Math.hypot(e-n,t-r);return i<20&&Im.has(n*1e5+r)?1-i/20:0}var Rm;function zm(e,t){if(Rm&&Rm.x===e&&Rm.z===t)return Rm.depth;let n=G?0:pe(e,t),r=n&&!wm(e,t)?Math.max(n,Bm(e,t)??0):Bm(e,t);return Rm={x:e,z:t,depth:r},r}function Bm(e,t){let n=Am.get(jm(e,t));if(!n||(G?wm(e,t):!Pm.isPointInPath(Nm,e,t)))return null;for(let[[r,i,a],[o,s,c],[l,u,d]]of n[0]){let f=(s-u)*(r-l)+(l-o)*(i-u);if(!f)continue;let p=((s-u)*(e-l)+(l-o)*(t-u))/f,m=((u-i)*(e-l)+(r-l)*(t-u))/f;if(p<-1e-7||m<-1e-7||p+m>1.0000001)continue;let h=p*a+m*c+(1-p-m)*d;if(G)return h;let g=Math.max(9.1,h);for(let r of n[1])if(Pm.isPointInPath(r.path,e,t,`evenodd`)){g=Math.max(r[0],Math.min(r[1],h));break}return g+(h-g)*Math.max(Lm(e,t,r,i),Lm(e,t,o,s),Lm(e,t,l,u))}return null}var Vm={apostles:8,portage:2.5,harriet:4,dowling:2};function Hm(e,t){return!Number.isFinite(e)||e<0||!Object.hasOwn(Vm,t)?0:Math.exp(-2*e/Vm[t])}function Um(e,t){let n,r,i=new Uint8Array(1089),a=new Uint8Array(1089);function o(o,s){let c=Math.round(o/5)-16,l=Math.round(s/5)-16;if(c!==n||l!==r){i.set(a);for(let o=0;o<33;o++)for(let s=0;s<33;s++){let u=c+s-n,d=l+o-r;a[o*33+s]=u>=0&&u<33&&d>=0&&d<33?i[d*33+u]:Math.round(255*Hm(t((c+s)*5,(l+o)*5),e))}return n=c,r=l,[(c+16)*5,(l+16)*5,165]}}return{size:33,data:a,update:o}}function Wm(e,t){let n=new Date(e-(t===`portage`?4:5)*36e5),r=(Date.UTC(2e3,n.getUTCMonth(),n.getUTCDate())-Date.UTC(2e3,0,1))/864e5,i=t===`harriet`?0:9,a=(e,t)=>Math.max(0,Math.min(1,(r-e)/(t-e)));return{spring:a(105+i,145+i),fall:a(248-i,288-i),bare:a(294-i,319-i)}}var{exp:Gm,pow:Km,max:qm,min:Jm}=Math,Ym=[.038,.098,.262],Xm=.045,Zm=(e,t,n)=>{let r=qm(0,Jm(1,(n-e)/(t-e)));return r*r*(3-2*r)},Qm=e=>{let t=qm(0,e);return 1/(t+.15*Km(t*57.3+3.885,-1.253))},$m=e=>Ym.map(t=>t+Xm+.22*e),eh=(e,t=0)=>$m(t).map(t=>Gm(-t*Qm(e)*.8));function th(e,t,n,r){let i=e[0]*t[0]+e[1]*t[1]+e[2]*t[2],a=$m(n),o=Xm+.22*n,s=Qm(e[1]),c=Qm(t[1]),l=.72,u=.75*(1+i*i),d=.42*(1-l*l)/Km(1.5184-2*l*i,1.5),f=1-.45*(1-Zm(.02,.34,t[1]))*(.5-.5*i);return a.map((e,t)=>{let n=1-Gm(-e*s),i=(Ym[t]*u+o*d)/e*n*Gm(-e*c*.34),a=[.1,.19,.36][t]*(1-Gm(-e*s*.55));return(i*.92*f+a)*r})}var nh=`
 float airmass(float y){float h=max(0.,y);return 1./(h+.15*pow(h*57.3+3.885,-1.253));}
 vec3 airlight(vec3 d,vec3 s,float mist,float light){
  float mu=dot(d,s),haze=${Xm}+.22*mist,m=airmass(d.y),ms=airmass(s.y);
  vec3 clean=vec3(${Ym}),t=clean+haze;
  float ray=.75*(1.+mu*mu),mie=.42*.4816/pow(1.5184-1.44*mu,1.5);
  float low=1.-smoothstep(.02,.34,s.y),side=1.-.45*low*(.5-.5*mu);
  vec3 seen=1.-exp(-t*m);
  vec3 direct=(clean*ray+haze*mie)/t*seen*exp(-t*ms*.34);
  vec3 spread=vec3(.1,.19,.36)*(1.-exp(-t*m*.55));
  return (direct*.92*side+spread)*light;
 }`,{sin:rh,cos:ih,sqrt:ah,PI:oh,max:sh,min:ch}=Math,lh={apostles:[.0045,.025,.046],portage:[.014,.034,.034],harriet:[.008,.026,.032],dowling:[.017,.028,.015]},uh=e=>.0025+.0046*e,dh=Array.from({length:12},()=>new xr),fh=[.08,-.42,.66,-.17,1.02,-.88,.36,-1.24,.55,-.3,1.45,-.66],ph=dh.map((e,t)=>7.3*.735**t*(1+.09*rh(t*2.4)));function mh(e,t,n,r,i,a){let o=uh(r)*.8,s=ch(1,r/3);dh.forEach((r,c)=>{let l=i+fh[c],u=ph[c]*sh(.35,ch(1.25,a/9)),d=2*oh/u,f=ah(9.81*d+73e-6*d**3);r.set(-rh(l)*d,ih(l)*d,(r.z+t*r.x+n*r.y-e*f)%(2*oh),ah(2*o/12)*(.35+.65*s))})}var hh=`
uniform mat4 textureMatrix;uniform vec4 trains[3];uniform vec3 origin;
varying vec4 worldPosition;varying float lift;
#include <common>
#include <fog_pars_vertex>
void main(){
 vec3 p=position;
 vec2 q=(modelMatrix*vec4(p,1.)).xz-origin.xz;
 lift=0.;
 for(int i=0;i<3;i++)lift+=trains[i].w*sin(dot(q,trains[i].xy)+trains[i].z);
 p.z+=lift;
 worldPosition=modelMatrix*vec4(p,1.);
 vec4 mvPosition=viewMatrix*worldPosition;
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,gh=({size:e,cut:t})=>`
uniform sampler2D mirrorSampler,normalSampler,bottomMap,grain;
uniform mat4 textureMatrix;
uniform vec4 trains[3],ripples[12];
uniform vec3 origin,eye,sunColor,sunDirection,bottomArea,boat,deep,skyLow,skyHigh;
uniform vec2 anchor,blow;
uniform bool plain;uniform int waves;
uniform float time,rough,gray,daylight,speed,spread,gale;
varying vec4 worldPosition;varying float lift;
#include <common>
#include <fog_pars_fragment>
float n(vec2 p){return texture2D(grain,p/256.).r;}
// The mirror pass drew the scene from below. Look it up where this ray would meet it, and use plain sky past its edges.
vec3 mirrored(vec3 p,vec3 r,float reach){
 vec4 m=textureMatrix*vec4(p+r*reach,1.);
 vec2 uv=m.xy/m.w,rim=smoothstep(vec2(0.),vec2(.05),uv)*smoothstep(vec2(0.),vec2(.05),1.-uv);
 vec3 open=mix(skyLow,skyHigh,pow(clamp(r.y,0.,1.),.45));
 float inside=m.w>0.?rim.x*rim.y:0.;
 return mix(open,texture2D(mirrorSampler,clamp(uv,.002,.998)).rgb,inside);
}
void main(){
 vec2 d=worldPosition.xz-boat.xy;
 vec2 q=vec2(dot(d,vec2(cos(boat.z),sin(boat.z))),dot(d,vec2(-sin(boat.z),cos(boat.z))));
 // Keep the water plane out of the recessed dinghy cockpit.
 ${t}
 vec2 rel=worldPosition.xz-origin.xz,at=rel+anchor;
 vec3 toEye=eye-worldPosition.xyz;
 float dist=length(toEye);
 vec3 V=toEye/dist;
 vec2 ax=dFdx(rel),ay=dFdy(rel);
 float px=max(length(ax),length(ay));
 // Cat's-paws: gusts roughen the surface in drifting patches.
 float gust=n((at-blow*time*2.)*.55)*.6+n((at-blow*time*1.2)*1.7+40.)*.4;
 gust=mix(.62,1.35,smoothstep(.3,.7,gust));
 vec2 slope=vec2(0.);
 float unseen=0.;
 // Slopes of every wave, dropping those too small for this pixel but keeping their roughness.
 for(int i=0;i<3;i++){
  vec4 w=trains[i];float k=length(w.xy),a=w.w*k,keep=1.-smoothstep(.12,.45,max(abs(dot(w.xy,ax)),abs(dot(w.xy,ay)))*.159);
  slope+=w.xy/k*a*keep*cos(dot(rel,w.xy)+w.z);unseen+=.5*a*a*(1.-keep*keep);
 }
 float share=sqrt(12./float(waves));
 for(int i=0;i<waves;i++){
  // Fewer ripples still run from the longest to the shortest.
  vec4 w=ripples[i*12/waves];float k=length(w.xy),a=w.w*gust*share,keep=1.-smoothstep(.12,.45,max(abs(dot(w.xy,ax)),abs(dot(w.xy,ay)))*.159);
  if(keep>0.)slope+=w.xy/k*a*keep*cos(dot(rel,w.xy)+w.z+1.7*slope.x);unseen+=.5*a*a*(1.-keep*keep);
 }
 vec2 drift=blow*time;
 vec2 fine=texture2D(normalSampler,at/6.-drift*.11).xy+texture2D(normalSampler,at.yx/2.-drift.yx*.31+.37).xy-1.;
 float small=sqrt(spread)*.8*gust,near=1.-smoothstep(.02,.4,px);
 vec2 broad=slope+fine*small*near*.45;
 slope+=fine*small*near;
 unseen+=.0008+small*small*(.05+.12*(1.-near));
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
 float facing=max(dot(N,V),.012);
 // Fresnel for a surface with roughness finer than a pixel (Bruneton and others, 2010).
 float s=sqrt(unseen);
 float F=.02+.98*pow(1.-facing,5.*exp(-2.69*s))/(1.+22.7*pow(s,1.5));
 // Images break up on the larger waves. The finest ripples only blur them.
 vec3 R=reflect(-V,normalize(vec3(-broad.x,1.,-broad.y)));
 R.y=abs(R.y)+.9*s*(1.-V.y);
 R=normalize(R);
 float reach=4.+dist*.4;
 vec3 up=vec3(0.,.55*s+.004,0.);
 vec3 mirror=mirrored(worldPosition.xyz,R,reach);
 // Roughness too fine to see smears the image up and down.
 if(!plain)mirror=.5*mirror+.25*mirrored(worldPosition.xyz,normalize(R+up),reach)+.25*mirrored(worldPosition.xyz,normalize(R+vec3(0.,max(-.8*up.y,.004-R.y),0.)),reach);
 // Light that went in and came back: deep water, greener where sun shines through a crest.
 float sunUp=smoothstep(-.02,.12,sunDirection.y);
 float height=0.;for(int i=0;i<3;i++)height+=abs(trains[i].w);
 float crest=clamp(lift/max(.05,height)*.5+.5,0.,1.);
 vec3 body=deep*(.55*daylight+.2*sunColor*sunUp)*(.75+.5*crest);
 float through=pow(max(0.,dot(normalize(vec3(sunDirection.x,.0,sunDirection.z)+1e-4),-V)),3.);
 body+=vec3(.01,.07,.065)*sunColor*sunUp*(.03+.35*through)*crest*crest*clamp(length(slope)*2.2,0.,1.)*min(1.,height*2.);
 vec2 bedUV=(worldPosition.xz-bottomArea.xy)/bottomArea.z;
 float seen=texture2D(bottomMap,bedUV+.5).r*(1.-smoothstep(.33,.48,length(bedUV)));
 if(seen>.004){
 float sand=n(at*3.1)*.6+n(at*11.+slope*9.)*.4;
 vec3 bed=mix(vec3(.05,.12,.075),vec3(.3,.26,.15),sand)*(.35*daylight+.25*sunColor*sunUp);
 body=mix(body,bed,seen*.86);
 }
 vec3 color=mix(body,mirror,F);
 // Sun glitter from the same slopes.
 vec3 H=normalize(V+sunDirection);
 float a2=2.*unseen+.0006,nh=max(dot(N,H),0.),t=nh*nh*(a2-1.)+1.;
 float shine=a2/(PI*t*t)*(.02+.98*pow(1.-max(dot(V,H),0.),5.))/(4.*max(facing,.12));
 color+=min(shine*sunUp,7.)*sunColor;
 // The hull shades the water beside it.
 q/=${e.toFixed(3)};
 color*=.5+.5*smoothstep(1.3,3.1,length(q*vec2(1.,.39)));
 // Whitecaps from about force 4, broken along the crests.
 float foam=0.,cover=smoothstep(6.,19.,gale)*.1;
 if(gale>5.5){
 float cap=n(at*2.3-drift*1.4)*.5+n(at*vec2(6.1,5.3)-drift*2.)*.3+n(at*17.)*.2;
 foam=smoothstep(.80-cover,.88-cover,cap*.75+crest*.3)*smoothstep(5.5,9.,gale);
 float lace=n(at*31.+slope*6.)*.6+n(at*73.)*.4;
 foam*=smoothstep(.25,.7,lace+foam*.3)*(1.-smoothstep(300.,1400.,dist));
 }
 // Bow wave and quarter wave alongside the moving hull.
 if(speed<0.)q.y=-q.y;
 q.x+=sin(q.y*.7+time)*.12;
 float x=abs(q.x),z=q.y+5.;
 float wake=smoothstep(0.,3.,z)*exp(-abs(x-1.1-z*.17)*3./(1.+max(0.,z)*.07))*exp(-max(z,0.)*.045);
 wake+=smoothstep(8.,11.,z)*exp(-abs(x-1.1)*1.1)*exp(-abs(z-11.)*.09);
 wake*=(1.-smoothstep(6.,12.,z))*(.74+.36*min(rough,1.6))*abs(speed);
 if(wake>.03){
 vec2 run=q*vec2(9.,5.)+vec2(0.,-time*22.*speed);
 float churn=n(run)*.45+n(run*2.3+17.)*.33+n(run*5.1)*.22;
 float froth=smoothstep(.62-.5*min(wake,1.),.95-.42*min(wake,1.),churn)*smoothstep(.03,.3,wake);
 foam=clamp(foam+froth*.92,0.,1.);
 }
 vec3 white=vec3(.72,.78,.8)*(.42*skyHigh+.5*skyLow+.26*sunColor*sunUp+.004);
 color=mix(color,white,foam);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,{sin:_h,cos:vh,abs:yh,hypot:bh,min:xh,max:Sh}=Math;function Ch(){let e=new Uint8Array(65536),t=7,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff,r=[8,16,32,64].map(e=>({k:e,v:Array.from({length:e*e},n)}));for(let t=0;t<128;t++)for(let n=0;n<128;n++){let i=0;r.forEach(({k:e,v:r},a)=>{let o=n*e/128,s=t*e/128,c=o|0,l=s|0,u=o-c,d=s-l,f=(t,n)=>r[n%e*e+t%e];i+=[.34,.28,.22,.16][a]*((f(c,l)*(1-u)+f(c+1,l)*u)*(1-d)+(f(c,l+1)*(1-u)+f(c+1,l+1)*u)*d)});let a=255*Sh(0,xh(1,(i-.42)*4.6));e.set([a,a,a,255],(t*128+n)*4)}let i=new Xa(e,128,128);return i.wrapS=i.wrapT=Ve,i.magFilter=qe,i.minFilter=Ye,i.generateMipmaps=!0,i.needsUpdate=!0,i}function wh(e,t){let n=[],r=new ra,i=[],a=new Hi(new Float32Array(1152),3),o=new Hi(new Float32Array(1536),4);for(let e=1;e<64;e++)for(let t of[0,1,3,4]){let n=e*6+t;i.push(n-6,n,n+1,n-6,n+1,n-5)}let s=new Hi(new Float32Array(768),2);r.setAttribute(`position`,a),r.setAttribute(`color`,o),r.setAttribute(`uv`,s),r.setIndex(i);let c=new qa(r,new Fa({color:0xffffff,alphaMap:Ch(),vertexColors:!0,transparent:!0,depthWrite:!1,side:2})),l=new ra,u=new Hi(new Float32Array(288),3);l.setAttribute(`position`,u);let d=new jo(l,new Eo({color:0xeafaff,size:.057*Math.sqrt(t),transparent:!0,opacity:.64,depthWrite:!1}));c.frustumCulled=d.frustumCulled=!1,e.add(c,d);let f,p=0;return(e,i,m,h,g,_,v,y,b,x=1)=>{c.material.color.setRGB(.8*x,.88*x,.92*x),d.material.color.setRGB(x,x,x);let S=g<0,C=h+(S?Math.PI:0),w=xh(1,yh(g)/6),T=vh(C),E=_h(C);(b||!f||e<f.t||bh(i-f.x,m-f.z)>12*t||f.reverse!==S)&&(n.length=0),f={x:i,z:m,t:e,reverse:S},n.length&&e-n[n.length-1].t>18&&n.pop();let D=i-4.8*t*E,O=m+4.8*t*T;w>.04&&(!n.length||bh(D-n[0].x,O-n[0].z)>.48*t)&&(p+=n.length?bh(D-n[0].x,O-n[0].z):0,n.unshift({x:D,z:O,right:T,aft:E,t:e,speed:w,run:p}),n.length>64&&n.pop());let k=xh(n.length,y?28:64);c.visible=k>1,r.setDrawRange(0,Sh(0,k-1)*24);for(let r=0;r<k;r++){let i=n[r],c=e-i.t,l=.95*i.speed*Sh(0,1-c/18)**1.6*(1-r/(y?28:64));for(let e=0;e<6;e++){let n=e<3?-1:1,u=r*6+e,d=t*n*(1+c*.43+(e%3-1)*(.6+c*.2)+.13*_h(r+c)),f=i.x+d*i.right,p=i.z+d*i.aft;a.setXYZ(u,f,v(f,p)+.028,p),s.setXY(u,d/(2.4*t)+.5,i.run/(2.9*t)),o.setXYZW(u,1,1,1,e%3==1?l*(.78+.22*_h(i.t*17)):0)}}if(a.needsUpdate=o.needsUpdate=s.needsUpdate=!0,d.visible=w>.15&&!y,!d.visible)return;let A=w*xh(1,.26+_),j=Math.floor(96*A);l.setDrawRange(0,j);for(let n=0;n<j;n++){let r=(e*2.5+n*.618)%1,a=(n%2?1:-1)*t*(.76+r*(1.1+.46*_h(n))),o=t*(-4.4+r*(1.7+w)+.4*_h(n*9)),s=i+a*T-o*E,c=m+a*E+o*T;u.setXYZ(n,s,v(s,c)+.035+t*A*r*(1-r)*(2.6+_h(n*3)),c)}u.needsUpdate=!0}}var{sin:Th,cos:Eh,hypot:Dh,PI:Oh}=Math,kh=Zp===`harriet`,Ah=kh?1100:800,jh=new Path2D;function Mh(e,t){e.moveTo(...t[0]);for(let n of t.slice(1))e.lineTo(...n)}var Nh=new Path2D,Ph=new Path2D,Fh=new Path2D;if(om){for(let e of om.roads)e.path=new Path2D,Mh(e.path,e.line),Nh.addPath(e.path);for(let e of om.trails||[])Mh(jh,e);for(let[e,t,,n,r,i]of om.buildings){let a=new Path2D;a.rect(-n/2,-r/2,n,r),Ph.addPath(a,new DOMMatrix([Eh(i),-Th(i),Th(i),Eh(i),e,t]))}for(let[e,t,n,r]of om.docks)Fh.moveTo(e,t),Fh.lineTo(n,r)}function Ih(e){let t=document.createElement(`canvas`);t.width=t.height=2048;let n=t.getContext(`2d`),r=t.width/(2*Ah);n.translate(1024,1024),n.scale(r,r),n.fillStyle=`#82944d`,n.fillRect(-Ah,-Ah,2*Ah,2*Ah);for(let t=0;t<24e3;t++)n.fillStyle=t%2?`#32492a18`:`#dbbb7421`,n.beginPath(),n.arc((e()*2-1)*Ah,(e()*2-1)*Ah,4+e()*15,0,2*Oh),n.fill();for(let[e,t,,r,i]of om.buildings)n.fillStyle=`#aac06381`,n.beginPath(),n.ellipse(e,t,r*1.3,i*1.5,0,0,2*Oh),n.fill();n.lineJoin=n.lineCap=`round`;for(let[e,t]of[[6,`#a3a15f`],[2,`#b8ae91`],[0,`#686964`]])for(let r of om.roads)n.lineWidth=r.width+e,n.strokeStyle=!e&&r.width<5?`#bab499`:t,n.stroke(r.path);if(kh){for(let e of om.beaches)n.lineWidth=17,n.strokeStyle=`#dec993`,n.beginPath(),Mh(n,e),n.stroke();n.lineWidth=3,n.strokeStyle=`#d6c5a3`,n.stroke(jh),n.beginPath(),Mh(n,om.garden),n.fillStyle=`#586b30`,n.fill(),n.strokeStyle=`#ead9b8`,n.stroke();for(let e=1;e<7;e++)for(let t=1;t<6;t++){let[[r,i],[a,o],,[s,c]]=om.garden;n.fillStyle=[`#ad344f`,`#f1c3ce`,`#f9e5a7`][e%3],n.fillRect(r+(a-r)*e/7+(s-r)*t/6-2,i+(o-i)*e/7+(c-i)*t/6-2,4,4)}}for(let[e,t,,r]of om.trees)n.fillStyle=`#162b1e52`,n.beginPath(),n.ellipse(e-r*.23,t-r*.12,r*.54,r*.32,.4,0,2*Oh),n.fill();n.fillStyle=`#251c19a0`,n.translate(-2.6,-1.3),n.fill(Ph),n.resetTransform();for(let e=0;e<4;e++){let e=n.createLinearGradient(0,0,0,130);e.addColorStop(0,`#586b3e`),e.addColorStop(1,`#586b3e00`),n.fillStyle=e,n.fillRect(0,0,2048,130),n.translate(2048,0),n.rotate(Oh/2)}let i=new Po(t);return i.anisotropy=8,i.colorSpace=un,new Sc({map:i,side:2})}var Lh={value:new H(1,0,0)};function Rh(e){let t=document.createElement(`canvas`);t.width=1536,t.height=640;let n=t.getContext(`2d`);n.scale(2,2);for(let t=0;t<3;t++){let r=128+t*256,i=[98,82,66][t],a=[92,104,112][t];n.strokeStyle=`#4d4033`,n.lineCap=`round`,n.lineWidth=8,n.beginPath(),n.moveTo(r,320),n.quadraticCurveTo(r+5,240,r-2,150),n.stroke();for(let t=0;t<16;t++){let a=250-t*8,o=t%2?1:-1;n.lineWidth=4.5-t*.2,n.beginPath(),n.moveTo(r,a),n.quadraticCurveTo(r+o*30,a-22,r+o*(35+e()*i*.55),a-45-e()*30),n.stroke()}let o=[];for(let n=0;n<74;n++){let n=e()*2*Oh,s=.25+.75*Math.sqrt(e()),c=1+.16*Th(n*3+t*2)+.1*Th(n*5+t);o.push([r+Eh(n)*s*i*c,122+Th(n)*s*a*c*.98,11+e()*17,e()])}o.sort((e,t)=>e[3]-t[3]);for(let[r,i,s,c]of o){let o=(122+a-i)/(2*a);for(let a=0;a<s*13;a++){let a=e()*Oh*2,l=e()**.6*s,u=Th(a)*l*.72,d=14+c*10+o*9-u/s*13+e()*9;n.fillStyle=`hsl(`+(79+t*7+e()*14)+` `+(27+e()*12)+`% `+Math.max(5,d)+`%)`;let f=1+e()*2.4;n.fillRect(r+Eh(a)*l,i+u,f,1+e()*1.7)}}}let r=new Po(t);r.colorSpace=un;let i=new Sc({map:r,side:2,alphaTest:.42,vertexColors:!0});return i.onBeforeCompile=e=>{e.uniforms.season=Lh,e.fragmentShader=`uniform vec3 season;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
   #include <map_fragment>
   if(diffuseColor.g>diffuseColor.r){
    float kind=floor(vMapUv.x*3.);
    float turn=smoothstep(kind*.14,.7+kind*.14,season.y);
    vec3 pigment=kind<.5?vec3(2.4,.26,.08):kind<1.5?vec3(2.55,1.48,.08):vec3(2.36,.74,.09);
    vec3 green=diffuseColor.rgb*mix(vec3(1.45,1.28,.8),vec3(1.),season.x);
    diffuseColor.rgb=mix(green,pigment*diffuseColor.g,turn);
    float cover=min(season.x*1.7,1.-season.z);
    if(cover<1. && fract(sin(dot(floor(vMapUv*vec2(240.,100.)),vec2(14.31,78.7)))*4375.5)>=cover)discard;
   }`)},i}function zh(e,t){let n=kh?27001600:2858300,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0)/4294967296,{verts:i,faces:a}=om.terrain,o=new ra;o.setAttribute(`position`,new Gi(i.flatMap(([e,t,n])=>[e,n,t]),3)),o.setAttribute(`uv`,new Gi(i.flatMap(([e,t])=>[.5+e/(2*Ah),.5-t/(2*Ah)]),2)),o.setIndex(a),o.computeVertexNormals(),e.add(new qa(o,Ih(r)));let s=[],c=[],l=[],u=[],d=2638155;function f(e,t,n,r,i,a,o,s,c=0,l=0){e.push([t,n,r,i,a,o,s,c,l])}for(let[e,t,n,i,a,o,l]of om.buildings){let u=i*.97,p=a*.97,m=i*a>79,h=m?3.2+(r()<(kh?.8:.22)?2.2:0):2.65,g=Math.min(3.6,p*(.19+.1*r())),_=Math.atan2(g,p/2),v=[4539202,8862509,2377790,0xa2a5a2][l],y=[9197365,0xab7950,7617840,5400923,0xc7ba9f,0xdcc8a4,7505290][Math.floor(r()*7)],b=r()>.35?0xf7edd1:5518621,x=(r,i,a,c,l,u,d,p=0,m=s)=>f(m,r,e+Eh(o)*i+Th(o)*c,n+a,t-Th(o)*i+Eh(o)*c,l,u,d,o,p);x(6577747,0,-1.45,0,u,3,p),x(y,0,h/2,0,u,h,p),x(y,0,h,0,u,g,p,0,c);for(let e of[-1,1]){let t=p/4+.19;x(v,0,h+g-t*Math.tan(_),e*t,u+.85,.21,(p/2+.48)/Eh(_),e*_),x(b,0,h-.25,e*(p/2+.32),u+.85,.19,.13);for(let t of[-1,1])x(b,e*(u/2-.04),h/2,t*p/2,.14,h,.13);for(let t=-1;t<=1;t+=2)x(b,e*u/2,1.7,t*p*.245,.09,1.34,1.3),x(d,e*(u/2+.06),1.7,t*p*.245,.07,1.16,1.13)}if(m){let e=Math.min(5,Math.max(3,Math.floor(u/2.6)));for(let t=0;t<(h>4?2:1);t++)for(let n=0;n<e;n++){let r=u*((n+.5)/e-.5),i=!t&&n===Math.floor(e/2),a=i?1.14:1.69+t*2.1,o=i?2.23:1.44,s=i?1.08:Math.min(2.25,u/e*.73);x(b,r,a,p/2+.04,s+.2,o+.16,.13),x(i?5714717:d,r,a,p/2+.12,s,o,.06),i||x(b,r,a,p/2+.16,.065,o,.04)}if(r()<.59&&x(7619640,u*.28,h+g-.2,-p*.14,.63,2.1,.7),r()<.68){x(0xa27446,0,.06,p/2+.95,u*.84,.24,1.9);for(let e=0;e<6;e++)x(b,(e-2.5)*u*.162,.47,p/2+1.82,.1,1,.1);x(b,0,.97,p/2+1.82,u*.84,.1,.1)}}else x(b,0,1.08,p/2+.04,Math.min(4,u*.68),2.25,.09)}for(let[e,t,n,r]of om.docks){let i=Dh(n-e,r-t),a=Math.atan2(n-e,r-t);f(s,0xc8ac82,(e+n)/2,.67,(t+r)/2,1.42,.24,i+.8,a);for(let e=0;e<i;e+=3.8)for(let t of[-1,1])f(s,6773319,n-Th(a)*e+Eh(a)*t*.65,.2,r-Eh(a)*e-Th(a)*t*.65,.12,1.65,.12,a)}for(let[e,t,n,i]of om.trees)(r()<(kh?.17:.53)?u:l).push([e,n,t,i]);let p=new Sc({side:2}),m=new Ro,h=new ra;h.setAttribute(`position`,new Gi([-.5,0,-.5,.5,0,-.5,0,1,-.5,-.5,0,.5,.5,0,.5,0,1,.5],3)),h.setIndex([0,3,4,0,4,1,2,5,3,3,0,2,2,1,4,2,4,5]),h.computeVertexNormals();for(let[t,n]of[[s,m],[c,h]]){let r=new ao(n,p,t.length),i=new $r;t.forEach(([e,t,n,a,o,s,c,l,u],d)=>{i.position.set(t,n,a),i.scale.set(o,s,c),i.rotation.set(u,l,0,`YXZ`),i.updateMatrix(),r.setMatrixAt(d,i.matrix),r.setColorAt(d,new U(e))}),e.add(r)}g(u,t,[0,382,690,1060,1460,1774],2.4),g(l,Rh(r),[0,256,512,768],2.4);function g(t,n,i,a){let o=[],s=[],c=[],l=[],u=[],d=i.at(-1),f=0;for(let[e,n,p,m]of t){let t=f++%2?c:s,h=Math.floor(r()*(i.length-1)),g=(i[h]+4)/d,_=(i[h+1]-4)/d,v=r()*Oh,y=.52+r()*.57;for(let r of[v,v+Oh/2]){let i=o.length/3;for(let t=0;t<4;t++){let i=t%2,s=t>>1,c=(i-.5)*m*(_-g)*a;o.push(e+Eh(r)*c,n-.6+s*m,p+Th(r)*c),l.push(i?_:g,s),u.push(y*(s?.83:.54),y,y*.8)}t.push(i,i+1,i+2,i+1,i+3,i+2)}}let p=new ra;p.setAttribute(`position`,new Gi(o,3)),p.setAttribute(`uv`,new Gi(l,2)),p.setAttribute(`color`,new Gi(u,3)),p.setIndex([...s,...c]);let m=new qa(p,n);m.userData.forest={all:s.length+c.length,half:s.length},e.add(m)}}function Bh(e,t,n,r){if(e.save(),e.lineCap=e.lineJoin=`round`,e.strokeStyle=`#566453`,e.lineWidth=Math.max(9,5/t),e.stroke(Nh),e.strokeStyle=`#f4e4ba`,e.lineWidth=Math.max(5.7,3/t),e.stroke(Nh),n){if(kh){e.strokeStyle=`#315d4a`,e.lineWidth=Math.max(2.6,2.5/t),e.setLineDash([8/t,4/t]),e.stroke(jh),e.setLineDash([]);let[n,r]=om.bandshell;e.fillStyle=`#30425d`,e.fillRect(n-15,r-7,30,14)}e.strokeStyle=`#dec295`,e.lineWidth=Math.max(1.8,3/t),e.stroke(Fh),e.fillStyle=`#694837`,e.fill(Ph),e.strokeStyle=`#ffe6c2`,e.lineWidth=.95/t,e.stroke(Ph),e.fillStyle=`#174033`,e.strokeStyle=`#f9f6d8`,e.lineWidth=5/t,e.font=`600 `+(r?28:20)/t+`px Inter Variable`;let n=kh?[[-640,-210,-1.19,`W Lake Harriet Pkwy`],[737,68,-1.22,`E Lake Harriet Pkwy`],[520,-735,0,`Lyndale Park`]]:[[-450,20,-Oh/2],[490,55,-Oh/2],[96,-610,.02]];n.forEach(([t,r,i],a)=>{e.save(),e.translate(t,r),e.rotate(i);let o=kh?n[a][3]:om.roads[a].name;e.strokeText(o,0,0),e.fillText(o,0,0),e.restore()})}e.restore()}var{PI:Vh,sin:Hh,cos:Uh,asin:Wh,atan2:Gh,acos:Kh}=Math,qh=Vh/180,Jh=e=>(e%360+360)%360,Yh=e=>String(Math.round(Jh(e))%360).padStart(3,`0`)+`°`;function Xh(e,t){let n=lm-t/111172,r=e/(111508*Uh(n*qh));return[n-r*r*qh*Hh(n*qh)*Uh(n*qh)/2,um+r]}function Zh(e,t){let n=(t-um)*qh;return[n*6389550*Uh(e*qh),-(e-lm)*111172-n*n*3194775*Hh(e*qh)*Uh(e*qh)]}function Qh(e,t,n){let[r,i]=Xh(t,n),a=r*qh,o=e/864e5-10957.5,s=(280.46061837+360.98564736629*o+i)*qh,c=qh*(23.4393-3.563e-7*o),l=(i-um)*Hh(a);function u(e,t,n=!1){let r=Gh(Hh(e)*Uh(c)-Math.tan(t)*Hh(c),Uh(e)),i=Wh(Hh(t)*Uh(c)+Uh(t)*Hh(c)*Hh(e)),o=s-r,u=Jh(Gh(-Hh(o),Math.tan(i)*Uh(a)-Uh(o)*Hh(a))/qh),d=Wh(Hh(a)*Hh(i)+Uh(a)*Uh(i)*Uh(o));n&&(d-=.95*qh*Uh(d));let f=(u-l)*qh;return{bearing:u,alt:d/qh,vector:[Hh(f)*Uh(d),Hh(d),-Uh(f)*Uh(d)]}}let d=(357.5291+.98560028*o)*qh,f=(280.46646+.98564736*o+1.9148*Hh(d)+.02*Hh(2*d))*qh,p=(218.316+13.176396*o)*qh,m=(93.272+13.22935*o)*qh,h=(134.963+13.064993*o)*qh,g=(297.85+12.190749*o)*qh,_=p+qh*(6.289*Hh(h)+1.274*Hh(2*g-h)+.658*Hh(2*g)+.214*Hh(2*h)-.186*Hh(d)-.114*Hh(2*m)),v=qh*(5.128*Hh(m)+.28*Hh(h+m)+.277*Hh(h-m)+.173*Hh(2*g-m)),y=(1-Uh(_-f)*Uh(v))*.5;return{sun:u(f,0),moon:u(_,v,!0),phase:y,gridAngle:l,sidereal:s,day:Math.max(0,Math.min(1,(Hh(u(f,0).alt*qh)+.11)*3.45))}}var $h=[[44.975975,-93.272499,241.4],[44.976311,-93.268585,236.5],[44.976795,-93.270966,236.3],[44.978111,-93.27282,203.6],[44.973743,-93.270004,177.2],[44.977222,-93.267609,171],[44.977261,-93.249863,166.7],[44.977985,-93.270721,164.1],[44.981483,-93.269318,159.3],[44.978176,-93.268028,153.5],[44.97517,-93.269165,151.6],[44.97369,-93.276237,149.9],[44.977123,-93.273529,144.6],[44.981792,-93.263023,142.9],[44.975662,-93.273842,142.5],[44.973839,-93.272522,142.3],[44.974232,-93.267555,138.5],[44.974468,-93.271515,136.6],[44.98304,-93.2768,127.4],[44.977425,-93.266708,126.8],[44.975819,-93.26664,123.2],[44.978439,-93.271957,123.1],[44.977753,-93.27343,119.4],[44.976341,-93.275162,117.6],[44.977222,-93.268753,114.8],[44.969086,-93.280228,114.1],[44.969215,-93.248299,111.1],[44.978443,-93.268669,108.4],[44.977608,-93.265188,103.9],[44.981194,-93.26577,103.8],[44.979885,-93.269112,101.7],[44.970135,-93.276619,99.8],[44.976667,-93.26764,97.9],[44.975567,-93.272957,97],[44.982704,-93.265114,96.2],[44.979076,-93.268959,95],[44.98595,-93.257431,95],[44.97744,-93.269722,94.7],[44.97073,-93.280334,94.2],[44.971493,-93.272614,91.9],[44.985939,-93.253258,91.4]],eg=Zh(...$h[2]);function tg(e){let t=document.createElement(`canvas`);t.width=256,t.height=512;let n=t.getContext(`2d`);n.fillStyle=`#96a5b2`,n.fillRect(0,0,256,512);for(let e=0;e<512;e+=10)for(let t=0;t<256;t+=16)n.fillStyle=(t*7+e*13)%29<12?`#fafcff`:`#e3ecf6`,n.fillRect(t,e,14,8);let r=new Po(t);r.colorSpace=un;let i=[];function a(e,t,n,r,a,o,s){i.push([e,(r+n)*.5,t,a,r-n,o,s])}let o=[3427944,6849691,0xe6c697,8945010,7240071,4613248,9082523];$h.forEach(([t,n,r],i)=>{let[s,c]=Zh(t,n),l=6+r,u=o[i%o.length],d=30+i*13%19,f=34+i*7%21;if(i===0){a(s,c,6,l,52,40,u),a(s,c,6,l,40,52,u);for(let e of[-9,9])a(s+e,c,l,l+29,1.8,1.8,4478823)}else if(i===1){a(s,c,6,l-20,49,42,u);let t=new qa(new Bo(25,25,22,30,1,!0,-2,4.7),new Sc({color:0xb4c8d1,side:2}));t.position.set(s,l-11,c),e.add(t)}else if(i===2){a(s,c,6,l-36,50,55,u);for(let e=0;e<4;e++)a(s,c,l-36+9*e,l-27+9*e,42-9*e,47-9*e,u)}else a(s,c,6,l,d,f,u),i%3==1&&a(s,c,l,l+4,d*.46,f*.55,8750209)});let s=new ao(new Ro,new Sc({map:r}),i.length),c=new $r;i.forEach(([e,t,n,r,i,a,o],l)=>{c.position.set(e,t,n),c.scale.set(r,i,a),c.rotation.y=.53,c.updateMatrix(),s.setMatrixAt(l,c.matrix),s.setColorAt(l,new U(o))}),e.add(s)}var{sin:ng,cos:rg,hypot:ig,abs:ag,PI:og,min:sg,max:cg}=Math,lg=og/180,ug=1.87,dg=.53,fg=1.68;function pg([e,t],[n,r],i,a){let o=n-e,s=r-t,c=o*o+s*s,l=cg(0,sg(1,((i-e)*o+(a-t)*s)/c));return[ig(i-e-o*l,a-t-s*l),l]}function mg(e,t,n,r){let i=e.floats.map(({from:e,to:t})=>{let n=ig(t[0]-e[0],t[1]-e[1]);return{from:[e[0]-(t[0]-e[0])/n*8,e[1]-(t[1]-e[1])/n*8],to:e}});function a(t,a){for(let{from:n,to:r,width:i}of e.piers)if(pg(n,r,t,a)[0]<=i/2-.15)return ug;for(let{from:n,to:r}of e.floats)if(pg(n,r,t,a)[0]<=1.1)return dg;for(let{from:e,to:o}of i){let[i,s]=pg(e,o,t,a);if(i<=.9)return cg(dg+(r(...e)-dg)*(1-s),n(t,a)?r(t,a):0)}for(let{from:n,to:r}of e.fingers)if(pg(n,r,t,a)[0]<=.5)return .49000000000000005;return n(t,a)&&e.inTown(t,a)?r(t,a):null}function o(e,n){for(let r of t){let t=e-r.x,i=n-r.z;if(ag(t)>40||ag(i)>40)continue;let a=[`steeple`,`chapel`,`shed`].includes(r.kind),o=a?r.d:r.w,s=a?r.w:r.d,c=r.yaw+(a?og/2:0),l=t*rg(c)-i*ng(c),u=t*ng(c)+i*rg(c);if(ag(l)<o/2+.45&&ag(u)<s/2+.45)return!0}return!1}return{ground:a,blocked:o,ramps:i}}function hg(e,t,n){let r=null;for(let{from:i,to:a,width:o}of e.piers){let[s,c]=pg(i,a,t,n);(!r||s<r.d)&&(r={d:s,x:i[0]+(a[0]-i[0])*c,z:i[1]+(a[1]-i[1])*c,width:o,stem:i===e.piers[0].from})}if(!r||r.d>r.width/2+14)return null;let[i,a]=e.piers[0].to,o=ig(i-r.x,a-r.z)>3,[s,c]=r.stem||!o?[-e.out[0],-e.out[1]]:[i-r.x,a-r.z];return{x:r.x,z:r.z,y:ug,a:(Math.atan2(s,-c)/lg+360)%360,pitch:0}}function gg(e,t,n,{ground:r,blocked:i}){let a=(e.a+(t.turn||0)*95*n+360)%360,o=a*lg,s=(t.ahead||0)*5*(t.ahead<0?.6:1)*n,c=ng(o)*s,l=-rg(o)*s,u=(t,n)=>{let a=r(t,n);return a!==null&&!i(t,n)&&ag(a-e.y)<cg(.9,ag(s)*2.2)?a:null},d=e.x,f=e.z,p=e.y,m=!1;for(let[t,n]of[[c,l],[c,0],[0,l]]){let r=u(e.x+t,e.z+n);if(r!==null){d=e.x+t,f=e.z+n,p=r,m=!0;break}}let h=!!s&&!m;return{...e,x:d,z:f,a,y:e.y+(p-e.y)*sg(1,n*12),stopped:h}}var _g={0:`Rittenhouse Avenue`,[-112]:`Manypenny Avenue`,112:`Washington Avenue`};function vg(e,t,n){let r=null;for(let e of t)if(e.name){let t=ig(e.x-n.x,e.z-n.z)-cg(e.w,e.d)/2;t<16&&(!r||t<r.d)&&(r={d:t,name:e.name})}if(r)return r.name;if(yg(e,n))return yg(e,n);let[i,a]=e.place(n.x,n.z);if(i<0){for(let t of e.avenues)if(_g[t]&&ag(a-t)<7)return _g[t]}return null}function yg(e,t){for(let{name:n,from:r,to:i,width:a}of e.piers)if(pg(r,i,t.x,t.z)[0]<=a/2)return`City Dock`;for(let{from:n,to:r}of e.floats)if(pg(n,r,t.x,t.z)[0]<=2)return`Marina`;return null}var{sin:bg,cos:xg,atan2:Sg,hypot:Cg,floor:wg,PI:Tg}=Math,Eg=Tg/180;function Dg(e,t,n,r,i,a){let o=new qa(t,new Sc({color:n}));return e.add(o),o.position.set(r,i,a),o}var Og=(e,t,n,r,i,a,o,s)=>Dg(e,new Ro(a,o,s),t,n,r,i),kg=(e,t,n,r,i,a,o)=>Dg(e,new Bo(a,a,o,12),t,n,r,i),Ag=fm.find(e=>!e.name&&!e.surround),jg=[];Ag&&Ag.edge.forEach(([e,t],n)=>{let[r,i]=Ag.edge[(n+1)%Ag.edge.length];Math.max(t,i)>=28800&&Math.min(t,i)<=30600&&jg.push([e,t,r,i])});function Mg(e,t){let n=!1;for(let[r,i,a,o]of jg)i>t!=o>t&&e<r+(a-r)*(t-i)/(o-i)&&(n=!n);return n}var Ng=Ag?ge(Ag):()=>2,Pg=Ag?be(Mg,Ng):{buildings:[],trees:[]},Fg=mg(w,Pg.buildings,Mg,Ng),Ig=null;function Lg(e,t){let n=[],r=[],i=[],a=[],o=[],s=[],c=(e,t,n,r,i,a,o,s,c=0,l=0)=>e.push([t,n,r,i,a,o,s,c,l]),l=1883,u=()=>(l=Math.imul(l,1664525)+0x3c6ef35f>>>0)/4294967296,d=()=>u()<.45?o:a,f=({x:e,y:t,z:n,yaw:r})=>(i,a,o,s,l,u,d,f,p=0,m=0)=>c(i,a,e+xg(r)*o+bg(r)*l,t+s,n-bg(r)*o+xg(r)*l,u,d,f,r+p,m);function p(e,t,a,o,s,c=1){let l=f(e);l(n,7038041,0,-1.4,0,e.w+.3,3,e.d+.3),l(n,o,0,t/2,0,e.w,t,e.d),l(i,o,0,t,0,e.w,a,e.d),l(r,s,0,t,0,e.w+.9,a*(1+.9/e.d),e.d+.9);let u=Math.max(2,wg(e.w/3));for(let t=0;t<c;t++)for(let n=0;n<u;n++)for(let r of[-1,1])l(d(),2835020,e.w*((n+.5)/u-.5),1.55+t*2.7,r*(e.d/2+.04),1.05,1.35,.1);return c&&(l(n,3811874,0,1.05,e.d/2+.09,1.05,2.1,.12),l(n,0x9a958a,0,.1,e.d/2+.6,1.7,.24,1)),l}let m=[0xf4f0e6,0xf4f0e6,0xece3cc,0xd3dcd9,0xdccca6,0xbcc8b4,0xa3b1bb,0xcfa98e],h=[4868166,6113858,3752522,7155495],g=[9194042,8011571,0x9b5b45,7622719,0xcbb89a,0xd8d2c4,5792878,9071178],_=8211515;for(let t of Pg.buildings)if(t.kind===`house`)p(t,3+(t.floors-1)*2.6,Math.min(4.4,t.d*.34),m[t.tone],h[t.tone%4],t.floors);else if(t.kind===`store`){let e=f(t),r=t.floors*3.4+.7;e(n,7038041,0,-1.4,0,t.w+.2,3,t.d+.2),e(n,g[t.tone],0,r/2,0,t.w,r,t.d),e(n,4143670,0,r+.2,0,t.w+.5,.4,t.d+.5);let i=Math.max(2,wg(t.w/3.2));for(let r of[-1,1]){e(d(),2835020,0,1.6,r*(t.d/2+.04),t.w*.78,2.1,.1),e(n,3811874,0,1.1,r*(t.d/2+.1),1.2,2.2,.12);for(let n=1;n<t.floors;n++)for(let a=0;a<i;a++)e(d(),2835020,t.w*((a+.5)/i-.5),1.9+n*3.4,r*(t.d/2+.04),1.1,1.7,.1)}}else if(t.kind===`steeple`){let r={...t,w:t.d,d:t.w,yaw:t.yaw+Tg/2},i=p(r,9,7.5,_,4014660);i(n,_,-t.d/2-2.4,11,0,6.2,22,6.2),i(n,0xd9d2c0,-t.d/2-2.4,20.4,0,6.6,.5,6.6);let a=new qa(new Vo(4.5,16,4),new Sc({color:3951172})),o=-t.d/2-2.4;a.position.set(t.x+xg(r.yaw)*o,t.y+30,t.z-bg(r.yaw)*o),a.rotation.y=t.yaw+Tg/4,e.add(a)}else if(t.kind===`chapel`){let e=p({...t,w:t.d,d:t.w,yaw:t.yaw+Tg/2},4.4,5.2,8088152,4472892);e(n,8088152,-t.d/2+1.5,11,0,2.1,3,2.1),e(n,4472892,-t.d/2+1.5,13,0,2.6,1,2.6)}else if(t.kind===`courthouse`){let e=p(t,10.5,4.2,9067076,4869970,2);for(let r=0;r<4;r++)e(n,0xe9e2d0,(r-1.5)*3.4,5,t.d/2+2.4,.75,10,.75);e(n,0xe9e2d0,0,10.3,t.d/2+1.5,13,.8,3.4),e(n,0xe9e2d0,0,16.4,0,4.6,4.4,4.6),e(n,4869970,0,19,0,5.2,.8,5.2)}else if(t.kind===`mansion`){let e=9383722,r=0xf4f0e6,i=4146247,a=p(t,8.8,5.2,e,i,3);a(n,_,0,.5,0,t.w+.5,1.2,t.d+.5),p({...t,x:t.x+xg(t.yaw)*-3.5+bg(t.yaw)*(t.d/2+1.2),z:t.z-bg(t.yaw)*-3.5+xg(t.yaw)*(t.d/2+1.2),w:5.2,d:6.4,yaw:t.yaw+Tg/2},9.6,3.4,e,i,3);for(let n of[3,7])p({...t,x:t.x+xg(t.yaw)*n+bg(t.yaw)*(t.d/2-2.2),z:t.z-bg(t.yaw)*n+xg(t.yaw)*(t.d/2-2.2),w:2.2,d:2.6,yaw:t.yaw+Tg/2},10.2,1.5,e,i,0);a(n,0xb9a888,0,1.1,t.d/2+1.6,t.w+3.4,.25,3.2),a(n,i,0,4.3,t.d/2+1.6,t.w+3.8,.25,3.6),a(n,0xb9a888,t.w/2+1.6,1.1,0,3.2,.25,t.d),a(n,i,t.w/2+1.6,4.3,0,3.6,.25,t.d+.4);for(let e=0;e<9;e++)a(n,r,(e-4)*(t.w+3)/8,2.7,t.d/2+3.05,.2,3,.2);for(let e=0;e<5;e++)a(n,r,t.w/2+3.05,2.7,(e-2)*t.d/4.4,.2,3,.2);a(n,r,0,8.75,t.d/2+.05,t.w+.1,.3,.12),a(n,_,-t.w/2+2.5,14.3,-2,1.1,3.4,1.1)}else if(t.kind===`inn`){let e=p(t,9.4,3.6,0xe9dfc5,7155495,3);e(n,0xb9a888,0,3,t.d/2+1.5,t.w,.25,3);for(let r=0;r<7;r++)e(n,0xf4f0e6,(r-3)*t.w/6.2,1.5,t.d/2+2.8,.22,3,.22)}else if(t.kind===`shed`)p({...t,w:t.d,d:t.w,yaw:t.yaw+Tg/2},9,2.6,7309204,9279388,0)(n,3753035,t.d/2+.05,3.6,0,.12,7,9);else if(t.kind===`station`){let e=p(t,6.2,2.8,0xf4f1ea,0x9e2b22,2);e(n,0xf4f1ea,t.w/2-2.5,9.5,0,3.4,4.6,3.4),e(n,0x9e2b22,t.w/2-2.5,12,0,4.1,.5,4.1),e(n,0xdddddd,-t.w/2+2,11,t.d/2+3,.16,17,.16)}else p(t,2.9,1.2,0xf4f0e6,3752522);let v=new Fa({color:0xffe9b8});for(let{from:t,to:r,width:i}of ne){let a=r[0]-t[0],o=r[1]-t[1],s=Cg(a,o),l=Sg(a,o),u=a/s,d=o/s;c(n,0xb9b3a3,(t[0]+r[0])/2,1.62,(t[1]+r[1])/2,i,.5,s,l),c(n,9275256,(t[0]+r[0])/2,1.2,(t[1]+r[1])/2,i-.5,.5,s-.4,l);for(let e=3;e<s;e+=7)for(let r of[-1,1])c(n,5063737,t[0]+u*e+d*r*(i/2-.25),-.3,t[1]+d*e-u*r*(i/2-.25),.42,3.6,.42,l);for(let r=26;r<s-4;r+=26){let a=t[0]+u*r+d*(i/2-.6),o=t[1]+d*r-u*(i/2-.6);c(n,3095104,a,3.9,o,.14,4.1,.14,l);let s=new qa(new cc(.26,10,8),v);s.position.set(a,6.05,o),e.add(s)}}for(let{from:e,to:t}of re){let r=Cg(t[0]-e[0],t[1]-e[1]);c(n,0xc9b48f,(e[0]+t[0])/2,.36,(e[1]+t[1])/2,2.4,.34,r,Sg(t[0]-e[0],t[1]-e[1]))}for(let{from:e,to:t}of se)c(n,0xc9b48f,(e[0]+t[0])/2,.34,(e[1]+t[1])/2,.95,.3,Cg(t[0]-e[0],t[1]-e[1]),Sg(t[0]-e[0],t[1]-e[1])),c(n,7106933,t[0],.9,t[1],.28,3.4,.28);let y=[2573934,2573934,7221034,3104073,0xd8d4c6];ce.forEach((e,t)=>{let r=Tg-e.heading*Eg,i=.55+e.length*.045,o=(t,n,i,a,o,s,l)=>c(t,n,e.x+bg(r)*i,a,e.z+xg(r)*i,o,s,l,r);o(s,e.color,0,-.28,e.beam,i+.28,e.length),o(n,0xe4ddc9,0,i+.02,e.beam*.8,.06,e.length*.82),e.sail?(o(n,0xf2efe6,e.length*.04,i+.27,e.beam*.58,.5,e.length*.36),o(n,0xd9dcdc,e.length*.12,i+e.length*.62,.11,e.length*1.24,.11),o(n,y[t%y.length],-e.length*.11,i+1.3,.22,.24,e.length*.4)):(o(n,0xf2efe6,e.length*.02,i+.6,e.beam*.72,1.2,e.length*.46),o(a,2241082,e.length*.02,i+.85,e.beam*.74,.42,e.length*.4),o(n,0xf2efe6,-e.length*.06,i+1.45,e.beam*.6,.5,e.length*.26))});for(let{from:e,to:t}of Fg.ramps){let r=Ng(...e),i=Cg(t[0]-e[0],t[1]-e[1],r-dg);c(n,9275256,(e[0]+t[0])/2,(r+dg)/2,(e[1]+t[1])/2,1.5,.14,i,Sg(t[0]-e[0],t[1]-e[1]),Math.asin((r-dg)/i))}let b=[],x=[],S=[];function C(e,t,n,r,i,a){let o=Cg(t[0]-e[0],t[1]-e[1]),s=Math.ceil(o/6),c=null;for(let o=0;o<=s;o++){let l=e[0]+(t[0]-e[0])*o/s,u=e[1]+(t[1]-e[1])*o/s,d=[-1,1].map(e=>F(l+n[0]*r*e,u+n[1]*r*e));if(d.every(([e,t])=>Mg(e,t))){let e=b.length/3;for(let[e,t]of d)b.push(e,Ng(e,t)+i,t),x.push(...a);c!==null&&S.push(c,c+1,e,c+1,e+1,e),c=e}else c=null}}let w=[.2,.21,.22],T=[.6,.59,.55];for(let e of _e){C([-826,e],[-30,e],[0,1],3.6,.13,w);for(let t of[-1,1])C([-826,e+t*4.7],[-36,e+t*4.7],[0,1],.9,.07,T)}for(let e of ve){C([e,-452],[e,564],[1,0],3.6,.13,w);for(let t of[-1,1])C([e+t*4.7,-452],[e+t*4.7,564],[1,0],.9,.07,T)}let E=new ra;E.setAttribute(`position`,new Gi(b,3)),E.setAttribute(`color`,new Gi(x,3)),E.setIndex(S),E.computeVertexNormals(),e.add(new qa(E,new Sc({vertexColors:!0,side:2,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3})));function D(t,r,i,a,o=!0){let s=document.createElement(`canvas`),l=s.getContext(`2d`);l.font=`600 44px Georgia,serif`,s.width=Math.ceil(l.measureText(t).width)+56,s.height=76,l.fillStyle=`#1d4a3a`,l.fillRect(0,0,s.width,s.height),l.strokeStyle=`#f1e7c9`,l.lineWidth=4,l.strokeRect(5,5,s.width-10,s.height-10),l.font=`600 44px Georgia,serif`,l.fillStyle=`#f6efd8`,l.textAlign=`center`,l.textBaseline=`middle`,l.fillText(t,s.width/2,s.height/2+2);let u=new Po(s);u.colorSpace=un;let d=new Oa(new ma({map:u}));d.scale.set(s.width/76*.62,.62,1),d.position.set(r,i,a),e.add(d),o&&c(n,3817276,r,i-1.5,a,.1,2.5,.1)}for(let[e,t]of[[0,`Rittenhouse Ave`],[-112,`Manypenny Ave`],[112,`Washington Ave`]])for(let n of[-43,-259]){let[r,i]=F(n,e+5.6);Mg(r,i)&&D(t,r,Ng(r,i)+3,i)}for(let e of Pg.buildings)if(e.name){let t=([`steeple`,`chapel`,`shed`].includes(e.kind),e.d/2+(e.kind===`steeple`?9:6)),n=e.x+bg(ee)*t,r=e.z+xg(ee)*t;D(e.name,n,(Mg(n,r)?Ng(n,r):e.y)+2.2,r)}D(`City Dock`,...(([e,t])=>[e,ug+2.6,t])(F(14,3.2)));let O=new Sc({side:2}),k=new Ro,A=[-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,-.5,.5,0,.5,.5,1,0],j=new ra,M=new ra;for(let[e,t]of[[j,[0,2,5,0,5,3,1,4,5,1,5,2]],[M,[0,1,2,3,5,4]]])e.setAttribute(`position`,new Gi(A,3)),e.setIndex(t),e.computeVertexNormals();let N=new ic(new bs([[-.4,-.5],[.4,-.5],[.5,-.08],[.38,.28],[0,.5],[-.38,.28],[-.5,-.08]].map(e=>new V(...e))),{depth:1,bevelEnabled:!1}).rotateX(Tg/2).translate(0,1,0);function P(t,n,r=O){let i=new ao(t,r,n.length),a=new $r,o=new U;return n.forEach(([e,t,n,r,s,c,l,u,d],f)=>{a.position.set(t,n,r),a.scale.set(s,c,l),a.rotation.set(d,u,0,`YXZ`),a.updateMatrix(),i.setMatrixAt(f,a.matrix),i.setColorAt(f,o.set(e))}),e.add(i),i}P(k,n),P(j,r),P(M,i),P(N,s),P(k,a),Ig=P(k,o,new Sc({emissive:0})).material;let I=new ei;e.add(I),I.position.set(ae.at[0],0,ae.at[1]),I.rotation.y=Tg-ae.heading*Eg;let{length:te,beam:oe}=ae;Og(I,1382684,0,.55,0,oe,1.9,te),Og(I,0x9e2b22,0,.02,0,oe+.06,.3,te+.06),Og(I,6055016,0,1.53,0,oe-.5,.06,te-.6);for(let e of[-1,1])Og(I,0xf4f1ea,e*(oe/2-.15),2.2,0,.3,1.4,te-3);Og(I,9080980,0,1.7,te/2+1.6,oe-2.4,.18,3.6).rotation.x=-.12;for(let e of[-1,1])for(let t of[-1,1])Og(I,0xf4f1ea,e*(oe/2-.5),3.9,t*2.2,.3,4.7,.3);Og(I,0xf4f1ea,0,6.5,0,oe-.2,.3,6),Og(I,0xf4f1ea,0,7.9,-.3,4.6,2.5,4.2),Og(I,1977653,0,8.2,-.3,4.7,.8,4.3),Og(I,0x9e2b22,0,10.1,-1.6,.9,1.9,.9),[[0x9b2f2a,-1.9,6],[3103354,1.9,5],[0xd7d7d2,-1.9,-6.5],[4016704,1.9,-7.4]].forEach(([e,t,n])=>{Og(I,e,t,2.05,n,1.8,.9,4.3),Og(I,1977653,t,2.7,n-.2,1.6,.5,2.2)});let[le,ue]=F(-3,110),de=Og(e,9079428,le,2.02,ue,11,.3,16);de.rotation.y=ee;for(let{at:[t,n],color:r,height:i}of ie){let a=r===`red`?0xff3b30:2745194;kg(e,r===`red`?0xb3261e:2067020,t,i/2,n,.16,i);let o=new qa(new cc(.42,12,10),new Fa({color:a}));o.position.set(t,i+.35,n),e.add(o)}let fe=[],pe=[],me=[],he=[],ge=[0,382,690,1060,1460,1774];for(let{x:e,y:t,z:n,h:r,pine:i}of Pg.trees){let a=wg(u()*5),o=(ge[a]+4)/1774,s=(ge[a+1]-4)/1774,c=i?.3+u()*.4:.62+u()*.5,l=u()*Tg;for(let a=0;a<2;a++){let a=fe.length/3;for(let a of[0,1,2,3]){let u=a%2,d=a>>1,f=(u-.5)*r*(s-o)*(i?2.4:3.1);fe.push(e+xg(l)*f,t-.8+d*r,n+bg(l)*f),pe.push(u?s:o,d),me.push(c*(d?i?.72:.9:.25),c*(d?i?.86:1:.3),c*(d?i?.92:.55:.3))}he.push(a,a+1,a+2,a+1,a+3,a+2),l+=Tg/2}}let ye=new ra;for(let[e,t,n]of[[`position`,fe,3],[`color`,me,3],[`uv`,pe,2]])ye.setAttribute(e,new Gi(t,n));ye.setIndex(he),e.add(new qa(ye,t))}function Rg(e){Ig&&Ig.emissive.setHex(e?0xffb35c:0)}function zg(e){e.beginPath(),e.moveTo(...me[0]);for(let t of me)e.lineTo(...t);e.closePath(),e.fillStyle=`#164662`,e.fill()}function Bg(e,t,n,r){let i=(t,n)=>{e.moveTo(...t),e.lineTo(...n)};if(e.save(),e.lineCap=`butt`,e.lineJoin=`round`,t>.07){e.beginPath();for(let e of _e)i(F(-40,e),F(-820,e));for(let e of ve)i(F(e,-450),F(e,562));if(e.save(),Ag?.outline&&e.clip(Ag.outline),e.strokeStyle=`#f4e4ba`,e.lineWidth=Math.max(5,1.2/t),e.stroke(),t>.3){e.fillStyle=`#694837`;for(let{x:t,z:n,w:r,d:i,yaw:a}of Pg.buildings)e.save(),e.translate(t,n),e.rotate(-a),e.fillRect(-r/2,-i/2,r,i),e.restore()}e.restore();for(let{from:n,to:r,width:a}of ne)e.beginPath(),i(n,r),e.strokeStyle=`#e9dcc0`,e.lineWidth=Math.max(a,2.2/t),e.stroke();e.beginPath();for(let{from:e,to:t}of re)i(e,t);if(e.strokeStyle=`#dec295`,e.lineWidth=Math.max(2.4,1.4/t),e.stroke(),t>.3){e.beginPath();for(let{from:e,to:t}of se)i(e,t);e.lineWidth=Math.max(1,.8/t),e.stroke(),e.fillStyle=`#f6f3ea`;for(let t of ce)e.save(),e.translate(t.x,t.z),e.rotate(t.heading*Eg),e.beginPath(),e.ellipse(0,0,t.beam/2,t.length/2,0,0,2*Tg),e.fill(),e.restore()}let n=ae;e.save(),e.translate(...n.at),e.rotate(n.heading*Eg),e.fillStyle=`#f6f3ea`,e.strokeStyle=`#15191c`,e.lineWidth=Math.max(1,.8/t),e.fillRect(-n.beam/2,-n.length/2,n.beam,n.length),e.strokeRect(-n.beam/2,-n.length/2,n.beam,n.length),e.restore();for(let{at:[n,r],color:i}of ie)e.beginPath(),e.arc(n,r,Math.max(3.5,4.5/t),0,2*Tg),e.fillStyle=i===`red`?`#ff5a4d`:`#35e07a`,e.fill(),e.lineWidth=1.4/t,e.strokeStyle=`#10202b`,e.stroke()}else{let[n,r]=F(-60,40);e.fillStyle=`#f4e4ba`,e.strokeStyle=`#513527`,e.lineWidth=2/t,e.beginPath(),e.rect(n-5/t,r-5/t,10/t,10/t),e.fill(),e.stroke()}e.textAlign=`center`,e.lineWidth=5/t,e.strokeStyle=`#0b2533`,e.fillStyle=`#fff`;let a=(n,[r,i],a)=>{e.font=`600 `+a/t+`px Inter Variable`,e.strokeText(n,r,i),e.fillText(n,r,i)};if((n||t>.07)&&a(`Bayfield`,t>.07?F(-330,60):F(-900,300),n?r?30:21:24),n&&t>.55){let e=r?25:19;a(`City Dock`,F(95,34),e),a(`Marina`,[-6510,30092],e),a(`Ferry`,F(52,134),e)}e.restore()}var Vg=class extends qa{constructor(e,t={}){super(e),this.isWater=!0;let n=this,r=t.textureWidth===void 0?512:t.textureWidth,i=t.textureHeight===void 0?512:t.textureHeight,a=t.clipBias===void 0?0:t.clipBias,o=t.alpha===void 0?1:t.alpha,s=t.time===void 0?0:t.time,c=t.waterNormals===void 0?null:t.waterNormals,l=t.sunDirection===void 0?new H(.70707,.70707,0):t.sunDirection,u=new U(t.sunColor===void 0?0xffffff:t.sunColor),d=new U(t.waterColor===void 0?8355711:t.waterColor),f=t.eye===void 0?new H(0,0,0):t.eye,p=t.distortionScale===void 0?20:t.distortionScale,m=t.side===void 0?0:t.side,h=t.fog!==void 0&&t.fog,g=new da,_=new H,v=new H,y=new H,b=new Er,x=new H(0,0,-1),S=new xr,C=new H,w=new H,T=new xr,E=new Er,D=new dl,O=new Cr(r,i,{type:rt}),k={name:`MirrorShader`,uniforms:hc.merge([W.fog,W.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new Er},sunColor:{value:new U(8355711)},sunDirection:{value:new H(.70707,.70707,0)},eye:{value:new H},waterColor:{value:new U(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;
				uniform float time;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = ( uv / 103.0 ) + vec2(time / 17.0, time / 29.0);
					vec2 uv1 = uv / 107.0-vec2( time / -19.0, time / 31.0 );
					vec2 uv2 = uv / vec2( 8907.0, 9803.0 ) + vec2( time / 101.0, time / 97.0 );
					vec2 uv3 = uv / vec2( 1091.0, 1027.0 ) - vec2( time / 109.0, time / -113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = normalize( reflect( -sunDirection, surfaceNormal ) );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye-worldPosition.xyz;
					vec3 eyeDirection = normalize( worldToEye );
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					float distance = length(worldToEye);

					vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float rf0 = 0.02;
					float reflectance = rf0 + ( 1.0 - rf0 ) * pow( ( 1.0 - theta ), 5.0 );
					vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;
					vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), reflectionSample + specularLight, reflectance );
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>	
				}`},A=new vc({name:k.name,uniforms:hc.clone(k.uniforms),vertexShader:k.vertexShader,fragmentShader:k.fragmentShader,lights:!0,side:m,fog:h});A.uniforms.mirrorSampler.value=O.texture,A.uniforms.textureMatrix.value=E,A.uniforms.alpha.value=o,A.uniforms.time.value=s,A.uniforms.normalSampler.value=c,A.uniforms.sunColor.value=u,A.uniforms.waterColor.value=d,A.uniforms.sunDirection.value=l,A.uniforms.distortionScale.value=p,A.uniforms.eye.value=f,n.material=A,n.onBeforeRender=function(e,t,r){if(v.setFromMatrixPosition(n.matrixWorld),y.setFromMatrixPosition(r.matrixWorld),b.extractRotation(n.matrixWorld),_.set(0,0,1),_.applyMatrix4(b),C.subVectors(v,y),C.dot(_)>0)return;C.reflect(_).negate(),C.add(v),b.extractRotation(r.matrixWorld),x.set(0,0,-1),x.applyMatrix4(b),x.add(y),w.subVectors(v,x),w.reflect(_).negate(),w.add(v),D.position.copy(C),D.up.set(0,1,0),D.up.applyMatrix4(b),D.up.reflect(_),D.lookAt(w),D.far=r.far,D.updateMatrixWorld(),D.projectionMatrix.copy(r.projectionMatrix),E.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),E.multiply(D.projectionMatrix),E.multiply(D.matrixWorldInverse),g.setFromNormalAndCoplanarPoint(_,v),g.applyMatrix4(D.matrixWorldInverse),S.set(g.normal.x,g.normal.y,g.normal.z,g.constant);let i=D.projectionMatrix;T.x=(Math.sign(S.x)+i.elements[8])/i.elements[0],T.y=(Math.sign(S.y)+i.elements[9])/i.elements[5],T.z=-1,T.w=(1+i.elements[10])/i.elements[14],S.multiplyScalar(2/S.dot(T)),i.elements[2]=S.x,i.elements[6]=S.y,i.elements[10]=S.z+1-a,i.elements[14]=S.w,f.setFromMatrixPosition(r.matrixWorld);let o=e.getRenderTarget(),s=e.xr.enabled,c=e.shadowMap.autoUpdate;n.visible=!1,e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(O),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,D),n.visible=!0,e.xr.enabled=s,e.shadowMap.autoUpdate=c,e.setRenderTarget(o);let l=r.viewport;l!==void 0&&e.state.viewport(l)}}};function Hg(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ra;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Ug(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Ug(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Ug(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Hi(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var{min:Wg,max:Gg,abs:Kg,floor:qg,sin:Jg}=Math,Yg=(e,t=0,n=1)=>Gg(t,Wg(n,e)),Xg=e=>{let t=Jg(e*127.1+311.7)*43758.5453;return t-qg(t)};function Zg(e,t){return(9e3-8200*Yg((t-32)/24))*(.55+.9*Xg(e))}function Qg(e){let t=e/1e3;return{delay:e/343,level:t>24?0:.62/(1+(t/1.6)**1.35),cutoff:Yg(2600/(1+t),90,2600),seconds:Yg(1.6+t*.75,1.6,9),crack:Yg(1-t/1.2)}}function $g(){let e=[],t=null;return{strike(n,r,i){if(r===t)return!1;t=r;let a=Qg(i);return a.level>.004&&e.push({...a,at:n+a.delay,distance:i}),!0},due(t){let n=e.filter(e=>e.at<=t);return e=e.filter(e=>e.at>t),n},clear(){e=[],t=null},get pending(){return e.length}}}function e_(e=Math.random){let t=0,n=null,r=null,i=0;return function(a,o,s){(r===null||a<r||a-r>2)&&(t=a+.4+e(),n=null,i=s);let c=r===null?0:Gg(.001,a-r),l=c?Kg(s-i)/c:0;r=a,i=s;let u=Yg((o-3.5)/6);if(n&&a>=n.at){let e=n;return n=null,u?e:null}if(a<t)return null;if(!u)return t=a+1,null;let d=Yg((o-4)/22);t=a+(1.7-1.4*d)*(.5+1.25*e())/(1+Wg(1.6,l*6));let f=u*(.35+.65*d)*(.55+.45*e()),p=.86+.3*e();return e()<.4&&(n={at:a+.07+.08*e(),level:f*.45,pitch:p*1.04}),{level:f,pitch:p}}}function t_(e,t=2.4){let n=null,r=[];return function(i,a){let o=i.map(()=>({run:0,clicks:0,easing:!1}));return n&&a>0&&a<1&&i.forEach((i,s)=>{let c=i-n[s],l=Kg(c)/a;l<1||(o[s].run=Wg(1,l/28),o[s].easing=c>0,e[s]&&c<0&&(r[s]=(r[s]||0)-c,o[s].clicks=qg(r[s]/t),r[s]-=o[s].clicks*t))}),n=[...i],o}}var{sin:n_,cos:r_,PI:i_,max:a_,min:o_,exp:s_}=Math,c_=i_/180,l_=e=>a_(0,o_(1,e)),u_=(e,t,n)=>{let r=l_((n-e)/(t-e));return r*r*(3-2*r)},d_={showers:`Passing showers`,clear:`Fair weather`,rain:`Steady rain`,storm:`Thunderstorms`,fog:`Lake fog`},f_=new Float32Array(65536),p_=14973;for(let e=0;e<f_.length;e++)p_=Math.imul(1664525,p_)+0x3c6ef35f>>>0,f_[e]=p_/0x80000000-1;function m_(e,t){let n=Math.floor(e),r=Math.floor(t),i=u_(0,1,e-n),a=u_(0,1,t-r),o=n&255,s=n+1&255,c=(r&255)<<8,l=(r+1&255)<<8;return(1-a)*((1-i)*f_[c+o]+i*f_[c+s])+a*((1-i)*f_[l+o]+i*f_[l+s])}var h_=class{constructor(e,t,n,r,i){this.mode=e,this.x=t,this.z=n,this.time=0,this.driftX=this.driftZ=0,this.axis=r*c_,this.gusts=[],this.advance(0,t,n,r,i)}frame(e=0){let t=this.x+this.driftX+e*this.vx,n=this.z+this.driftZ+e*this.vz,r=this.mode,i=n_(this.axis),a=r_(this.axis),o=(this.time+e)/420;return r===`clear`||r===`fog`?()=>0:(e,s)=>{let c=((e-t)*a+(s-n)*i)*.001,l=(-(e-t)*i+(s-n)*a)*.001+(r===`showers`?4.65:0),u=m_(c*.44+5,l*.61+1+o*.25),d=m_(c*1.02+31-o*.18,l*1.14+13),f=m_(c*3.5,l*3.5+o*.4),p=l-1.2*n_(c*.51+o*.19)-c*.14-.86*u,m=p-17*Math.round(p/17),h=s_(-m*m*.21),g=m_(c*.21+o*.08,l*.19+9),_=9*u+6*d+3*f+2*m_(c*10+1,l*10);return r===`rain`?a_(9,o_(43,23+6*g+_*.63+10*h)):l_((a_(h*(r===`storm`?45:36)+13*g+_,38*s_(-.5*((c-5.5)**2/5+(l-4.2)**2/3))+_*.75)+1)/56)*(r===`storm`?56:48)}}advance(e,t,n,r,i){this.time+=e;let a=this.time,o=r*c_;this.vx=-n_(o)*(.51444*i+3.1),this.vz=r_(o)*(.51444*i+3.1),this.driftX+=e*this.vx,this.driftZ+=e*this.vz;let s=this.frame();this.dbz=s(t,n);let c=this.dbz>=10?(10**(this.dbz/10)/200)**.625:0;this.mm=c,this.wet=l_(Math.log(1+c)/3.9);let l=u_(20,51,s(t-this.vx*45,n-this.vz*45)),u=n_(.24*a)*.38+n_(.77*a)*.17+m_(.085*a,3)*.7,d=this.mode===`storm`;for(this.direction=(360+r+3.4*u+5*n_(a*.018)+l*(d?26:13)+n_(a*.06)*l*8)%360,this.wind=i===0?0:a_(0,i*(1+.1*u)+l*(d?15:6)+this.wet*(d?7:3)),this.gusts.push([a,this.wind]);this.gusts[0][0]<a-60;)this.gusts.shift();this.gust=this.gusts.reduce((e,t)=>a_(e,t[1]),0);let f={clear:.05,showers:.29,rain:.86,storm:.74,fog:.82,live:.3}[this.mode];if(this.cover=l_(f+u_(8,41,this.dbz)*.58),this.dark=l_(.39*this.cover+.43*this.wet+(d?.24:0)),this.visibility=this.mode===`fog`?.22+.11*r_(a*.023):a_(.24,13*s_(-.94*this.cover-2.55*this.wet)),this.condition=this.mode===`fog`?`Fog`:d&&this.dbz>38?`Thunderstorm`:c>7?`Heavy rain`:c>2?`Rain`:c>0?`Light rain`:this.cover>.7?`Overcast`:this.cover>.22?`Partly cloudy`:`Fair`,this.temperature=20-4*this.cover-4*this.wet-5*(this.mode===`fog`)+1.2*n_(a*.001),this.pressure=1018-7*this.cover-4*this.wet-4*l+2*n_(9e-4*a),this.humidity=this.mode===`fog`?99:o_(100,54+24*this.cover+32*this.wet+4*n_(a*.002)),this.flash=0,this.strike=null,d&&this.dbz>32){let e=(a+12)%17,t=Math.floor((a+12)/17),n=Zg(t,this.dbz);this.strike={id:t,distance:n},this.flash=s_(-e*5)*.34*a_(.3,o_(1,1.12-n/11e3))}}};function g_(e,t,n){let r=e.current;if(![`wind_speed_10m`,`wind_direction_10m`,`wind_gusts_10m`,`temperature_2m`,`relative_humidity_2m`,`pressure_msl`,`precipitation`,`cloud_cover`,`time`].every(e=>Number.isFinite(r?.[e]))||Math.abs(Date.now()-1e3*r.time)>36e5)throw Error(`No recent model data`);let i=new h_(`live`,t,n,r.wind_direction_10m,r.wind_speed_10m),a=r.snowfall>0||[71,73,75,77,85,86].includes(r.weather_code),o=r.precipitation*3600/(r.interval||900),s=r.weather_code,c=o>0?a_(10,o_(58,10*Math.log10(200*o**1.6))):0;return i.frame=()=>()=>0,i.observed=1e3*r.time,i.advance=function(e){this.time+=e,this.driftX+=this.vx*e,this.driftZ+=this.vz*e;let t=a_(0,n_(this.time*.24)*.65+n_(this.time*.4)*.35)**3;this.wind=r.wind_speed_10m+t*a_(0,r.wind_gusts_10m-r.wind_speed_10m),this.gust=a_(r.wind_gusts_10m,r.wind_speed_10m),this.direction=Jh(r.wind_direction_10m+t*4),this.mm=o,this.dbz=c,this.snow=a,this.wet=l_(Math.log(1+o)/3.9),this.cover=r.cloud_cover/100,this.dark=l_(.51*this.cover+.46*this.wet),this.visibility=a_(.08,(r.visibility??15e3)/1852),this.condition=a?`Snow`:s>=95?`Thunderstorm`:o>0?`Rain`:s===45||s===48?`Fog`:this.cover>.7?`Overcast`:this.cover>.2?`Partly cloudy`:`Fair`,this.temperature=r.temperature_2m,this.humidity=r.relative_humidity_2m,this.pressure=r.pressure_msl,this.flash=0},i.advance(0),i}async function __(e,t,n){let[r,i]=Xh(e,t),a=new URLSearchParams({latitude:r.toFixed(4),longitude:i.toFixed(4),current:`wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,precipitation,snowfall,cloud_cover,temperature_2m,relative_humidity_2m,pressure_msl,visibility`,wind_speed_unit:`kn`,timeformat:`unixtime`}),o=await fetch(`https://api.open-meteo.com/v1/forecast?`+a,{signal:n});if(!o.ok)throw Error(`Weather unavailable`);return g_(await o.json(),e,t)}var{sin:q,cos:v_,PI:y_,abs:b_}=Math,x_=y_/180;Ll.tonemapping_fragment=`#ifdef USE_FOG
 {
  vec3 air=linearToOutputTexel(vec4(.5)).r>.6?sRGBTransferEOTF(vec4(fogColor,1.)).rgb:fogColor;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,air,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));
 }
#endif
`+Ll.tonemapping_fragment,Ll.fog_fragment=``;var S_=new li,C_=new dl(49,1,.15,19e3),w_=(...e)=>new H(...e);function T_(e,t,n,r=0,i=0,a=0){let o=new qa(t,n.isMaterial?n:new xc({color:n,side:2}));return e.add(o),o.position.set(r,i,a),o}var E_=(e,t,n,r,i,a,o,s)=>T_(e,new Ro(a,o,s),t,n,r,i),D_=(e,t,n,r,i,a,o,s=a)=>T_(e,new Bo(a,s,o,20),t,n,r,i);function J(e,t,n,r,i=.014){let a=w_(...r).sub(w_(...n)),o=D_(e,t,...w_(...n).addScaledVector(a,.5),i,a.length());return o.quaternion.setFromUnitVectors(w_(0,1,0),a.normalize()),o}function O_(e,t,n,r,i){let a=new sc(1,1,t,n),o=a.attributes.position,s=a.attributes.uv,c=[];for(let e=0;e<=n;e++)for(let i=0;i<=t;i++){let a=e*(t+1)+i,[l,u,d,f=i/t,p=e/n,m=1]=r(i/t,e/n,i,e);o.setXYZ(a,l,u,d),s.setXY(a,f,p),c.push(m,m,m)}return a.setAttribute(`color`,new Gi(c,3)),a.computeVertexNormals(),T_(e,a,i)}function k_(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t,n(r.getContext(`2d`),e,t);let i=new Po(r);return i.colorSpace=un,i.anisotropy=4,i}var A_=3617;function j_(){return A_=Math.imul(A_,1664525)+0x3c6ef35f>>>0,A_/4294967296}var M_=new Zc;function N_(e,t=!0){let n=M_.load(window.sailingAssets?.[e]??`./`+e);return t&&(n.colorSpace=un),n.wrapS=n.wrapT=Ve,n}var P_=new Uint8Array(65536);for(let e=0;e<256;e++)for(let t=0;t<256;t++)P_[t+e*256]=128+127*m_(t,e);var F_=new Xa(P_,256,256,mt);F_.wrapS=F_.wrapT=Ve,F_.magFilter=F_.minFilter=qe,F_.needsUpdate=!0;var I_=new Uint8Array(16384),L_=new Xa(I_,128,128,mt);L_.magFilter=L_.minFilter=qe,L_.needsUpdate=!0;var R_={field:{value:L_},randomMap:{value:F_},flow:{value:new V},sunVec:{value:w_(0,1,0)},sunTint:{value:w_(1,1,1)},moonVec:{value:w_()},light:{value:1},dim:{value:0},cover:{value:0},mist:{value:0},flash:{value:0},starTime:{value:0},octaves:{value:7},steps:{value:3}},z_=T_(S_,new cc(17300,48,32),new vc({side:1,depthWrite:!1,uniforms:R_,vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:`varying vec3 dir;
 uniform sampler2D field,randomMap;
 uniform vec2 flow;
 uniform vec3 sunVec,moonVec,sunTint;
 uniform float light,dim,cover,mist,flash,starTime;
 uniform int octaves,steps;
 ${nh}
 float f(vec2 p){return texture2D(randomMap,p/256.).r;}
 // Each octave is turned a little so the noise grid never lines up with itself.
 const mat2 turn=mat2(1.62,1.21,-1.21,1.62);
 float billow(vec2 p){float a=.5,n=0.;for(int i=0;i<3;i++){n+=a*f(p);p=turn*p;a*=.5;}return n/.875;}
 float cloud(vec2 p){
  p+=1.9*vec2(f(p*.55+31.),f(p*.55+97.));
  float a=.5,n=0.;
  for(int i=0;i<octaves;i++){n+=a*f(p);p=turn*p;a*=.5;}
  return n+a*.5;
 }
 vec3 atmosphere(vec3 d){
  vec2 ray=d.xz*(1200./sqrt(.009+pow(max(d.y,0.),2.)));
  float horizon=smoothstep(.006,.1,d.y);
  float echo=texture2D(field,.5+ray/26000.).r*horizon;
  float glow=clamp(dot(sunVec,d),0.,1.);
  vec3 up=vec3(d.x,max(d.y,.0),d.z);
  vec3 result=airlight(up,sunVec,mist,light);
  result+=vec3(.0026,.0048,.0105);
  // Stars, only once the sky is truly dark.
  float dark=pow(1.-light,6.);
  if(dark>.001){
  vec2 star=vec2(atan(d.x,d.z)+starTime,asin(d.y))*360.;
  float hash=texture2D(randomMap,(floor(star)+.5)/256.).r;
  result+=pow(smoothstep(.982,1.,hash),2.)*1.3*(1.-smoothstep(.04,.42,length(fract(star)-.5)))*dark*.66;
  }
  float clear=1.-.85*mist;
  result+=sunTint*smoothstep(-.02,.01,sunVec.y)*clear*(9.*smoothstep(.0062,.0046,length(d-sunVec))+.5*pow(glow,1800.));
  vec3 disk=(d-moonVec)/.00465;
  float moonDist=length(disk);
  vec3 normal=disk-moonVec*sqrt(max(0.,1.-moonDist*moonDist));
  float phase=smoothstep(-.025,.025,dot(normal,sunVec));
  result+=vec3(.85,.9,1.)*(phase*mix(1.,.35,light)+.03*dark)*(1.-smoothstep(.9,1.15,moonDist));
  result+=vec3(.08,.105,.15)*pow(max(0.,dot(d,moonVec)),2100.)*(1.-light)*(1.-dot(sunVec,moonVec));
  // Fair-weather heaps drifting under a thin high veil.
  // Gentler foreshortening than a flat sheet of cloud, since heaps stand up from their base.
  vec2 p=(d.xz*900./(max(d.y,0.)+.13)+flow)/1500.;
  float amount=.40*cover+.42*echo;
  float n=cloud(p),edge=.6-amount;
  float mass=smoothstep(edge,edge+.17,n);
  float veil=.2*(1.-dim)*smoothstep(.5,.9,billow((ray+flow*.4)*vec2(.0003,.00052)));
  // March a few steps toward the sun to find how much cloud stands in its way.
  vec2 toward=sunVec.xz/max(.35,sunVec.y+.2)*.13;
  float shade=max(0.,n-edge)*.9;
  if(mass>.01)for(int i=1;i<=steps;i++)shade+=max(0.,cloud(p+toward*float(i)*(3./float(steps)))-edge)*1.86/float(steps);
  float lit=exp(-shade*(steps>0?4.6:9.));
  float rim=pow(glow,9.)*(1.-mass*.75);
  vec3 above=airlight(vec3(0.,1.,0.),sunVec,mist,light)+airlight(normalize(vec3(-sunVec.x,.12,-sunVec.z)),sunVec,mist,light);
  vec3 vapor=sunTint*(lit*(.92+1.5*rim)+.05)*light+above*(.27+.25*lit)+vec3(.002,.003,.006);
  vapor*=max(.1,1.-dim*.72-echo*.6);
  float far=smoothstep(.0,.2,d.y);
  vapor=mix(result,vapor,.35+.65*far);
  result=mix(result,sunTint*light*(.6+rim)+above*.3,veil*horizon);
  result=mix(result,vapor,mass*horizon);
  // Under a storm the whole ceiling closes in.
  vec3 ceiling=vec3(.5,.555,.61)*(.012+light)*(1.-.74*dim)*mix(1.,.62+.8*n,far);
  result=mix(result,ceiling,smoothstep(.08,.5,dim));
  vec3 haze=vec3(.5,.555,.61)*(.012+light)*(1.-.74*dim);
  result=mix(result,haze,clamp(mist*.85*exp(-max(d.y,0.)*3.5)+.45*echo*exp(-d.y*5.),0.,1.));
  return result+vec3(.65,.75,1.)*flash;
 }
 void main(){
 gl_FragColor=vec4(atmosphere(normalize(dir)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));z_.frustumCulled=!1,z_.renderOrder=4,S_.fog=new ci(0xacc9e1,157e-6);var B_=new $c(0xf2f8ff,0xa3b7cf,1.5);S_.add(B_);var V_=new gl(0xffeed4,2.12);V_.position.set(80,70,22),S_.add(V_,V_.target);var H_=9.6*K.size;Object.assign(V_.shadow.camera,{left:-H_,right:H_,top:H_,bottom:-H_,near:1,far:90}),V_.shadow.bias=-4e-4,V_.shadow.normalBias=.06,V_.shadow.radius=2.4;function U_(e){V_.castShadow=e>0,e>0&&V_.shadow.mapSize.x!==e&&(V_.shadow.mapSize.set(e,e),V_.shadow.map?.dispose(),V_.shadow.map=null)}var W_=new sc(2,2,190,190),G_=W_.attributes.position;for(let e=0;e<G_.count;e++)for(let t=0;t<2;t++){let n=G_.getComponent(e,t);G_.setComponent(e,t,n*54+n**9*13e3)}var K_=new Vg(W_,{waterNormals:N_(`water.jpg`,!1),textureWidth:896,textureHeight:560,sunDirection:w_(.14,.42,-.89).normalize(),sunColor:0xfff8e2,waterColor:354442,distortionScale:2.5,fog:!0});K_.rotation.x=-y_/2,K_.frustumCulled=!1,S_.add(K_);var q_=K_.material,J_=q_.uniforms;J_.rough={value:1},J_.gray={value:0},J_.daylight={value:1},J_.size.value=13.1,J_.boat={value:w_()},J_.speed={value:1};var Y_=Um(Zp,zm),X_=new Xa(Y_.data,Y_.size,Y_.size,mt);X_.minFilter=X_.magFilter=qe,J_.bottomMap={value:X_},J_.bottomArea={value:w_()};var Z_=wh(S_,K.size),Q_=[new xr,new xr,new xr];Object.assign(J_,{trains:{value:Q_},ripples:{value:dh},anchor:{value:new V},spread:{value:.01},blow:{value:new V(0,1)},gale:{value:0},deep:{value:new U(...lh[Zp])},skyLow:{value:w_()},skyHigh:{value:w_()},grain:{value:F_},plain:{value:!1},waves:{value:12}}),J_.origin={value:w_()};var $_;function e1(e,t){let n=0;for(let r of Q_)n+=r.w*q((e-J_.origin.value.x)*r.x+(t-J_.origin.value.z)*r.y+r.z);return n}var t1=K_.onBeforeRender,n1=1,r1=0;K_.onBeforeRender=function(...e){if(r1++%n1)return;let{octaves:t,steps:n}=R_,r=[t.value,n.value];t.value=4,n.value=0,t1.apply(this,e),[t.value,n.value]=r};function i1(e){R_.octaves.value=[4,5,7][e],R_.steps.value=[0,1,3][e],J_.plain.value=e<2,J_.waves.value=[5,8,12][e];let[t,n]=e===2?[896,560]:[640,384],r=J_.mirrorSampler.value.renderTarget;r&&r.width!==t&&r.setSize(t,n)}function a1(e){n1=Math.max(1,e)}function o1(e,t,n,r,i,a,o=9.8,s=1){let c=$_==null?0:Math.max(0,e-$_);$_=e;let l=t-J_.origin.value.x,u=n-J_.origin.value.z;J_.origin.value.set(t,0,n);let d=Math.min(cm?.29:1.2,a)*.55;for(let e=0;e<3;e++){let t=Q_[e],n=i*x_+[0,.42,-.63][e],r=2*y_/o*[1,1.86,3.28][e];t.set(-q(n)*r,v_(n)*r,(t.z+l*t.x+u*t.y-c*Math.sqrt(9.81*r))%(2*y_),d*[.62,.25,.13][e])}let f=(e,r,i)=>Math.atan2(e1(t+e*i,n+r*i)-e1(t-e*i,n-r*i),2*i);return{y:e1(t,n),pitch:s*f(q(r),-v_(r),4*K.size),roll:s*f(v_(r),q(r),1.6*K.size)}}q_.vertexShader=hh,q_.fragmentShader=gh({size:K.size,cut:!cm||sm===`hobie`?``:sm===`sloop`?`if(abs(q.x)<.50 && q.y>-.60 && q.y<1.56)discard;`:`if(abs(q.x)<.36 && q.y>-.12 && q.y<1.15)discard;`});function s1(e,t,n,r,i,a,o){let s=Y_.update(t,n);s&&(J_.bottomArea.value.set(...s),X_.needsUpdate=!0),Z_(e,t,n,r,i,J_.rough.value,e1,a,o,J_.daylight.value),K_.position.set(C_.position.x,0,C_.position.z),J_.time.value=e,J_.boat.value.set(t,n,r),J_.speed.value=Math.sign(i)*Math.min(1,b_(i)/(cm?5:6))}var c1=N_(`stone.webp`),l1=new Sc({map:c1,color:new U(2.65,1.94,1.51),side:2,vertexColors:!0}),u1=N_(`detail.webp`);l1.onBeforeCompile=e=>{e.uniforms.detail={value:u1},e.fragmentShader=`uniform sampler2D detail;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
 #include <map_fragment>
 vec2 uv=vMapUv;
 vec3 grit=texture2D(detail,uv*vec2(.58,1.32)).rgb;
 float s=uv.y+.016*cos(uv.x*2.4)+.04*grit.r;
 float layer=texture2D(map,vec2(uv.x*.11,s*3.)).r;
 float cracks=smoothstep(.0,.12,abs(fract(s*4.)-.55));
 diffuseColor.rgb*=clamp(pow(grit.r*4.8,1.38)*(.32+4.8*layer)*(.57+.52*cracks),.17,2.5);
 `)};var d1={toSun:{value:w_()},sunny:{value:new U},shady:{value:new U}};function f1(e){let t=e.onBeforeCompile;e.onBeforeCompile=(n,r)=>{t?.call(e,n,r),Object.assign(n.uniforms,d1),n.vertexShader=`varying vec3 stand;
`+n.vertexShader.replace(`#include <fog_vertex>`,`#include <fog_vertex>
 stand=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;`),n.fragmentShader=`varying vec3 stand;uniform vec3 toSun,sunny,shady;
`+n.fragmentShader.replace(`#include <opaque_fragment>`,`
  vec2 away=normalize(stand.xz),aim=toSun.xz/max(.001,length(toSun.xz));
  float front=.5-.5*dot(away,aim)*sqrt(max(0.,1.-toSun.y*toSun.y));
  // Bright needles catch the sun and dark gaps stay in shade.
  float leafy=smoothstep(.02,.3,dot(diffuseColor.rgb,vec3(.3,.59,.11)));
  float thin=pow(1.-front,4.)*.55;
  outgoingLight=diffuseColor.rgb*(shady*(.75+.5*leafy)+sunny*(front*(.35+.9*leafy)+thin));
  #include <opaque_fragment>`)}}var p1=new Fa({map:N_(`pine.webp`),transparent:!1,alphaTest:.37,side:2,vertexColors:!0});p1.color.setRGB(.8,.9,.86),f1(p1);var m1=new Sc({map:u1,color:6588240,side:2});om&&zh(S_,p1),G||Lg(S_,p1);for(let{verts:e,faces:t,edge:n,surround:r}of fm){if(!om||!r){let n=new ra;n.setAttribute(`position`,new Gi(e.flatMap(([e,t,n])=>[e,n,t]),3)),n.setAttribute(`uv`,new Gi(e.flatMap(([e,t])=>[e/85,t/85]),2)),n.setIndex(t),n.computeVertexNormals(),T_(S_,n,m1)}O_(S_,n.length,1,(e,t,r)=>{let[i,a,o]=n[r%n.length];return[i,t?o:-3,a,r*.4,t,t?.8:.22]},G?m1:l1)}var h1=103,g1=Rh(()=>(h1=Math.imul(h1,1664525)+0x3c6ef35f>>>0)/4294967296);f1(g1);var _1=new Map,v1=new Sc({map:c1,color:0xaf9890});function y1(e){let{x:t,z:n,h:r,H:i,dx:a,dz:o,len:s,distance:c,name:l}=e,u=new ei,d=-o/s,f=a/s,p=l===`Devils`&&n<400,m=Math.ceil(s/(p?1.3:4)),h=Math.round(t*781+n*83);function g(){return h=Math.imul(h,1664525)+0x3c6ef35f>>>0,h/4294967296}O_(u,m,p?26:7,(e,l)=>{let u=e*s+c,m=-2+(r+(i-r)*e+.34*q((t+a*e)*.37+(n+o*e)*.29)+2)*l,h=Math.max(0,q(u*.132+1.35*q(u*.067)+.43*q(u*.34))-.24),_=p?Math.min(1,Math.max(0,(h*9-m*m/6)*.51)):0,v=(G?.34:1)*(1-l**12)*(1.35+.23*q(m*3.1+.65*q(u*.13))+.44*q(m*1.3)+.36*q(u*.76)+g()*.48+1.55*_);return[t+a*e+d*v,m,n+o*e+f*v,u/10,m/5,.97*(1-_*.99)*(.7+g()*.45)*(m<.8?.34:m<1.6?.72:1)]},G?m1:l1);let _=[],v=[],y=[],b=[],x=[],S=[0,382,690,1060,1460,1774],C=Zp===`portage`?Math.abs(t)<1700?.035:.28:om&&l!==`Island`?0:.84;for(let e=0;e<s*C;e++){let e=g(),s=g()**1.5*66+1,c=t+a*e-d*s,u=n+o*e-f*s,p=r+(i-r)*e-(G?.72:2.1);if(Zp===`portage`&&(!wm(c,u)||Math.abs(c-.154*u)<22)||G&&l===`Island`&&s>6)continue;if(!G&&!l){let e=he(c,u);if(e<1&&((c*7.31+u*3.17)%1+1)%1>=e)continue}if(mm.some(([e,t])=>Math.hypot(e-c,t-u)<25||l===`Devils`&&u<10&&Math.abs(c+1.22*u)<31))continue;let m=(G?9+g()*17:8+g()*13)*(l===`Long`?.53:1),h=Math.floor(g()*5),C=(S[h]+4)/1774,w=(S[h+1]-4)/1774,T=.62+g()*.5,E=h<2;if(E){let t=Math.floor(e*3);C=(t*256+4)/768,w=((t+1)*256-4)/768}let D=Math.atan2(o,a)+g()-.5;for(let e=0;e<2;e++){let e=_.length/3;for(let e of[0,1,2,3]){let t=e%2,n=e>>1,r=(t-.5)*m*(w-C)*2.4;_.push(c+v_(D)*r,p+n*m,u+q(D)*r),v.push(t?w:C,n),y.push(T*(n?1:.42),T*(n?1:.46),T*(n?.95:.5))}(E?x:b).push(e,e+1,e+2,e+1,e+3,e+2),D+=y_/2}}let w=new ra;for(let[e,t,n]of[[`position`,_,3],[`color`,y,3],[`uv`,v,2]])w.setAttribute(e,new Gi(t,n));w.setIndex(b.concat(x)),b.length&&w.addGroup(0,b.length,0),x.length&&w.addGroup(b.length,x.length,1),u.add(new qa(w,[p1,g1]));let T=[];for(let e=0;e<s*.22;e++){let e=g(),r=g()*(G?.6:4),i=(g()**3*2.1+.32)*(G?.18:1);T.push(new Uo(i,0).scale(1.4,.53,1).rotateY(g()*y_).translate(t+a*e+d*r,-.1,n+o*e+f*r))}T_(u,Hg(T),v1),S_.add(u),_1.set(e,u)}var b1=1/0,x1=1/0;function S1(e,t){if(!(Math.hypot(b1-e,x1-t)<90)){b1=e,x1=t;for(let n of vm){let r=xm(n,e,t),i=_1.get(n);r<1650&&!i&&y1(n),r>2e3&&i&&(S_.remove(i),i.children.forEach(e=>e.geometry.dispose()),_1.delete(n))}}}var C1=new ei;G||S_.add(C1),C1.position.set(0,10,0);var w1=0xfbf3df,T1=0x9e2616,E1=1385260;D_(C1,w1,0,9,0,1.7,21,3.2),D_(C1,E1,0,19,0,2.7,.5,2),D_(C1,E1,0,19.5,0,2.8,.2),D_(C1,E1,0,21.2,0,1.53,3.5),D_(C1,T1,0,23.5,0,.14,1.6,2.1),D_(C1,E1,0,24.8,0,.12,2);for(let e=0;e<16;e++){let t=e*y_/8;D_(C1,E1,2.65*q(t),20.1,2.65*v_(t),.05,1.2),J(C1,E1,[2.65*q(t),20.7,2.65*v_(t)],[2.65*q(t+.393),20.7,2.65*v_(t+.393)],.07)}for(let e=0;e<4;e++){let t=new ei;C1.add(t),t.rotation.y=e*y_/2;for(let e of[6,12,16])E_(t,E1,0,e,3.14-e*.075,.77,1.28,.19);E_(t,new Fa({color:0xffedaf}),0,21.7,1.48,.65,.8,.25)}E_(C1,w1,10,3,0,13,8,8);for(let e of[-1,1])E_(C1,T1,10,8,e*2.3,14,.5,5.6).rotation.x=e*.51;for(let e=5;e<=15;e+=3)E_(C1,E1,e,5,4.05,1,1.75,.13);for(let[e,t,n]of mm){if(!e&&!t)continue;let r=C1.clone();r.position.set(e,n,t),r.scale.setScalar(e===-5829?.56:.88),S_.add(r)}var D1=[];for(let e=0;e<6;e++){let e=new ei;S_.add(e);for(let t of[-1,1])O_(e,6,1,(e,n)=>[e*t*1.07,.26*q(e*y_)-e*.12,(n-.5)*.29*(1-e)+.3*e*e],new Fa({color:3162448,side:2}));D1.push(e)}function O1(e){D1.forEach((t,n)=>{let r=e*.095+n*.29;t.position.set(80+q(r)*38,25+n*1.42+3*v_(r*2+n),-213+v_(r)*20-n*6),t.rotation.y=.64*v_(r),t.rotation.z=.18*q(r*2+n),t.children.forEach((t,r)=>t.rotation.z=(2*r-1)*(.17+Math.max(0,q(2*e+n))*.42*q(11*e+n)))})}var k1=5200,A1=new ra,j1=[],M1=[];for(let e=0;e<k1;e++){let e=[Math.random(),Math.random(),Math.random()];j1.push(...e,...e),M1.push(0,1)}A1.setAttribute(`position`,new Gi(j1,3)),A1.setAttribute(`tail`,new Gi(M1,1));var N1=new To(A1,new vc({uniforms:{shelter:{value:0},rainTime:{value:0},travel:{value:w_()},fall:{value:w_()},snow:{value:0},alpha:{value:0}},transparent:!0,depthWrite:!1,vertexShader:`uniform float rainTime,snow,shelter;
 uniform vec3 fall,travel;attribute float tail;varying float opacity;
 void main(){
 vec3 p=mod(position*34.+travel,34.)-17.;
 p+=tail*fall*mix(.033,.014,snow);
 p.x+=snow*.31*sin(1.7*rainTime+position.y*50.);
 opacity=(.15+.85*tail)*smoothstep(.6+shelter,2.+shelter,length(p))*(1.-smoothstep(11.,17.,length(p)));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`uniform float alpha;varying float opacity;
 void main(){gl_FragColor=vec4(.78,.87,.99,opacity*alpha);}`}));N1.frustumCulled=!1,S_.add(N1);var P1=-1/0,F1,I1,L1=w_(),R1=new U(1,1,1),z1,B1=0,V1=0;function H1(e,t,n,r,i,a){let o=z1==null?0:Math.max(0,Math.min(1,e-z1));z1=e,mh(o,t-B1,n-V1,r,i,a),B1=t,V1=n,J_.anchor.value.set((t%768+768)%768,(n%768+768)%768),J_.spread.value=uh(r),J_.gale.value=r,J_.blow.value.set(-q(i),v_(i))}var U1=new li,W1=new Fa({side:2,fog:!1,toneMapped:!1});{let e=new qa(z_.geometry,z_.material);e.frustumCulled=!1;let t=new qa(new zo(9e3,40).rotateX(-y_/2),W1);t.position.y=-9,U1.add(e,t)}var G1,K1,q1=w_(),J1=-1;function Y1(e){let t=J_.daylight.value;if(K1&&q1.distanceTo(R_.sunVec.value)<.05&&b_(t-J1)<.08)return;q1.copy(R_.sunVec.value),J1=t;let{skyLow:{value:n},skyHigh:{value:r},deep:{value:i}}=J_;W1.color.setRGB(.25*n.x+.1*r.x+i.r*t,.25*n.y+.1*r.y+i.g*t,.25*n.z+.1*r.z+i.b*t);let a=R_.sunTint.value.clone();R_.sunTint.value.multiplyScalar(.75);let{octaves:o,steps:s}=R_,c=[o.value,s.value];o.value=3,s.value=0,G1||=new nu(e);let l=G1.fromScene(U1,.02,1,2e4,{size:64});[o.value,s.value]=c,R_.sunTint.value.copy(a),K1?.dispose(),K1=l,S_.environment=l.texture}function X1(e,t,n,r,i,a,o=!1){let s=Math.floor(a/36e5);if(s!==I1){let{spring:e,fall:t,bare:n}=Wm(a,Zp);Lh.value.set(e,t,n),I1=s}let{day:c,sun:l,moon:u}=t,{wet:d,dark:f,cover:p,flash:m}=e;if(F1!==e||e.time-P1>3){let t=e.frame();for(let e=0;e<128;e++)for(let n=0;n<128;n++)I_[e*128+n]=Math.round(t(r+(n-63.5)*203.125,i+(e-63.5)*203.125)*4.55);L_.needsUpdate=!0,P1=e.time,F1=e}let h=Math.min(1,.48/e.visibility);R_.flow.value.set(r-e.driftX,i-e.driftZ),R_.sunVec.value.fromArray(l.vector),R_.moonVec.value.fromArray(u.vector),R_.starTime.value=t.sidereal%(y_*2);for(let[e,t]of Object.entries({light:c,dim:f,cover:p,mist:h,flash:m}))R_[e].value=t;let g=(1-.77*f)*(.035+c)+m,_=l.vector,v=C_.getWorldDirection(L1),y=Math.hypot(v.x,v.z)||1,b=th([v.x/y,.012,v.z/y],_,h,c),x=th([0,.8,.6],_,h,c),S=[.5,.555,.61].map(e=>e*(.012+c)*(1-.74*f)),C=Math.min(1,tr.smoothstep(f,.08,.5)+.85*h),w=[.0026,.0048,.0105],T=b.map((e,t)=>e+(S[t]-e)*C+m*.6+w[t]),E=x.map((e,t)=>e+(S[t]*.7-e)*C+w[t]);S_.fog.color.setRGB(...T),S_.fog.density=1.55/(e.visibility*1852);let D=eh(_[1],h),O=Math.max(0,Math.min(1,(_[1]+.012)*24)),k=Math.max(0,1-f*1.38-h*.6);R_.sunTint.value.fromArray(D),V_.target.position.set(r,4*K.size,i),V_.position.copy(R_.sunVec.value).multiplyScalar(45).add(V_.target.position),V_.color.setRGB(...D),V_.intensity=4.1*O*k,B_.color.setRGB(...E.map((e,t)=>.42*e+.58*T[t]+[.012,.018,.032][t]*(1-c))).lerp(R1,.62*c),B_.groundColor.setRGB(...T.map((e,t)=>e*[.24,.36,.42][t])),B_.intensity=1.15+m;let A=Math.max(.055,Math.min(1,g*1.16));d1.toSun.value.copy(R_.sunVec.value),d1.sunny.value.setRGB(...D.map(e=>e*1.5*O*k)),d1.shady.value.setRGB(...E.map((e,t)=>.3*e+.3*T[t]+.006)),J_.sunDirection.value.copy(R_.sunVec.value),J_.sunColor.value.setRGB(...D.map(e=>e*V_.intensity)),J_.skyLow.value.fromArray(T),J_.skyHigh.value.fromArray(E),J_.rough.value=Math.min(cm?.88:3.4,e.local.waves/(G?.28:.32)),J_.gray.value=Math.min(1,f+.65*(1-c)),J_.daylight.value=Math.max(.02,g),H1(n,r,i,e.local.wind*.5144,e.local.direction*x_,e.local.waveLength);let j=e.local.wind*.5144,M=e.local.direction*x_,N=N1.material.uniforms;N.shelter.value=o?3:0,N1.position.copy(C_.position),N1.visible=e.mm>.01,A1.setDrawRange(0,2*Math.floor((.12+.88*d)*k1));let P=Math.max(0,n-N.rainTime.value);N.rainTime.value=n,N.snow.value=+!!e.snow,N.fall.value.set(-q(M)*j*.56,e.snow?-1.6:-9,v_(M)*j*.56),N.travel.value.addScaledVector(N.fall.value,P);for(let e of[`x`,`y`,`z`])N.travel.value[e]%=34;return N.alpha.value=(e.snow?.95:.28+.4*d)*(.4+.6*c),A}if(Zp===`harriet`){tg(S_);let[e,t,n]=om.bandshell,r=new ei;S_.add(r),r.position.set(e,n,t),r.rotation.y=.46,E_(r,0xa6bfd0,0,4,0,29,8,12),E_(r,1321269,0,3.8,6.1,16,7.5,.4);for(let e of[-12,0,12]){let t=e?4.6:10,n=e?7:10;D_(r,0xb4c6c9,e,n*.5,0,t*.88,n),T_(r,new Vo(t,n*1.21,8),3364214,e,n*1.6,0),D_(r,0xede1b0,e,n*2.24,0,.09,3);for(let i=0;i<8;i++)D_(r,0xfff5dc,e+t*.93*q(i*y_/4),n*.48,t*.93*v_(i*y_/4),.23,n)}E_(r,6576457,0,-1,0,29,2,12)}function Z1(e,t){let n=new ei;n.name=`Asymmetric spinnaker`,e.add(n),n.visible=!1;let r=O_(n,28,36,(e,t)=>[0,0,0,e,t,.75+.24*Math.sin(Math.PI*e)-.09*Math.cos(e*8)],np(k_(256,256,e=>{e.fillStyle=`#ea442a`,e.fillRect(0,0,256,256);for(let[t,n]of[`#ff9b28`,`#fff0bc`,`#0c6d89`].entries())e.fillStyle=n,e.beginPath(),e.moveTo(0,30+t*52),e.quadraticCurveTo(122,112+t*50,256,48+t*56),e.lineTo(256,83+t*56),e.quadraticCurveTo(122,145+t*50,0,64+t*52),e.fill()})));r.frustumCulled=!1;let i=r.geometry.attributes.position,a=t?2.25:7.8,o=lp(r,a,!1,!0),s=t?-1.87:-7,c=t?.5:1.65,l=t?-.51:-1.5,u=t?4.7:14.9,d=new xo(new ra().setFromPoints([new H,new H]),new po({color:0xf1e5bd}));return d.frustumCulled=!1,n.add(d),(e,r,f)=>{if(n.visible=r?.hoist>.02,!n.visible)return;let{turn:p,hoist:m,flow:h,loose:g,error:_}=r,v=Math.tanh(p*5);for(let e=0;e<=36;e++)for(let t=0;t<=28;t++){let n=t/28,r=e/36,o=a*(1-r**1.7)*m,d=a*h*Math.sin(r*Math.PI)*.37,f=n*o*(.3+.7*h),g=Math.sin(p)*f+v*(d*.6+Math.sin(n*Math.PI)*o*h*.23),_=c+(u*r+a*.24*n*(1-r))*m,y=s+(l-s)*r*m+Math.cos(p)*f-d*(1.3-n)-Math.sin(Math.PI*n)*o*h*.24;i.setXYZ(e*29+t,g,_,y)}i.needsUpdate=!0,o(e,p,g,f.angle,_,h,f.speed,m);let y=d.geometry.attributes.position;y.setXYZ(0,i.getX(28),i.getY(28),i.getZ(28)),y.setXYZ(1,v*(t?.6:1.6),c-.15,t?1.1:3.5),y.needsUpdate=!0}}var Q1=new H;function $1(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Q1.copy(t),Q1[r]=0,Q1.normalize();let l=.5*o/(o+s),u=1-Q1.angleTo(e)/c;return Math.sign(Q1[n])===1?u*l:s/(o+s)+l+l*(1-u)}var e0=class e extends Ro{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new H,c=new H,l=new H(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new H,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=$1(m,c,`z`,`y`,i,n),f[a+1]=1-$1(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-$1(m,c,`z`,`y`,i,n),f[a+1]=1-$1(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-$1(m,c,`x`,`z`,i,e),f[a+1]=$1(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-$1(m,c,`x`,`z`,i,e),f[a+1]=1-$1(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-$1(m,c,`x`,`y`,i,e),f[a+1]=1-$1(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=$1(m,c,`x`,`y`,i,e),f[a+1]=1-$1(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function t0(e,{scale:t=1,offset:n=0}={}){let r=new ei;r.name=`Saloon`,e.add(r),r.scale.setScalar(t),r.visible=!1;let{PI:i}=Math,a=e=>new bc({color:e,roughness:.77,side:2}),o=a(8865061),s=a(0xb26a39),c=a(5384465),l=a(0xf6ebce),u=a(2184041),d=a(1058102),f=a(0xf2ba65),p=document.createElement(`canvas`);p.width=512,p.height=256;let m=p.getContext(`2d`);m.fillStyle=`#fff4ec`,m.fillRect(0,0,512,256);for(let e=0;e<340;e++){m.strokeStyle=`rgba(79,32,11,`+(.08+.045*Math.sin(37*e))+`)`,m.beginPath();for(let t=0;t<=512;t+=4)m.lineTo(t,e*.76+2*Math.sin(t*.021+e*.04)+Math.sin(t*.05+e*.9));m.stroke()}o.map=s.map=new Po(p);let h=new Fa({color:0xffebbb});function g(e,t,n,i,a,o=r){let s=new qa(e,t);return s.position.set(n,i,a),o.add(s),s}let _=(e,t,n,r,i,a,o,s=0)=>g(s?new e0(i,a,o,2,s):new Ro(i,a,o),e,t,n,r),v=(e,t,n,r,i,a)=>g(new Bo(i,i,a,16),e,t,n,r),y=4.5;for(let e=-8;e<=8;e++)_(e%2?o:s,e*.17,.08,0,.164,.07,y);_(l,0,2.08,0,3,.1,y),_(o,0,1,2.23,3,2,.06);for(let e of[-1.96,-1.16,-.36,.44,1.24,2.04])_(o,0,2.01,e,3,.07,.08),_(h,0,1.96,e,.36,.03,.06);for(let e of[-1,1]){let t=e*1.46;_(o,t,.62,0,.08,1.24,y),_(l,t,1.88,0,.08,.32,y);for(let e of[1.24,1.73])_(s,t*.97,e,0,.11,.065,y);for(let e=0;e<=5;e++){let n=-2.25+e*.9;_(l,t,1.48,n,.08,.49,.24);for(let e of[-1,1])_(f,t*.97,1.48,n+.12*e,.09,.45,.026)}_(o,e*.94,1.04,-2.25,1.04,2,.1),_(s,e*.45,1.05,-2.18,.08,2,.12),_(u,e*1.04,.54,-.55,.7,.18,2.68,.075).name=`Berth`,_(s,e*1.04,.29,-.55,.7,.35,2.68),_(u,e*1.33,.85,-.55,.15,.54,2.68,.06).rotation.z=-e*.15,_(l,e*.99,.7,-1.58,.52,.2,.43,.095).rotation.y=e*.2;for(let t of[-1.35,-.6,.15])_(c,e*.68,.33,t,.04,.24,.7),_(o,e*.65,.33,t,.03,.21,.66),_(f,e*.62,.35,t,.04,.03,.15);v(f,e*.36,.96,-1.95,.024,1.55)}_(s,0,.54,-2.23,.92,1.07,.06);for(let e=0;e<5;e++)_(o,0,.22+e*.205,-1.3-e*.19,.74,.064,.19);for(let e of[-1,1]){let t=e*.96;_(c,t,1.41,-2.18,.64,.7,.05),_(s,t,1.41,-2.14,.59,.65,.04);for(let e=0;e<6;e++)_(o,t,1.32+e*.057,-2.109,.45,.037,.043).rotation.x=.4;v(f,t,1.17,-2.085,.046,.046).rotation.x=i/2}let b=new pl(0xffdda7,4,4);b.position.set(0,1.87,.64),r.add(b),_(o,0,.49,-.24,.6,.74,.45),_(s,0,.86,-.24,1.19,.09,.7,.026);for(let e of[-1,1])_(c,e*.573,.93,-.24,.034,.074,.69);_(c,0,.92,.105,1.16,.045,.028);let x=new ei;x.position.set(0,1.067,-.18),x.rotation.x=-.32,r.add(x),g(new e0(.91,.42,.085,2,.032),d,0,0,0,x);for(let e of[-1,1])for(let t of[-.11,.11])g(new Bo(.025,.025,.025,18),f,e*.41,t,.05,x).rotation.x=i/2;let S=document.createElement(`canvas`);S.width=960,S.height=440;let C=S.getContext(`2d`),w=new Po(S);w.colorSpace=un;let T=g(new sc(.72,.33),new Fa({map:w}),0,0,.045,x);T.name=`Chart table`;let E=new H,D=-1/0;return{room:r,view(e,t,a,o){r.quaternion.copy(e.quaternion),r.rotateY(i),r.position.copy(e.position).add(E.set(0,0,n).applyQuaternion(e.quaternion)),t.position.copy(r.localToWorld(E.set(0,1.46,1.03))),t.quaternion.copy(r.quaternion),t.rotateY(a),t.rotateX(o)},paint(e,t,n){e-D<150||(D=e,C.fillStyle=`#061f2b`,C.fillRect(0,0,960,440),t&&C.drawImage(t,0,0,440,440),n.forEach(([e,t],n)=>{C.fillStyle=`#87cdd7`,C.font=`bold 34px sans-serif`,C.fillText(e,490,46+n*140),C.fillStyle=`#fff8dc`,C.font=`bold 76px monospace`,C.fillText(t,490,126+n*140,441)}),w.needsUpdate=!0)}}}var n0=e=>document.getElementById(e),{abs:r0,PI:i0}=Math,a0=i0/180,o0=e=>(e%360+360)%360,s0=[`N`,`NE`,`E`,`SE`,`S`,`SW`,`W`,`NW`];function c0(e){let t=n0(e),n=t.getContext(`2d`);return n.resetTransform(),n.clearRect(0,0,t.width,t.height),n.translate(t.width/2,t.height/2),n.textAlign=`center`,n.textBaseline=`middle`,n}function l0(e,t,n,r,i){e.beginPath();for(let[n,r]of t)e.lineTo(n,r);i&&(e.closePath(),e.fillStyle=i,e.fill()),n&&(e.strokeStyle=n,e.lineWidth=r,e.stroke())}function u0(e){let t=c0(`tape`);for(let n=Math.floor(e/5)*5-50;n<e+53;n+=5){let r=(n-e)*8.1,i=o0(n);r0(r)<Math.max(96,38400/n0(`tape`).clientWidth)||(l0(t,[[r,21],[r,i%15?10:1]],`#fff`,i%15?2:3),i%15==0&&(t.fillStyle=`white`,t.font=i%45?`500 26px Inter Variable`:`bold 30px Inter Variable`,t.fillText(i%45?i:s0[i/45],r,-23)))}n0(`course`).textContent=String(o0(Math.round(e))).padStart(3,`0`)+`°`}function d0({a:e,relative:t,wind:n,angles:r,small:i,rudder:a,walker:o}){u0(o?o.a:e);let s;s=c0(`windDial`),s.save(),s.rotate(-e*a0);for(let t=0;t<360;t+=3)l0(s,[[0,-193],[0,t%15?-186:-175]],t%15?`#b9cfde99`:`white`,t%15?1.8:3),t%45==0&&(s.save(),s.translate(0,-149),s.rotate((e-t)*a0),s.fillStyle=t===0?`#ffb358`:`#eef6ff`,s.font=t%90?`500 20px Inter Variable`:`600 29px Inter Variable`,s.fillText(s0[t/45],0,0),s.restore()),s.rotate(a0*3);s.restore();for(let e=0;e<2;e++)s.beginPath(),s.arc(0,0,117,e*i0+.05,(e+1)*i0-.05),s.lineWidth=5,s.strokeStyle=e?`#f3816a`:`#61d7bd`,s.setLineDash(e||!n0(`cues`).checked?[]:[16,8]),s.stroke(),s.setLineDash([]);if(s.save(),s.rotate(t*a0),n||(s.globalAlpha=0),s.beginPath(),s.moveTo(0,0),s.arc(0,0,114,-124*a0,-56*a0),s.closePath(),s.fillStyle=`#f3816a38`,s.fill(),l0(s,[[0,-112],[0,-69]],`#ffb052`,5),l0(s,[[0,-61],[-15,-93],[0,-86],[15,-93]],null,0,`#ffac49`),s.restore(),s.beginPath(),s.moveTo(0,-63),s.quadraticCurveTo(39,-22,24,54),s.quadraticCurveTo(0,62,-24,54),s.quadraticCurveTo(-39,-22,0,-63),s.fillStyle=`#f8fbff`,s.fill(),l0(s,[[0,-45],[0,35]],`#20415a`,3),s.save(),s.rotate(-r[0]*a0),l0(s,[[0,-5],[0,46]],`#81deed`,6),s.restore(),i)s.translate(0,58),s.rotate(-a*35*a0),s.lineCap=`round`,l0(s,[[0,22],[0,-91]],`#182435`,17),l0(s,[[0,20],[0,-91]],`#f8b969`,10),l0(s,[[0,-62],[0,-91]],`#a44c20`,11);else{s.rotate(a*i0*1.28),s.beginPath(),s.arc(0,0,83,0,2*i0),s.strokeStyle=`#e5eff3b0`,s.lineWidth=5,s.stroke();for(let e=0;e<8;e++)l0(s,[[0,-67],[0,-97]],e?`#d9e7ee`:`#ffbb57`,e?5:9),s.rotate(i0/4)}n0(`dial`).setAttribute(`aria-valuenow`,Math.round(35*a))}var f0=.153,p0=38.1,m0=10.6,h0=31.3,g0=Math.cos(f0),_0=Math.sin(f0),v0=(e,t)=>[e*g0+t*_0,t*g0-e*_0];function y0(e){let t=[-1,1].flatMap(e=>[-11,0,11].map(t=>[...v0(t,e*p0),...v0(t,e*220)])),n=[-11,0,11].map(e=>[...v0(e,-38.1),...v0(e,p0)]),r=[...t,...n],i=m0,a=!1;return{get height(){return i},banks:t,get lines(){return e&&i<31.3?r:t},step(t,n,r,o=!1){let s=Math.hypot(t,n);a=e&&s<(a&&!o?240:175),o&&(i=a&&s<40?h0:m0);let c=Math.max(0,r)*.72;return i=a?Math.min(h0,i+c):Math.max(m0,i-c)},status(t,n){return Math.hypot(t,n)>245?``:e?i===31.3?`Span open · 103 ft clearance`:a?`Bridge lifting · Wait for green`:`Lift bridge · Auto request at 175 m`:`Lift bridge · 35 ft clearance`}}}function b0(e){let t=[[],[]],n=new $r,r=new H(0,1,0);function i(e,r,i,a,o,s,c,l,u){n.position.set(i,a,o),n.scale.set(s,c,l),u?.isQuaternion?n.quaternion.copy(u):n.rotation.set(0,u||0,0),n.updateMatrix(),t[e].push([n.matrix.clone(),new U(r)])}function a(e,t,n,a,o=!1){let s=new H(...n).sub(new H(...t)),c=new H(...t).addScaledVector(s,.5);i(+o,e,...c,a,s.length(),a,new nr().setFromUnitVectors(r,s.normalize()))}function o(){t.forEach((t,n)=>{if(!t.length)return;let r=new ao(n?new Bo(.5,.5,1,14):new Ro,new bc({roughness:.82}),t.length);t.forEach(([e,t],n)=>{r.setMatrixAt(n,e),r.setColorAt(n,t)}),e.add(r)})}return{box:(...e)=>i(0,...e),beam:a,finish:o}}function x0(e,t){let n=new ei,r=new ei,i=new ei;n.name=`Portage Lake Lift Bridge`,r.name=`US 41 lift span`,e.add(n),n.rotation.y=f0,n.add(r,i);let a=b0(n),o=b0(r),s=b0(i),c=5343385,l=8433079,u=2376530,d=0xaba99b,f=5396578,p=new Fa({color:0xff3826}),m=new Fa;function h(e,t,n,r,i){let a=new qa(new cc(.48,8,6),i);a.position.set(t,n,r),e.add(a)}function g(e,t,n,r){e.box(u,0,r+.55,t,20.6,1.1,n),e.box(f,0,r+1.15,t,20,.12,n),e.box(0xf1cd68,0,r+1.23,t,.21,.04,n);for(let i of[-1,1]){e.box(l,i*10,r+1.76,t,.32,1.25,n);for(let a=3;a<n;a+=10)e.box(0xffffff,i*4.6,r+1.23,t-n/2+a,.14,.03,4)}}g(o,0,82,0),g(o,0,82,8.5);for(let e of[-1,1]){for(let t=0;t<12;t++){let n=-41+82*t/12,r=10.3*e;o.beam(c,[r,1,n],[r,8.7,n],.42),o.beam(l,[r,t%2?1:8.7,n],[r,t%2?8.7:1,n+82/12],.52),o.box(c,0,.24,n,20.9,.44,.44)}h(r,e*10.6,.65,0,m);let t=e*49;a.box(d,0,2.6,t,26,8.8,21.8),a.box(u,0,.5,t,29,2.4,21.9);for(let t=-13;t<=13;t+=2)a.box(6770233,t,1.2,e*38.6,.85,4,.85);g(a,e*120.5,159,10.6);for(let t=0;t<4;t++){let n=e*(65+38*t);a.box(d,0,4.4,n,19,12.3,2.6),a.box(c,0,9.8,n,21,1.8,4)}a.box(d,0,4.7,e*197,21,12,6);let i=e===1?2.1:8;for(let t=0;t<30;t++){let n=11.8-(11.8-i)*(t+.5)/30;a.box(d,0,n/2-1,e*(201.5+3*t),21,n+1.7,3),a.box(f,0,n-.14,e*(201.5+3*t),20,.36,3.1)}for(let e of[-1,1]){let r=e*11.25;for(let e of[t-7.4,t+7.4])a.box(c,r,28,e,1.48,46,1.48);for(let e=0;e<6;e++){let n=6+e*7.3;a.box(l,r,n,t,1,.8,15);for(let e of[-1,1])a.beam(c,[r,n,t-7*e],[r,n+7.3,t+7*e],.56)}for(let n of[-1,1]){let i=t+n*7.4;a.box(c,0,46,i,23,1.4,1.4),a.beam(l,[r,46,i],[0,50,i],.7);for(let t=0;t<3;t++)a.beam(u,[r-e*(.6+t*.29),10.8,i],[r-e*(.6+t*.29),51,i],.13,!0);a.beam(u,[r-1,50,i],[r+1,50,i],4.3,!0),a.beam(l,[r-1.1,50,i],[r+1.1,50,i],3.45,!0)}s.box(6911609,r,0,t,1.8,7.6,11.3),h(n,r,54.6,t,p),a.box(0xe2d9c1,r,17,t,3.6,5.2,7),a.box(2440780,r,18,t,3.75,1.6,7.1),a.box(c,r,19.7,t,4.1,.4,7.6)}a.box(c,0,50,t,24,2.3,16.6),a.box(l,0,52.3,t,19,3.5,11.6),a.box(u,0,53,t,19.2,.9,11.8),a.box(c,0,54.2,t,20,.45,12.4)}a.finish(),s.finish(),o.finish();let _=b0(e);for(let e of t.roads)for(let t=1;t<e.length;t++){let[n,r,i]=e[t-1],[a,o,s]=e[t];_.box(7830136,(n+a)/2,(i+s)/2+.12,(r+o)/2,Math.hypot(a-n,o-r),.22,6,-Math.atan2(o-r,a-n))}let v=[9521458,0xe0ccab,0x996856,0xdcd8c9,0xb08563,8078392];for(let[e,[n,r,i,a]]of t.blocks.entries()){let t=r>0&&r<450&&n>0&&n<1250,o=t?28:12+e%6,s=t?21:11,c=t?10+e%11:5+e%5;if(_.box(v[e%6],n,i+c/2-2,r,o,c+4,s,-a),_.box(4540748,n,i+c,r,o+1,.85,s+1,-a),Math.hypot(n,r)<1300){let e=Math.sin(a),t=Math.cos(a),l=r<0?1:-1;for(let u=1;u<c/3;u++)for(let c=-o/2+2;c<o/2-1;c+=4){let o=l*(s/2+.08);_.box(3294294,n+c*t-o*e,i+u*3-1,r+c*e+o*t,1.75,1.65,.22,-a)}}}return _.finish(),(e,t)=>{r.position.y=e,i.position.y=51-e,m.color.setHex(t||e>=31.3?4521864:0xff3011)}}function S0(e,t,n){e.save(),e.strokeStyle=`#d0c2a4`,e.lineWidth=Math.max(4,1/n),e.beginPath();for(let n of t.roads){e.moveTo(n[0][0],n[0][1]);for(let[t,r]of n.slice(1))e.lineTo(t,r)}e.stroke(),e.rotate(-f0),e.fillStyle=`#263e4b`;let r=Math.max(22,4/n);for(let t of[-1,1])e.fillRect(-r/2,p0*t,r,t*162);e.strokeStyle=`#f9db8a`,e.lineWidth=Math.max(2,2/n),e.setLineDash([8,5]),e.beginPath(),e.moveTo(0,-p0),e.lineTo(0,p0),e.stroke(),e.restore()}var C0={depth:[[`ft`,`Feet`],[`m`,`Metres`]],distance:[[`nautical`,`Knots and nautical miles`],[`metric`,`km/h and kilometres`],[`statute`,`mph and miles`]],temperature:[[`F`,`Fahrenheit`],[`C`,`Celsius`]],pressure:[[`inHg`,`Inches of mercury`],[`hPa`,`Hectopascals`]]},w0={depth:`ft`,distance:`nautical`,temperature:`F`,pressure:`inHg`};function T0(e){let t={...w0};for(let n in C0)C0[n].some(([t])=>t===e?.[n])&&(t[n]=e[n]);return t}var E0={nautical:[1852,`NM`],metric:[1e3,`km`],statute:[1609.344,`mi`]},D0={nautical:[1,`kn`],metric:[1.852,`km/h`],statute:[1.150779,`mph`]};function O0(e=w0){let[t,n]=E0[e.distance],[r,i]=D0[e.distance],a=e.depth===`ft`;return{depthUnit:a?`ft`:`m`,speedUnit:i,distanceUnit:n,depth:(e,t=1)=>(a?e/.3048:e).toFixed(t),sounding:e=>a?String(Math.round(e/.3048)):e<10?e.toFixed(1):String(Math.round(e)),alarms:()=>(a?[3,4,5,6,8,10,12,15,20,25,30,40,50]:[1,1.5,2,2.5,3,4,5,6,8,10,12,15]).map(e=>[a?e*.3048:e,e+(a?` ft`:` m`)]),speed:(e,t=1)=>(e*r).toFixed(t),distance(r,i=2){let a=e.distance===`statute`?[.3048,` ft`]:[1,` m`];return r<185?Math.round(r/a[0])+a[1]:(r/t).toFixed(i)+` `+n},range:(e,r=2)=>(e/t).toFixed(r)+` `+n,temperature:t=>e.temperature===`F`?Math.round(t*1.8+32)+`°F`:Math.round(t)+`°C`,pressure:t=>e.pressure===`inHg`?(t*.029529983).toFixed(2)+` inHg`:Math.round(t)+` hPa`}}var Y=O0();function k0(e){Object.assign(Y,O0(T0(e)))}var A0=e=>document.getElementById(e),{abs:j0,sin:M0,cos:N0,PI:P0}=Math,F0=P0/180,I0=(e,t,n)=>Math.max(t,Math.min(n,e));function L0(e,t,n,r,i,a,o,s){let{waypoints:c,plotWarningUntil:l,legSummary:u,speed:d,sky:f,traffic:p,fix:m,berth:h,mooring:g,track:_,offered:v,shifting:y,shiftTo:b,picked:x,x:S,z:C,a:w,moving:T}=s,E=([e,r])=>[t(e),n(r)];if(o){let e=c.length,t=e?e+(e===1?` waypoint`:` waypoints`):`Tap water to add a waypoint`;if(A0(`routeCount`).textContent!==t&&(A0(`routeCount`).textContent=t),A0(`sailRoute`).hidden=!e||T,performance.now()>l){let t=e?u():``;A0(`leg`).textContent!==t&&(A0(`leg`).textContent=t)}let[n,r]=Xh(S,C);A0(`boatCoords`).textContent=n.toFixed(5)+`° N · `+(-r).toFixed(5)+`° W · `+Y.speed(j0(d))+` `+Y.speedUnit+(d<-.05?` astern`:``)+` · HDG `+Yh(w+f.gridAngle)+` T`,A0(`trafficLabel`).textContent=p.mode===`sim`?`Simulated vessels`:p.message===`AIS`?p.items.length+` AIS reports`:p.message;for(let e of[`undo`,`skip`,`resetRoute`,`saveRoute`])A0(e).disabled=!c.length;A0(`clearFix`).disabled=!m;let i=h();A0(`berth`).hidden=T,A0(`secure`).disabled=!i.ok,A0(`secure`).textContent=i.title,A0(`rode`).textContent=i.hint}if(g&&!g.dock){let i=t(g.x),a=n(g.z);e.save(),e.strokeStyle=`#ffd37b`,e.lineWidth=o?4:2,e.setLineDash([7,6]),e.beginPath(),e.arc(i,a,g.radius*r,0,2*P0),e.stroke(),e.fillStyle=`#ffd37b`,e.beginPath(),e.arc(i,a,o?9:4,0,2*P0),e.fill(),e.restore()}if(_.length>1&&l0(e,_.map(E),`#83eeed`,o?4:3),s.buoy){let r=s.buoy;r.track.length>1&&l0(e,r.track.map(E),`#ffb05a`,o?6:4),e.beginPath(),e.arc(t(r.x),n(r.z),o?15:10,0,2*P0),e.fillStyle=`#ff6824`,e.fill(),e.strokeStyle=`white`,e.lineWidth=3,e.stroke()}m&&(e.setLineDash([8,5]),l0(e,[E([m.x,m.z]),E([m.x+9e4*M0(m.az*F0),m.z-9e4*N0(m.az*F0)])],`#fbea8b`,3),e.setLineDash([]));for(let r of p.items){let i=t(r.x),a=n(r.z);j0(i)>620||j0(a)>510||(e.save(),e.translate(i,a),e.rotate((r.course||0)*F0),l0(e,[[0,-10],[-7,7],[7,7]],`#092939`,2,`white`),e.restore())}if(o&&v){let t=v.points.map(E),n=innerWidth<700?20:13;e.save(),e.setLineDash([10,8]),t.length>1&&l0(e,t,`#ffe27a`,3),e.setLineDash([]),e.font=innerWidth<700?`bold 26px sans-serif`:`bold 18px sans-serif`,t.forEach(([t,r],i)=>{e.beginPath(),e.arc(t,r,n,0,P0*2),e.fillStyle=`#3d3a1ccc`,e.fill(),e.strokeStyle=`#ffe27a`,e.lineWidth=3,e.stroke(),e.fillStyle=`#ffe27a`,e.fillText(i+1,t,r)}),e.restore()}if(s.circuit){let r=s.circuit.next;e.save(),e.setLineDash([7,8]),l0(e,Xf.map(({x:e,z:t})=>E([e,t])),`#f9d16a`,3),e.setLineDash([]);for(let[i,{x:a,z:s,left:c,right:l}]of Xf.entries()){let u=i===r?`#fff68d`:i<r?`#86d7ac`:`#ffb553`;l0(e,[E(c),E(l)],u,6),(o||i===r)&&(e.beginPath(),e.arc(t(a),n(s),i===r?20:15,0,2*P0),e.fillStyle=u,e.fill(),e.font=`bold 20px sans-serif`,e.fillStyle=`#112e45`,e.fillText(i+1,t(a),n(s)))}e.restore()}if(s.course){let t=s.course.map(E);t.length>1&&l0(e,t.slice(0,2),`#ffd548`,6),t.forEach(([t,n],r)=>{let i=s.course[r][2],a=o?22:10;e.beginPath(),e.arc(t,n,a,0,2*P0),e.fillStyle=i?i<0?`#ff7956`:`#20e7ac`:`#ffd548`,e.fill(),o&&(e.fillStyle=`#082435`,e.font=`bold 20px sans-serif`,e.fillText(i?r-1+(i<0?`P`:`S`):`AB`[r],t,n))});return}if(!c.length)return;l0(e,[E([S,C]),...c.map(E)],`#f995db`,4);let D=o?innerWidth<700?27:18:11;if(o&&y&&b){let r=[x?c[x-1]:[S,C],b,c[x+1]].filter(Boolean).map(E);if(e.save(),e.setLineDash([10,8]),l0(e,r,b[2]?`#ffe27a`:`#ff8f6b`,3),e.setLineDash([]),e.beginPath(),e.arc(t(b[0]),n(b[1]),D,0,P0*2),e.strokeStyle=b[2]?`#ffe27a`:`#ff8f6b`,e.lineWidth=4,e.stroke(),!b[2]){let r=D*.7,i=t(b[0]),a=n(b[1]);l0(e,[[i-r,a-r],[i+r,a+r]],`#ff8f6b`,4)}e.restore()}c.forEach(([r,i,a],s)=>{e.beginPath(),e.arc(t(r),n(i),D,0,P0*2),e.fillStyle=`#992d75`,e.fill(),e.strokeStyle=`#ffe2f5`,e.lineWidth=3,e.stroke(),o&&s===x&&(e.beginPath(),e.arc(t(r),n(i),D+7,0,P0*2),e.strokeStyle=`#ffe27a`,e.lineWidth=4,e.stroke()),o&&(e.font=innerWidth<700?`bold 32px sans-serif`:`bold 22px sans-serif`,e.fillStyle=`#fff`,e.fillText(a,t(r),n(i)))})}var R0=pm.map(e=>{let t=new Path2D;for(let n of e){t.moveTo(...n[0]);for(let e of n)t.lineTo(...e);t.closePath()}return t});function z0(e,t){let{x:n,z:r,a:i,walker:a,lift:o,zoomLevel:s,panX:c,panZ:l,maxZoom:u,moving:d,movePoint:f,port:p}=t,m=c0(e?`chart`:`mini`),h=e?Qp.scale*2**s:Qp.mini,g=m.canvas.width,_=m.canvas.height,v=e&&innerWidth<700,y=n,b=r;e&&s===0&&(y=G?0:850,b=G?0:20550),e&&!G&&s===1&&(y=I0(n,-15e3,17e3),b=I0(r,8900,31800)),t.drill&&(y=G?0:850,b=G?0:20550),e&&(y+=c,b+=l);let x=e=>(e-y)*h,S=e=>(e-b)*h;m.fillStyle=ym?`#87a576`:`#164662`,m.fillRect(-g/2,-_/2,g,_),m.save(),m.scale(h,h),m.translate(-y,-b),m.save(),ym&&(m.fillStyle=`#164662`,m.fill(ym),m.clip(ym));let C=o&&h<.4?500:G?100:h>.08?1852:9260;for(let e=G?-5500:-37040;e<(G?5600:54e3);e+=C)l0(m,[[-4e4,e],[4e4,e]],`#9be7ff2b`,1/h),l0(m,[[e,-4e4],[e,54e3]],`#9be7ff2b`,1/h);m.fillStyle=`#4095aa`;for(let e of R0)m.fill(e,`evenodd`);p&&zg(m),m.restore(),m.lineJoin=`round`,m.lineWidth=3/h,m.strokeStyle=`#e0d1a4`,ym&&m.stroke(ym),m.fillStyle=`#87a576`;for(let{outline:e}of bm)m.stroke(e),m.fill(e);if(om&&Bh(m,h,e,v),o&&S0(m,G,h),p&&Bg(m,h,e,v),a&&!t.drill&&(m.beginPath(),m.arc(a.x,a.z,5/h,0,2*P0),m.fillStyle=`#ffd166`,m.fill(),m.lineWidth=2/h,m.strokeStyle=`#10202b`,m.stroke()),m.restore(),e&&s>=2){let e=[];m.font=v?`500 36px Inter Variable`:`italic 21px Georgia`,m.fillStyle=`#d2efff`;for(let[i,a,o]of Em){let s=x(i),c=S(a);j0(s)>562||j0(c)>472||!t.drill&&Math.hypot(s-x(n),c-S(r))<75||e.some(([e,t])=>j0(s-e)<(v?94:60)&&j0(c-t)<(v?52:34))||fm.some(({label:[e,t]})=>j0(s-x(e))<95&&j0(c-S(t))<45)||(m.fillText(Y.sounding(o),s,c),e.push([s,c]))}}m.font=e?v?s?`600 40px Inter Variable`:`600 29px Inter Variable`:`600 22px Inter Variable`:`italic 28px Georgia`,m.shadowBlur=5,m.shadowColor=`#00182e`,m.shadowOffsetY=2;for(let{name:i,label:[a,o]}of fm){let c=x(a),l=S(o);!e&&(j0(c)>151||j0(l)>172)||(e&&!s&&i===`Rocky`&&(c-=13,l-=8),e&&!s&&i===`North Twin`&&(l+=5),e&&!s&&i===`South Twin`&&(c+=33,l+=28),e&&!s&&i===`Cat`&&v&&(c+=42),e&&!s&&i===`York`&&v&&(c-=12),e&&!s&&i===`Devils`&&(c+=71),!t.drill&&Math.hypot(c-x(n),l-S(r))<44&&(l+=36),m.fillStyle=`#fff`,m.fillText(i||`Bayfield Peninsula`,c,l))}if(o&&e)for(let[e,t,n]of[[`Hancock`,-950,-500],[`Houghton`,850,540],[`Lift bridge`,0,-150]])(s||e!==`Lift bridge`)&&(m.fillStyle=e===`Lift bridge`?`#ffdf94`:`white`,m.fillText(e,x(t),S(n)));m.shadowBlur=0,m.shadowOffsetY=0;for(let[e,t]of mm)m.beginPath(),m.arc(x(e),S(t),5.5,0,2*P0),m.fillStyle=`#ffcf76`,m.fill(),m.lineWidth=2,m.strokeStyle=`#513527`,m.stroke();t.drill||L0(m,x,S,h,y,b,e,t);let w=t.drill?t.drill.pin:d&&f;if(e&&w){let[e,t]=w;m.save(),m.translate(x(e),S(t)),m.strokeStyle=`#fff`,m.lineWidth=5,m.fillStyle=`#05b7ad`,m.beginPath(),m.arc(0,0,29,0,2*P0),m.fill(),m.stroke(),l0(m,[[-15,0],[15,0]],`#fff`,5),l0(m,[[0,-15],[0,15]],`#fff`,5),m.restore()}if(t.drill||(m.save(),m.translate(x(n),S(r)),m.rotate(i*F0),m.setLineDash([11,8]),l0(m,[[0,0],[0,-(e?155:203)]],`#fff8cd`,3),m.setLineDash([]),m.shadowBlur=6,l0(m,[[0,-23],[15,17],[0,10],[-15,17]],`white`,4,`#ff913e`),m.restore()),m.font=`bold 28px Inter Variable`,m.fillStyle=`#fff`,m.fillText(`N`,e?553:0,-_/2+35),e){let e=o?[1e3,500,250,100,50,25,10][s]:G?[250,100,50,25,10][s]:[5,5,1,1,.5,.25,.1,.05,.025][s],t=e*(G?1:1852)*h;m.fillStyle=`#092332d9`,m.fillRect(-585,421,t+46,65),l0(m,[[-562,461],[-562,470],[-562+t,470],[-562+t,461]],`white`,3),m.font=`500 21px Inter Variable`,m.fillStyle=`white`,m.fillText(e+(G?` m`:` NM`),-562+t/2,445),A0(`position`).textContent=(G?Qp.name:`Lake Superior`)+` · `+(s>=2?`Depths in `+(Y.depthUnit===`ft`?`feet`:`metres`):`North up`),A0(`minus`).disabled=!s,A0(`plus`).disabled=s>=u}return{sc:h,cx:y,cz:b}}function B0(e,t,n,r){let i=e.createGain();i.gain.value=0,i.connect(e.destination);let a=(n,r)=>{let a=e.createBufferSource(),o=e.createBiquadFilter(),s=e.createGain();return a.buffer=t,a.loop=!0,o.type=r,o.frequency.value=n,s.gain.value=0,a.connect(o).connect(s).connect(i),a.start(0,Math.random()*t.duration),s.gain},o=a(370,`lowpass`),s=a(1800,`bandpass`),c=a(170,`bandpass`),l=a(690,`bandpass`),u=a(1150,`bandpass`),d=5,f=9;function p(t,n,r,a,o){let s=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner(),u=e.currentTime;l.pan.value=a,s.type=o===`horn`?`triangle`:`sine`,s.frequency.setValueAtTime(t,u),o!==`horn`&&(s.frequency.exponentialRampToValueAtTime(t*(o===`loon`?1.48:1.32),u+n*.32),s.frequency.exponentialRampToValueAtTime(t*(o===`loon`?1.38:.67),u+n)),c.gain.setValueAtTime(0,u),c.gain.linearRampToValueAtTime(r,u+n*.2),c.gain.linearRampToValueAtTime(r*.8,u+n*.65),c.gain.linearRampToValueAtTime(0,u+n),s.connect(c).connect(l).connect(i),s.start(),s.stop(u+n)}let m=[];function h({level:n,cutoff:r,seconds:a,crack:o}){let s=e.createBufferSource(),c=e.createBiquadFilter(),l=e.createGain(),u=e.createStereoPanner(),d=e.currentTime;s.buffer=t,s.loop=!0,c.type=`lowpass`,c.frequency.setValueAtTime(r*(1+2*o),d),c.frequency.exponentialRampToValueAtTime(Math.max(70,r*.35),d+a),u.pan.value=Math.random()*1.4-.7,l.gain.setValueAtTime(0,d),l.gain.linearRampToValueAtTime(n*(1+o),d+.03+.5*(1-o));let f=d+.25+.5*(1-o),p=n;for(;f<d+a-.4;)p*=.5+.35*Math.random(),l.gain.linearRampToValueAtTime(p*(.55+.6*Math.random()),f),f+=.3+.7*Math.random();l.gain.linearRampToValueAtTime(0,d+a),s.connect(c).connect(l).connect(u).connect(i),s.start(0,Math.random()*t.duration),s.stop(d+a+.05),m.push(l),s.onended=()=>{m=m.filter(e=>e!==l)}}function g({level:n,pitch:r}){let a=e.createBufferSource(),o=e.createBiquadFilter(),s=e.createGain(),c=e.createOscillator(),l=e.createGain(),u=e.currentTime;a.buffer=t,o.type=`bandpass`,o.frequency.value=2300*r,o.Q.value=7,s.gain.setValueAtTime(.2*n,u),s.gain.exponentialRampToValueAtTime(4e-4,u+.06),c.frequency.value=1480*r,l.gain.setValueAtTime(.016*n,u),l.gain.exponentialRampToValueAtTime(2e-4,u+.19),a.connect(o).connect(s).connect(i),c.connect(l).connect(i),a.start(u,Math.random()*(t.duration-.2),.08),c.start(u),c.stop(u+.2)}let _=e.createGain();return _.gain.value=0,_.connect(e.destination),{enable(t,n=t){i.gain.setTargetAtTime(+!!t,e.currentTime,.035),_.gain.setTargetAtTime(+!!n,e.currentTime,.01)},thunder:h,slap:g,sheet(t){u.setTargetAtTime(.11*t,e.currentTime,.03)},click(){let n=e.createBufferSource(),r=e.createBiquadFilter(),a=e.createGain(),o=e.currentTime;n.buffer=t,r.type=`bandpass`,r.frequency.value=1700+500*Math.random(),r.Q.value=4,a.gain.setValueAtTime(.16,o),a.gain.exponentialRampToValueAtTime(5e-4,o+.028),n.connect(r).connect(a).connect(i),n.start(o,Math.random()*(t.duration-.1),.04)},pips(){for(let t of[0,.17]){let n=e.createOscillator(),r=e.createGain(),i=e.currentTime+t;n.type=`square`,n.frequency.value=1320,r.gain.setValueAtTime(0,i),r.gain.linearRampToValueAtTime(.035,i+.008),r.gain.setValueAtTime(.035,i+.09),r.gain.linearRampToValueAtTime(0,i+.11),n.connect(r).connect(_),n.start(i),n.stop(i+.12)}},hush(){for(let t of m)t.gain.cancelScheduledValues(e.currentTime),t.gain.setTargetAtTime(0,e.currentTime,.05);m=[]},mix(t,i,a,u,m,h,g,_){let v=Math.min(1,Math.abs(i)/6),y=e.currentTime,b=Math.max(0,Math.sin(t*2.7)+.38*Math.sin(t*4.1));if(o.setTargetAtTime((.11+.14*b)*(1-.65*v),y,.09),s.setTargetAtTime(v*(.1+.09*b),y,.07),c.setTargetAtTime(Math.min(.85,a*(.25+v)*b**4),y,.05),l.setTargetAtTime(u*(.12+.32*Math.max(0,Math.sin(19*t))**3),y,.018),t<1&&(d=5,f=9),t>=d){d=t+22+Math.random()*46;let e=Math.random()*1.6-.8;n===`dowling`&&p(510,1.8,.045,e,`loon`),n===`apostles`&&p(940,.56,.036,e,`gull`)}if(n===`apostles`&&_<1.2&&t>=f){f=t+32;let e=4500,n=0;for(let[t,i]of r){let r=Math.hypot(t-m,i-h);r<e&&(e=r,n=((t-m)*Math.cos(g)+(i-h)*Math.sin(g))/Math.max(1,r))}e<4500&&p(146,2.7,.09*(1-e/4500),Math.max(-1,Math.min(1,n)),`horn`)}}}}var{abs:V0}=Math,H0=Math.PI/180;function U0({vessel:e,small:t,lakeId:n,lights:r}){let i=e.drive.length,a=$g(),o=e_(),s=t_(e.drive.map(()=>!t)),c=0,l,u,d,f,p=!1;function m(e,t,n,r){l&&(f.enable(p&&!e,p&&(!e||t)),u.gain.setTargetAtTime(p&&!e?.32:0,l.currentTime,.12),d.gain.setTargetAtTime(p&&n&&!e?.035+.05*V0(r):0,l.currentTime,.12))}function h(){if(!l){l=new AudioContext,u=l.createGain(),u.gain.value=0,u.connect(l.destination),d=l.createGain(),d.gain.value=0,d.connect(l.destination);for(let[e,t]of[[46,`sawtooth`],[92,`triangle`]]){let n=l.createOscillator(),r=l.createBiquadFilter();n.type=t,n.frequency.value=e,r.type=`lowpass`,r.frequency.value=210,n.connect(r).connect(d),n.start()}let e=l.createBuffer(1,l.sampleRate*6,l.sampleRate),t=e.getChannelData(0);for(let e=0;e<t.length;e++)t[e]=Math.random()*2-1;f=B0(l,e,n,r);for(let[t,n,r]of[[250,.19,1.35],[1200,.27,.23],[4600,.36,.05]]){let i=l.createBufferSource(),a=l.createBiquadFilter(),o=l.createGain(),s=l.createOscillator(),c=l.createGain();i.buffer=e,i.loop=!0,a.type=`lowpass`,a.frequency.value=t,o.gain.value=r,s.frequency.value=n,c.gain.value=r*.54,s.connect(c).connect(o.gain),s.start(),i.connect(a).connect(o).connect(u),i.start(0,Math.random()*6)}}l.resume(),p=!p}function g({wx:t,t:n,speed:r,loose:m,x:h,z:g,a:_,wind:v,heel:y,wave:b,hoist:x,trims:S,motor:C,throttle:w,paused:T}){if(t.strike&&a.strike(n,t.strike.id,t.strike.distance),l){p&&f.mix(n,r,t.local.waves,Math.max(...m),h,g,_*H0,t.visibility);for(let e of a.due(n))p&&!T&&f.thunder(e);let E=o(n,v,y*H0+b.roll),D=Math.max(1-Math.max(...e.drive.map((e,t)=>x[t])),.3*Math.max(0,1-V0(r)/3));E&&p&&D>.05&&f.slap({...E,level:E.level*D});let O=s(S.slice(0,i),n-c);c=n;let k=p&&!T;if(f.sheet(k?Math.max(...O.map((e,t)=>e.run*x[t])):0),k)for(let e=Math.min(3,O.reduce((e,t,n)=>e+(x[n]>.5?t.clicks:0),0));e>0;e--)f.click();u.gain.setTargetAtTime(p&&!T?.15+v*.012+t.wet*.21:0,l.currentTime,.25),d.gain.setTargetAtTime(p&&C&&!T?.035+.05*V0(w):0,l.currentTime,.3)}}return{frame:g,volumeUpdate:m,toggle:h,get enabled(){return p},pips:()=>f.pips(),reset(){a.clear(),f?.hush()}}}var W0=e=>document.getElementById(e),{sin:G0,cos:K0,PI:q0}=Math,J0=(e,t,n)=>Math.max(t,Math.min(n,e));function Y0(e,{keys:t,panel:n,sailKeys:r,sailsCount:i,trims:a,maxTrim:o,vessel:s,small:c,raised:l,cam:u,wheel:d,show:f,binoculars:p,toggleRadar:m,changeCamera:h,recenter:g,secure:_,plan:v,moveCrew:y,setMotor:b,setSail:x,feet:S,setAshore:C}){function w(n,r){n.length===1&&`adwsrftg`.includes(n)&&(r&&(i<3&&`tg`.includes(n)||i<2&&`rf`.includes(n))||(e.walker?`adws`.includes(n)&&(S[n]=+!!r,document.querySelector(`[data-walk="`+n+`"]`)?.classList.toggle(`down`,r)):(r&&`ad`.includes(n)&&e.manualHelm(),t[n]=r,r&&`wsrftg`.includes(n)&&(W0(`auto`).checked=!1),document.querySelector(`[data-key="`+n+`"]`)?.classList.toggle(`down`,r))))}let T=e=>({ArrowLeft:`a`,ArrowRight:`d`,ArrowUp:`w`,ArrowDown:`s`})[e.key]||e.key.toLowerCase();window.onkeydown=t=>{let r=T(t);t.ctrlKey||t.altKey||t.metaKey||[`INPUT`,`SELECT`].includes(t.target.tagName)||(!n.open||r===`m`&&!W0(`atlas`).hidden||r===` `&&!W0(`break`).hidden||r===`?`&&!W0(`guide`).hidden)&&(r===` `&&t.preventDefault(),t.repeat||(r===` `&&f(`break`),r===`b`&&p(!e.sight),r===`escape`&&(e.sight?p(!1):m(!1)),r===`v`&&!e.sight&&m(),r===`m`&&(e.sight&&p(!1),f(`atlas`)),r===`c`&&!e.walker&&(e.sight&&p(!1),h()),r===`h`&&document.body.classList.toggle(`clean`),r===`k`&&_(),r===`o`&&!W0(`quickAshore`).hidden&&C(!e.walker),r===`z`&&v.step(t.shiftKey?-1:1),r===`t`&&s.cat&&y(e.crewPlace+1),r===`e`&&b(!0,e.order+1),r===`q`&&b(!0,e.order-1),r===`x`&&b(!1),r.length===1&&`123`.includes(r)&&x(r-1,!l[r-1]),r===`?`&&(e.sight&&p(!1),f(`guide`)),w(r,!0)))},window.onkeyup=e=>w(T(e),!1);function E(){O=null,e.helm=null;for(let e of`adwsrftg`)w(e,!1);for(let e of`adws`)S[e]=0}window.onblur=E;for(let e of document.querySelectorAll(`[data-key]`)){let t=e.dataset.key;e.onpointerdown=n=>{e.setPointerCapture(n.pointerId),w(t,!0);let i=r.findIndex(e=>e.includes(t));i>=0&&(a[i]=J0(a[i]+(r[i][0]===t?-1:1),4,o[i]))},e.onlostpointercapture=()=>w(t,!1),e.oncontextmenu=e=>e.preventDefault()}for(let e of document.querySelectorAll(`[data-walk]`))e.onpointerdown=t=>{e.setPointerCapture(t.pointerId),w(e.dataset.walk,!0)},e.onlostpointercapture=()=>w(e.dataset.walk,!1),e.oncontextmenu=e=>e.preventDefault();let D=W0(`scene`),O=null,k=e=>J0(e,85,800);function A(e){return{id:e.pointerId,x:e.clientX,y:e.clientY}}function j(e,t){return Math.max(8,Math.hypot(e.x-t.x,e.y-t.y))}let M=W0(`steering`);function N(){let t=e.helm?.slider?e.helm.value:e.rudder,n=Math.round(35*t),r=50+50*Math.sign(t)*Math.sqrt(Math.abs(t));M.style.setProperty(`--position`,r.toFixed(1)+`%`),M.getAttribute(`aria-valuenow`)!==String(n)&&(M.setAttribute(`aria-valuenow`,n),M.setAttribute(`aria-valuetext`,n?Math.abs(n)+` degrees `+(n<0?`port`:`starboard`):`Centered`),W0(`deflection`).textContent=Math.abs(n)+`°`)}function P(t){if(!e.helm?.slider||e.helm.id!==t.pointerId)return;let n=M.querySelector(`i`).getBoundingClientRect(),r=J0(2*(t.clientX-n.left)/n.width-1,-1,1);e.helm.value=r*Math.abs(r),N()}M.onpointerdown=t=>{t.button!==0||e.helm||(M.setPointerCapture(t.pointerId),e.helm={slider:!0,id:t.pointerId,value:0},P(t))},M.onpointermove=P,M.oncontextmenu=e=>e.preventDefault(),M.onpointerup=M.onpointercancel=M.onlostpointercapture=t=>{e.helm?.slider&&e.helm.id===t.pointerId&&(e.helm=null)},M.onkeydown=t=>{let n={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[t.key];!n||e.helm&&!e.helm.keyboard||(t.preventDefault(),t.stopPropagation(),e.helm={slider:!0,keyboard:!0,value:J0((e.helm?.value??0)+n/35,-1,1)})},M.onkeyup=M.onblur=()=>{e.helm?.keyboard&&(e.helm=null)};function F(e){let t=e=>(e.applyMatrix4(d.matrixWorld).project(u),[(e.x+1)*innerWidth/2,(1-e.y)*innerHeight/2,e.z]);if(c){let[n,r,i]=t(new H(0,.041,-1.23)),[a,o]=t(new H(0,.01,-.27)),s=a-n,c=o-r,l=J0(((e.clientX-n)*s+(e.clientY-r)*c)/(s*s+c*c||1),0,1);return[n+l*s,r+l*c,i>1||i<-1?0:20]}let[n,r,i]=t(new H),[a,o]=t(new H(.61,0,0));return[n,r,i>1||i<-1?0:Math.hypot(a-n,o-r)]}function I(t){let n=t.currentTarget===W0(`dial`);if((e.walker||e.view===4)&&!n){D.setPointerCapture(t.pointerId),O={id:t.pointerId,x:t.clientX,y:t.clientY};return}if(!n&&e.view===3&&!e.sight&&t.pointerType===`touch`){if(O?.second)return;D.setPointerCapture(t.pointerId),O?.shore?(O.second=A(t),O.scale=e.zoom*j(O,O.second)):O={...A(t),shore:!0};return}let r=W0(`dial`).getBoundingClientRect(),[i,a,o]=n?[r.x+r.width/2,r.y+r.height/2,r.width/2]:F(t),s=t.clientX-i,l=t.clientY-a;t.currentTarget.setPointerCapture(t.pointerId),n||!e.sight&&o>0&&Math.hypot(s,l)<Math.max(18,o*1.24)?e.helm={id:t.pointerId,cx:i,cy:a,r:o,angle:Math.atan2(l,s),value:e.rudder,initial:e.rudder,horizontal:c||Math.hypot(s,l)<o*.45,start:t.clientX}:O={id:t.pointerId,x:t.clientX,y:t.clientY}}function ee(t){if(O?.second&&(O.id===t.pointerId||O.second.id===t.pointerId)){let n=O.id===t.pointerId?O:O.second;n.x=t.clientX,n.y=t.clientY,e.view===3&&!e.sight&&(e.zoom=k(O.scale/j(O,O.second)))}else if(e.helm?.id===t.pointerId){let n=e.helm,r=Math.atan2(t.clientY-n.cy,t.clientX-n.cx),i=r-n.angle;n.value=J0(n.horizontal?n.initial+(c?-1:1)*(t.clientX-n.start)/Math.max(42,n.r):n.value+Math.atan2(G0(i),K0(i))/(1.28*q0),-1,1),n.angle=r}else if(O?.id===t.pointerId){if(e.sight){let n=60/e.magnification/innerHeight;e.sightYaw=Jh(e.sightYaw-(t.clientX-O.x)*n),e.sightAlt=J0(e.sightAlt+(t.clientY-O.y)*n,-65,89),O.x=t.clientX,O.y=t.clientY;return}if(e.walker){e.walker.a=Jh(e.walker.a-(t.clientX-O.x)*.16),e.walker.pitch=J0(e.walker.pitch+(t.clientY-O.y)*.003,-1.2,1.2),O.x=t.clientX,O.y=t.clientY;return}e.yaw+=(t.clientX-O.x)*.006,e.elev=J0(e.elev+(t.clientY-O.y)*.004,e.view===1||e.view===4?-.89:.075,1.48),O.x=t.clientX,O.y=t.clientY}}for(let t of[D,W0(`dial`)])t.onpointerdown=I,t.onpointermove=ee,t.onpointerup=t.onpointercancel=t.onlostpointercapture=t=>{e.helm?.id===t.pointerId&&(e.helm=null),O?.id===t.pointerId?O=O.second?{...O.second,shore:!0}:null:O?.second?.id===t.pointerId&&(O.second=null)};return D.onwheel=t=>{e.view===3?e.zoom=k(e.zoom+t.deltaY*.32):e.view!==1&&(e.zoom=J0(e.zoom+t.deltaY*.02*s.size,14*s.size,78*s.size))},D.ondblclick=()=>{g()||e.sight||e.walker||(e.view=3,h())},{resetInput:E,updateSteering:N,dragging:()=>!!O}}function X0(e,t,n,r,i,a){let o=e=>document.getElementById(e),s=e===`cutter`?3:e===`sloop`?2:0,c=e===`cutter`,l=0,u=1,d=up.slice(0,s+1).map((e,t)=>[t,t?`Reef `+t+` · `+Math.round(e*100)+`%`:`Full main · 100%`]),f=[[1,`Full jib · 100%`],[.75,`75% exposed`],[.5,`50% exposed`],[.25,`25% exposed`],[0,`Fully furled`]];o(`reefControl`).hidden=o(`reefGuide`).hidden=o(`heelControl`).hidden=!s,o(`jibControl`).hidden=o(`jibGuide`).hidden=!c;for(let[e,t]of[[`reef`,d],[`jibArea`,f]])for(let[n,r]of t)o(e).add(new Option(r,n));function p(){o(`reef`).value=l,o(`jibArea`).value=n[1]?u:0,o(`mainLabel`).textContent=l?`Reef `+l:`Main`,o(`jibLabel`).textContent=!n[1]||u===1?`Jib`:Math.round(u*100)+`%`}function m(e,t){e===0?t<0?n[0]=!1:(l=t,n[0]=!0):(n[1]=t>0,t>0&&(u=t)),p(),a()}o(`reef`).onchange=()=>m(0,+o(`reef`).value),o(`jibArea`).onchange=()=>m(1,+o(`jibArea`).value);function h(e){let a=n[e]?e?u:l:e?0:-1;o(`planBoat`).textContent=t,o(`planTitle`).textContent=e?`Jib furler`:`Mainsail`,o(`planHint`).textContent=e?`Choose how much jib to expose. The staysail stays as set.`:`A smaller main reduces heel. Dousing keeps your reef for the next hoist.`;let s=e?f:[...d,[-1,`Douse main`]];o(`planChoices`).replaceChildren(...s.map(([t,n])=>{let r=document.createElement(`button`);return r.textContent=n,r.setAttribute(`aria-pressed`,t===a),r.onclick=()=>{m(e,t),i()},r})),r()}function g(e,t){if(t===0?!s:t!==1||!c)return;e.setAttribute(`aria-haspopup`,`dialog`),e.title+=` · Hold for sail options`,e.classList.add(`adjustable`);let n,r=!1,i=()=>clearTimeout(n);e.onpointerdown=a=>{if(!a.isPrimary||a.button!==0)return;i(),r=!1;let o=a.clientX,s=a.clientY;e.onpointermove=e=>{Math.hypot(e.clientX-o,e.clientY-s)>12&&i()},e.setPointerCapture(a.pointerId),n=setTimeout(()=>{r=!0,h(t)},480)},e.onpointercancel=e.onpointerup=e.onlostpointercapture=i,e.oncontextmenu=e=>e.preventDefault(),e.addEventListener(`click`,e=>{r&&e.detail&&(r=!1,e.stopImmediatePropagation(),e.preventDefault())},!0),e.addEventListener(`keydown`,e=>{e.key===`ArrowDown`&&(e.preventDefault(),e.stopPropagation(),h(t))})}return{max:s,bind:g,sync:p,get level(){return l},get jib(){return u},restore(e={}){l=Math.min(s,fp(e.reef)),u=c?pp(e.jibArea):1,p()},step(e){let t=Math.max(0,Math.min(s,l+e));t!==l&&(l=t,p(),a())},summary(){return(n[0]&&l?` · Reef `+l:``)+(c&&!n[1]?` · Jib furled`:u<1?` · Jib `+u*100+`%`:``)}}}var{sin:Z0,cos:Q0,hypot:$0,exp:ev,min:tv,max:nv,abs:rv,sqrt:iv,PI:av}=Math,ov=Math.PI/180,sv=(e,t,n)=>tv(n,nv(t,e)),cv=(e,t)=>(e-t+540)%360-180;function lv(e,t=[],n=[]){let r=new Map,i=(e,t)=>Math.floor(e/32)+Math.floor(t/32)*1e4;function a(e,t,n){let a=i(e,t);r.set(a,nv(r.get(a)||0,n))}for(let[e,n,r,i]of t)a(e,n,r+i);for(let[e,t,r]of n)a(e,t,r);let o=e.map(e=>{let n=e.x+e.dx/2,a=e.z+e.dz/2,o=nv(e.h,e.H)+(t.length?1:9);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)o=nv(o,r.get(i(n+e*32,a+t*32))||0);return{...e,height:tv(o,65)}});function s(e,t,n){let r=Z0(n*ov),i=-Q0(n*ov),a=45e3,s=0;for(let n of o){let o=r*n.dz-i*n.dx;if(rv(o)<1e-9)continue;let c=n.x-e,l=n.z-t,u=(c*i-l*r)/o;if(u<0||u>1)continue;let d=(c*n.dz-l*n.dx)/o;d>0&&d<a&&(a=d,s=n.height)}return{fetch:a,loss:s?.72*ev(-a/(s*7)):0}}return(e,t,n)=>{let r=0,i=0,a=0;for(let o=-2;o<=2;o++){let c=s(e,t,n+o*7),l=(3-rv(o))/9;r+=c.loss*l,i-=o*c.loss*l*27,a+=c.fetch*l}return{loss:r,bend:i,fetch:a}}}var uv=3,dv=70,fv=e=>tv(dv,nv(uv,9.81*e*e/(2*av))),pv=(e,t)=>tv(1,nv(0,(e-.5*t)/(2*t)));function mv(e){let t,n=0,r;return(i,a,o,s,c,l=!1)=>{n+=i,(l||!t||n>.4||$0(a-t.x,o-t.z)>12||rv(cv(c,t.dir))>4)&&(t={...e(a,o,c),x:a,z:o,dir:c},n=0),(l||!r)&&(r={loss:t.loss,bend:t.bend,fetch:t.fetch,waves:0,direction:c});let u=1-ev(-i/1.6);for(let e of[`loss`,`bend`,`fetch`])r[e]+=(t[e]-r[e])*u;let d=s*(1-r.loss),f=(c+r.bend+360)%360,p=(d*.51444)**2,m=p?tv(1.85,.283*p/9.81*Math.tanh(.0125*(9.81*r.fetch/p)**.42)):0,h=p?fv(7.54*iv(p)/9.81*Math.tanh(.077*(9.81*r.fetch/p)**.25)):uv;return l&&(r.waves=m,r.length=h),r.waves+=(m-r.waves)*(1-ev(-i/(m>r.waves?38:68))),r.length=(r.length||uv)+(h-(r.length||uv))*(1-ev(-i/(h>r.length?38:68))),d>.1&&(r.direction=(r.direction+cv(f,r.direction)*(1-ev(-i/10))+360)%360),{wind:d,direction:f,waves:r.waves,waveFrom:r.direction,fetch:r.fetch,waveLength:r.length}}}function hv(e,t,n,r,i){let a=null;for(let[o,s,c,l]of e||[]){let e=c-o,u=l-s,d=$0(e,u);if(!d)continue;let f=sv(((t-o)*e+(n-s)*u)/(d*d),0,1),p=$0(t-o-e*f,n-s-u*f);p>(i?5:9)||a&&a.dist<=p||(a={dist:p,alongside:rv(Z0(r*ov)*e-Q0(r*ov)*u)/d>=Q0(30*ov)&&f>.05&&f<1})}return a}function gv(e,t,n,r){let i=n+(r?.5:1.2),a=Math.ceil(i*5);return{x:e,z:t,rode:a,radius:Math.sqrt(a**2-i**2)}}function _v(e,t,n,r,i,a){let o=-Z0(i*ov),s=Q0(i*ov),c=nv(0,r-(a?23:30))*.025*n,l=tv(1,n*tv(.2,r*.0015)),u=e.x+c*o,d=e.z+c*s,f=(t.x-u)*(1-l)+o*e.radius*l,p=(t.z-d)*(1-l)+s*e.radius*l,m=tv(1,e.radius/($0(f,p)||1));return{anchor:{...e,x:u,z:d},x:u+f*m,z:d+p*m,a:(t.a+cv(i,t.a)*tv(1,n*tv(.14,r*.01))+360)%360,dragging:c>0}}function vv(){let e=`clear`,t=0,n=0;return{get state(){return e},update(r,i,a){return a>0?i==null?(n||=r,r-n>1.5&&e!==`unknown`&&(e=`unknown`),e):(n=0,e===`unknown`&&(e=`clear`),i<a?(e===`clear`&&(e=`alarm`),t=r):e!==`clear`&&i>a*1.1+.15&&r-t>2&&(e=`clear`),e):e=`clear`},acknowledge(){return e===`alarm`&&(e=`silenced`,!0)},reset(){e=`clear`,t=n=0}}}var{hypot:yv,sin:bv,cos:xv,PI:Sv}=Math,Cv=.514444,wv=(e,t)=>[bv(e*Sv/180)*t*Cv,-xv(e*Sv/180)*t*Cv];function Tv(e,t){let n=t.x-e.x,r=t.z-e.z,i=t.velocity[0]-e.velocity[0],a=t.velocity[1]-e.velocity[1],o=i*i+a*a,s=yv(n,r);if(o<1e-4)return{cpa:s,tcpa:0,range:s,steady:!0};let c=-(n*i+r*a)/o;return{cpa:yv(n+i*c,r+a*c),tcpa:c,range:s,steady:!1}}function Ev(e,t){let n=new Set,r=null;return function(i,a,o){o!==r&&(r=o,n=new Set);let s=new Set,c=null;for(let r of a){if(r.course==null||r.speed==null)continue;let a=Tv(i,{x:r.x,z:r.z,velocity:wv(r.course,r.speed)}),o=a.cpa<(n.has(r.id)?e*1.3:e);a.steady||a.tcpa<=0||a.tcpa>t||!o||(s.add(r.id),(!c||a.tcpa<c.tcpa)&&(c={id:r.id,name:r.name,...a}))}return n=s,c}}function Dv(e,t=e=>Math.round(e)+` m`){let n=Math.max(0,Math.round(e.tcpa));return e.name+` · CPA `+t(e.cpa)+` in `+Math.floor(n/60)+`:`+String(n%60).padStart(2,`0`)}var Ov=new H,kv=document.getElementById(`nextMark`);function Av(e,t,n,r,i){Ov.set(t,n,r).applyMatrix4(e.matrixWorldInverse);let a=Ov.z>=0,o=Ov.x>=0;Ov.applyMatrix4(e.projectionMatrix);let s=innerWidth,c=innerHeight,l=(1+Ov.x)*s/2,u=(1-Ov.y)*c/2,d=a||l<i||l>s-i,f=a?!o:l<s/2;return{x:d?f?i:s-i:l,y:d?c*.46:u,edge:d?f?`left`:`right`:``}}function jv(e,t){e.style.transform=`translateX(`+Math.round(t.x)+`px)`,e.style.setProperty(`--mark-y`,Math.round(t.y)+`px`),e.dataset.edge=t.edge}function Mv(e,t,n=!1){if(kv.hidden=!e,!e)return;jv(kv,Av(t,e[0],2,e[1],42));let r=n?e[2]:`WP `+e[2];kv.firstElementChild.textContent!==r&&(kv.firstElementChild.textContent=r)}function Nv(e,{tap:t,pan:n,zoom:r}){let i=null,a=null,o=null,s=0;function c(e,t,n){return{id:t,x:e.clientX,y:e.clientY,tolerance:n,moved:!1}}function l(e,t){let r=e.x-t.clientX,i=e.y-t.clientY;!e.moved&&Math.hypot(r,i)<=e.tolerance||(e.moved=!0,(r||i)&&n(r,i),e.x=t.clientX,e.y=t.clientY)}function u(e,n){s=performance.now()+700,l(e,n),e.moved||t(e.x,e.y)}function d(){i=a=o=null,s=performance.now()+700}let f=e=>Math.max(8,Math.hypot(e[0].clientX-e[1].clientX,e[0].clientY-e[1].clientY));function p(e){let t=Math.round(Math.log2(f(e)/o.spread));if(t===o.steps)return;let n=e[0],i=e[1];r(t-o.steps,(n.clientX+i.clientX)/2,(n.clientY+i.clientY)/2),o.steps=t}e.addEventListener(`touchstart`,e=>{if(e.touches.length===2){d(),e.preventDefault(),o={spread:f(e.touches),steps:0};return}if(e.touches.length!==1){d();return}let t=e.touches[0];a=null,i=c(t,t.identifier,12),e.preventDefault()},{passive:!1}),e.addEventListener(`touchmove`,e=>{o?(e.preventDefault(),e.touches.length===2?p(e.touches):d()):i&&(e.touches.length!==1||e.touches[0].identifier!==i.id?d():(e.preventDefault(),l(i,e.touches[0])))},{passive:!1}),e.addEventListener(`touchend`,e=>{if(o){e.preventDefault(),d();return}if(!i)return;let t=Array.from(e.changedTouches).find(e=>e.identifier===i.id);if(!t)return;e.preventDefault();let n=i;i=null,u(n,t)},{passive:!1}),e.addEventListener(`touchcancel`,d),e.onpointerdown=t=>{i||(t.isPrimary?(t.pointerType!==`mouse`||t.button===0)&&(a=c(t,t.pointerId,t.pointerType===`touch`?12:5),t.pointerType===`mouse`&&e.hasPointerCapture!==void 0&&e.setPointerCapture(t.pointerId)):d())},e.onpointermove=e=>{a?.id===e.pointerId&&l(a,e)},e.onpointerup=e=>{if(a?.id!==e.pointerId)return;let t=a;a=null,u(t,e)},e.onpointercancel=e=>{a?.id===e.pointerId&&d()},e.onlostpointercapture=e=>{a?.id===e.pointerId&&(a=null)},e.onclick=e=>{performance.now()>=s&&t(e.clientX,e.clientY)};let m=0,h=0;return e.addEventListener(`wheel`,e=>{e.preventDefault(),e.timeStamp-h>300&&(m=0),h=e.timeStamp,m+=e.deltaY*(e.deltaMode===1?33:e.ctrlKey?8:1);let t=Math.trunc(m/100);t&&(m-=t*100,r(-t,e.clientX,e.clientY))},{passive:!1}),e.oncontextmenu=e=>e.preventDefault(),d}var{hypot:Pv,max:Fv,round:Iv}=Math,Lv=(e,t,n)=>typeof e==`number`&&Number.isFinite(e)&&e>=t&&e<=n;function Rv(e){let t={seconds:0,metres:0,windSum:0,topSpeed:0,topWind:0,started:null};e&&Lv(e.seconds,0,1e9)&&Lv(e.metres,0,1e9)&&Lv(e.windSum,0,1e12)&&Lv(e.topSpeed,0,60)&&Lv(e.topWind,0,200)&&(t={seconds:e.seconds,metres:e.metres,windSum:e.windSum,topSpeed:e.topSpeed,topWind:e.topWind,started:Lv(e.started,0,1e14)?e.started:null});let n=null;return{step(e,r,i,a,o,s){e>0?(t.started===null&&(t.started=s),n&&(t.metres+=Pv(r-n[0],i-n[1])),n=[r,i],t.seconds+=e,t.windSum+=o*e,t.topSpeed=Fv(t.topSpeed,Math.abs(a)),t.topWind=Fv(t.topWind,o)):n=[r,i]},jump(){n=null},get totals(){return{...t}},get worth(){return t.seconds>=60&&t.metres>=50},reset(){t={seconds:0,metres:0,windSum:0,topSpeed:0,topWind:0,started:null},n=null}}}function zv(e,{lake:t,boat:n,weather:r,logged:i}){return{lake:t,boat:n,weather:r,logged:i,started:e.started,seconds:Iv(e.seconds),metres:Iv(e.metres),knots:e.seconds?Iv(e.metres/e.seconds/.514444*10)/10:0,wind:e.seconds?Iv(e.windSum/e.seconds):0,topSpeed:Iv(e.topSpeed*10)/10,topWind:Iv(e.topWind)}}function Bv(e){if(!Array.isArray(e))return[];let t=e=>typeof e==`string`&&e.length>0&&e.length<60;return e.filter(e=>e&&typeof e==`object`&&t(e.lake)&&t(e.boat)&&t(e.weather)&&Lv(e.logged,0,1e14)&&Lv(e.seconds,0,1e9)&&Lv(e.metres,0,1e9)&&Lv(e.knots,0,60)&&Lv(e.wind,0,200)&&Lv(e.topSpeed,0,60)&&Lv(e.topWind,0,200)&&(e.started===null||Lv(e.started,0,1e14))).map(e=>({lake:e.lake,boat:e.boat,weather:e.weather,logged:e.logged,started:e.started,seconds:e.seconds,metres:e.metres,knots:e.knots,wind:e.wind,topSpeed:e.topSpeed,topWind:e.topWind})).slice(0,200)}function Vv(e){let t=Iv(e/60);return t<60?t+` min`:Math.floor(t/60)+` h `+String(t%60).padStart(2,`0`)+` min`}var{abs:Hv,sign:Uv,min:Wv}=Math,Gv=(e,t)=>Hv((e-t+540)%360-180),Kv=[{id:`steer`,title:`Steer`,text:`Drag the helm, or hold Port or Stbd, and turn the boat a good way off her course.`,keys:`A and D steer.`,start:e=>({from:e.heading}),done:(e,t)=>Gv(e.heading,t.from)>=25,hold:0},{id:`nogo`,title:`Find the no-go zone`,text:`Now turn toward the wind, shown by the arrow on the dial, until the sails flap and she slows. No boat sails straight into the wind.`,done:e=>Hv(e.wind)<34,hold:2},{id:`reach`,title:`Bear away to a reach`,text:`Turn away until the wind blows across the boat from the side. Feel her pick up speed.`,done:e=>Hv(e.wind)>60&&Hv(e.wind)<125&&e.speed>1.2,hold:3},{id:`ease`,title:`Ease the mainsail`,text:`Let the main right out with Out. Watch the power bar under Main drop and the telltales go limp.`,keys:`S eases, W trims in.`,done:e=>e.power<.5,hold:.5},{id:`trim`,title:`Trim for power`,text:`Bring it back with In until the bar is full and both telltales stream aft. Stop there: too tight loses power too.`,done:e=>e.power>=.9,hold:2},{id:`tack`,title:`Tack`,text:`Turn toward the wind and keep turning, through the no-go zone, until the wind is on the other side and the sails fill again.`,start:e=>({side:Uv(e.wind)||1,through:!1}),done(e,t){return Hv(e.wind)<30&&(t.through=!0),t.through&&Uv(e.wind)===-t.side&&Hv(e.wind)>42&&Hv(e.wind)<140&&e.speed>.8},hold:1.5,tip:e=>Hv(e.wind)<34&&e.speed<.4?`Stalled head to wind? Keep the helm hard over and she will fall off. Next time, start the turn with more speed.`:``},{id:`gybe`,title:`Gybe`,text:`This time turn away from the wind and keep turning, until the wind passes behind you and the boom swings across.`,start:e=>({side:Uv(e.wind)||1,through:!1}),done(e,t){return Hv(e.wind)>150&&(t.through=!0),t.through&&Uv(e.wind)===-t.side&&Hv(e.wind)<140&&Hv(e.wind)>42},hold:1.5}];function qv(e){return e.moored?`Weigh anchor or cast off to carry on.`:e.sail?e.motor?`Stop the motor so the sails do the work.`:e.breeze<4?`There is too little wind. Set at least Force 2 in Settings.`:``:`Raise the mainsail: tap Main, or press 1.`}function Jv(){let e=-1,t=null,n=0,r=(r,i)=>{e=r,n=0,t=r<Kv.length?Kv[r].start?.(i)||{}:null};return{get active(){return e>=0&&e<Kv.length},get finished(){return e>=Kv.length},get index(){return e},start(e){r(0,e)},leave(){e=-1,t=null},skip(t){this.active&&r(e+1,t)},update(i,a){if(!this.active)return null;let o=Kv[e],s=qv(i);if(!s&&o.done(i,t)?(n+=a,n>=o.hold&&r(e+1,i)):n=0,!this.active)return{finished:!0};let c=Kv[e];return{id:c.id,number:e+1,of:Kv.length,title:c.title,text:c.text,keys:c.keys||``,blocked:s||c.tip?.(i)||``,progress:c.hold?Wv(1,n/c.hold):0}}}}function Yv(e,t,n,r,i,a){let o=i-n,s=a-r,c=Math.max(0,Math.min(1,((e-n)*o+(t-r)*s)/(o*o+s*s||1)));return(e-n-o*c)**2+(t-r-s*c)**2}function Xv(e,t,n,r,i=n,a=r){if(!e)return!1;let o=Math.min(n,i)-t,s=Math.max(n,i)+t,c=Math.min(r,a)-t,l=Math.max(r,a)+t,u=i-n,d=a-r;for(let[f,p,m,h]of e){if(f<o&&m<o||f>s&&m>s||p<c&&h<c||p>l&&h>l)continue;let e=Yv(n,r,f,p,m,h);if(!u&&!d){if(e<t*t)return!0;continue}if(e<t*t){let e=m-f,t=h-p,i=Math.max(0,Math.min(1,((n-f)*e+(r-p)*t)/(e*e+t*t||1)));if((n-f-e*i)*u+(r-p-t*i)*d<-1e-9)return!0;continue}if(Yv(i,a,f,p,m,h)<t*t||Yv(f,p,n,r,i,a)<t*t||Yv(m,h,n,r,i,a)<t*t)return!0;let g=u*(h-p)-d*(m-f);if(!g)continue;let _=((f-n)*(h-p)-(p-r)*(m-f))/g,v=((f-n)*d-(p-r)*u)/g;if(_>=0&&_<=1&&v>=0&&v<=1)return!0}return!1}var{sin:Zv,cos:Qv,abs:$v}=Math,ey=Math.PI/180,ty=(e,t,n)=>Math.max(t,Math.min(n,e)),ny=e=>(e%360+360)%360;function ry(e,t,n){let r=t*Zv(e*ey),i=t*Qv(e*ey)+n;return{angle:Math.atan2(r,i)/ey,speed:Math.hypot(r,i)}}var iy=(e,t)=>e.motor&&t.engine?ty(t.throttle||0,-1,1):0,ay=e=>({...e,trims:[...e.trims],angles:[...e.angles],loose:[...e.loose],power:[...e.power||[0,0,0]],ideal:[...e.ideal||[0,0,0]],hoist:[...e.hoist||[1,1,1]]});function oy(e,t,n,r){let i=ay(e),{small:a}=n.boat;i.rudder+=(t.rudder-i.rudder)*r*8;let o=a?0:Math.max(0,iy(n.boat,t))*1.4,s=i.speed+o,c=e.notice?.startsWith(`Aground`)?a?14:5:0,l=(n.boat.cat?25:a?36:21)*Math.tanh(s/(a?3.6:4)),u=Math.abs(l)<c?c:l;return i.turn+=(i.rudder*u+mp(n.boat,i)-i.turn)*r*(a?5:3),i.a=ny(i.a+i.turn*r),i.rate=$v(i.rudder)>.02||n.gap(i.x,i.z)<55||i.depth!==null&&i.depth<n.feetWarning*.3048?1:Math.min(n.inland?5:60,t.rate),i}function sy(e,t,n,r){let i=ay(e),{boat:a,feetWarning:o,gap:s}=n,{small:c}=a,l=n.wind,u=i.rate,d=t.auto;i.relative=ny(n.direction-i.a+180)-180;let f=i.relative,p=$v(f),m=ry(f,l,i.speed),h=ty(($v(m.angle)-29)*.565,6,85),g=a.cat,_=g?g.close:0,v=ty((p-31-_)/21,0,1)*Math.min(1,l,m.speed),y=i.reef??0;i.reef=y+ty(Number(t.reef||0)-y,-r/2,r/2);let b=i.jibArea??1;i.jibArea=b+ty((t.jibArea??1)-b,-r/3,r/3);let x=dp(i.reef),S=0,C=0,w=0,T=0;i.notice=``;for(let e=0;e<a.drive.length;e++){let n=ty(h*[1,.72,.58][e],4,a.maxTrim[e]),o=t.manual[e];o&&(d=!1),i.trims[e]=ty(i.trims[e]+r*(d?(n-i.trims[e])*2:o*28),4,a.maxTrim[e]);let s=(i.trims[e]-n)/[38,30,24][e],c=!t.raised||t.raised[e]?1:0;i.hoist[e]=ty(i.hoist[e]+ty(c-i.hoist[e],-r/1.5,r/1.5),0,1),T+=i.hoist[e];let l=v*Math.exp(-s*s)*i.hoist[e];i.power[e]=l,i.ideal[e]=n;let u=l*a.drive[e]*(e===0?x**2:e===1?i.jibArea:1);S+=u,C+=u*(e===0?x:1),i.loose[e]=(1-v*ty(1.16-s,0,1))*i.hoist[e]*Math.min(1,m.speed/8),i.angles[e]+=(-Math.sign(f)*Math.min(i.trims[e],$v(m.angle))*i.hoist[e]-i.angles[e])*r*2.8,i.hoist[e]>.5&&$v(s)>Math.max(.8,w)&&(w=$v(s),i.notice=[`Main`,`Jib`,`Staysail`][e]+(s>0?` · Trim in`:` · Ease out`))}if(t.kite){let e=i.kite=tp(i.kite,t.kite,r,p,m,l);S+=e.drive,C+=e.drive,T+=e.hoist,e.hoist>.5&&e.collapsed&&(i.notice=`Spinnaker collapsed · Bear away or douse`)}i.auto=d;let E=iy(a,t),D=E!==0;p<34+_&&T>.5&&!D&&(i.notice=`In irons · Turn away from the wind`),p<31+_&&T>.5&&!D&&$v(i.speed)<.15&&a.motor&&(i.notice=`In irons · Use the motor to regain steerage`),l||(i.notice=T>.5&&!D?`Calm · Start the motor or increase wind`:``),T<.5&&!D&&$v(i.speed)<1&&(i.notice=t.engine&&a.motor?`Motor in neutral · Choose Ahead or Astern`:`Sails down · Raise a sail or start the motor`);let O=0;g&&(O=ty((m.speed**2*Zv($v(m.angle)*ey)*S/(g.stiff*(1+g.crew*(t.crew??.5)))-1)*24,0,34),O>18&&!D&&(i.notice=`Hull flying high · Ease the main or get the crew out`));let k=g?(1+.05*ty(O/6,0,1))*(1-.55*ty((O-20)/14,0,1)):1,A=Math.min(a.limit,l*(g?g.pace:c?.48:.51))*(.72+.28*Zv((p-26)*1.26*ey))*S*k,j=E>0?Math.max(A,a.motor*E):E<0?A+a.motor*.5*E:A,M=$v(j)<$v(i.speed)&&j*i.speed>=0?g?.3:c?.2:.13:c?.59:.27;i.speed+=(j-i.speed)*(1-Math.exp(-M*r)),i.speed*=Math.exp(-$v(i.turn)*ey*$v(i.rudder)*(g?.3:.16)*r),!j&&$v(i.speed)<.001&&(i.speed=0);let N=Math.sign(f)*(g?O:Math.min(c?25:29,m.speed*(c?1.31:.95))*Zv($v(m.angle)*ey)*C);i.heel+=(N-i.heel)*r*(g?1.6:1);let P=i.speed*.51444*r*u,F=-$v(P)*(c?.105:.07)*Zv(f*ey)*S,I=i.x,ee=i.z,te=i.a*ey,ne=I+Zv(te)*P+Qv(te)*F,re=ee-Qv(te)*P+Zv(te)*F,ie=s(ne,re),ae=s(I,ee);if(n.bridge&&Xv(n.bridge,c?3:7,I,ee,ne,re))return i.speed=0,i.notice=n.bridge.length>6?`Bridge · Wait for green`:`Bridge pier · Steer between towers`,i;if((ie<40||n.open)&&Xv(n.docks,c?3:7,I,ee,ne,re))return i.speed=0,i.notice=`Dock · Steer clear`,i;let oe=n.sound(ne,re);return ie<40&&ie<ae&&(i.notice=`Close to shore · Turn away`),oe!==null&&oe<o*.3048&&(i.notice=`Shoal water · Under `+o+` ft`),n.inBounds(ne,re)?ie<(c?3.6:10)&&ie<ae||oe!==null&&oe<a.draft&&i.depth!==null&&oe<i.depth?(i.speed=0,i.notice=`Aground · Hold the helm over to turn her, or motor astern`):(i.x=ne,i.z=re,i.depth=oe):(i.notice=`Chart limit · Turn back`,i.speed=0),i}var cy=Math.PI/180,ly={gap:()=>1e5,sound:()=>100,inBounds:()=>!0,docks:null,inland:!1,feetWarning:1};function uy(e,t,n,r=[!0,!0,!0],i=.5,a=0,o=1,s=null){let c={...ly,boat:e,wind:t,direction:n},l={kite:s,rudder:0,manual:[0,0,0],auto:!0,rate:1,raised:r,crew:i,reef:a,jibArea:o},u={jibArea:o,reef:Number(a),x:0,z:0,a:0,speed:0,heel:0,turn:0,rudder:0,depth:100,trims:[38,27,22],angles:[0,0,0],loose:[0,0,0],power:[0,0,0],hoist:r.map(Number),notice:``,relative:0,rate:1};for(let e=0;e<400;e++){let t=u.speed;if(u=sy(u,l,c,.5),u.x=u.z=0,e>20&&Math.abs(u.speed-t)<1e-4)break}return Math.max(0,u.speed)}function dy(e,t,n=[!0,!0,!0],r=5,i=.5,a=0,o=1,s=null){let c=[];for(let l=0;l<=180;l+=r){let r=uy(e,t,l,n,i,a,o,s);c.push({angle:l,speed:r,vmg:r*Math.cos(l*cy)})}let l=e=>c.reduce((t,n)=>e(n)>e(t)?n:t),u=l(e=>e.vmg),d=l(e=>-e.vmg);return{points:c,top:Math.max(...c.map(e=>e.speed)),upwind:u.vmg>.05?u:null,downwind:d.vmg<-.05?d:null}}function fy(e){let t=``,n=null;return function(r,i,a=.5,o=0,s=1,c=null){let l=Math.round(r*2)/2,u=l+`|`+a+`|`+Number(o)+`|`+s+`|`+(c?.up?c.trim:0)+`|`+i.map(Number).join(``);return u!==t&&(t=u,n=dy(e,l,i,5,a,o,s,c)),n}}function py(e=Math.random,t=70){let n=[],r=0;return{get drops(){return n},step(i,a,o=!1){let s=Math.round(t*(o?.5:1)*Math.min(1,a*2.5));for(r+=i*a*(o?15:30);r>=1;)--r,n.length<s&&n.push({x:e(),y:e(),r:.006+.016*e()**2*(.5+a),age:0,life:3+5*e(),slide:e()<.25?.01+.03*e():0});a||(r=0);for(let e of n)e.age+=i*(a?1:2.5),e.y+=e.slide*i*(1+e.r*40);return n=n.filter(e=>e.age<e.life&&e.y<1.05)},clear(){n=[],r=0}}}var my=e=>Math.min(1,e.age*6)*Math.min(1,(e.life-e.age)/1.2),{hypot:hy}=Math;function gy(e,t,n,r){let i=t[0]-e[0],a=t[1]-e[1],o=hy(i,a),s=t[0]-n[0],c=t[1]-n[1],l=hy(s,c);return{xte:o<1e-6?0:(i*(n[1]-e[1])-a*(n[0]-e[0]))/o,vmg:l<1e-6?0:(r[0]*s+r[1]*c)/l/.51444,range:l}}function _y(){let e=null,t=[0,0];return(n,r,i,a=!1)=>{if(a&&(e=null,t=[0,0]),!e||i<=e.seconds||hy(n-e.x,r-e.z)>200)return e={x:n,z:r,seconds:i},t;let o=i-e.seconds;if(o<.05)return t;let s=Math.min(1,o/1.5);return t=[t[0]+((n-e.x)/o-t[0])*s,t[1]+((r-e.z)/o-t[1])*s],e={x:n,z:r,seconds:i},t}}function vy(e,t,n,r){let i=-1,a=r;return e.forEach(([e,r],o)=>{let s=hy(e-t,r-n);s<=a&&(a=s,i=o)}),i}function yy(e,t){return t>=0&&t<e.length?[...e.slice(0,t),...e.slice(t+1).map(([e,t,n])=>[e,t,n-1])]:e}function by(e,t,[n,r]){return t>=0&&t<e.length?e.map((e,i)=>i===t?[n,r,e[2]]:e):e}function xy(e){let t={};if(!e||typeof e!=`object`||Array.isArray(e))return t;let n=e=>typeof e==`number`&&Number.isFinite(e)&&Math.abs(e)<1e6;for(let r of Object.keys(e).slice(0,20)){if(r.length>24||!Array.isArray(e[r]))continue;let i=e[r].filter(e=>e&&typeof e.name==`string`&&e.name.trim()&&e.name.length<=40&&Array.isArray(e.points)&&e.points.length>0&&e.points.length<=500&&e.points.every(e=>Array.isArray(e)&&e.length===2&&n(e[0])&&n(e[1]))).slice(0,30).map(e=>({name:e.name.trim(),points:e.points.map(e=>[e[0],e[1]])}));i.length&&(t[r]=i)}return t}var Sy=e=>String(e??``).replace(/\s+/g,` `).trim().slice(0,40);function Cy(e,t,n,r){let i={name:n,points:r.map(e=>[e[0],e[1]])},a=e[t]||[],o=a.findIndex(e=>e.name.toLowerCase()===n.toLowerCase());return o<0&&a.length>=30?e:{...e,[t]:o<0?[i,...a]:a.map((e,t)=>t===o?i:e)}}function wy(e,t,n,r){let i=e[t]||[];return!i[n]||i.some((e,t)=>t!==n&&e.name.toLowerCase()===r.toLowerCase())?e:{...e,[t]:i.map((e,t)=>t===n?{...e,name:r}:e)}}function Ty(e,t,n){let r=(e[t]||[]).filter((e,t)=>t!==n),i={...e,[t]:r};return r.length||delete i[t],i}var Ey={high:{label:`High`,ratio:2,mirror:1,trees:1,shadow:2048,few:!1},balanced:{label:`Balanced`,ratio:1.6,mirror:1,trees:1,shadow:1024,few:!1},low:{label:`Low`,ratio:1,mirror:3,trees:.5,shadow:0,few:!0}},Dy={high:`balanced`,balanced:`low`};function Oy({slow:e=.045,sustain:t=4,warmup:n=3}={}){let r=0,i=0,a=0,o=0;return{add(s){return!(s>0)||s>1||(r+=s,o++,r<n)||(i=i?i+(s-i)*Math.min(1,+s):s,a=i>e?a+s:0,a<t)?!1:(a=0,!0)},reset(){r=0,i=0,a=0},get average(){return i}}}function ky(e,t,n,r,i,a,o=!1){let{widthSegments:s,heightSegments:c}=e.geometry.parameters,l=e.geometry.attributes.position,u=e.parent,d=new bc({color:0xb57d36,metalness:.35,roughness:.5}),f=new Sc({color:0xf2ead4}),p=new Sc({color:0x9c3925}),m=new ao(new lc(t*.014,t*.0045,6,14),d,a*2),h=new ao(new Bo(t*.0027,t*.0027,1,6),p,a*2+5);m.frustumCulled=h.frustumCulled=!1;let g=new Bo(1,1,1,12,60),_=g.attributes.position;for(let e=0;e<_.count;e++){let t=_.getY(e)+.5,n=(.9+.16*Math.cos(t*10*Math.PI))*(1-.35*t);_.setXYZ(e,_.getX(e)*n,t,_.getZ(e)*n+.12*Math.sin(t*26))}g.computeVertexNormals();let v=new qa(g,f);u.add(v,m,h);let y=new $r,b=new H,x=b.clone(),S=new H(0,1,0),C=(t,n,r)=>{let i=Math.round(s*(o?1-t:t)),a=Math.round(n*c);return r.fromBufferAttribute(l,a*(s+1)+i).multiply(e.scale).add(e.position)};function w(e){y.position.lerpVectors(b,x,.5),y.scale.set(1,b.distanceTo(x),1),y.quaternion.setFromUnitVectors(S,x.sub(b).normalize()),y.updateMatrix(),h.setMatrixAt(e,y.matrix)}return(e,o)=>{if(v.visible=e>.01&&o>.03,h.visible=m.visible=o>.03,!h.visible)return;let s=0;for(let o=1;o<=a;o++){let a=1-dp(o)/dp(e);if(!(a<-.001))for(let e of[0,1])C(e?.97:.03,Math.max(0,a),b),y.position.copy(b),y.rotation.set(0,Math.PI/2,0),y.scale.setScalar(1),y.updateMatrix(),m.setMatrixAt(s,y.matrix),x.set(0,r+i*(e?dp(o):0),n+(e?t*dp(o):0)),w(s++)}if(m.count=s,v.visible){let a=t*(.016+.011*e)*Math.min(1,e*3),o=t*dp(e);v.scale.set(a,o,a),v.position.set(0,r+a,n),v.rotation.x=Math.atan2(t,i);for(let e=0;e<5;e++){let c=(e+.1)/5,l=n+c*o,u=r+c*i*o/t;b.set(0,u+a,l),y.position.copy(b),y.rotation.set(0,0,0),y.scale.set(a*1.04/(t*.0027),.006*t,a*1.04/(t*.0027)),y.rotation.x=v.rotation.x,y.updateMatrix(),h.setMatrixAt(s++,y.matrix)}}h.count=s,m.instanceMatrix.needsUpdate=h.instanceMatrix.needsUpdate=!0}}var{sin:Ay,cos:jy,PI:My}=Math,Ny=My/180,Py=5.05,Fy=8.08,Iy=.37,Ly=2.04,Ry=Py/2,zy=Ly/2,By=.64,Vy=-.92,Hy=1.12,Uy=[0,.67,Vy],Wy=5.2*Ny,Gy=[0,Uy[1]+Fy*jy(Wy),Vy+Fy*Ay(Wy)],Ky=e=>[0,Uy[1]+(Gy[1]-Uy[1])*e,Vy+(Gy[2]-Vy)*e],qy=.085,Jy=7.45,Yy=2.62,Xy=.43,Zy=e=>Yy*(1-e)**Xy,Qy=Ky(.66),$y=[0,.92,-2.105],e2=2.02,t2=0xf7f8f4,n2=3159611,r2=0xb9c2c6,i2=1581867,a2=1780275;function o2(e){return np(k_(512,1536,(t,n,r)=>{let i=e?[`#fffdf6`,`#ffd23f`,`#ff8a2b`,`#f2482f`,`#fffdf6`]:[`#fffdf6`,`#ffd23f`,`#ffab2e`,`#ff7a2b`,`#f2482f`,`#c92d5c`,`#2aa7c9`,`#fffdf6`];i.forEach((e,a)=>{t.fillStyle=e,t.fillRect(0,r-(a+1)*r/i.length,n,r/i.length+1)});for(let i=1;i<(e?4:9);i++)t.fillStyle=`#3c2f2455`,t.fillRect(0,i*r/(e?4:9),n,5);t.strokeStyle=`#5a534866`,t.lineWidth=12,t.strokeRect(0,0,n,r)}))}function s2(e,t){let n=D_(e,t,0,0,0,.007,1);return(e,t)=>{let r=t.clone().sub(e);n.position.copy(e).lerp(t,.5),n.scale.y=r.length(),n.quaternion.setFromUnitVectors(w_(0,1,0),r.normalize())}}function c2(e,t){let n=new ei;return e.add(n),J(n,2503484,[0,0,0],[.78,0,0],.085),J(n,t,[.72,0,0],[1.32,0,0],.14),T_(n,new cc(.115),0xd9a57c,1.5,0,0),n}var l2=.5;function u2(e){l2=e}function d2(){let e=new ei,t=new ei,n=new ei;S_.add(e),e.add(t,n);let r=e=>Iy*q(y_*(.03+.93*e)**.8)**.62,i=e=>.33+.13*(2*e-1)**2,a=e=>.2+.34*q(y_*(.06+.9*e))**.7;for(let t of[-1,1]){O_(e,60,14,(e,n)=>{let o=n*y_,s=v_(o)*t>0?1.12:.82;return[t*zy+v_(o)*r(e)/2*s,i(e)-a(e)*q(o)**.8,Py*e-Ry]},t2),O_(e,60,2,(e,n)=>[t*zy+(n-.5)*r(e)*.94,i(e)+.015*q(y_*n),Py*e-Ry],0xe9ece7);for(let n of[Vy,Hy])J(e,r2,[t*zy,i((n+Ry)/Py)-.02,n],[t*zy,By,n],.028);J(e,n2,[t*zy,By,Vy],[t*zy,By,Hy],.026),J(e,a2,[t*zy,i(.47)+.02,-.1],Qy,.004),J(e,a2,[t*zy,i(.04)+.02,-Ry+.2],$y,.004)}for(let t of[Vy,Hy])J(e,n2,[-zy,By,t],[zy,By,t],.034);E_(e,i2,0,By-.01,(Vy+Hy)/2,Ly-.09,.012,Hy-Vy-.07),J(e,r2,[0,By-.03,Vy],[0,By-.3,Vy],.012);for(let t of[-1,1])J(e,r2,[0,By-.3,Vy],[t*zy*.92,By-.02,Vy],.006);J(e,n2,Uy,Gy,.047),J(e,a2,$y,Qy,.004);let o=[-1,1].map(t=>{let n=new ei;return e.add(n),n.position.set(t*zy,i(1)-.02,Ry+.04),E_(n,2238766,0,-.07,.02,.05,.34,.09),E_(n,t2,0,-.52,.06,.032,.78,.2).rotation.x=-.12,J(n,r2,[0,.06,0],[0,.1,-.62],.014),n}),s=J(e,r2,[-zy,i(1)+.08,Ry-.58],[zy,i(1)+.08,Ry-.58],.012),c=J(e,r2,[0,i(1)+.09,Ry-.58],[.5,By+.16,Ry-1.5],.011);n.position.set(...Uy);let l=qy+.52,u=l-.06;J(n,n2,[0,l-.05,.05],[0,u-.05,Yy+.06],.03);let d=O_(n,34,46,(e,t)=>{let n=Zy(t),r=l+Jy*v_(Wy)*t+(u-l)*e*(1-t);return[q(y_*e**.8)*(1-t)**.5*.11*n,r,Jy*q(Wy)*t+n*e,1-e,t,.97-.14*e**3+.05*v_(e*y_*2)]},o2()),f=new ei;e.add(f),f.position.set(...$y);let p=Qy[1]-$y[1],m=Qy[2]-$y[2],h=w_(0,p,m).normalize(),g=O_(f,24,36,(e,t)=>[.16*q(y_*e)*(1-t),p*t+.1*e*(1-t),m*t+e2*e*(1-t),e,t,.98-.16*e],o2(!0)),_=lp(d,Yy),v=lp(g,e2),y=s2(e,0xd5452f),b=s2(e,2785192),x=c2(e,2785192),S=c2(e,0xe2572b),C=s2(e,a2);return{boat:e,wheel:t,rig:(e,t,r,i,a,p,m)=>{for(let e of o)e.rotation.y=i*32*x_;s.position.x=-q(i*32*x_)*.6,c.position.x=s.position.x*.6;let w=t[0]+r[0]*.022*q(15*e);n.rotation.y=w,d.scale.x=Math.tanh(w*8)*(1-.88*r[0]);let T=Math.max(.05,p[0]);d.scale.y=T,d.position.y=l*(1-T),d.visible=p[0]>.03,_(e,w,r[0],...m[0]);let E=w_(q(w)*Yy*.92,Uy[1]+u-.08,Vy+v_(w)*Yy*.92);y(E,w_(0,By+.02,Hy));let D=t[1]+r[1]*.04*q(21*e);f.quaternion.setFromAxisAngle(h,D),g.scale.x=Math.tanh(8*D)*(1-.85*r[1]),g.scale.y=Math.max(.04,p[1]),g.visible=p[1]>.03,v(e,D,r[1],...m[1]),b(w_(0,.1,e2).applyQuaternion(f.quaternion).add(f.position),w_(.55*Math.sign(D),By+.03,Vy+.25));let O=-(Math.sign(w)||1),k=l2>=1,A=l2<=0?zy-.42:zy-.02,j=k?.06:l2<=0?1.15:.78;S.position.set(O*A,By+(k?.02:l2<=0?-.3:.1),Vy+.55),S.rotation.set(0,O>0?0:y_,0),S.rotateZ(j),x.position.set(O*(zy-.05),By+.1,Hy-.35),x.rotation.set(0,O>0?0:y_,0),x.rotateZ(.82),C(k?w_(O*(A+.95),By+.12,Vy+.55):w_(...Qy),w_(...Qy))}}}var f2=.0254,p2=Math.PI/180,m2=164*f2,h2=120.25*f2,g2=66*p2,_2=13*p2,v2=_2+g2,y2=Math.sqrt(21600*f2**2/Math.sin(g2)/1.02),b2=y2*1.02,x2=(e,t,n)=>[e[0]+t*Math.cos(n),e[1]+t*Math.sin(n)],S2=[-.46,.465],C2=x2(S2,m2,_2),w2=x2(S2,m2,v2),T2=x2(S2,.115,_2+g2/2),E2=x2(T2,y2,_2),D2=x2(T2,b2,v2),O2=x2(S2,-S2[0]/Math.cos(v2),v2);function k2(e,t){let n=e*(1-t),r=1-n-t,i=r*T2[1]+n*E2[1]+t*D2[1],a=r*T2[0]+n*E2[0]+t*D2[0];return[8.1*r*n*t,i,a,.02+.96*r,.5+.5*(t-n),.96-.14*n+.06*Math.cos(6*r)]}var A2=sm===`sunfish`,j2=12140,M2=A2?0xfffae9:0xffffff,N2=A2?1388097:j2,P2=0xbcc6c8,F2=0xb86524;function I2(e=!1){return np(k_(768,1536,(t,n,r)=>{if(t.fillStyle=A2?`#fffbee`:`#ffffff`,t.fillRect(0,0,n,r),A2)[`#f43b2d`,`#fc782d`,`#ffc436`,`#fff6dd`,`#17b2bc`,`#075177`,`#fff6dd`,`#f65927`].forEach((e,i)=>{t.fillStyle=e,t.fillRect(0,i*r/8,n,r/8)});else if(t.fillStyle=`#002f6c`,e)t.fillRect(0,r*.88,n,r*.09),t.fillRect(0,r*.844,n,r*.013);else{t.fillRect(0,r*.605,n,r*.09),t.beginPath();for(let e=r;e>0;e--)t.lineTo(n*(1-.17*r/e),e);for(let e=1;e<=r;e++)t.lineTo(n*(1-.35*r/e),e);t.fill()}for(let e=0;e<8;e++){let i=e*r/8,a=t.createLinearGradient(0,i,0,i+r/8);for(let[e,t]of[[0,`#18253645`],[.04,`#ffffff18`],[.5,`#fff6eb10`],[1,`#533c291f`]])a.addColorStop(e,t);t.fillStyle=a,t.fillRect(0,i,n,r/8),t.fillStyle=`#59463545`,t.fillRect(0,i,n,3)}t.strokeStyle=`#6b645966`,t.lineWidth=13,t.strokeRect(0,0,n,r);for(let e of[16,n-18])t.strokeStyle=`#ffffff80`,t.lineWidth=6,t.strokeRect(e,0,1,r)}))}function L2(e,t){let n=D_(e,t,0,0,0,.006,1);return(e,t)=>{let r=t.clone().sub(e);n.position.copy(e).lerp(t,.5),n.scale.y=r.length(),n.quaternion.setFromUnitVectors(w_(0,1,0),r.normalize())}}function R2(){let e=new ei,t=new ei,n=new ei;S_.add(e),e.add(t,n);let r=A2?4.19:3.66,i=r/2,a=A2?.61:.745,o=A2?-.97:-.51,s=A2?h2-.06:5.34,c=A2?0xdf3825:j2,l=e=>a*q(e*(A2?2.67:2.48))**.73,u=e=>(A2?.208:.356)+.116*(2*e-1)**2,d=e=>Math.min(1,Math.max(0,Math.min((e-(A2?.48:.34))*32,((A2?.765:.908)-e)*32)))*(A2?.326:.45);for(let t of[-1,1]){for(let[n,a,o]of[[0,.08,N2],[.08,.19,M2],[.19,.62,c],[.62,1,M2]])O_(e,58,5,(e,o)=>{let s=n+(a-n)*o;return[t*l(e)*(1-s**3),u(e)*(1-s)-.19*s,r*e-i]},o);O_(e,100,6,(e,n)=>[t*(d(e)+(l(e)-d(e))*n),u(e)+.025*(1-n),e*r-i],M2),O_(e,100,2,(e,n)=>[t*d(e),.067+n*(u(e)-.042),e*r-i],A2?0xd2e1df:0xe2eaf5),A2||(E_(e,j2,t*.48,.397,.46,.152,.034,1.53),J(e,P2,[t*.647,.38,-.2],[0,s-.22,o],.004),J(e,N2,[t*.29,.13,-.35],[t*.29,.13,1.26],.023)),D_(e,N2,t*.51,A2?.25:.41,.15,.029,.05)}if(O_(e,20,8,(e,t)=>[(e*2-1)*l(1)*(1-t**3),u(1)*(1-t)-.19*t,i],c),E_(e,A2?9219246:0xb4c4d7,0,.055,.5,A2?.65:.91,.025,A2?1.24:2.21),E_(e,M2,0,.12,-.08,.083,A2?.36:.64,.38),E_(e,0xb79b66,0,-.39,-.08,.045,.91,.34),E_(e,F2,0,A2?.32:.46,-.08,.155,.045,.39),A2)for(let t of[-1,1])J(e,M2,[0,.38,-.36],[t*.46,.25,-.1],.036);t.position.set(0,A2?.35:.52,i+.058),E_(t,F2,0,-.27,.064,.06,.58,.166),E_(t,M2,0,-.52,.12,.044,.74,.219).rotation.x=-.19,J(t,F2,[0,0,.1],[0,.041,-1.22],.032),J(t,N2,[0,.041,-1.23],[0,.038,-1.02],.035);for(let n of[-.22,-.08])J(e,P2,[0,t.position.y+n,i-.03],[0,t.position.y+n,i+.09],.021);let f=A2?-.06:.39;D_(e,P2,0,(s+f)/2,o,.024,s-f,.04);let p=O_(e,12,2,(e,t)=>[-e*.49,s+.105*t*(1-e),o+.044*q(e*9)],A2?0xe04416:j2);n.position.z=o;let[m,h]=A2?S2:[.04,1.12],[g,_]=A2?C2:[2.03,1.23];if(A2){let[t,r]=w2,[i,a]=O2;J(n,P2,[0,h,m],[0,_,g],.026),J(n,P2,[0,h,m],[0,r,t],.026),J(n,N2,[0,s,0],[0,a,i],.007),J(e,N2,[.045,s,o],[.045,.28,o],.005);for(let[e,t]of[[E2,C2],[D2,w2]])for(let r=0;r<=13;r++){let i=r/13,a=(e,t)=>[0,e[1]+i*(t[1]-e[1]),e[0]+i*(t[0]-e[0])];J(n,M2,a(S2,t),a(T2,e),.009)}}else J(n,P2,[0,h,m],[0,_,g+.12],.032);let v=O_(n,34,45,A2?k2:(e,t)=>{let n=m+(g-m)*e;return[q(y_*e)*(1-t)*.12*(g-m),(h+.04+(_-h)*e)*(1-t)+t*5.21,n*(1-t)+t*.025,1-e,t,.96-.15*e**3+.053*v_(e*y_*2)]},I2()),y=w_(0,A2?.19:.16,.19);D_(e,N2,0,(y.y+.065)/2,.19,.035,y.y-.065);let b=L2(e,A2?1198178:j2),x=L2(e,2310484),S=new ei,C,w,T=-i+.08,E=4.1,D=o-T,O=w_(0,E,D).normalize();A2||(e.add(S),S.position.set(0,.51,T),J(e,P2,[0,.47,T],[0,4.609999999999999,o],.005),C=O_(S,24,36,(e,t)=>[.195*q(y_*e)*(1-t),E*t+.24*e*(1-t),D*t+1.57*e*(1-t),e,t,.98-.17*e],I2(!0)),w=L2(e,j2));let k=lp(v,A2?2.6:2),A=A2?null:lp(C,1.57),j=A2?null:ky(v,g-m,m,h,_-h,2);return{boat:e,wheel:t,rig:(e,r,a,s,c,l,u,d=0)=>{t.rotation.y=s*35*x_;let f=r[0]+a[0]*.026*q(17*e);if(n.rotation.y=f,v.scale.x=Math.tanh(f*8)*(1-.9*a[0]),A2){let e=Math.max(.05,l[0]);n.scale.y=e,n.position.y=h*(1-e),v.visible=l[0]>.03}else hp(v,l[0],d,h,m);k(e,f,a[0],...u[0]),j&&j(d,l[0]),p.scale.x=-Math.sign(f)||1;let T=A2?g-.88:g,E=w_(q(f)*T,h+(_-h)*(T-m)/(g-m),o+v_(f)*T);if(b(E,w_(0,t.position.y+.03,i-.075)),x(w_(q(f)*1.02,h+(_-h)*(1.02-m)/(g-m),o+v_(f)*1.02),y),!A2){let t=r[1]+a[1]*.04*q(21*e);S.quaternion.setFromAxisAngle(O,t),C.scale.x=Math.tanh(8*t)*(1-.85*a[1]),C.scale.y=Math.max(.04,l[1]),C.visible=l[1]>.03,A(e,t,a[1],...u[1]),w(w_(0,.24,1.57).applyQuaternion(S.quaternion).add(S.position),w_(.47*Math.sign(t),.41,.15))}}}}var{boat:z2,rig:B2,wheel:V2}=sm===`hobie`?d2():cm?R2():H2();function H2(){let e=new ei,t=new ei,n=new ei;S_.add(e),e.add(t,n);let r=1059656,i=0xf8edd0,a=1383976,o=0xa8b6c0,s=0xa66439,c=new xc({color:0xa2a6ae,specular:0xffffff,shininess:19});function l(e){return new xc({map:e,side:2,vertexColors:!0})}function u(e,t,n,r,i){e.fillStyle=r,e.fillRect(0,t,2048,i)}let d=l(k_(256,512,e=>{e.fillStyle=`#faedce`,e.fillRect(0,0,256,512),u(e,0,0,`#112c47`,56),u(e,21,0,`#dca754`,9),u(e,68,0,`#122f52`,6),u(e,419,0,`#122c47`,93),u(e,400,0,`#173755`,10)})),f=l(k_(512,1024,e=>{e.fillStyle=`#432714`,e.fillRect(0,0,512,1024);for(let t=0;t<512;t+=14){e.fillStyle=`hsl(29,42%,`+(48+j_()*15)+`%)`,e.fillRect(t,0,12.7,1024);for(let n=0;n<160;n++)e.fillStyle=`rgba(70,30,10,.14)`,e.fillRect(t+j_()*13,j_()*1024,1,j_()*120)}})),p=e=>1.96*Math.sin(e*2.39)**.77,m=e=>1.38-.43*e+.17*v_(e*5.8);for(let t of[-1,1]){O_(e,56,14,(e,n)=>[t*p(e)*(1-.34*n*n),m(e)-1.6*n,e*11.6-6-.52*n*e,e,1-n,.99-.45*n],d);let n;for(let r=0;r<=10;r++){let i=r/10,a=t*p(i),o=m(i),l=i*11.6-6;if(J(e,c,[a,o,l],[a,o+.64,l],.021),n)for(let t of[0,.33,.64])J(e,t===0?s:c,[n[0],n[1]+t,n[2]],[a,o+t,l],t?r<3||r>8?.022:.009:.044);n=[a,o,l]}for(let n of[-1.65,.21])J(e,o,[1.81*t,1.18,n],[0,15.9,-1.5],.012),J(e,o,[1.81*t,1.18,n],[0,8.8,-1.5],.017);J(e,a,[1.36*t,1.13,5.4],[0,16.6,-1.5],.013);for(let n of[8.8,12.6]){let r=(17-n)*.151*t;J(e,o,[0,n,-1.5],[r,n+.12,-1.4],.041),J(e,o,[r,n+.12,-1.4],[1.81*t,1.2,-.1],.01),J(e,o,[r,n+.12,-1.4],[0,16.6,-1.5],.01)}for(let n of[2,4.1])D_(e,c,1.4*t,1.43,n,.12,.24,.16),D_(e,a,1.4*t,1.56,n,.16,.05);E_(e,i,t*1.26,1.17,3.14,.47,.34,3.81),E_(e,s,t*1.24,1.35,3.14,.42,.043,3.74),J(e,c,[t*1.48,1.1,5.58],[t*.74,1.1,5.58],.043),J(e,c,[t*1.48,1.76,5.58],[t*.74,1.76,5.58],.031),J(e,c,[t*.74,1.76,5.58],[t*.74,1.1,5.58],.031)}O_(e,20,50,(e,t)=>[(2*e-1)*p(t),m(t),t*11.6-6,e,t],f),O_(e,20,12,(e,t)=>[(e*2-1)*p(1)*(1-.34*t*t),m(1)-1.6*t,5.6-.52*t,e,1-t],l(k_(1024,512,e=>{e.fillStyle=`#faedce`,e.fillRect(0,0,1024,512),u(e,0,0,`#122d4c`,64),u(e,82,0,`#112c47`,8),u(e,390,0,`#173453`,122),e.fillStyle=`#102a46`,e.textAlign=`center`,e.font=`bold 156px Georgia, serif`,e.fillText(K.name.toUpperCase().split(``).join(` `),512,239),e.font=`42px sans-serif`,e.fillText(`B A Y F I E L D`,512,305)}))),E_(e,i,0,1.34,-.72,2.4,.64,4.56),E_(e,i,0,1.68,-.65,2.29,.17,4.6),E_(e,s,0,1.42,1.62,1.15,.74,.14);for(let t=0;t<9;t++)E_(e,6961692,0,1.24+t*.057,1.698,.99,.012,.01);for(let t of[-2.15,-.28,.94])E_(e,s,0,1.797,t,.86,.1,.81),E_(e,r,0,1.855,t,.76,.03,.71);for(let t of[-1,1]){for(let n=0;n<5;n++){let r=n*.84-2.46;for(let[n,i,a]of[[0xae7945,.17,1.202],[1127236,.126,1.226]]){let o=D_(e,n,a*t,1.47,r,i,.04);i<.15&&(e.userData.ports||=[]).push(o.material),o.rotation.z=y_/2,o.scale.z=1.55}}E_(e,s,t*.89,1.86,-.8,.062,.067,3.94);for(let n=-2.64;n<1.2;n+=.57)E_(e,s,t*.89,1.81,n,.062,.12,.09);J(e,c,[.31*t,1.57,-6.84],[.31*t,2.21,-6.84],.026),J(e,c,[.31*t,2.21,-6.84],[t*.76,2.02,-4.32],.025),J(e,o,[.26*t,1.51,-6.83],[.67*t,1.29,-4.68],.022),J(e,c,[1.18*t,1.54,1.63],[.93*t,2.27,1.27],.023);for(let n=0;n<4;n++)D_(e,i,1.38*t,1.64+n*.024,2,.134,.021)}E_(e,s,0,1.53,-6.02,.55,.13,2.11),J(e,c,[-.31,2.21,-6.84],[.31,2.21,-6.84],.026),J(e,c,[0,.12,-5.87],[0,1.49,-6.97],.028),E_(e,1191236,0,-.66,.1,.42,1.42,7.8),O_(e,22,5,(e,t)=>[(e-.5)*2.4,2.33-.23*(e*2-1)**4-.18*(1-t)**3,.64+t*.98],r),O_(e,16,4,(e,t)=>[(e-.5)*2.4,1.74+t*(.41-.23*(e*2-1)**4),.43+t*.21],new xc({color:9026249,transparent:!0,opacity:.28,side:2}));for(let t of[-1,-.37,.37,1])J(e,r,[t*1.2,1.74,.43],[t*1.2,2.15-.23*t**4,.64],.025);let h=new ei;e.add(h),h.position.set(0,1.93,3.68),D_(e,i,0,1.56,3.39,.135,1.1,.175),D_(e,a,0,2.13,3.39,.18,.19);let g=T_(e,new Bo(.169,.169,.096,64,1,!0),new Fa({map:k_(2048,112,(e,t,n)=>{e.fillStyle=`#0b1c2c`,e.fillRect(0,0,t,n),e.fillStyle=`#fbf0d4`,e.textAlign=`center`,e.font=`bold 45px sans-serif`;for(let n=0;n<=360;n+=5){let r=t*n/360;e.fillRect(r,0,3,n%30?16:37),n%30==0&&e.fillText(n%90?n/10:[`N`,`E`,`S`,`W`][n/90%4],r,92)}})}),0,2.23,3.39);T_(e,new cc(.163,24,12),2373704,0,2.215,3.39),E_(e,0xf74c22,0,2.23,3.564,.007,.113,.007);for(let t of[-1,1])J(e,c,[t*.24,1.06,3.31],[t*.24,2.26,3.31],.026);J(e,c,[-.24,2.26,3.31],[.24,2.26,3.31],.026),T_(h,new lc(.61,.033,12,72),6567704),T_(h,new lc(.579,.012,8,72),c);for(let e=0;e<8;e++)J(h,c,[0,0,0],[q(e*y_/4)*.59,v_(e*y_/4)*.59,0],.013);J(h,c,[0,0,-.27],[0,0,.052],.09),J(h,0xbe934c,[0,0,.052],[0,0,.067],.058),T_(h,new lc(.61,.037,12,12,.21),i).rotation.z=y_/2-.105,J(h,0xad6437,[0,.32,0],[0,.54,0],.026),D_(e,o,0,9,-1.5,.084,15.5,.126);let _=O_(e,12,2,(e,t)=>[-e*1.46,16.55+.41*t*(1-e)-e*.14,-1.5+.13*q(e*8)],0xf0421a);function v(e){return np(k_(1024,2048,(t,n,r)=>{let i=t.createLinearGradient(0,0,1024,0);for(let[e,t]of[[0,`#e8e6d8`],[.18,`#fffef4`],[.7,`#f8f7ec`],[1,`#d1d2cc`]])i.addColorStop(e,t);t.fillStyle=i,t.fillRect(0,0,n,r),e?(u(t,1830,0,`#213c59`,61),u(t,1903,0,`#c49a50`,12),u(t,1928,0,`#193552`,21),t.fillStyle=`#193959`,t.font=`600 88px Arial`,t.textAlign=`center`,t.fillText(`USA`,512,660),t.fillText(`IP 38`,512,759),t.beginPath(),t.moveTo(560,261),t.lineTo(554,478),t.lineTo(278,478),t.quadraticCurveTo(471,418,560,261),t.fill(),t.beginPath(),t.moveTo(596,289),t.lineTo(755,478),t.lineTo(596,478),t.fill()):(u(t,1989,0,`#163959`,59),t.fillStyle=`#264563`,t.fillRect(996,0,28,2048));for(let e=0;e<r;e+=157){let r=t.createLinearGradient(0,e,0,e+157);r.addColorStop(0,`#3228012a`),r.addColorStop(.05,`#0000000f`),r.addColorStop(.35,`#00000000`),r.addColorStop(.98,`#ffffff22`),r.addColorStop(1,`#00000032`),t.fillStyle=r,t.fillRect(0,e,n,157)}for(let e=0;e<n;e+=205)t.fillStyle=`#453c3620`,t.fillRect(e,0,2,r);for(let e=0;e<45e3;e++)t.fillStyle=`rgba(20,42,62,.05)`,t.fillRect(j_()*n,j_()*r,1,6);t.strokeStyle=`#74675066`,t.lineWidth=12,t.strokeRect(0,0,n,r)}))}t.position.set(0,2.85,-1.5),J(t,o,[0,0,0],[0,0,5.85],.112),O_(t,30,64,(e,t)=>{let n=1-e,r=(1-t)**.84;return[-r*(.72*q(y_*n)+n*t*.8),.1+13.52*t+.18*n*r,5.73*n*r+.08,e,t,.93-.22*n**3+.06*v_(7*n)-.25*t**5]},v(!0));function y(t,n,a,o,s){let l=-1.5-n,u=a-1.64;t.position.set(0,1.64,n),J(e,c,[0,1.58,n],[0,a,-1.5],.018);let d=O_(t,22,36,(e,t)=>[0,u*t+s*e*(1-t),l*t+o*e*(1-t),e,t,.94-.25*e+.055*v_(5*e)],v(!1)),f=o>4?J(t,i,[0,0,0],[0,u,l],.085):null;f&&D_(t,r,0,.08,0,.15,.16);let p=lp(d,o,!1,!0),m=d.geometry.attributes.position,h=J(e,0xe1d6ba,[0,0,0],[0,1,0],.016),g=b(),_=new H(0,u,l).normalize(),y=new H;return(e,n,r,i,a)=>{d.visible=h.visible=i>.03;let c=Math.tanh(e*7);for(let a=0;a<m.count;a++){let f=d.geometry.attributes.uv.getX(a),p=d.geometry.attributes.uv.getY(a),h=o*.119*c*q(y_*f)*(1-.8*r)+r*.09*q(f*16+n*16)*f;y.set(h,s*f,o*f).multiplyScalar((1-p)*i).applyAxisAngle(_,e),y.y+=u*p,y.z+=l*p,m.setXYZ(a,y.x,y.y,y.z),a===22&&g.copy(y).add(t.position)}f&&(f.visible=i<.99,f.scale.x=f.scale.z=Math.sqrt(1-i)),p(n,e,r,...a,i),m.needsUpdate=!0,x(h,g,new H(1.48*c,1.4,o>4?1.98:-.55))}}let b=()=>new H;function x(e,t,n){let r=n.clone().sub(t);e.position.copy(t).lerp(n,.5),e.scale.y=r.length(),e.quaternion.setFromUnitVectors(new H(0,1,0),r.normalize())}let S=new ei;e.add(S);let C=y(n,-6.99,16.37,5.76,1.12),w=y(S,-4.98,12.1,3.16,.5),T=J(e,i,[0,1,2],[0,2,2],.022),E=lp(t.children[1],5.73,!0),D=ky(t.children[1],5.73,.08,.1,.18,3,!0);function O(e,n,r,i,a,o,s,c=0,l=1){g.rotation.y=-a;let[u,d,f]=n;h.rotation.z=-i*y_*1.28,t.rotation.y=u+.012*r[0]*q(16*e),t.children[1].scale.x=-Math.tanh(u*9)*(1-r[0]*.82),hp(t.children[1],o[0],c,.1,.08),E(e,u,r[0],...s[0]),D(c,o[0]),C(d,e,r[1],o[1]*l,s[1]),w(f,e,r[2],o[2],s[2]),_.scale.x=-Math.sign(u)||1,x(T,new H(q(u)*4.7,2.85,v_(u)*4.7-1.5),new H(0,1.25,2.62))}return{boat:e,rig:O,wheel:h}}var U2={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`},W2=([e,t,n])=>{let r=document.createElementNS(`http://www.w3.org/2000/svg`,e);return Object.keys(t).forEach(e=>{r.setAttribute(e,String(t[e]))}),n?.length&&n.forEach(e=>{let t=W2(e);r.appendChild(t)}),r},G2=(e,t={})=>W2([`svg`,{...U2,...t},e]),K2=(...e)=>{let t=new Set;for(let n of e)if(typeof n==`string`)for(let e of n.split(/\s+/))e&&t.add(e);return[...t].join(` `)},q2=e=>{if(typeof e!=`object`||!e)return!1;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith(`aria-`)||t===`role`||t===`title`)&&e[t]!=null)return!0;return!1},J2=e=>{let t=``,n=!1;for(let r of e)r===`-`||r===`_`||r<=` `?n=t.length>0:(t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1);return t},Y2=e=>{let t=J2(e);return t.charAt(0).toUpperCase()+t.slice(1)},X2=e=>Array.from(e.attributes).reduce((e,t)=>(e[t.name]=t.value,e),{}),Z2=e=>typeof e==`string`?e.split(` `).filter(Boolean):!e||!e.class?[]:e.class&&typeof e.class==`string`?e.class.split(` `).filter(Boolean):e.class&&Array.isArray(e.class)?e.class.filter(Boolean):[],Q2=(e,{nameAttr:t,icons:n,attrs:r})=>{let i=e.getAttribute(t);if(i==null)return;let a=n[Y2(i)];if(!a)return console.warn(`${e.outerHTML} icon name was not found in the provided icons object.`);let o=X2(e),s=q2(o)?{}:{"aria-hidden":`true`},c={...U2,"data-lucide":i,...s,...r,...o},l=Z2(o),u=Z2(r),d=K2(`lucide`,`lucide-${i}`,...l,...u);d&&Object.assign(c,{class:d});let f=G2(a,c);return e.parentNode?.replaceChild(f,e)},$2=[[`path`,{d:`M10 10h4`}],[`path`,{d:`M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3`}],[`path`,{d:`M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z`}],[`path`,{d:`M22 16H2`}],[`path`,{d:`M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z`}],[`path`,{d:`M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3`}]],e4=[[`path`,{d:`M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z`}],[`circle`,{cx:`12`,cy:`13`,r:`3`}]],t4=[[`path`,{d:`m6 9 6 6 6-6`}]],n4=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`M12 6v6l4 2`}]],r4=[[`path`,{d:`M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05`}],[`path`,{d:`M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97`}]],i4=[[`path`,{d:`M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618z`}],[`path`,{d:`M12 12v.01`}]],a4=[[`path`,{d:`m12 14 4-4`}],[`path`,{d:`M3.34 19a10 10 0 1 1 17.32 0`}]],o4=[[`path`,{d:`M15 3h6v6`}],[`path`,{d:`m21 3-7 7`}],[`path`,{d:`m3 21 7-7`}],[`path`,{d:`M9 21H3v-6`}]],s4=[[`rect`,{x:`14`,y:`3`,width:`5`,height:`18`,rx:`1`}],[`rect`,{x:`5`,y:`3`,width:`5`,height:`18`,rx:`1`}]],c4=[[`path`,{d:`M19.07 4.93A10 10 0 0 0 6.99 3.34`}],[`path`,{d:`M4 6h.01`}],[`path`,{d:`M2.29 9.62a10 10 0 1 0 19.02-1.27`}],[`path`,{d:`M16.24 7.76a6 6 0 1 0-8.01 8.91`}],[`path`,{d:`M12 18h.01`}],[`path`,{d:`M17.99 11.66a6 6 0 0 1-2.22 5.01`}],[`circle`,{cx:`12`,cy:`12`,r:`2`}],[`path`,{d:`m13.41 10.59 5.66-5.66`}]],l4=[[`path`,{d:`M10 2v15`}],[`path`,{d:`M7 22a4 4 0 0 1-4-4 1 1 0 0 1 1-1h16a1 1 0 0 1 1 1 4 4 0 0 1-4 4z`}],[`path`,{d:`M9.159 2.46a1 1 0 0 1 1.521-.193l9.977 8.98A1 1 0 0 1 20 13H4a1 1 0 0 1-.824-1.567z`}]],u4=[[`path`,{d:`M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915`}],[`circle`,{cx:`12`,cy:`12`,r:`3`}]],d4=[[`path`,{d:`M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0`}]],f4=[[`path`,{d:`M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z`}],[`path`,{d:`M16 9a5 5 0 0 1 0 6`}],[`path`,{d:`M19.364 18.364a9 9 0 0 0 0-12.728`}]],p4=[[`path`,{d:`M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z`}],[`path`,{d:`m16.5 14.5 5-5`}],[`path`,{d:`m16.5 9.5 5 5`}]],m4=[[`path`,{d:`M2 12q2.5 2 5 0t5 0 5 0 5 0`}],[`path`,{d:`M2 19q2.5 2 5 0t5 0 5 0 5 0`}],[`path`,{d:`M2 5q2.5 2 5 0t5 0 5 0 5 0`}]],h4=[[`path`,{d:`M12.8 19.6A2 2 0 1 0 14 16H2`}],[`path`,{d:`M17.5 8a2.5 2.5 0 1 1 2 4H2`}],[`path`,{d:`M9.8 4.4A2 2 0 1 1 11 8H2`}]],g4=[[`path`,{d:`M18 6 6 18`}],[`path`,{d:`m6 6 12 12`}]],_4=({icons:e={},nameAttr:t=`data-lucide`,attrs:n={},root:r=document,inTemplates:i}={})=>{if(!Object.values(e).length)throw Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(r===void 0)throw Error("`createIcons()` only works in a browser environment.");if(Array.from(r.querySelectorAll(`[${t}]`)).forEach(r=>Q2(r,{nameAttr:t,icons:e,attrs:n})),i&&Array.from(r.querySelectorAll(`template`)).forEach(r=>_4({icons:e,nameAttr:t,attrs:n,root:r.content,inTemplates:i})),t===`data-lucide`){let t=r.querySelectorAll(`[icon-name]`);t.length>0&&(console.warn(`[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide`),Array.from(t).forEach(t=>Q2(t,{nameAttr:`icon-name`,icons:e,attrs:n})))}},v4=[[-980,-745,1870,391,0,1.14],[2160,-380,1800,485,19,2.75],[-2e3,-390,1510,310,-7,0],[-1277,-697,950,322,67,0],[2637,-328,1084,291,24,0],[564,-6778,577,297,136,0],[-6892,11512,768,215,70,0],[-7289,13129,658,233,15,0],[-3840,12664,620,193,123,0],[-8156,9135,1109,258,156,0],[-15344,6910,918,201,122,0],[-16862,6790,1170,280,93,0],[-14049,6919,1031,182,62,0],[-13919,11539,652,261,142,0],[12136,18854,880,200,16,0],[12439,18863,538,298,111,0],[11974,19821,624,259,161,0],[11973,22844,1007,349,21,0],[-4147,15990,571,245,19,0],[-2579,16518,637,348,46,0],[-4861,13731,1199,243,25,0],[-5300,13705,1134,216,165,0],[-4923,28968,972,316,118,0],[-4341,29875,557,310,129,0],[-5038,30707,1105,339,39,0],[-5566,33246,850,240,47,0],[22979,-1054,1091,348,29,0],[23493,-1274,1100,260,138,0],[20568,-1171,1244,213,6,0],[20351,-258,645,308,152,0],[6444,38278,1684,1010,76,1.482],[17743,17898,2447,641,70,1.683],[27816,7779,1712,520,22,1.044],[18541,14095,3289,823,91,1.875],[18780,11854,1358,893,40,2.071],[18258,13052,2454,490,136,2.623],[-23499,12012,2612,887,151,3.662],[20131,25503,4606,452,0,4.411],[-25988,15389,2057,645,167,4.857],[5757,35167,1833,459,140,.874],[2779,38998,2506,689,34,5.091],[5342,9035,1941,499,125,.428],[2686,3e3,4609,677,128,4.47],[9798,31445,3135,318,67,3.667],[23395,10786,1570,390,153,2.268],[25583,16535,1469,616,104,4.482],[7002,37234,2938,340,76,3.172]],y4={port:{colour:`red`,from:-112.5,to:0},starboard:{colour:`green`,from:0,to:112.5},stern:{colour:`white`,from:112.5,to:247.5},masthead:{colour:`white`,from:-112.5,to:112.5},anchor:{colour:`white`,from:-180,to:180}};function b4(e){return e===`sail`?[`port`,`starboard`,`stern`]:e===`power`?[`port`,`starboard`,`stern`,`masthead`]:e===`anchor`?[`anchor`]:[]}var x4=e=>(e%360+360)%360;function S4(e,t){let{from:n,to:r}=y4[e];return r-n>=360||x4(t-n)<=r-n}var C4=(e,t=10)=>e<.22||t<1;function w4(e,t,n,r,i){return x4(Math.atan2(r-e,t-i)*180/Math.PI-n+180)-180}var T4=k_(64,64,e=>{let t=e.createRadialGradient(32,32,1,32,32,31);t.addColorStop(0,`#fff`),t.addColorStop(.22,`#ffffffcc`),t.addColorStop(1,`#fff0`),e.fillStyle=t,e.fillRect(0,0,64,64)}),E4=Object.fromEntries(Object.entries({red:0xff2a1e,green:2490250,white:0xfff3d6}).map(([e,t])=>[e,new ma({map:T4,color:t,blending:2,depthWrite:!1,transparent:!0,fog:!1})]));function D4(e,t,n){let r={port:[-.11*t,.13*t,-.36*t],starboard:[.11*t,.13*t,-.36*t],stern:[0,.14*t,.48*t],masthead:[0,n*.72,-.05*t],anchor:[0,n,0]},i={};for(let t in y4){let n=new Oa(E4[y4[t].colour]);n.position.set(...r[t]),n.visible=!1,n.userData.lamp=t,e.add(n),i[t]=n}return e.userData.lamps=i,i}function O4(e,t,n,r,i){let a=e.userData.lamps;if(!a)return[];let o=t?b4(n):[],s=w4(e.position.x,e.position.z,r,i.x,i.z),c=Math.hypot(i.x-e.position.x,i.y-e.position.y,i.z-e.position.z),l=e.scale.x||1,u=[];for(let e in a){let t=a[e];t.visible=o.includes(e)&&S4(e,s),t.visible&&(u.push(e),t.scale.setScalar(Math.max(.55,c*.012)/l))}return u}var{hypot:k4,sin:A4,cos:j4}=Math;function M4([e,t,n,r,i,a],o){let s=[],c=j4(i*x_),l=A4(i*x_),u=0;for(let i=0;i<=512;i++){let o=j4(a+i*Math.PI/256)*n,d=A4(a+i*Math.PI/256)*r,f=e+c*o-l*d,p=t+l*o+c*d;i&&(u+=k4(f-s[i-1].x,p-s[i-1].z)),s.push({x:f,z:p,length:u})}let d=!!G||o%3!=1,f=G?2.4+o*.6:(d?4:10)+o*17%32/10;return e=>{let t=e*f*.514444%u,n=1;for(;s[n].length<t;)n++;let r=s[n-1],i=s[n],a=(t-r.length)/(i.length-r.length);return{id:`S`+(o+1),sail:d,name:(d?`Sailboat `:`Motorboat `)+(o+1),x:r.x*(1-a)+i.x*a,z:r.z*(1-a)+i.z*a,course:Jh(Math.atan2(i.x-r.x,r.z-i.z)/x_),speed:f}}}var N4=(Qp.routes||v4).map(M4),P4=[];function F4(e){let t=new ei;if(O_(t,24,8,(e,t)=>[1.63*Math.sin(e*2.65)**.73*j4(Math.PI*t),1.05-.99*A4(Math.PI*t),e*11-5.5],1849430),E_(t,0xeee7dd,0,1.11,.48,2.5,.35,8.4),E_(t,0xffffff,0,1.65,0,2,.8,4.4),P4.push(E_(t,2175810,0,1.76,0,2.1,.29,4.45).material),e){D_(t,5592405,0,9,0,.08,17);for(let e of[-1,1])O_(t,9,3,(t,n)=>[-A4(t*Math.PI)*(1-n),2.4+14*n,(1-n)*(6*t+.2)*e],0xfff6e2)}else D_(t,0xeeeedd,0,3,0,.06,2),E_(t,1520987,0,2.15,0,2.3,.18,4.6);return t}var I4=[F4(!1),F4(!0)],L4=new Map;function R4(){for(let e of L4.values())S_.remove(e);L4.clear()}function z4(e,t,n,r,i=!1,a=null){for(let e of P4)e.emissive.setHex(i?0xffb766:0);let o=new Set;for(let s of e){if(k4(s.x-t,s.z-n)>6500)continue;o.add(s.id);let e=L4.get(s.id);e||(e=I4[+s.sail].clone(),G&&s.id.startsWith(`S`)?e.scale.setScalar(.4):s.length&&e.scale.setScalar(Math.min(9,Math.max(.55,s.length/11))),D4(e,11,s.sail?17:4),S_.add(e),L4.set(s.id,e)),e.position.set(s.x,.09*A4(r*1.5+s.x),s.z),e.rotation.set(.022*A4(r+s.z),-(s.course||0)*x_,s.sail?.112:.02,`YXZ`),e.userData.lit=a?O4(e,i,s.course==null?`unknown`:s.sail?`sail`:`power`,s.course||0,a):[]}for(let[e,t]of L4)o.has(e)||(S_.remove(t),L4.delete(e))}var B4=`https://services8.arcgis.com/eQokUDmReWyB8og0/ArcGIS/rest/services/Current_Ship_Position/FeatureServer/1/query?`,V4=Zp===`portage`?[-88.642,47.097,-88.507,47.151]:G?[um-.011,lm-.008,um+.011,lm+.008]:[-91.8,46.2,-89.6,47.7],H4=new URLSearchParams({f:`json`,where:`1=1`,geometry:V4.join(`,`),geometryType:`esriGeometryEnvelope`,spatialRel:`esriSpatialRelIntersects`,inSR:4326,returnGeometry:`false`,outFields:`AIS_MMSI,AIS_TIMESTAMP,AIS_LATITUDE,AIS_LONGITUDE,AIS_COURSE,AIS_SPEED,AIS_NAME,AIS_TYPE,AIS_A,AIS_B`});function U4(e){let t=Array.isArray(e);if(t?e[0]?.ERROR:!Array.isArray(e.features))throw Error(`Invalid AIS response`);let n=new Map;for(let r of t?e[1]:e.features){let e=t?r:r.attributes,i=e.LATITUDE??e.AIS_LATITUDE,a=e.LONGITUDE??e.AIS_LONGITUDE,o=String(e.MMSI??e.AIS_MMSI??``),s=e.TIME??e.AIS_TIMESTAMP;if(typeof s==`string`?s=Date.parse(s.replace(` `,`T`).replace(/Z?$/,`Z`)):s<1e11&&(s*=1e3),!o||!Number.isFinite(s)||s>Date.now()+6e4||s<Date.now()-9e5||s<=n.get(o)?.timestamp||!(i>V4[1]&&i<V4[3]&&a>V4[0]&&a<V4[2]))continue;let[c,l]=Zh(i,a),u=t?e.COG:e.AIS_COURSE,d=t?e.SOG:e.AIS_SPEED,f=Number.isFinite(u)&&u<360?u:null,p=Number.isFinite(d)&&d<102?d:null;n.set(o,{id:o,x:c,z:l,timestamp:s,course:f,speed:p,name:(e.NAME||e.AIS_NAME||o).slice(0,32),sail:+(e.TYPE??e.AIS_TYPE)==36,length:t?e.A+e.B:e.AIS_A+e.AIS_B})}return[...n.values()]}var W4=class{constructor(){this.set(`sim`)}set(e,t){this.cancel?.abort(),R4(),this.items=[],this.live=[],this.next=0,this.mode=e,this.url=t,this.message=e===`sim`?`Simulated vessels`:`Checking AIS…`}async poll(){let e=this.cancel=new AbortController;this.next=Date.now()+65e3;try{let t=B4+H4;if(this.mode===`hub`&&(t=new URL(this.url),t.protocol!==`https:`))throw Error(`HTTPS required`);let n=await fetch(t,{signal:AbortSignal.any([e.signal,AbortSignal.timeout(13e3)]),cache:`no-store`,credentials:`omit`,referrerPolicy:`no-referrer`});if(!n.ok)throw Error(`Unavailable`);let r=U4(await n.json());if(e.signal.aborted)return;this.live=r,this.message=`AIS`}catch{e.signal.aborted||(this.live=[],this.message=`AIS unavailable`)}}update(e,t=[]){return this.mode===`sim`?this.items=N4.map(t=>t(e)).concat(t):(Date.now()>=this.next&&this.poll(),this.items=this.live.filter(e=>Date.now()-e.timestamp<9e5)),this.items}},G4=e=>document.getElementById(e),{sin:K4,cos:q4,hypot:J4,atan2:Y4,PI:X4}=Math,Z4=X4/180,Q4=G4(`scopeMap`),X=Q4.getContext(`2d`),$4=document.createElement(`canvas`);$4.width=$4.height=210;var e3=$4.getContext(`2d`),t3=[`3c83f1`,`4fdae8`,`2cbe67`,`9dd741`,`ffd434`,`ff982d`,`ef403f`,`d350d9`].map(e=>e.match(/../g).map(e=>parseInt(e,16))),n3=um-1,r3=um+1,i3=lm+.8,a3=lm-.8;G&&(G4(`range`).prepend(new Option(`0.5 NM`),new Option(`0.25 NM`)),G4(`range`).value=`0.5 NM`);var o3=G?.5:6,s3=0,c3=!0,l3=!0,u3=[],d3,f3=-1e6,p3=null,m3,h3=0,g3=0,_3=!1;function v3(e,t,n){let r=e.frame(s3*60),i=e3.createImageData(210,210),a=o3*1852/105;for(let e=0;e<210;e++)for(let o=0;o<210;o++){let s=r(t+a*(o-104.5),n+a*(e-104.5));if(s<10)continue;let c=Math.min(7,Math.floor((s-10)/5.75)),l=4*(o+e*210);i.data.set(t3[c],l),i.data[l+3]=Math.min(235,68+s*4)}e3.putImageData(i,0,0),p3=e,f3=e.time}async function y3(){if(!(_3||Date.now()<g3)){_3=!0;try{let e=`https://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0q.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=nexrad-n0q&STYLES=&SRS=EPSG:4326&BBOX=`+[n3,a3,r3,i3].join(`,`)+`&WIDTH=800&HEIGHT=800&FORMAT=image/png&TRANSPARENT=TRUE`,t=await fetch(e,{signal:AbortSignal.timeout(14e3)});if(!t.ok)throw Error();let n=await createImageBitmap(await t.blob());m3?.close(),m3=n,h3=Date.now(),g3=Date.now()+3e5}catch{m3=null,g3=Date.now()+6e4}finally{_3=!1}}}function b3(e=G4(`scope`).hidden){document.body.classList.contains(`visualFix`)&&(e=!1),G4(`scope`).hidden=!e,G4(`wxToggle`).setAttribute(`aria-expanded`,String(e)),f3=-1e6}G4(`wxToggle`).onclick=()=>b3(),G4(`hideRadar`).onclick=()=>b3(!1),G4(`range`).onchange=()=>{o3=parseFloat(G4(`range`).value),f3=-1e6,G4(`range`).blur()},G4(`rainLayer`).onclick=()=>{G4(`rainLayer`).setAttribute(`aria-pressed`,c3=!c3)},G4(`shipLayer`).onclick=()=>{G4(`shipLayer`).setAttribute(`aria-pressed`,l3=!l3),d3=null};for(let e of document.querySelectorAll(`[data-min]`))e.onclick=()=>{s3=+e.dataset.min,f3=-1e6;for(let t of document.querySelectorAll(`[data-min]`))t.setAttribute(`aria-pressed`,e===t)};Q4.onclick=e=>{let t=Q4.getBoundingClientRect(),n=(e.clientX-t.left)*620/t.width-310,r=(e.clientY-t.top)*570/t.height-285,i=40;d3=null;for(let e of u3){let t=J4(e.u-n,e.v-r);t<i&&(i=t,d3=e.id)}};function x3(){d3=null,u3=[],X.clearRect(0,0,620,570),G4(`details`).textContent=``}function S3(e,t,n,r,i,a,o){if(G4(`scope`).hidden)return;let s=265/(o3*1852),c=G4(`scenario`).value===`live`;G4(`credit`).hidden=!c,G4(`legend`).hidden=c||!c3,G4(`forecast`).hidden=c||!c3,X.resetTransform(),X.clearRect(0,0,620,570),X.translate(310,285),X.save(),X.beginPath(),X.arc(0,0,265,0,X4*2),X.clip(),X.fillStyle=ym?`#3d5552`:`#0b2432`,X.fillRect(-265,-265,530,530),X.save(),X.scale(s,s),X.translate(-n,-r),ym&&(X.fillStyle=`#0b2432`,X.fill(ym)),X.fillStyle=`#3d5552`;for(let e of bm)X.fill(e.outline);if(c3&&c&&(y3(),m3&&Date.now()-h3<6e5)){let[e,t]=Zh(i3,n3),[n,r]=Zh(a3,r3);X.globalAlpha=.85,X.drawImage(m3,e,t,n-e,r-t),X.globalAlpha=1}X.restore(),c3&&!c&&((p3!==e||e.time-f3>1.75)&&v3(e,n,r),X.drawImage($4,-265,-265,530,530)),X.save(),X.scale(s,s),X.translate(-n,-r),X.lineWidth=1.8/s,X.strokeStyle=`#a7d3be`;for(let e of fm)X.stroke(e.outline);X.restore();let l=a*.87%(2*X4),u=X.createConicGradient(l,0,0);u.addColorStop(0,`#62efa400`),u.addColorStop(.87,`#62efa400`),u.addColorStop(1,`#62efa432`),X.fillStyle=u,X.fillRect(-265,-265,530,530);function d(e,t,n,r,i,a=1.5){X.strokeStyle=i,X.lineWidth=a,X.beginPath(),X.moveTo(e,t),X.lineTo(n,r),X.stroke()}d(0,0,265*q4(l),265*K4(l),`#9aefcc6b`);for(let e=0;e<8;e++)d(0,0,265*q4(e*X4/4),265*K4(e*X4/4),`#d0ffef40`);for(let e of[265/3,530/3,264])X.beginPath(),X.arc(0,0,e,0,2*X4),X.strokeStyle=`#bcf3f691`,X.stroke();X.textAlign=`center`,X.font=`bold 20px sans-serif`,X.fillStyle=`#ecffff`;for(let[e,t]of[`N`,`E`,`S`,`W`].entries())X.fillText(t,245*K4(e*X4/2),7-245*q4(e*X4/2));if(X.setLineDash([10,8]),d(0,0,266*K4(i*Z4),-266*q4(i*Z4),`#ffd192`,3),X.setLineDash([]),u3=[],l3)for(let e of t.items){let i=(e.x-n)*s,a=(e.z-r)*s;if(J4(i,a)>264)continue;u3.push({...e,u:i,v:a});let o=e.id===d3;e.course!==null&&e.speed>0&&d(i,a,i+K4(e.course*Z4)*29,a-q4(e.course*Z4)*29,`white`,3),X.beginPath(),X.arc(i,a,o?12:8,0,2*X4),X.fillStyle=o?`#fff498`:`#fff`,X.fill(),X.strokeStyle=`#092238`,X.lineWidth=3,X.stroke(),o&&(X.beginPath(),X.arc(i,a,23,0,2*X4),X.strokeStyle=`#ffdd75`,X.stroke()),e.id===t.threat?.id&&(X.beginPath(),X.setLineDash([9,6]),X.arc(i,a,31,0,2*X4),X.strokeStyle=`#ff9d4d`,X.lineWidth=4,X.stroke(),X.setLineDash([]))}X.rotate(i*Z4),X.beginPath(),X.moveTo(0,-17),X.lineTo(-10,12),X.lineTo(0,7),X.lineTo(10,12),X.closePath(),X.fillStyle=`#ff8e3a`,X.fill(),X.strokeStyle=`white`,X.lineWidth=2.5,X.stroke(),X.restore(),X.font=`500 20px Inter Variable`,X.textAlign=`left`,X.fillStyle=`#dafaf7`,c3&&X.fillText(c?`IEM`:s3?`+`+s3+`m`:`WX SIM`,-291,-248),X.fillText(o3+` NM`,211,263);let f=u3.find(e=>e.id===d3),p=f?.timestamp?` · `+Math.floor((Date.now()-f.timestamp)/6e4)+`m old`:``;G4(`details`).textContent=f?f.name+` · `+Y.range(J4(f.u,f.v)/s)+` · BRG `+Yh(Y4(f.u,-f.v)/Z4)+` · COG `+(f.course==null?`—`:Yh(f.course))+` · `+(f.speed==null?`—`:Y.speed(f.speed))+` `+Y.speedUnit+p:l3?t.threat?`Close approach · `+t.threat.text:u3.length?`Tap a white vessel for range and bearing.`:`No vessels in range`:`Vessel overlay off`,G4(`trafficCount`).textContent=l3?u3.length+` in range`:`Hidden`,G4(`wxInfo`).textContent=Yh(e.local?.direction??e.direction)+` local wind · Gust `+Y.speed(e.gust*(e.wind&&e.local?e.local.wind/e.wind:1),0)+` `+Y.speedUnit+` · Vis `+Y.range(e.visibility*1852,1)+` · `+(e.mm/25.4).toFixed(2)+` in/h`,G4(`wxSource`).textContent=c?o+(c3?` · `+(m3&&Date.now()-h3<6e5?`IEM NEXRAD fetched `+new Date(h3).toISOString().slice(11,16)+` UTC`:_3?`Loading NEXRAD…`:`Radar unavailable`):``):`Simulated weather · `+(s3&&c3?`Rain forecast only. Vessels show current positions.`:`North up · Rings `+(o3/3).toFixed(o3<=1?2:0)+` NM`),G4(`shipSource`).textContent=t.mode===`sim`?`Simulated traffic`:(t.mode===`public`?`SubTel Forum · limited fleet. `:`AISHub · `)+(t.message===`AIS`?t.items.length?`Reports under 15 minutes old`:`No recent reports in area`:t.message)+`. No simulated vessels.`}var Z=e=>document.getElementById(e),C3=location.hostname===`nurkkala.github.io`,w3=window.sailingAssets||location.protocol===`file:`?`Offline`:C3?location.pathname.startsWith(`/sailing-sim/preview/`)?`Preview`:`Production`:`Local`,T3=`db9388ab085a5b4e80132567ad9536a1f67ed096`,E3=Z(`buildRevision`);Z(`buildSite`).textContent=w3+` build`,E3.textContent=T3.slice(0,7)+(T3.endsWith(`+`)?`+`:``),E3.title=T3,C3&&!T3.endsWith(`+`)&&(E3.href=`https://github.com/nurkkala/sailing-sim/commit/`+T3),Z(`scene`).getContext(`webgl2`,{antialias:!0,powerPreference:`high-performance`})||(Z(`loading`).textContent=`To sail, open in a browser with WebGL 2 and hardware acceleration enabled.`);var D3=new Kf({canvas:Z(`scene`),antialias:!0,powerPreference:`high-performance`});D3.toneMapping=7,D3.shadowMap.enabled=!0;var O3=1.6;function k3(){C_.aspect=innerWidth/innerHeight,C_.fov=Mb?60/Nb:A6?C_.aspect<.7?78:66:I3===4?C_.aspect<.7?86:68:I3===1?C_.aspect<.7?75:68:C_.aspect<.9?61:49,C_.updateProjectionMatrix(),D3.setPixelRatio(Math.min(O3,devicePixelRatio)),D3.setSize(innerWidth,innerHeight)}window.onresize=k3;var A3=(e,t,n)=>Math.max(t,Math.min(n,e)),j3=e=>(e%360+360)%360,Q,$,M3,N3,P3,F3,I3,L3,R3,z3,B3,V3,H3,U3,W3,G3=Zp===`harriet`,K3=G3&&Jp.get(`view`)===`skyline`,q3=`off`,J3=``,Y3=sm===`sunfish`||sm===`sloop`,X3=0,Z3=0,Q3=Zp===`apostles`&&sm===`cutter`&&[`upwind`,`downwind`].includes(Jp.get(`dock`))?Jp.get(`dock`):null,$3=``,e6;Z(`below`).hidden=sm!==`cutter`,Z(`below`).onclick=()=>{n6.close(),I3===4?Zx():(e6??=t0(S_),I3=4,L3=0,R3=-.18,document.body.classList.remove(`cockpit`),k3())};var t6={},n6=Z(`panel`),r6=0,i6=null,a6=+!!K3,o6=[38,27,22],s6=[0,0,0],c6=[0,0,0],l6=[`ws`,`rf`,`tg`],u6=[`cutter`,`sloop`].includes(sm)?Z1(z2,cm):null,d6=ep(),f6;Z(`kiteRig`).hidden=!u6;function p6(e){d6=ep(e),f6=null,Z(`kiteUp`).checked=d6.up,Z(`kiteTrim`).value=d6.trim,Z(`kiteAngle`).textContent=d6.trim+`°`}Z(`kiteUp`).onchange=()=>{d6.up=Z(`kiteUp`).checked,Z8(!0)},Z(`kiteTrim`).oninput=()=>{d6.trim=+Z(`kiteTrim`).value,Z(`kiteAngle`).textContent=d6.trim+`°`,Z8(!0)};var m6=[0,0,0],h6=[38,27,22],g6=[!0,!0,!0],_6=[1,1,1],v6=0,y6=1,b6=0,x6=X0(sm,K.name,g6,()=>$x(`sailPlan`),()=>n6.close(),()=>{a5=-1/0,Z8(!0)}),S6=U0({vessel:K,small:cm,lakeId:Zp,lights:mm}),C6=vv(),w6,T6=Rv(),E6=Bv(Tp()),D6=Jv(),O6=G?null:w,k6=om?.docks||O6?.docks||null,A6=null,j6={a:0,d:0,w:0,s:0},M6=Zp===`portage`?y0(!cm):null,N6=M6?x0(S_,G):null,P6=M6?M6.banks:O6?.hazards||k6,F6=cm?5:12,I6=(e,t)=>!Xv(P6,F6,e,t),L6=[[0,`In`],[.5,`Hiked`],[1,`Trapeze`]],R6=1,z6=A3(+Jp.get(`warp`)||1,1,20),B6=Jp.get(`ashore`)===`1`,V6=Ey.balanced,H6=`balanced`,U6=0,W6=Oy(),G6=matchMedia(`(prefers-reduced-motion: reduce)`),K6=py(),q6=!1,J6=0,Y6=Ev(G?25:185,G?90:300),X6=dm,Z6=0,Q6=[[-1,`Full astern`],[-.5,`Slow astern`],[0,`Neutral`],[1/3,`Slow ahead`],[2/3,`Half ahead`],[1,`Full ahead`]],$6=2,eb=!1,tb=$6,nb=[87,76,67],rb=new W4,ib=K.drive.length,ab=e=>e.model?e.name+` · `+e.model:e.name;if(document.title=Qp.name+` · `+K.name+` · Sailing Sim`,Z(`lakeTitle`).textContent=Qp.name,Z(`vesselTitle`).textContent=K.name,Z(`pauseName`).textContent=Qp.name+` · `+K.name,Z(`boatName`).textContent=ab(K),G&&(Z(`chartNote`).textContent=Qp.note,Z(`sounder`).title=Qp.note,om||M6)){let e=document.createElement(`a`);e.textContent=`Map sources`,e.href=`https://github.com/nurkkala/sailing-sim/blob/main/CHARTS.md#`+(M6?`portage-lake`:G3?`lake-harriet-shore`:`dowling-lake-shore`),e.target=`_blank`,e.rel=`noopener`,e.style.color=`#9ee9f8`,Z(`chartNote`).append(` `,e,`.`)}if(cm){Z(`steerHelp`).textContent=`Drag the tiller on the boat or on the round dial. Push left to turn the bow right. Release to center. Steering reverses when backing up.`,Z(`dial`).title=`Drag tiller opposite the desired turn`,Z(`dial`).setAttribute(`aria-label`,Z(`dial`).title),Z(`stay`).closest(`.control`).hidden=!0,Z(`jib`).closest(`.control`).hidden=ib<2;for(let e of document.querySelectorAll(`[data-sail]`))e.hidden=+e.dataset.sail>=ib}for(let[e,t]of Object.entries(Kp))Z(`water`).add(new Option(t.name+` · `+t.region,e));for(let[e,t]of Object.entries(qp))Z(`vessel`).add(new Option(ab(t),e));h(Kp);var ob=!1;function sb(){Z(`launch`).disabled=!!Q3||Z(`water`).selectedOptions[0]?.disabled||!1,Z(`boatInfo`).textContent=qp[Z(`vessel`).value].description}Z(`water`).onchange=()=>{ob||(Z(`vessel`).value=Kp[Z(`water`).value].defaultBoat),sb()},Z(`vessel`).onchange=()=>{ob=!0,sb()};for(let e of document.querySelectorAll(`[data-approach]`))e.onclick=()=>{let t=new URL(location.href);t.search=new URLSearchParams({lake:`apostles`,boat:`cutter`,weather:`clear`,dock:e.dataset.approach,backLake:Zp,backBoat:sm}),location.assign(t)};Z(`dockRetry`).onclick=()=>location.reload(),Z(`dockExit`).onclick=()=>{let e=new URL(location.href);e.search=new URLSearchParams({lake:Jp.get(`backLake`)||Zp,boat:Jp.get(`backBoat`)||sm}),location.assign(e)},Q3&&(document.body.classList.add(`docking`),Z(`dockScore`).hidden=!1,Z(`launch`).disabled=!0,Z(`moveBoat`).disabled=Z(`go`).disabled=!0),Z(`launch`).onclick=()=>{let e=new URL(location.href);e.search=new URLSearchParams({lake:Z(`water`).value,boat:Z(`vessel`).value}),Z(`scenario`).value!==`showers`&&e.searchParams.set(`weather`,Z(`scenario`).value),rb.mode!==`sim`&&e.searchParams.set(`traffic`,rb.mode);let t=Z(`water`).value,n=Z(`vessel`).value,r=t===Zp&&n===sm;if(r&&!D8){if(!S8())return}else{let e=Rp(t,n);if(e&&!x8(Rv(e.totals),t,n,e.weather||`Weather unknown`))return}Ip(t,n),Y8=r,e.href===location.href?location.reload():location.assign(e.href)},Z(`direction`).value=hm[a6][4],Z(`strength`).value=Qp.wind;var cb=lv(vm,om?.trees,om?.terrain.verts),lb=mv(cb),ub=!0,db=!0,fb=null,pb=0;Z(`reduced`).checked=matchMedia(`(pointer: coarse), (prefers-reduced-motion: reduce)`).matches;var mb,hb,gb,_b=0,vb=``,yb=0,bb=!1,xb,Sb=!1,Cb=null,wb=null,Tb=new ei,Eb=new Fa({color:0xff5614}),Db=new qa(new cc(.42,18,12),Eb),Ob=new qa(new Bo(.035,.035,1.6),new Fa({color:0xffffff}));Ob.position.y=.8;var kb=new qa(new Ro(.56,.32,.06),Eb);kb.position.set(.26,1.45,0),Tb.add(Db,Ob,kb),Tb.name=`Recovery buoy`,Tb.visible=!1,S_.add(Tb);function Ab(e){wb=e,Tb.visible=!!wb&&!wb.done,Z(`buoyReport`).hidden=Z(`endBuoy`).hidden=!wb,Z(`dropBuoy`).textContent=wb?`Retry pickup · Drop another buoy`:`Drop recovery buoy`}Z(`dropBuoy`).onclick=()=>{let e=S(Q,$,M3);jx(e.x,e.z)?(Ab(e),Ex(e.x,e.z,1)):Z(`dropBuoy`).textContent=`Need 14 m of open water astern · Retry`},Z(`endBuoy`).onclick=()=>Ab(null);function jb(){let e=Math.floor(wb.elapsed/60)+`:`+String(Math.floor(wb.elapsed%60)).padStart(2,`0`);return(wb.done?`Recovered`:wb.range<=5?`Slow down`:`Buoy `+Y.distance(wb.range))+` · `+e+` · Closest `+wb.closest.toFixed(1)+` m`}var Mb=!1,Nb=7,Pb=0,Fb=0,Ib=null,Lb=0,Rb=0,zb=0,Bb=M6?6:G?4:8,Vb=!1,Hb=null,Ub=-1,Wb=-1,Gb=!1,Kb=null,qb=xy(Dp()),Jb=null,Yb=Jf(S_,(e,t)=>jx(e,t)&&zm(e,t)>K.draft,()=>({x:Q,z:$,time:_b}),()=>Wx(!0),()=>n6.close(),()=>mv(cb)),Xb=null,Zb=[],Qb=[],$b,e8=!1,t8=0,n8=null,r8=null,i8=_y(),a8,o8=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,minute:`2-digit`,hour12:!0,timeZone:Zp===`portage`?`America/Detroit`:`America/Chicago`});function s8(e){return o8.format(e)}function c8(){let e=Date.parse((Z(`dateTime`).value||`2026-07-18T15:00`)+`Z`),t=new Intl.DateTimeFormat(`en-US`,{timeZone:Zp===`portage`?`America/Detroit`:`America/Chicago`,hourCycle:`h23`,hour:`2-digit`});return e+(new Date(e+18e6).getUTCHours()-Number(t.format(e+18e6))+24)%24*36e5}function l8(){return Z(`clockMode`).value===`now`?Date.now():gb+_b*1e3}var u8=[[`Calm`,0,0],[`Light air`,1,2],[`Light breeze`,4,5],[`Gentle breeze`,7,9],[`Moderate breeze`,11,13],[`Fresh breeze`,17,19],[`Strong breeze`,22,25],[`Near gale`,28,31],[`Gale`,34,37]],d8=e=>u8.findLastIndex(([,t])=>e>=t);u8.forEach(([e],t)=>Z(`beaufort`).add(new Option(`Force `+t+` · `+e,t))),Z(`beaufort`).onchange=()=>{Z(`strength`).value=u8[Z(`beaufort`).value][2],Z(`strength`).dispatchEvent(new Event(`input`)),Z(`beaufort`).blur()};for(let e of[Z(`scenario`),Z(`wxSetting`)]){for(let[t,n]of Object.entries({...d_,live:`Current weather`}))e.add(new Option(n,t));e.onchange=()=>{p8(e.value),e.blur()}}async function f8(){bb=!0,yb=Date.now();let e=xb=new AbortController;mb.observed||(vb=`Loading Open-Meteo…`);try{let t=await __(Q,$,AbortSignal.any([e.signal,AbortSignal.timeout(14e3)]));if(e.signal.aborted)return;mb=t,Sb=!1,vb=s8(mb.observed)+(M6?` ET`:` CT`)}catch{if(e.signal.aborted)return;Sb=!0,vb=mb.observed?`Last data · `+s8(mb.observed)+(M6?` ET`:` CT`):`Weather unavailable · holding previous conditions`}finally{e.signal.aborted||(bb=!1)}}function p8(e){xb?.abort(),bb=!1,Sb=!1;let t=e===`live`;Z(`wxSetting`).value=Z(`scenario`).value=e,Z(`strength`).disabled=Z(`direction`).disabled=Z(`beaufort`).disabled=t,Z(`wxNote`).textContent=t?`Current estimates from Open-Meteo at your boat. Radar uses IEM NEXRAD. Wind controls are disabled.`:`Base wind varies with gusts, squalls and passing rain.`,t?(a8??=Z(`clockMode`).value,Z(`clockMode`).value=`now`,Z(`dateTime`).disabled=!0,h8(),mb||=new h_(`clear`,Q,$,7,13),f8()):(a8&&(Z(`clockMode`).value=a8,a8=null,Z(`dateTime`).disabled=Z(`clockMode`).value===`now`,h8()),mb=new h_(e,Q,$,+Z(`direction`).value,+Z(`strength`).value))}function m8(e){x3(),Z(`feedRow`).hidden=e!==`hub`,Yb.mode(e),rb.set(e,Z(`feed`).value),rb.update(_b,Yb.fleet)}Z(`traffic`).onchange=()=>{m8(Z(`traffic`).value);let e=new URL(location.href);e.searchParams.set(`traffic`,rb.mode),location.protocol!==`file:`&&history.replaceState(null,``,e),Z8(),Z(`traffic`).blur()},Z(`connect`).onclick=()=>m8(`hub`),Z(`dateTime`).onchange=()=>{gb=c8()-_b*1e3,h8()},Z(`clockMode`).onchange=()=>{a8=null,Z(`dateTime`).disabled=Z(`clockMode`).value===`now`,Z(`dateTime`).onchange()};function h8(){hb=Qh(l8(),Q,$),U8();let e=e=>Yh(e.bearing)+` · `+Math.round(e.alt)+`° alt`;Z(`ephemeris`).textContent=`Sun `+e(hb.sun)+`  /  Moon `+e(hb.moon)+` · `+Math.round(100*hb.phase)+`% lit`}function g8(e){Mb=e,document.body.classList.toggle(`sighting`,e),Z(`optics`).hidden=!e,z2.visible=!e,e&&(Pb=A6?A6.a:M3,Fb=0,b3(!1)),k3()}Z(`binoculars`).onclick=()=>g8(!0),Z(`exitSight`).onclick=()=>g8(!1),Z(`magnify`).onclick=()=>{Nb=Nb===7?12:Nb===12?3:7,Z(`magnify`).textContent=Nb+`×`,k3()},Z(`fix`).onclick=()=>{Ib={x:Q,z:$,az:Pb,brg:Jh(Pb+hb.gridAngle)},Z(`marked`).textContent=`Marked `+Yh(Ib.brg)+` T on chart`};for(let e of[`sun`,`moon`])Z(e+`Sight`).onclick=()=>{Pb=hb[e].bearing-hb.gridAngle,Fb=hb[e].alt};function _8(){let e=l8(),t=Z(`scenario`).value===`live`;if(t&&!bb&&(Date.now()-yb>(Sb?6e4:6e5)||!Sb&&Date.now()-yb>6e4&&Math.hypot(mb.x-Q,mb.z-$)>4e3)&&f8(),Z(`temp`).textContent=Y.temperature(mb.temperature-(mb.observed?0:5*(1-hb.day))),Z(`rh`).textContent=Math.round(mb.humidity)+`% RH`,Z(`pressure`).textContent=Y.pressure(mb.pressure),Z(`clock`).textContent=s8(e),Z(`condition`).textContent=(t?Sb?`Offline · `:mb.observed?`Current · `:`Loading · `:``)+mb.condition+(rb.mode===`sim`?``:` · `+rb.message),Mb){Z(`bearing`).textContent=Yh(Pb+hb.gridAngle)+` T`;for(let e of[`sun`,`moon`]){let t=hb[e];Z(e+`Sight`).textContent=(e===`sun`?`Sun `:`Moon `)+Yh(t.bearing)+` / `+Math.round(t.alt)+`°`,Z(e+`Sight`).disabled=t.alt<0}Z(`skyTime`).textContent=s8(e)+(M6?` ET`:` CT`)+` · Moon `+Math.round(100*hb.phase)+`% lit · Drag to scan`}Cb||S3(mb,rb,Q,$,M3,F3,vb)}function v8(){return M6?-.11:sm===`sunfish`?H3<0?-1.38:1.38:!om||a6!==0?.535:G3?2.06:1.74}var y8=()=>Z(`scenario`).selectedOptions[0]?.textContent||`Weather`;function b8(e){return Ep(e)?(E6=e,!0):(alert(`Could not update the captain’s log. Check browser storage and try again.`),!1)}function x8(e,t,n,r){return!e.worth||b8([zv(e.totals,{lake:Kp[t].name,boat:qp[n].name,weather:r,logged:Date.now()}),...E6.slice(0,199)])}function S8(){return x8(T6,Zp,sm,y8())?(T6.reset(),!0):!1}function C8(){w6=p(),px(`off`),X3=Z3=0,Z(`rightBoat`).hidden=!0,Z(`moveBoat`).disabled=!1,Cb&&Hx(!1),Ab(null),Yb.reset(),Xb=null,p6(),K8=``,q8=0,K6.clear(),(D6.active||D6.finished)&&m5(),fb=null,pb=0,ub=db=!0,A6&&(A6=null,document.body.classList.remove(`ashore`)),X8=!1,S6.reset(),C6.reset();let[,e,t,n]=hm[a6];if(Q=e,$=t,M3=n,Q3){let e=xe(Q3);Q=e.x,$=e.z,M3=e.heading,Z(`direction`).value=e.direction,Z(`strength`).value=9,Z(`scenario`).value=`clear`,Z(`clockMode`).value=`sim`,Z(`auto`).checked=!0,Z(`rate`).value=`1`}M6?.step(Q,$,0,!0),Rb=zb=Lb=0,gb=c8(),_b=0,Qb=[[Q,$]],Zb=[],Ib=null,Z(`marked`).textContent=``,n8=r8=null,i8(Q,$,0,!0),p8(Z(`scenario`).value),h8(),rb.update(_b,Yb.fleet),F3=B3=r6=0,i6=null,N3=cm?3.2:6.3,P3=10,V3=+Z(`strength`).value,H3=j3(+Z(`direction`).value-M3+180)-180,I3=0,L3=v8(),R3=sm===`sunfish`?.32:.256,z3=K.zoom,U3=``,W3=zm(Q,$),document.body.classList.remove(`cockpit`),k3(),o6.splice(0,3,38,27,22);for(let e=0;e<ib;e++)s6[e]=-Math.sign(H3)*o6[e];g6.fill(!0),_6.fill(1),w8(!1),v6=b6=0,y6=1,x6.restore()}function w8(e,t=$6){if(!(e&&(fb||Z3||Q3))){eb=e,tb=e?A3(t,0,Q6.length-1):$6,Z(`motor`).setAttribute(`aria-pressed`,e),Z(`motor`).title=(e?`Stop`:`Start`)+` the motor`,Z(`engine`).hidden=!e,document.body.classList.toggle(`motoring`,e),Z(`throttle`).textContent=Q6[tb][1],Z(`engine`).classList.toggle(`astern`,tb<$6);for(let e of document.querySelectorAll(`[data-throttle]`))e.disabled=tb===(+e.dataset.throttle<0?0:Q6.length-1)}}Z(`motor`).onclick=()=>w8(!eb);for(let e of document.querySelectorAll(`[data-throttle]`))e.onclick=()=>w8(!0,tb+ +e.dataset.throttle);function T8(e,t){Z3||e>=ib||(g6[e]=t,x6.sync(),a5=-1/0,Z8(!0))}for(let e of document.querySelectorAll(`.hoist`)){let t=+e.dataset.hoist;x6.bind(e,t),e.onclick=()=>T8(t,!g6[t]),e.onkeydown=t=>{(t.key===`Enter`||t.key===` `)&&(t.preventDefault(),t.stopPropagation(),e.click())}}var E8=wp(),D8=[`shore`,`skyline`].includes(Jp.get(`view`)),O8={...E8.wind},k8=g(E8.gauges,()=>Z8());Z(`capsizeRow`).hidden=!Y3,Z(`capsize`).checked=!!E8.capsize,Z(`capsize`).onchange=()=>Z8(),Zp in O8&&(Z(`strength`).value=O8[Zp]);var A8=(e,t)=>Array.from(e.options).some(e=>e.value===t);for(let[e,t]of[[`rate`,`rate`],[`weather`,`scenario`],[`clock`,`clockMode`],[`palette`,`palette`],[`graphics`,`graphics`]])A8(Z(t),E8[e])||delete E8[e];`auto`in E8&&(Z(`auto`).checked=E8.auto),E8.rate&&(Z(`rate`).value=G&&+E8.rate>5?`5`:E8.rate),E8.weather&&(Z(`scenario`).value=E8.weather),E8.palette&&(Z(`palette`).value=E8.palette),Z(`heelAlert`).checked=!!E8.heelAlert,Z(`heelAlert`).onchange=()=>Z8(),E8.lens===!0&&(Z(`lensDrops`).checked=!0),E8.graphics&&(Z(`graphics`).value=E8.graphics);var j8=!!E8.slow;function M8(e){H6=e,V6=Ey[e],O3=V6.ratio,k3(),a1(V6.mirror),U_(V6.shadow),i1(e===`low`?0:e===`high`?2:1),S_.traverse(e=>{let t=e.userData.forest;t&&e.geometry.setDrawRange(0,V6.trees<1?t.half:t.all)}),W6.reset()}var N8=()=>Z(`graphics`).value===`auto`?j8?`low`:`balanced`:Z(`graphics`).value;function P8(){let e=Z(`graphics`).value===`auto`;Z(`frameNote`).textContent=(e?`Now `+Ey[H6].label+(j8?`, lowered to keep sailing smooth`:``)+`. `:``)+(U6?`About `+Math.round(U6)+` ms a frame, `+Math.round(1e3/U6)+` a second.`:``)}Z(`graphics`).onchange=()=>{Z(`graphics`).value!==`auto`&&(j8=!1),M8(N8()),P8(),Z8()};var F8=Z(`haptics`);F8.parentElement.hidden=typeof navigator.vibrate!=`function`,F8.checked=!!E8.haptics,F8.onchange=()=>{w6=p(),Z8()},E8.cues&&(Z(`cues`).checked=!0);var I8=()=>document.body.classList.toggle(`cues`,Z(`cues`).checked);I8(),Z(`cues`).onchange=()=>{I8(),Z8()},E8.text&&(Z(`textSize`).value=E8.text);var L8=()=>document.body.style.setProperty(`--text`,Z(`textSize`).value);L8(),Z(`textSize`).onchange=()=>{L8(),Z8(),Wx(!0)},Z(`lensDrops`).onchange=()=>Z8(),E8.alarm&&Zp in E8.alarm&&(X6=E8.alarm[Zp]);var R8=T0(E8.units),z8={...E8.alarm};k0(R8);function B8(){let e=Y.depth(K.draft)+` `+Y.depthUnit;Z(`alarmNote`).textContent=X6?`Draft `+e+` · Sounds with `+Y.depth(Math.max(0,X6*.3048-K.draft))+` `+Y.depthUnit+` under the keel. Tap the depth readout to silence it.`:`Draft `+e+` · No warning before grounding.`}function V8(){k0(R8);let e=[[0,`Off`],...Y.alarms().map(([e,t])=>[Math.round(e/.3048*100)/100,t])];Z(`alarmDepth`).replaceChildren(...e.map(([e,t])=>new Option(t,e))),X6&&=e.slice(1).reduce((e,t)=>b_(t[0]-X6)<b_(e[0]-X6)?t:e)[0],Z(`alarmDepth`).value=X6,B8();for(let e of[`speedUnit`,`windUnit`])Z(e).textContent=Y.speedUnit;Z(`depthUnit`).textContent=Y.depthUnit,document.querySelector(`.readouts`).classList.toggle(`long`,Y.speedUnit.length>2),Z(`guideSlow`).textContent=H8(),Z(`guideDepth`).textContent=Y.depthUnit===`ft`?`feet`:`metres`}var H8=()=>Y.speed(1,Y.speedUnit===`kn`?0:1)+` `+Y.speedUnit;for(let[e,t]of[[`depth`,`unitDepth`],[`distance`,`unitDistance`],[`temperature`,`unitTemperature`],[`pressure`,`unitPressure`]]){for(let[n,r]of C0[e])Z(t).add(new Option(r,n));Z(t).value=R8[e],Z(t).onchange=()=>{R8[e]=Z(t).value,V8(),Zp in z8&&(z8[Zp]=X6),C6.reset(),Z8(),qx()}}V8(),Z(`alarmDepth`).onchange=()=>{X6=z8[Zp]=+Z(`alarmDepth`).value,C6.reset(),B8(),Z8()},Z(`chartSilence`).onclick=Z(`sounder`).onclick=()=>C6.acknowledge(),Z(`sounder`).onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),C6.acknowledge())},E8.glow&&(Z(`glow`).value=E8.glow);function U8(){let e=Z(`palette`).value,t=e===`night`||e===`auto`&&hb.day<.1;document.body.classList.contains(`night`)!==t&&document.body.classList.toggle(`night`,t);let n=Z(`glow`).value;U8.glow!==n&&(U8.glow=n,document.body.style.setProperty(`--glow`,n/100),Z(`glowRow`).firstElementChild.textContent=n+`%`)}for(let[e,t]of[[`palette`,`change`],[`glow`,`input`]])Z(e).addEventListener(t,()=>{U8(),Z8()});E8.clock&&(Z(`clockMode`).value=E8.clock,Z(`dateTime`).disabled=E8.clock===`now`),Array.from(Z(`scenario`).options).some(e=>e.value===Jp.get(`weather`))&&(Z(`scenario`).value=Jp.get(`weather`));var W8={auto:Z(`auto`).checked,rate:Z(`rate`).value,weather:Z(`scenario`).value,clock:Z(`clockMode`).value,palette:Z(`palette`).value,glow:+Z(`glow`).value,graphics:Z(`graphics`).value},G8=!1,K8=``,q8=0,J8=0,Y8=!1,X8=!1;function Z8(e=!1){if(Q3)return;let t={auto:Z(`auto`).checked,rate:Z(`rate`).value,weather:Z(`scenario`).value,clock:a8||Z(`clockMode`).value,palette:Z(`palette`).value,glow:+Z(`glow`).value,graphics:Z(`graphics`).value},n={};Object.keys(C0).some(e=>R8[e]!==C0[e][0][0])&&(n.units={...R8});for(let e in t){let r=t[e]===W8[e]?E8[e]:t[e];r!==void 0&&(n[e]=r)}Object.keys(z8).length&&(n.alarm=z8);let r=k8.choice();r&&(n.gauges=r),Z(`capsize`).checked&&(n.capsize=!0),q6&&(n.lesson=!0),rb.mode!==`sim`&&(n.traffic=rb.mode),Z(`cues`).checked&&(n.cues=!0),F8.checked&&(n.haptics=!0),j8&&(n.slow=!0),Object.keys(O8).length&&(n.wind=O8),Z(`heelAlert`).checked&&(n.heelAlert=!0),Z(`lensDrops`).checked&&(n.lens=!0),Z(`textSize`).value!==`1`&&(n.text=+Z(`textSize`).value);let i=kp(n);if(D8||Y8||e!==!0&&_b<5&&!Zb.length&&!Ib&&!X8&&!fb)return;let a=Fp(Zp,sm,{capsized:Z3,circuit:Xb,kite:u6?d6:void 0,weather:y8(),reef:x6.level,jibArea:x6.jib,x:Q,z:$,a:M3,speed:N3,simTime:_b,epoch:gb,locationId:a6,trims:o6,waypoints:Zb,track:Qb,totals:T6.totals,fix:Ib,leg:n8,raised:g6,motor:eb,mooring:fb,strength:+Z(`strength`).value,direction:+Z(`direction`).value,throttle:Q6[tb][0]});i&&a||G8||ex(`Could not save progress · Check browser storage`),G8=!i||!a}function Q8(e){if(e){if(!hm[e.locationId]||!Cm(e.x,e.z)||wm(e.x,e.z)||zm(e.x,e.z)===null)Ip(Zp,sm);else{u6&&p6(e.kite),a6=e.locationId,G||(Xb=e.circuit),Z(`direction`).value=e.direction??hm[a6][4],Z(`strength`).value=O8[Zp]??e.strength??Qp.wind,{x:Q,z:$,a:M3,speed:N3,simTime:_b,epoch:gb,track:Qb,fix:Ib}=e,T6=Rv(e.totals),Zb=e.waypoints.filter(([e,t])=>Cm(e,t)&&!wm(e,t)),n8=Zb.length===e.waypoints.length?e.leg:null,i8(Q,$,_b,!0);for(let t=0;t<3;t++)o6[t]=A3(e.trims[t],4,nb[t]),g6[t]=e.raised[t],_6[t]=+g6[t];if(x6.restore(e),v6=x6.level,y6=x6.jib,e.mooring){let t=e.mooring;(t.dock?hv(k6,Q,$,M3,cm)?.alongside:Cm(t.x,t.z)&&!wm(t.x,t.z)&&Math.hypot(t.x-Q,t.z-$)<=t.radius+.01)&&(fb=t)}w8(e.motor,Q6.reduce((t,[n],r)=>b_(n-e.throttle)<b_(Q6[t][0]-e.throttle)?r:t,$6)),H3=j3(+Z(`direction`).value-M3+180)-180;for(let e=0;e<ib;e++)s6[e]=-Math.sign(H3)*o6[e]*_6[e];W3=zm(Q,$),L3=v8(),M6?.step(Q,$,0,!0),Ib&&(Z(`marked`).textContent=`Marked `+Yh(Ib.brg)+` T on chart`),p8(Z(`scenario`).value),h8(),rb.update(_b,Yb.fleet),Y3&&e.capsized&&!fb?(dx(e.capsized),P3=85*Z3):K8=`Resumed your last sail`}}}var $8=0;function ex(e){K8=e,q8=0}function tx(e){let t=!Z(`status`).classList.contains(`alert`)&&(U3===``||K8.startsWith(`Resumed`));if(!t&&K8.startsWith(`Resumed`)&&(K8=``),K8&&(q8||t)){q8||(q8=e+4e3,$8=0);let n=e<q8||$8<12;n&&t?(Z(`status`).textContent=K8,$8++):n||(K8=``,q8=0)}e-J8>4e3&&(J8=e,Z8())}addEventListener(`pagehide`,Z8),addEventListener(`pageshow`,()=>Y8=!1),document.addEventListener(`visibilitychange`,()=>{document.hidden&&Z8()}),n6.addEventListener(`close`,Z8);var nx=Jp.get(`traffic`)??E8.traffic;[`hub`,`public`].includes(nx)&&(Z(`traffic`).value=nx,m8(Z(`traffic`).value)),D4(z2,11.6*K.size,15.6*K.size),C8(),M8(N8()),!Q3&&!D8&&Q8(Rp(Zp,sm)),(om||M6)&&Jp.get(`view`)===`shore`&&Xx(),K3&&rx();function rx(){n6.open&&n6.close(),Mb||g8(!0),Pb=Jh(Math.atan2(eg[0]-Q,$-eg[1])/x_),Fb=1.3}Z(`skylineView`).hidden=Z(`skylineSight`).hidden=!G3,Z(`skylineView`).onclick=Z(`skylineSight`).onclick=rx;var ix=e=>+!!t6[e];function ax(){let e=L(Q,$,M3,N3);return Math.round(e.angle)+`° off · `+e.knots.toFixed(1)+` kn`}function ox(){if(Q3){let e=L(Q,$,M3,N3);return{title:`Tie up`,dock:!0,ok:!$3&&e.ready,hint:$3||ax()}}let e=hv(k6,Q,$,M3,cm),t=b_(N3)<=1;if(fb)return{title:fb.dock?`Cast off`:`Weigh anchor`,hint:fb.dock?`Secured alongside`:(U3===`Anchor dragging`?`Dragging · `:``)+fb.rode+` m of rode`,ok:!0};if(e)return{title:`Tie up`,dock:!0,ok:t&&e.alongside&&F3>=pb,hint:F3<pb?`Hard contact · Wait for boat to settle`:t?e.alongside?`Ready alongside`:`Align alongside the pier`:`Slow to `+H8()};let n=t&&W3!==null&&W3>K.draft&&I6(Q,$);return{title:`Drop anchor`,ok:n,hint:t?n?gv(Q,$,W3,cm).rode+` m of rode`:`Find deeper water clear of docks`:`Slow to `+H8()+` to anchor`}}function sx(e){if(e){if(!B6)return;let e=O6&&fb?.dock&&hg(O6,Q,$);if(!e)return;A6=e}else A6=null;for(let e of`adws`)j6[e]=0;document.body.classList.toggle(`ashore`,!!A6),Mb?g8(!1):k3()}function cx(){let e=ox();!e.ok||A6||Z3||(Q3&&($3=`Secured · `+L(Q,$,M3,N3).score+`/100 · `+ax()),fb?fb=null:(px(`off`),fb=e.dock?{dock:!0}:gv(Q,$,W3,cm),w8(!1),N3=B3=r6=0,i6=null),U3=``,K8=``,Z8(!0),n6.open&&Wx(!0))}Z(`secure`).onclick=Z(`quickSecure`).onclick=cx,Z(`quickAshore`).onclick=()=>sx(!A6);function lx(e){if(N3=B3=r6=0,fb.dock){U3=`Secured alongside`;return}let t=_v(fb,{x:Q,z:$,a:M3},e,V3,mb.local.direction,cm),n=zm(t.x,t.z),r=!Cm(t.x,t.z)||n===null||n<K.draft||Sm(t.x,t.z)<(cm?4:10)||Xv(M6?.lines||P6,F6,Q,$,t.x,t.z);r||(Q=t.x,$=t.z,M3=t.a,W3=n,fb=t.anchor),U3=r?`Swing obstructed · Weigh anchor`:t.dragging?`Anchor dragging`:`At anchor · `+fb.rode+` m rode`}function ux(e,t){let n=w6(M3,H3,!fb&&!eb&&g6[0]&&V3>0,N3,e,U3.startsWith(`Aground`));if(n===`tack`&&ex(`Tack complete`),n&&t)try{navigator.vibrate(n===`tack`?45:150)}catch{}}function dx(e){px(`off`),Z3=e,N3=B3=r6=X3=0,w8(!1),Z(`rightBoat`).hidden=!1,Z(`moveBoat`).disabled=!0,U3=`Capsized`,K8=``}Z(`rightBoat`).onclick=()=>{Z3=P3=b6=0,U3=``,Z(`rightBoat`).hidden=!0,Z(`moveBoat`).disabled=!1,Z(`auto`).checked=!1;for(let e=0;e<ib;e++)o6[e]=nb[e],s6[e]=-Math.sign(H3)*o6[e]*_6[e];y5(),Z8(!0),ex(`Upright · Sheets eased · Trim in to sail`)};function fx(){return{capsize:Y3&&Z(`capsize`).checked,auto:Z(`auto`).checked,rate:+Z(`rate`).value,live:Z(`scenario`).value===`live`,direction:+Z(`direction`).value,strength:+Z(`strength`).value,heelAlert:Z(`heelAlert`).checked,haptics:F8.checked&&!F8.parentElement.hidden&&!document.hidden}}function px(e){q3=Z(`pilot`).value=e,Z(`pilotRow`).hidden=e!==`heading`,J3=``,Z(`course`).classList.toggle(`piloting`,e!==`off`)}Z(`pilot`).onchange=()=>{Z(`pilot`).value===`heading`&&(Z(`pilotHeading`).value=j3(Math.round(M3))),px(Z(`pilot`).value)},Z(`pilotHeading`).onchange=()=>{Z(`pilotHeading`).value=j3(Math.round(Z(`pilotHeading`).valueAsNumber||0))};function mx(e,t){if(A6&&=gg(A6,{ahead:j6.w-j6.s,turn:j6.d-j6.a},e,Fg),F3+=e,Z3){P3+=(85*Z3-P3)*e*3,_b+=e,(!t.live||mb.observed)&&mb.advance(e,Q,$,t.direction,t.strength),mb.local=lb(e,Q,$,mb.wind,mb.direction,db),db=!1,V3=mb.local.wind,H3=j3(mb.local.direction-M3+180)-180;return}let n={kite:u6?d6:null,rudder:i6?i6.value:ix(`d`)-ix(`a`),manual:l6.map(([e,t])=>ix(t)-ix(e)),auto:t.auto,rate:t.rate,reef:x6.level,jibArea:x6.jib,raised:g6,engine:eb,throttle:Q6[tb][0],crew:L6[R6][0]},r={boat:{drive:K.drive,draft:K.draft,limit:K.limit,motor:K.motor,small:cm,maxTrim:nb,balance:!!x6.max,cat:K.cat},wind:V3,direction:mb.direction,inland:G,feetWarning:X6||dm,gap:Sm,sound:zm,inBounds:Cm,docks:P6,open:!!O6};if(q3!==`off`){let e=v(q3,{x:Q,z:$,a:M3,turn:B3,speed:N3,heading:+Z(`pilotHeading`).value,mark:Zb[0],manual:i6||t6.a||t6.d,blocked:fb||A6||U3.startsWith(`Aground`),wind:V3,direction:mb.local?.direction??mb.direction,motor:eb,close:K.cat?.close});if(e.mode===`off`)px(`off`);else{n.rudder=e.rudder;let t=q3===`route`?`WP `+Zb[0][2]+` · `:``;J3=`Pilot · `+(e.warning||t+j3(Math.round(e.target))+`° T`)}}let i=oy({kite:f6,x:Q,z:$,a:M3,speed:N3,heel:P3,turn:B3,rudder:r6,depth:W3,trims:o6,angles:s6,loose:c6,power:m6,ideal:h6,hoist:_6,reef:v6,jibArea:y6,notice:U3,relative:H3},n,r,e);_b+=e*i.rate,(!t.live||mb.observed)&&mb.advance(e*i.rate,Q,$,t.direction,t.strength),mb.local=lb(e*i.rate,Q,$,mb.wind,mb.direction,db),db=!1,V3=r.wind=mb.local.wind,r.direction=mb.local.direction,M6&&(M6.step(Q,$,e*i.rate),r.bridge=M6.lines);let a=b_(N3);if(i=sy(i,n,r,e),f6=i.kite,n.auto&&!i.auto&&(t.auto=!1),fb)lx(e*i.rate),T6.jump();else{Q3&&!$3&&/^(Dock|Aground)/.test(i.notice)&&($3=`Contact · 0/100 · `+ax()),i.notice.startsWith(`Dock`)&&a>1&&(pb=F3+4);let t=Xb&&Qf(Xb,Q,$,i.x,i.z,e*i.rate);Q=i.x,$=i.z,M3=i.a,N3=i.speed,B3=i.turn,r6=i.rudder,W3=i.depth,U3=i.notice,q3!==`off`&&/^(Aground|Dock|Hard contact|Bridge|Chart limit)/.test(U3)&&px(`off`),!X6&&U3.startsWith(`Shoal water`)&&(U3=``),F3<pb&&(U3=`Hard contact · Dock`),T6.step(e*i.rate,Q,$,N3,V3,l8()),t&&Z8(!0)}wb&&!wb.done&&C(wb,{x:Q,z:$,speed:N3,wind:V3,direction:r.direction},e*i.rate,jx),Yb.step(Q,$,_b,e*i.rate,mb),v6=i.reef,y6=i.jibArea,P3=i.heel,H3=i.relative,ux(i.power[0],t.haptics),X3=y(X3,P3,e,t.capsize&&!fb&&!eb&&!D6.active&&N3>0),b(X3)&&(dx(Math.sign(X3)),Z8(!0)),!x6.max||!t.heelAlert||fb||eb||!g6[0]||x6.level>=x6.max||b_(P3)<17?b6=0:b_(P3)>20?b6+=e:b6<3&&(b6=0);for(let e=0;e<3;e++)o6[e]=i.trims[e],s6[e]=i.angles[e],c6[e]=i.loose[e],m6[e]=i.power[e],h6[e]=i.ideal[e],_6[e]=i.hoist[e]}function hx(){wb&&(Tb.visible=!wb.done,Tb.position.set(wb.x,.16+.12*q(F3*2.4),wb.z),Tb.rotation.z=.12*q(F3*1.7)),h8(),M6&&N6(M6.height,cm);let e=o1(F3,Q,$,M3*x_,mb.local.waveFrom,mb.local.waves,mb.local.waveLength,pv(mb.local.waveLength,11.6*K.size)),t=ry(H3,V3,N3),n=K.drive.map((e,n)=>[t.angle,o6[n]-h6[n],m6[n],t.speed]),r=I3===4&&!A6&&!Mb,i=X1(mb,hb,F3,Q,$,l8(),r);for(let e of gx)e.color.setScalar(i);D3.toneMappingExposure=(1+4.4*hb.day*(1-hb.day))*(1+.4*mb.dark)*(1+1.8*(1-hb.day)**4),Y1(D3);let a=C4(hb.day,mb.visibility);O6&&Rg(a),z4(rb.update(_b,Yb.fleet),Q,$,F3,a,C_.position),u6?.(F3,f6,t),S6.frame({wx:mb,t:F3,speed:N3,loose:f6?[...c6,f6.loose]:c6,x:Q,z:$,a:M3,wind:V3,heel:P3,wave:e,hoist:_6,trims:o6,motor:eb,throttle:Q6[tb][0],paused:n6.open});let o=G6.matches?.2:1;e.roll*=o,e.pitch*=o;let s=M3*x_,c=I3===3?-L3:s-L3,l=P3*x_+e.roll;if(z2.position.set(Q,e.y+(K.cat?zy*b_(q(P3*x_)):0),$),z2.rotation.set(e.pitch,-s,l,`YXZ`),S1(Q,$),B2(F3,s6.map(e=>e*x_),c6,r6,s,_6,n,v6,y6),A6&&(fb?.dock?U3=vg(O6,Pg.buildings,A6)||`Ashore in Bayfield`:sx(!1)),z2.visible=!r&&!Mb,e6&&(e6.room.visible=r),r)e6.view(z2,C_,L3,R3),e6.paint(performance.now(),Cb?null:Z(`mini`),[[`HEADING`,Yh(M3)],[`SPEED`,Y.speed(b_(N3))+` `+Y.speedUnit],[`DEPTH`,W3===null?`—`:Y.depth(W3)+` `+Y.depthUnit]]);else if(A6)C_.position.set(A6.x,A6.y+fg,A6.z),C_.rotation.set(Mb?Fb*x_:-A6.pitch,-(Mb?Pb:A6.a)*x_,0,`YXZ`);else if(Mb)C_.position.set(Q,(cm?1.38:3.35)+z2.position.y,$),C_.rotation.set(Fb*x_,-Pb*x_,0,`YXZ`);else if(I3===1)C_.position.copy(z2.localToWorld(new H(...K.eye))),C_.quaternion.copy(z2.quaternion),C_.rotateY(L3),C_.rotateX(R3);else{C_.position.set(Q-q(c)*z3*v_(R3),z3*q(R3)+.13*K.size*q(F3*.8)*o,$+v_(c)*z3*v_(R3));let e=I3>=2||sm===`sunfish`?0:1.35*K.size;C_.lookAt(Q-e*v_(c),I3>=2?K.size:K.focus,$-e*q(c)),I3===3&&C_.rotateX(Math.min(.138,R3*.55))}if(z2.userData.lit=O4(z2,a,fb?.dock?`alongside`:fb?`anchor`:eb&&Q6[tb][0]?`power`:`sail`,M3,C_.position),z2.userData.ports&&z2.userData.glow!==a){z2.userData.glow=a;for(let e of z2.userData.ports)e.emissive.setHex(a?0xffb766:0)}s1(F3,Q,$,s,N3,Z(`reduced`).checked||V6.few,ub),ub=!1,O1(F3);for(let e of _x)e.visible&&e.geometry.computeVertexNormals();D3.render(S_,C_),qx(),Mv(Cb?null:Yb.course?Yb.flag():Zb[0],C_,!!Yb.course)}ap(z2);var gx=new Set,_x=[];z2.traverse(e=>{e.material?.userData.sail&&_x.push(e)}),z2.traverse(e=>{e.material?.isMeshBasicMaterial&&e.material.map&&gx.add(e.material)});var vx=0;function yx(e){let t=(e-vx)/1e3,n=Math.min(.32,t)*z6;vx=e,!n6.open&&t>0&&t<1&&(U6=U6?U6+(t*1e3-U6)*.05:t*1e3,Z(`graphics`).value===`auto`&&Dy[H6]&&W6.add(t)&&(M8(Dy[H6]),H6===`low`&&(j8=!0,Z8()),ex(`Graphics lowered to keep sailing smooth · Change in Settings`)));let r=Jx();if(!n6.open||r){let e=fx();for(n<=0&&!mb.local&&mx(0,e);n>0;){let t=Math.min(n,.032);mx(t,e),n-=t}e.auto||(Z(`auto`).checked=!1),r?(h8(),rb.update(_b,Yb.fleet),Cx(),Yx(),_8(),Wx(!0)):hx()}tx(e),requestAnimationFrame(yx)}function bx(e,t){Z(e).innerHTML=`<i data-lucide="`+t+`"></i>`,_4({icons:{VolumeX:p4,Volume2:f4,Camera:e4,Settings:u4,Pause:s4,Maximize2:o4,Sailboat:l4,Gauge:a4,Wind:h4,Waves:m4,X:g4,Radar:c4,ChevronDown:t4,Binoculars:$2,Thermometer:d4,Droplets:r4,Clock:n4,Fan:i4}})}for(let[e,t]of Object.entries({sound:`volume-x`,motor:`fan`,camera:`camera`,settings:`settings`,pause:`pause`,expand:`maximize-2`}))bx(e,t);qc.onLoad=()=>{Z(`loading`)?.remove(),vx=performance.now(),requestAnimationFrame(yx)};function xx(){if(!Zb.length)return`Tap open water to add a waypoint`;let[e,t]=Zb[0],n=Math.hypot(Q-e,$-t)/1852,r=Yh(Math.atan2(e-Q,$-t)/x_+hb.gridAngle),i=r8?r8.vmg:N3,a=i>.25?s8(l8()+n/i*36e5):`—`;return`WP `+Zb[0][2]+` · `+r+` T · `+Y.range(n*1852)+` · ETA `+a+(r8?`
`+Sx():``)}function Sx(){let e=b_(r8.xte),t=r8.xte>0?` Stbd`:` Port`;return(e<(G?1:5)?`On track`:`XTE `+Y.distance(e)+t)+` · VMG `+Y.speed(r8.vmg)+` `+Y.speedUnit}function Cx(){let[e,t]=Qb.at(-1);Math.hypot(e-Q,t-$)>15&&(Qb.push([Q,$]),Qb.length>6e3&&Qb.shift()),!Z3&&!Yb.course&&Zb.length&&Math.hypot(Zb[0][0]-Q,Zb[0][1]-$)<(G?12:40)&&(n8=Zb.shift().slice(0,2),Wb>=0&&Ix(Wb-1));let n=i8(Q,$,_b),r=fb?.dock?null:Y6({x:Q,z:$,velocity:n},rb.items,rb.mode);rb.threat=r&&{...r,text:Dv(r,G?Y.distance:Y.range)},!Zb.length&&q3===`route`&&px(`off`),Zb.length?(n8||=[Q,$],r8=gy(n8,Zb[0],[Q,$],n)):n8=r8=null,Z(`navLeg`).hidden=!!Cb||!Yb.course&&!Xb&&!Zb.length,Z(`navLeg`).textContent=Yb.course?Yb.label:Xb?Ux():xx()}Z(`underway`).onclick=()=>{e8=!e8,Z(`underway`).textContent=e8?`Pause sailing`:`Sail with chart open`,Z(`underway`).setAttribute(`aria-pressed`,e8),Qx(),Yx(),Wx(!0)},Z(`undo`).onclick=()=>{t8=0,Ix(-1),Zb.pop(),Cx(),Wx(!0)},Z(`skip`).onclick=()=>{t8=0,Ix(-1),Zb.shift(),n8=null,Cx(),Wx(!0)},Z(`clearTrack`).onclick=()=>{Qb=[[Q,$]],Wx(!0)},Z(`clearFix`).onclick=()=>{Ib=null,Z(`marked`).textContent=``,Wx(!0)},Z(`resetRoute`).onclick=()=>{t8=0,Ix(-1),Zb=[],Cx(),Wx(!0)},Z(`center`).onclick=()=>{Lb=Math.max(2,Lb),Rb=zb=0,Wx(!0)};var wx=Z(`chart`);function Tx(e,t,n){Lb=n;let r=!G&&n===1;Rb=e-(Cb?G?0:850:r?A3(Q,-15e3,17e3):Q),zb=t-(Cb?G?0:20550:r?A3($,8900,31800):$),Wx(!0)}Z(`nextMark`).onclick=()=>{let e=Yb.course?Yb.flag():Zb[0];e&&Ex(e[0],e[1],0)};function Ex(e,t,n){n6.open&&n6.close();let r=Math.atan2(e-Q,$-t);Mb?(Pb=Jh(r/x_),Fb=Math.atan2(n,Math.hypot(e-Q,t-$))/x_):(L3=(I3===3?0:M3*x_)-r,R3=I3===1?.02:I3===3?.7:.21)}function Dx(e){if(Z3&&e||(e&&(Ix(-1),Jb&&Fx(null),Z(`routeBook`).hidden=!0),Vb=e,Hb=null,Ub=-1,Z(`moveControls`).hidden=!e,Z(`restartTools`).hidden=Z(`underway`).parentElement.hidden=e,Z(`shoreView`).hidden=e||!om&&!M6,Z(`skylineView`).hidden=e||Zp!==`harriet`,Z(`moveBoat`).hidden=Z(`routeTools`).hidden=e,Z(`routeStatus`).hidden=Z(`leg`).hidden=e,!e))return;kx(!1),e8&&Z(`underway`).click();let t=Z(`moveTarget`);t.replaceChildren(new Option(`Tap any open water`,`tap`)),Zb.forEach((e,n)=>t.add(new Option(`Waypoint `+e[2],n))),Z(`jump`).disabled=!0,Z(`moveInfo`).textContent=`Tap water or choose a waypoint. Your boat stays put until you confirm.`}Z(`moveBoat`).onclick=()=>{Dx(!0),Wx(!0)},Z(`cancelMove`).onclick=()=>{Dx(!1),Wx(!0)};function Ox(e,t=-1){let[n,r]=e,i=zm(n,r),a=Cm(n,r)&&!wm(n,r)&&Sm(n,r)>F6&&I6(n,r)&&i!==null&&i>=K.draft+.1;Hb=a?e:null,Ub=t,Z(`jump`).disabled=!a;let o=Xh(n,r).map(e=>Math.abs(e).toFixed(5));Z(`moveInfo`).textContent=a?o[0]+`° N · `+o[1]+`° W · `+Y.depth(i)+` `+Y.depthUnit+(t>=0?` · Advance past this waypoint`:` · Keep route`):`Choose deeper open water, clear of shore and docks.`,Wx(!0)}Z(`moveTarget`).onchange=()=>{let e=Z(`moveTarget`).value;if(e===`tap`){Dx(!0),Wx(!0);return}let t=Zb[Number(e)];t&&(Tx(t[0],t[1],G?2:4),Ox(t,Number(e)))},Z(`jump`).onclick=()=>{!Z3&&Hb&&(w6=p(),px(`off`),Ab(null),fb=null,ub=db=!0,pb=0,Xb&&Qf(Xb,Q,$,Hb[0],Hb[1],-1),Q=Hb[0],$=Hb[1],M6?.step(Q,$,0,!0),Ub>=0&&Zb.splice(0,Ub+1),n8=null,i8(Q,$,_b,!0),T6.jump(),Qb=[[Q,$]],W3=zm(Q,$),U3=``,B3=r6=N3=0,y5(),Dx(!1),Z8(!0),Rb=zb=Lb=0,n6.close())};function kx(e){Z(`aimTools`).hidden=Z(`aim`).hidden=!e,Z(`plot`).setAttribute(`aria-pressed`,String(e)),Z(`plot`).textContent=e?`Done`:`Add waypoints`}Z(`plot`).onclick=()=>kx(Z(`aim`).hidden),Z(`sailRoute`).onclick=()=>n6.close();function Ax(e){t8=performance.now()+2500,Z(`leg`).textContent=e}var jx=(e,t)=>Cm(e,t)&&!wm(e,t)&&Sm(e,t)>=(cm?4:10)&&I6(e,t);function Mx(e){Op(e)?(qb=e,Z(`routeNotice`).textContent=``,Nx()):Z(`routeNotice`).textContent=`Could not save changes. Check browser storage and try again.`}function Nx(){let e=!Z(`routeBook`).hidden;Z(`openRoutes`).setAttribute(`aria-expanded`,e),Z(`saveRoute`).disabled=!Zb.length,e&&(Z(`routeBookName`).textContent=`Saved routes · `+Qp.name,Z(`routeList`).replaceChildren(...(qb[Zp]||[]).map((e,t)=>{let n=document.createElement(`li`),r=document.createElement(`span`),i=document.createElement(`small`),a=document.createElement(`div`);r.textContent=e.name,i.textContent=e.points.length+(e.points.length===1?` mark`:` marks`),r.append(i);for(let[n,r]of[[`Load`,()=>Fx(e)],[`Rename`,()=>{let n=Sy(prompt(`Rename this route`,e.name));if(!n||n===e.name)return;let r=wy(qb,Zp,t,n);r===qb?Ax(`Another route here already has that name.`):Mx(r)}],[`Delete`,()=>{confirm(`Delete the saved route "`+e.name+`"?`)&&Mx(Ty(qb,Zp,t))}]]){let t=document.createElement(`button`);t.textContent=n,t.setAttribute(`aria-label`,n+` `+e.name),t.onclick=r,a.append(t)}return n.append(r,a),n})))}function Px(e){Z(`routeNotice`).textContent=``,Z(`routeBook`).hidden=!e,e&&(Ix(-1),kx(!1)),Nx()}Z(`openRoutes`).onclick=()=>Px(Z(`routeBook`).hidden),Z(`closeRoutes`).onclick=()=>Px(!1),Z(`saveRoute`).onclick=()=>{if(!Zb.length)return;let e=Sy(prompt(`Name this route`,Qp.name+` route `+((qb[Zp]||[]).length+1)));if(!e||(qb[Zp]||[]).some(t=>t.name.toLowerCase()===e.toLowerCase())&&!confirm(`Replace the saved route "`+e+`"?`))return;let t=Cy(qb,Zp,e,Zb);t===qb?Z(`routeNotice`).textContent=`This lake has 30 saved routes. Replace one by name or delete one first.`:Mx(t)};function Fx(e){if(Jb=e,Z(`routeOffer`).hidden=!e,Z(`routeBook`).hidden=!!e||Z(`routeBook`).hidden,Z(`routeTools`).hidden=!!e||Vb,e){let t=e.points.filter(([e,t])=>jx(e,t)).length;Z(`offerName`).textContent=e.name,Z(`offerUse`).disabled=t!==e.points.length,Z(`offerInfo`).textContent=e.points.length+(e.points.length===1?` mark`:` marks`)+(t===e.points.length?Zb.length?` · This replaces your `+Zb.length+(Zb.length===1?` waypoint.`:` waypoints.`):` · Shown dashed on the chart.`:` · Some marks are no longer in open water, so this route cannot be used.`),Lb=0,Rb=zb=0}Nx(),Wx(!0)}Z(`offerCancel`).onclick=()=>{Fx(null),Px(!0)},Z(`offerUse`).onclick=()=>{Zb=Jb.points.map(([e,t],n)=>[e,t,n+1]),n8=null,t8=0,Fx(null),Cx(),Z8(!0),Wx(!0)};function Ix(e){Wb=e>=0&&e<Zb.length?e:-1,Gb=!1,Kb=null;let t=Wb>=0;Z(`markTools`).hidden=!t,Vb||(Z(`routeTools`).hidden=t),t&&(kx(!1),t8=0),Lx()}function Lx(){if(Wb<0)return;let[e,t,n]=Zb[Wb];Z(`markName`).textContent=`Waypoint `+n+(Wb?``:` · Next`);for(let e of[`markMove`,`markDelete`,`markDone`])Z(e).hidden=Gb;Z(`markConfirm`).hidden=Z(`markCancel`).hidden=!Gb,Z(`markConfirm`).disabled=!Kb?.[2];let r=([e,t])=>{let[n,r]=Xh(e,t);return n.toFixed(5)+`° N · `+(-r).toFixed(5)+`° W`};Z(`markInfo`).textContent=Gb?Kb?Kb[2]?r(Kb)+` · Move here to confirm.`:`Choose open water clear of shore and docks.`:`Tap the new position. The mark stays put until you confirm.`:r([e,t])+` · Move it, delete it or tap elsewhere to close.`}Z(`markMove`).onclick=()=>{Gb=!0,Kb=null,Lx(),Wx(!0)},Z(`markCancel`).onclick=()=>{Ix(Wb),Wx(!0)},Z(`markDone`).onclick=()=>{Ix(-1),Wx(!0)},Z(`markConfirm`).onclick=()=>{Kb?.[2]&&(Zb=by(Zb,Wb,Kb),Wb||(n8=null),Ix(Wb),Cx(),Z8(!0),Wx(!0))},Z(`markDelete`).onclick=()=>{Wb||(n8=null),Zb=yy(Zb,Wb),Ix(-1),Cx(),Z8(!0),Wx(!0)};function Rx(e,t){if(!jx(e,t)){Ax(`Choose open water clear of shore and docks.`);return}let n=Zb.at(-1);n&&Math.hypot(n[0]-e,n[1]-t)<1?Ax(`Already marked. Choose a different spot.`):!n&&Math.hypot(Q-e,$-t)<(G?12:40)?Ax(`Already at this spot. Choose a point farther from the boat.`):(t8=0,Zb.length>=500?Ax(`Route full · 500 waypoints`):(Zb.push([e,t,(n?.[2]||0)+1]),Cx(),Wx(!0)))}Z(`drop`).onclick=()=>Rx($b.cx,$b.cz);function zx(e){return Math.min(e.width/wx.width,e.height/wx.height)}function Bx(e,t){let n=wx.getBoundingClientRect(),r=zx(n),i=(e-n.left-n.width/2)/r,a=(t-n.top-n.height/2)/r;if(Math.abs(i)>wx.width/2||Math.abs(a)>wx.height/2)return null;let{sc:o,cx:s,cz:c}=$b;return[s+i/o,c+a/o]}var Vx=Nv(wx,{tap(e,t){let n=Bx(e,t);if(!n)return;let[r,i]=n;if(Cb){Cb.pin=n,Z(`submitFix`).disabled=!1,Z(`fixResult`).textContent=`Tap again to adjust your estimate.`,Wx(!0);return}if(Yb.course){Yb.tap(r,i);return}if(Vb){Z(`moveTarget`).value=`tap`,Ox([r,i]);return}if(Jb)return;if(Gb){Kb=[r,i,jx(r,i)],Lx(),Wx(!0);return}let a=vy(Zb,r,i,(innerWidth<700?36:24)/$b.sc);a>=0||Wb>=0?(Ix(a),Wx(!0)):Rx(r,i)},pan(e,t){let{sc:n,cx:r,cz:i}=$b,a=n*zx(wx.getBoundingClientRect());Rb+=A3(r+e/a,gm[0],gm[2])-r,zb+=A3(i+t/a,gm[1],gm[3])-i,t8=0,Wx(!0)},zoom(e,t,n){let r=Bx(t,n);r&&(t8=0,Gx(e,r))}});function Hx(e){e?(px(`off`),Cb={zoomLevel:Lb,panX:Rb,panZ:zb,pin:null},Lb=Rb=zb=0,b3(!1),Z(`submitFix`).disabled=!0,Z(`fixResult`).textContent=`Tap the chart where you think you are.`,n6.close()):({zoomLevel:Lb,panX:Rb,panZ:zb}=Cb,Cb=null),document.body.classList.toggle(`visualFix`,e),Z(`visualTools`).hidden=!e,Z(`fixPractice`).textContent=e?`End visual fix practice`:`Practice a visual fix`,wx.setAttribute(`aria-label`,e?`Tap to estimate your position`:`Tap open water to add waypoints`),Z(`navLeg`).hidden=e||!Zb.length,Z(`nextMark`).hidden=!0,e||(Wx(),Wx(!0))}Z(`fixPractice`).onclick=()=>Hx(!Cb),Z(`exitFix`).onclick=()=>Hx(!1),Z(`submitFix`).onclick=()=>{let[e,t]=Cb.pin;Z(`fixResult`).textContent=`Position error · `+Y.distance(Math.hypot(Q-e,$-t))+` · Tap to try again.`},Z(`circuit`).hidden=!!G||!!Q3;for(let e of Xf){let t=document.createElement(`li`);t.textContent=e.name,Z(`gateList`).append(t)}Z(`circuit`).ontoggle=()=>{Z(`circuit`).open&&Wx(!0)},Z(`circuitToggle`).onclick=()=>{Xb=Xb?null:Zf(),Z8(!0),Wx(!0)};function Ux(){let{next:e,metres:t,seconds:n,jumps:r}=Xb,i=Xf[e],a=r?` · `+r+` jump`+(r===1?``:`s`):``;return i?e+1+` · `+i.name+` · `+Yh(Math.atan2(i.x-Q,$-i.z)/x_+hb.gridAngle)+` T · `+Y.range(Math.hypot(i.x-Q,i.z-$))+a:`Finished · `+e+`/`+Xf.length+` gates · `+Vv(n)+` · `+Y.range(t)+a}function Wx(e=!1){if(Cb&&!e)return;if(e&&wb&&(Z(`buoyReport`).textContent=jb()+` · Orange track`),e&&(Z(`courseMode`).disabled=!!Q3||!!wb||!!Cb||!!Xb,Z(`circuitToggle`).disabled=!!Cb||!!Yb.course,Yb.report()),e&&!G&&(Z(`circuitToggle`).textContent=Xb?`End circuit and clear progress`:`Show circuit`,Z(`circuitProgress`).textContent=Xb?Ux():``,Z(`circuit`).open))for(let[e,t]of[...Z(`gateList`).children].entries())t.classList.toggle(`passed`,!!Xb&&e<Xb.next);let t=z0(e,{drill:Cb,buoy:wb,circuit:Xb,course:Yb.course,x:Q,z:$,a:M3,walker:A6,lift:M6,zoomLevel:Lb,panX:Rb,panZ:zb,maxZoom:Bb,moving:Vb,movePoint:Hb,port:O6,waypoints:Zb,plotWarningUntil:t8,legSummary:xx,speed:N3,sky:hb,traffic:rb,fix:Ib,berth:ox,mooring:fb,track:Qb,offered:Jb,shifting:Gb,shiftTo:Kb,picked:Wb});e&&($b=t)}for(let[e,[t]]of hm.entries())Z(`start`).add(new Option(t,e));Z(`go`).onclick=()=>{(!Zb.length||confirm(`Restart at the selected location and clear your route?`))&&S8()&&(a6=+Z(`start`).value,Z(`direction`).value=hm[a6][4],Z(`direction`).oninput(),Ip(Zp,sm),C8(),n6.close())},Z(`start`).value=a6;function Gx(e,t){let n=A3(Lb+e,0,Bb);if(!n)Lb=Rb=zb=0,Wx(!0);else if(t){if(n===Lb)return;let{cx:e,cz:r}=$b,i=2**(Lb-n);Tx(A3(t[0]-(t[0]-e)*i,gm[0],gm[2]),A3(t[1]-(t[1]-r)*i,gm[1],gm[3]),n)}else Lb||Vb?Tx($b.cx,$b.cz,n):(Lb=n,Rb=zb=0,Wx(!0))}Z(`plus`).onclick=()=>Gx(1),Z(`minus`).onclick=()=>Gx(-1);var Kx=l6.map(([e,t])=>({tighten:document.querySelector(`[data-key=`+e+`]`),ease:document.querySelector(`[data-key=`+t+`]`),bar:document.querySelector(`[data-key=`+e+`]`).parentElement.querySelector(`.power`),hoist:document.querySelector(`[data-key=`+e+`]`).parentElement.querySelector(`.hoist`)}));function qx(){let e=ox();Z(`quickSecure`).hidden=!!Z3||!e.ok||!!A6,Z(`quickAshore`).hidden=!(B6&&(A6||O6&&fb?.dock&&hg(O6,Q,$))),Z(`quickAshore`).textContent=A6?`Back aboard`:`Go ashore`,Z(`quickSecure`).textContent=e.title,Z(`motor`).disabled=!!fb||!!Z3||!!Q3,Q3&&(Z(`dockText`).textContent=$3||`City Dock · `+Math.round(L(Q,$,M3,N3).distance)+` m · `+ax()),Z(`speed`).textContent=Y.speed(b_(N3)),Z(`speedLabel`).textContent=N3<=-.05?`Astern`:`Speed`,Z(`wind`).textContent=Y.speed(V3);for(let e=0;e<ib;e++){let t=!g6[e];Z([`trim`,`jib`,`stay`][e]).textContent=t?`Down`:Math.round(o6[e])+`°`;let n=Kx[e],r=Math.round(m6[e]*25)/25,i=t||V3===0||Z(`auto`).checked||b_(H3)<34||b_(o6[e]-h6[e])<4?0:Math.sign(o6[e]-h6[e]);n.level!==r&&(n.level=r,n.bar.style.setProperty(`--power`,r),n.bar.classList.toggle(`weak`,r<.6)),n.down!==t&&(n.down=t,n.bar.parentElement.classList.toggle(`doused`,t),n.hoist.setAttribute(`aria-pressed`,!t)),n.want!==i&&(n.want=i,n.tighten.classList.toggle(`want`,i>0),n.ease.classList.toggle(`want`,i<0))}Z(`heel`).textContent=Math.round(b_(P3))+`°`,Cx(),Yx(),d0({a:M3,relative:H3,wind:V3,angles:s6,small:cm,rudder:r6,walker:A6}),b5(),Wx(),_8(),h5(),s5(),d5()}function Jx(){return n6.open&&!Z(`atlas`).hidden&&e8}function Yx(){Z(`depth`).textContent=W3===null?`—`:Y.depth(W3);let e=C6.update(performance.now()/1e3,W3,X6*.3048),t=Z(`sounder`);t.dataset.watch!==e&&(t.dataset.watch=e,t.classList.toggle(`shallow`,e===`alarm`||e===`silenced`),k8.display(),t.classList.toggle(`alarm`,e===`alarm`),t.classList.toggle(`unknown`,e===`unknown`),Z(`depthLabel`).textContent=e===`unknown`?`No sounding`:e===`clear`?`Depth`:`Shallow`,t.setAttribute(`aria-label`,e===`alarm`?`Shallow water alarm. Press to silence.`:`Depth`)),e===`alarm`&&S6.enabled&&(!n6.open||Jx())&&performance.now()-Z6>1300&&(Z6=performance.now(),S6.pips());let n=/^(Bridge|Hull flying high|Shoal|Close to shore|Dock|Chart limit|Hard contact|Anchor dragging|Swing obstructed|Aground)/.test(U3),r=rb.threat&&!n,i=e===`alarm`||e===`silenced`,a=W3===null?`Shallow water`:`Shoal water · `+Y.depth(W3-K.draft)+` `+Y.depthUnit+` under keel`,o=U3.startsWith(`Shoal water`),s=b_(X3)>1?`Ease sheets · Capsize risk`:b6>=3?`High heel · Take reef `+(x6.level+1):``,c=r?`Close approach · `+rb.threat.text:o?a+(e===`alarm`?` · Tap depth to silence`:``):n?U3:s||M6?.status(Q,$)||J3||(wb?jb():U3),l=Z(`chartAlert`),u=[n&&!o||r?c:s,i?a:e===`unknown`?`No sounding`:``].filter(Boolean).join(` · `);l.hidden=!Jx()||!u,l.hidden||(Z(`chartWarning`).textContent!==u&&(Z(`chartWarning`).textContent=u),Z(`chartSilence`).hidden=e!==`alarm`),Z(`status`).textContent!==c&&(Z(`status`).textContent=c),Z(`status`).classList.toggle(`danger`,!!r),Z(`status`).classList.toggle(`alert`,!!(n||r||s||e===`alarm`))}function Xx(){I3=3,document.body.classList.remove(`cockpit`);let e=([e,t])=>Math.hypot(e-Q,t-$),t=M6?[0,0]:G3&&e(om.bandshell)<365?om.bandshell:om.buildings.filter(e=>e[3]*e[4]>100).reduce((t,n)=>e(n)<e(t)?n:t);L3=-Math.atan2(t[0]-Q,$-t[1]),z3=G3?277:219,R3=G3?.81:.72,k3()}Z(`shoreView`).hidden=!om&&!M6,M6&&(Z(`shoreView`).textContent=`Bridge view`),Z(`shoreView`).onclick=()=>{n6.close(),Xx()};function Zx(){(om||M6)&&I3===2?Xx():(I3=I3>=2?0:I3+1,document.body.classList.toggle(`cockpit`,I3===1),k3(),L3=[v8(),0,.02][I3],z3=I3===2?53*K.size:K.zoom,R3=[sm===`sunfish`?.32:.256,cm?-.29:-.19,1.07][I3])}function Qx(){S6.volumeUpdate(n6.open,Jx(),eb,Q6[tb][0])}Z(`sound`).onclick=()=>{S6.toggle(),Qx(),bx(`sound`,S6.enabled?`volume-2`:`volume-x`),Z(`sound`).title=S6.enabled?`Mute sound`:`Enable sound`};function $x(e){if(n6.open)n6.close();else{y5(),b3(!1);for(let t of[`break`,`prefs`,`atlas`,`guide`,`journal`,`polarView`,`sailPlan`])Z(t).hidden=t!==e;e===`prefs`&&(Z(`pilot`).disabled=!!fb||!!A6||!!Z3||!!Cb||U3.startsWith(`Aground`),Z(`pilot`).querySelector(`[value=route]`).disabled=!Zb.length,Z(`fixPractice`).disabled=!!Yb.course||!!Q3||!!wb||!!Xb,Z(`dropBuoy`).disabled=!!Cb||!!Q3||!!Yb.course||!!Z3,Z(`below`).textContent=I3===4?`Back on deck`:`Go below · Chart table`,P8(),ob=!1,Z(`water`).value=Zp,Z(`vessel`).value=sm,sb()),e===`atlas`&&(kx(!1),t8=0,Dx(!1),e8=!1,Z(`chartAlert`).hidden=!0,Z(`underway`).textContent=`Sail with chart open`,Z(`underway`).setAttribute(`aria-pressed`,`false`),Wx(!0)),n6.showModal(),n6.scrollTop=0,Qx()}}n6.onclose=()=>{Ix(-1),Jb&&Fx(null),Vx(),Qx(),document.activeElement.blur()},Z(`pause`).onclick=()=>$x(`break`),Z(`camera`).onclick=Zx;var e5=[...Z(`prefs`).querySelectorAll(`[role=tab]`)];function t5(e){for(let t of e5){let n=t===e;t.setAttribute(`aria-selected`,n),t.tabIndex=n?0:-1,Z(t.getAttribute(`aria-controls`)).hidden=!n}}for(let[e,t]of e5.entries())t.onclick=()=>t5(t),t.onkeydown=t=>{let n=e5.length,r={ArrowLeft:(e+n-1)%n,ArrowRight:(e+1)%n,Home:0,End:n-1}[t.key];r!==void 0&&(t.preventDefault(),t.stopPropagation(),t5(e5[r]),e5[r].focus())};t5(Z(`tabBoat`)),Z(`settings`).onclick=()=>$x(`prefs`),Z(`howTo`).onclick=()=>{n6.close(),$x(`guide`)},Z(`guideDone`).onclick=()=>n6.close();var n5={drive:K.drive,draft:K.draft,limit:K.limit,motor:K.motor,small:cm,maxTrim:nb,balance:!!x6.max,cat:K.cat},r5=fy(n5),i5=null,a5=0;function o5(){return eb||fb||!d6.up&&!g6.some((e,t)=>e&&t<ib)||V3<.5?null:uy(n5,V3,b_(H3),g6,L6[R6][0],x6.level,x6.jib,d6.up?d6:null)}function s5(){performance.now()-a5>300&&(a5=performance.now(),i5=o5());let e=i5===null||N3<-.05?``:` / `+Y.speed(i5);Z(`speedTarget`).textContent!==e&&(Z(`speedTarget`).textContent=e)}function c5(){let e=Z(`polar`).getContext(`2d`),t=r5(V3,g6,L6[R6][0],x6.level,x6.jib,d6.up?d6:null),n=o5(),r=Math.max(1,Math.ceil(Math.max(t.top,b_(N3))*+Y.speed(1,4))),i=270/r*Y.speed(1,4),a=(e,t)=>[40+q(e*x_)*t*i,320-v_(e*x_)*t*i];e.clearRect(0,0,480,640),e.lineWidth=1.5,e.font=`500 20px Inter Variable`,e.textBaseline=`middle`;for(let t=1;t<=r;t++)e.beginPath(),e.arc(40,320,t*270/r,-y_/2,y_/2),e.strokeStyle=t===r?`#ffffff66`:`#ffffff26`,e.stroke(),(t===r||r<=6||t%2==0)&&(e.fillStyle=`#b9cdd9`,e.textAlign=`left`,e.fillText(t,46+t*270/r,332));for(let t=0;t<=180;t+=30){let[n,i]=a(t,r/+Y.speed(1,4));l0(e,[[40,320],[n,i]],`#ffffff26`,1.5),e.fillStyle=`#b9cdd9`,e.textAlign=t===0||t===180?`center`:`left`,e.fillText(t+`°`,40+q(t*x_)*292+(t%180?2:22),320-v_(t*x_)*292)}e.fillStyle=`#dafaf7`,e.textAlign=`left`,e.fillText(Y.speedUnit,316,356),e.beginPath(),e.moveTo(40,320),e.arc(40,320,270,-y_/2,-y_/2+31*x_),e.closePath(),e.fillStyle=`#ff89741f`,e.fill(),l0(e,t.points.map(e=>a(e.angle,e.speed)),`#83eeed`,4);let o=(t,n,r,i)=>{let[o,s]=a(t.angle,t.speed);e.beginPath(),e.arc(o,s,8,0,y_*2),e.fillStyle=n,e.fill(),e.strokeStyle=`#061a29`,e.lineWidth=2,e.stroke(),e.fillStyle=n,e.textAlign=o>230?`right`:`left`,e.fillText(r,o+(o>230?-14:14),s+(i?-18:18))};t.upwind&&o(t.upwind,`#9fe3c9`,`Best upwind `+t.upwind.angle+`°`),t.downwind&&o(t.downwind,`#9fe3c9`,`Best downwind `+t.downwind.angle+`°`,!0);let[s,c]=a(b_(H3),b_(N3));l0(e,[[40,320],a(b_(H3),r/+Y.speed(1,4))],`#ffb15c88`,2),e.beginPath(),e.arc(s,c,9,0,y_*2),e.fillStyle=`#ff8e3a`,e.fill(),e.strokeStyle=`white`,e.lineWidth=2.5,e.stroke(),Z(`polarName`).textContent=ab(K)+x6.summary()+(d6.up?` · Spinnaker`:``)+` · `+Y.speed(V3,0)+` `+Y.speedUnit+` wind`;let l=Y.speed(b_(N3))+` `+Y.speedUnit;Z(`polarNow`).textContent=eb?`Under power: no sailing target. Making `+l+`.`:n===null?`No sail set, so no target.`:`Wind `+Math.round(b_(H3))+`° off the bow · Target `+Y.speed(n)+` `+Y.speedUnit+` · Making `+l+(n>.3?` (`+Math.round(100*b_(N3)/n)+`%)`:``),Z(`polarBest`).textContent=t.upwind?`Best upwind `+t.upwind.angle+`° · `+Y.speed(t.upwind.vmg)+` `+Y.speedUnit+` made good to windward. Best downwind `+t.downwind.angle+`° · `+Y.speed(-t.downwind.vmg)+` `+Y.speedUnit+` made good.`:`Nothing to sail with: no wind or no sail.`}Z(`log`).onclick=()=>{n6.open&&n6.close(),$x(`polarView`),c5()},Z(`log`).onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),Z(`log`).click())},Z(`polarDone`).onclick=()=>n6.close();var l5=0,u5=!1;function d5(){let e=performance.now(),t=Math.min(.1,(e-l5)/1e3),n=Z(`lens`);l5=e;let r=K6.step(t,Z(`lensDrops`).checked&&I3!==3&&I3!==4?mb.wet:0,Z(`reduced`).checked||V6.few);if(!r.length&&!u5)return;let i=Math.ceil(innerWidth/2),a=Math.ceil(innerHeight/2);(n.width!==i||n.height!==a)&&(n.width=i,n.height=a);let o=n.getContext(`2d`),s=Math.max(i,a);o.clearRect(0,0,i,a);for(let e of r){let t=e.x*i,n=e.y*a,r=e.r*s,c=my(e),l=o.createRadialGradient(t,n-r*.25,r*.1,t,n,r);l.addColorStop(0,`rgba(255,255,255,`+.22*c+`)`),l.addColorStop(.75,`rgba(200,225,240,`+.1*c+`)`),l.addColorStop(1,`rgba(10,30,45,`+.42*c+`)`),o.fillStyle=l,o.beginPath(),o.ellipse(t,n,r*.9,r*1.1,0,0,y_*2),o.fill(),o.fillStyle=`rgba(255,255,255,`+.5*c+`)`,o.beginPath(),o.arc(t-r*.3,n-r*.42,r*.16,0,y_*2),o.fill()}u5=r.length>0}function f5(e){R6=(e+L6.length)%L6.length,Z(`crewAt`).textContent=L6[R6][1],Z(`crew`).setAttribute(`aria-label`,`Crew `+L6[R6][1].toLowerCase()+`. Press to move them.`),u2(L6[R6][0]),a5=-1/0}if(K.cat){Z(`crewControl`).hidden=!1;for(let e of document.querySelectorAll(`.catOnly`))e.hidden=!1;Z(`crew`).onclick=()=>f5(R6+1),f5(1)}q6=!!E8.lesson,Z(`lessonOffer`).hidden=q6||D8||!!Q3,document.body.classList.toggle(`offering`,!Z(`lessonOffer`).hidden);var p5=()=>({heading:M3,wind:H3,speed:b_(N3),power:m6[0],sail:g6[0],motor:eb,moored:!!fb,breeze:V3});function m5(){D6.leave(),document.body.classList.remove(`lessoning`),Z(`lesson`).hidden=!0}function h5(){if(!D6.active)return;let e=performance.now(),t=D6.update(p5(),Math.min(.25,(e-J6)/1e3));if(J6=e,t.finished){Z(`lessonStep`).textContent=`LESSON COMPLETE`,Z(`lessonTitle`).textContent=`Well sailed`,Z(`lessonText`).textContent=`You have steered, found the no-go zone, trimmed for power, tacked and gybed. That is most of sailing. The How to sail guide (?) has the rest.`,Z(`lessonHint`).textContent=``,Z(`lessonBar`).firstElementChild.style.width=`100%`,Z(`lessonSkip`).hidden=!0,Z(`lessonLeave`).textContent=`Done`,Z(`lesson`).dataset.step=`done`;return}let n=Z(`lesson`);n.dataset.step!==t.id&&(n.dataset.step=t.id,Z(`lessonStep`).textContent=`STEP `+t.number+` OF `+t.of,Z(`lessonTitle`).textContent=t.title,Z(`lessonText`).textContent=t.text+(t.keys&&matchMedia(`(pointer: fine)`).matches?` `+t.keys:``)),Z(`lessonHint`).textContent!==t.blocked&&(Z(`lessonHint`).textContent=t.blocked),Z(`lessonBar`).firstElementChild.style.width=Math.round(t.progress*100)+`%`}Z(`lessonStart`).onclick=Z(`lessonGuide`).onclick=function(){q6=!0,Z(`lessonOffer`).hidden=!0,document.body.classList.remove(`offering`),n6.open&&n6.close(),Z(`auto`).checked=!1,D6.start(p5()),J6=performance.now(),document.body.classList.add(`lessoning`),Z(`lesson`).hidden=!1,Z(`lessonSkip`).hidden=!1,Z(`lessonLeave`).textContent=`Leave lesson`,Z8(),h5()},Z(`lessonLater`).onclick=()=>{q6=!0,Z(`lessonOffer`).hidden=!0,document.body.classList.remove(`offering`),Z8()},Z(`lessonSkip`).onclick=()=>{D6.skip(p5()),h5()},Z(`lessonLeave`).onclick=m5;function g5(e){return Vv(e.seconds)+` · `+Y.distance(e.metres)+` · avg `+Y.speed(e.knots)+` `+Y.speedUnit+` · top `+Y.speed(e.topSpeed)+` `+Y.speedUnit+` · `+e.weather+`, wind `+Y.speed(e.wind,0)+` `+Y.speedUnit+`, peak `+Y.speed(e.topWind,0)}function _5(){Z(`journalName`).textContent=Qp.name+` · `+K.name;let e=T6.totals;Z(`journalSail`).textContent=e.seconds?g5(zv(e,{weather:Z(`scenario`).selectedOptions[0]?.textContent||``})):`Not under way yet.`,Z(`journalClose`).disabled=!T6.worth,Z(`journalList`).replaceChildren(...E6.map((e,t)=>{let n=document.createElement(`li`),r=document.createElement(`div`),i=document.createElement(`b`),a=document.createElement(`span`),o=document.createElement(`button`);return i.textContent=e.lake+` · `+e.boat+(e.started?` · `+new Date(e.started).toLocaleDateString(void 0,{month:`short`,day:`numeric`,year:`numeric`,timeZone:`UTC`}):``),a.textContent=g5(e),o.textContent=`Delete`,o.setAttribute(`aria-label`,`Delete the entry for `+i.textContent),o.onclick=()=>{confirm(`Delete this log entry?`)&&b8(E6.filter((e,n)=>n!==t))&&_5()},r.append(i,a),n.append(r,o),n}))}Z(`openLog`).onclick=()=>{n6.close(),$x(`journal`),_5()},Z(`journalClose`).onclick=()=>{S8()&&(Z8(!0),_5())},Z(`journalDone`).onclick=()=>n6.close();var v5=document.querySelector(`header`);if(v5.onclick=()=>{t5(Z(`tabBoat`)),$x(`prefs`),Z(`prefsBoat`).scrollTop=0},v5.onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),v5.click())},G)for(let e of Array.from(Z(`rate`).options))+e.value>5&&e.remove();Z(`map`).onclick=()=>$x(`atlas`),Z(`close`).onclick=Z(`resume`).onclick=()=>n6.close(),n6.onclick=e=>{e.target===n6&&!n6.matches(`:hover`)&&n6.close()};for(let e of document.querySelectorAll(`.reset`))e.onclick=()=>{Q3?location.reload():S8()&&(Ip(Zp,sm),C8(),qx(),n6.close())};for(let e of document.querySelectorAll(`#strength,#direction`))e.oninput=t=>{t&&(X8=!0,e.id===`strength`&&(O8[Zp]=+e.value)),e.previousElementSibling.textContent=e.value+(e.id===`strength`?` kn`:`°`),e.id===`strength`&&(Z(`beaufort`).value=d8(+e.value))},e.oninput();var{resetInput:y5,updateSteering:b5,dragging:x5}=Y0({get view(){return I3},set view(e){I3=e},get zoom(){return z3},set zoom(e){z3=e},get elev(){return R3},set elev(e){R3=e},get yaw(){return L3},set yaw(e){L3=e},get rudder(){return r6},get sightYaw(){return Pb},set sightYaw(e){Pb=e},get sightAlt(){return Fb},set sightAlt(e){Fb=e},get sight(){return Mb},get magnification(){return Nb},get crewPlace(){return R6},get order(){return tb},manualHelm(){q3!==`off`&&px(`off`)},get helm(){return i6},set helm(e){e&&this.manualHelm(),i6=e},get walker(){return A6}},{keys:t6,panel:n6,sailKeys:l6,sailsCount:ib,trims:o6,maxTrim:nb,vessel:K,small:cm,raised:g6,cam:C_,wheel:V2,show:$x,binoculars:g8,toggleRadar:b3,changeCamera:Zx,recenter:m(()=>!n6.open&&!document.hidden&&(Mb?`sight`:I3===1&&!A6?`cockpit`:null),({pan:e,tilt:t})=>{Mb?(Pb=Jh(Pb+e),Fb=A3(Fb+t,-65,89)):(L3-=e*x_,R3=A3(R3+t*x_,-.89,1.48))},()=>{Mb?(Pb=A6?A6.a:M3,Fb=0):(L3=0,R3=cm?-.29:-.19)}),secure:cx,plan:x6,moveCrew:f5,setMotor:w8,setSail:T8,feet:j6,setAshore:sx});