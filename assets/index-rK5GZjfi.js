var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var{sin:n,cos:r,atan2:i,hypot:a,abs:o,sign:s,PI:c}=Math,l=c/180,u=(e,t)=>((e-t)%360+540)%360-180;function d({alpha:e,beta:t,gamma:o}){if(![e,t,o].every(Number.isFinite))return null;let s=-n(o*l),c=n(t*l)*r(o*l);return a(s,c)<.08?null:{az:i(s,c)/l-e,alt:i(-r(t*l)*r(o*l),a(s,c))/l}}function f(e,t){return!e||!t?null:{pan:u(t.az,e.az),tilt:t.alt-e.alt}}function p(){let e=0,t=0,n=!1,r=!1;return(i,a,c,l,d,f)=>{let p=f&&!r;if(f?r=!0:o(l)>.2&&(r=!1),f||!c||o(a)>150)e=0,n=!1;else if(o(a)<30&&e)n=!0;else if(o(a)>42&&l>.8&&d>.3){let r=n&&s(a)===-e&&u(i,t)*e>25;if(e=s(a),t=i,n=!1,r)return`tack`}return p?`ground`:``}}function m(e,t,n){let r=document.getElementById(`motionLook`),i=document.getElementById(`motionNote`),a=window.DeviceOrientationEvent;if(!window.isSecureContext||!a)return()=>!1;r.parentElement.hidden=!1;let o=null,s,c,l=()=>{o=null},u=n=>{let r=d(n);r&&clearTimeout(c);let i=e(),a=i&&i===s&&f(o,r);s=i,o=r,a&&t(a)};function p(e){clearTimeout(c),window.removeEventListener(`deviceorientation`,u),l(),r.checked=!1,i.textContent=e,i.hidden=!e}return r.onchange=async()=>{if(!r.checked)return p(``);r.disabled=!0;try{if(a.requestPermission&&await a.requestPermission()!==`granted`){p(`Motion access denied. Drag to look around.`);return}window.addEventListener(`deviceorientation`,u),i.hidden=!1,i.textContent=`Hold the screen upright. Turn to look around in the cockpit or binoculars. Double-tap the view to face forward.`,c=setTimeout(()=>p(`No motion readings. Hold the screen upright and try again, or drag to look around.`),8e3)}catch{p(`Motion unavailable. Drag to look around.`)}finally{r.disabled=!1}},document.addEventListener(`visibilitychange`,l),()=>!r.checked||!e()?!1:(l(),n(),!0)}function h(e){let t=e=>document.getElementById(e),n=t(`offlineLakes`),r=t(`lakeList`),i=t(`packageNote`);if(window.sailingAssets||!window.isSecureContext||!(`serviceWorker`in navigator)||!(`caches`in window))return;let a=new URL(`./`,location.href).href,o=`sailing-sim:offline:`+a;async function s(){if(!navigator.onLine){try{let e=await(await caches.open(o)).keys();if(navigator.onLine)return;for(let n of t(`water`).options)n.disabled=!e.some(e=>e.url===a+`saved/`+n.value)}catch{for(let e of t(`water`).options)e.disabled=!0}t(`launch`).disabled=t(`water`).selectedOptions[0]?.disabled}}addEventListener(`online`,()=>{for(let e of t(`water`).options)e.disabled=!1;t(`launch`).disabled=!1}),addEventListener(`offline`,s),t(`water`).addEventListener(`change`,s),t(`settings`).addEventListener(`click`,s),s();let c=!1;n.hidden=!1,n.ontoggle=()=>{n.open&&!c&&l()};async function l(){c=!0,r.replaceChildren(),i.textContent=`Checking downloads…`;try{let t=await caches.open(o),n=await fetch(`lake-packages.json`,{cache:`no-cache`});if(!n.ok)throw Error();let u=await n.json();for(let[n,{name:d}]of Object.entries(e)){let e=a+`saved/`+n,f=await t.match(e),p=f&&await f.json(),m=u[n],h=document.createElement(`div`),g=document.createElement(`span`);h.append(g);let _=(m.bytes/1e6).toFixed(1)+` MB`,v=p&&p.version!==m.version;g.textContent=d+` · `+_;let y=document.createElement(`small`);y.textContent=v?`Update available`:p?`Downloaded`:``,g.append(y);function b(e,t){let n=document.createElement(`button`);n.textContent=e,n.setAttribute(`aria-label`,e+` `+d),n.onclick=async()=>{if(!c){c=!0;for(let e of r.querySelectorAll(`button`))e.disabled=!0;try{await t(),await s(),await l()}catch{i.textContent=`Could not finish. Check your connection and free space, then retry.`;for(let e of r.querySelectorAll(`button`))e.disabled=!1}finally{c=!1}}},h.append(n)}b(p?`Update`:`Download`,async()=>{i.textContent=`Downloading `+d+`…`,await navigator.serviceWorker.register(`./offline-worker.js`,{scope:`./`}),await navigator.serviceWorker.ready;let r=o+`:`+n+`:`+crypto.randomUUID();try{let i=await caches.open(r);await i.addAll([...m.files,`lake-packages.json`].map(e=>new Request(new URL(e,a),{cache:`no-store`})));let o=await(await i.match(new URL(`index.html`,a))).text();if((await(await i.match(new URL(`lake-packages.json`,a))).json())[n].version!==m.version||!m.files.filter(e=>e.startsWith(`assets/index-`)).every(e=>o.includes(e)))throw Error(`Build changed`);await t.put(e,Response.json({name:r,version:m.version}))}catch(e){throw await caches.delete(r),e}p&&await caches.delete(p.name)}),p&&b(`Remove`,async()=>{await t.delete(e),await caches.delete(p.name)}),h.dataset.lake=n,r.append(h)}i.textContent=`Each lake includes the app and textures. Live weather and AIS require a connection.`}catch{i.textContent=`Downloads unavailable. Reconnect and reopen this list.`}finally{c=!1}}}function g(e,t){let n=document.querySelector(`.readouts`),r=document.getElementById(`gaugeList`),i=new Map([...n.children].map(e=>[e.querySelector(`strong`).id,e])),a=[...i.keys()],o,s;function c(){let e=!1;for(let t of o){let n=i.get(t);n.hidden=s.has(t)&&!n.classList.contains(`shallow`),n.hidden||(e=!0)}n.hidden=!e}function l(){r.replaceChildren();for(let[e,a]of o.entries()){n.append(i.get(a));let u=document.createElement(`div`),d=document.createElement(`label`),f=document.createElement(`input`),p=a[0].toUpperCase()+a.slice(1);f.type=`checkbox`,f.checked=!s.has(a),f.onchange=()=>{f.checked?s.delete(a):s.add(a),c(),t()},d.append(f,p),u.append(d);for(let n of[-1,1]){let i=document.createElement(`button`),a=e+n;i.type=`button`,i.textContent=n<0?`↑`:`↓`,i.setAttribute(`aria-label`,`Move `+p+(n<0?` up`:` down`)),i.disabled=!o[a],i.onclick=()=>{o.splice(a,0,...o.splice(e,1)),l();let i=r.children[a].querySelectorAll(`button`)[n<0?0:1];i.disabled?r.children[a].querySelector(`input`).focus():i.focus(),t()},u.append(i)}r.append(u)}c()}function u(){o=a.slice(),s=new Set,l()}return document.getElementById(`resetGauges`).onclick=()=>{u(),t()},e?(o=e.order.slice(),s=new Set(e.hidden),l()):u(),{display:c,choice:()=>s.size||o.some((e,t)=>e!==a[t])?{order:o,hidden:[...s]}:void 0}}var _=(e,t)=>(e-t+540)%360-180;function v(e,{x:t,z:n,a:r,turn:i,speed:a,heading:o,mark:s,manual:c,blocked:l,wind:u,direction:d,motor:f,close:p=0}){if(c||l||e===`off`||e===`route`&&!s)return{mode:`off`,rudder:0};let m=e===`route`?(Math.atan2(s[0]-t,n-s[1])*180/Math.PI+360)%360:o,h=f?``:u<1?`No wind`:Math.abs(_(m,d))<34+p?`Target into wind`:``,g=_(m,r)*.055-i*.04;return{mode:e,target:m,warning:h,rudder:Math.max(-.75,Math.min(.75,g))*(a<0?-1:1)}}function y(e,t,n,r){if(!r||Math.abs(t)<22)return 0;let i=Math.sign(t);return i*(Math.max(0,i*e)+n)}var b=e=>Math.abs(e)>=3,x=Math.PI/180;function S(e,t,n){return{x:e-14*Math.sin(n*x),z:t+14*Math.cos(n*x),track:[[e,t]],elapsed:0,closest:14,range:14,done:!1}}function C(e,{x:t,z:n,speed:r,wind:i,direction:a},o,s){if(e.done)return;let c=.0102888*i*o,l=e.x-c*Math.sin(a*x),u=e.z+c*Math.cos(a*x);s(l,u)&&(e.x=l,e.z=u),e.elapsed+=o,e.range=Math.hypot(e.x-t,e.z-n),e.closest=Math.min(e.closest,e.range),e.done=e.range<=5&&Math.abs(r)<=1.5;let[d,f]=e.track.at(-1);(e.done||Math.hypot(t-d,n-f)>=2)&&(e.track.push([t,n]),e.track.length>3e3&&e.track.shift())}var w=t({along:()=>P,at:()=>F,avenues:()=>_e,beacons:()=>ie,boats:()=>ce,docks:()=>le,dredged:()=>pe,dredgedArea:()=>me,facing:()=>ee,ferry:()=>ae,fingers:()=>se,floats:()=>re,foot:()=>M,hazards:()=>ue,heightOn:()=>ge,inTown:()=>te,landmarks:()=>ye,out:()=>N,piers:()=>ne,place:()=>I,streets:()=>ve,town:()=>be,wooded:()=>he}),{sin:T,cos:E,atan2:D,hypot:O,floor:k,PI:A}=Math,j=56*A/180,M=[-6532,29957],N=[T(j),E(j)],P=[E(j),-T(j)],F=(e,t)=>[M[0]+N[0]*e+P[0]*t,M[1]+N[1]*e+P[1]*t],I=(e,t)=>[(e-M[0])*N[0]+(t-M[1])*N[1],(e-M[0])*P[0]+(t-M[1])*P[1]],ee=D(N[0],N[1]),te=(e,t)=>{let[n,r]=I(e,t);return n>-880&&n<190&&r>-470&&r<570},ne=[{name:`City Dock`,from:F(-8,0),to:F(150,0),width:9},{name:`City Dock head`,from:F(150,-42),to:F(150,42),width:8}],re=[{from:[-6567,30030],to:[-6476,30030],sides:[1,-1]},{from:[-6567,30068],to:[-6456,30068],sides:[1,-1]},{from:[-6556,30106],to:[-6462,30106],sides:[1]}],ie=[{at:F(150,-42),color:`green`,height:5.2},{at:[-6447,30137],color:`red`,height:7.2}],ae={at:F(19,110),heading:(D(-N[0],N[1])*180/A+360)%360,length:27,beam:9};function oe(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}var se=[],ce=[];{let e=oe(54814),t=[0xf4f1e8,0xf4f1e8,0xf4f1e8,0xe9e2cf,2045266,2045266,8071717,3103301,0xdfe6ea];for(let{from:n,to:r,sides:i}of re){let a=O(r[0]-n[0],r[1]-n[1]),o=(r[0]-n[0])/a,s=(r[1]-n[1])/a;for(let r of i){let i=s*r,c=-o*r;for(let r=15;r<a-2;r+=8){se.push({from:[n[0]+o*r,n[1]+s*r],to:[n[0]+o*r+i*9.4,n[1]+s*r+c*9.4]});for(let l of[-2.05,2.05]){if(r+l>a-1||e()<.22)continue;let u=7.4+e()*4.3,d=e()<.72,f=e()<.55,p=1.5+u/2;ce.push({x:n[0]+o*(r+l)+i*p,z:n[1]+s*(r+l)+c*p,heading:(D(i,-c)*180/A+(f?180:0)+360)%360,length:u,beam:u*.31,sail:d,color:t[k(e()*t.length)]})}}}}}var le=[[...F(30,3),...F(141,3)],[...F(152.5,-40),...F(152.5,40)]],ue=[...le,[...F(6,-3),...F(143,-3)],[...F(147.5,-40),...F(147.5,-7)],[...F(147.5,7),...F(147.5,40)]];for(let{from:e,to:t,sides:n}of re){ue.push([...e,...t]);for(let r of n)ue.push([e[0]+12,e[1]-r*11,t[0],t[1]-r*11]);ue.push([t[0]+2,t[1]-(n.includes(1)?11:0),t[0]+2,t[1]+(n.includes(-1)?11:0)])}{let e=ae.heading*A/180,t=ae.length/2;ue.push([ae.at[0]-T(e)*t,ae.at[1]+E(e)*t,ae.at[0]+T(e)*t,ae.at[1]-E(e)*t])}var de=[[-6418,29794],[-6290,29758],[-6232,29790],[-6228,30100],[-6290,30118],[-6432,30128],[-6567,30128],[-6567,29990],[-6521,29940],[-6500,29880],[-6462,29842]];function fe(e,t,n){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let[o,s]=e[i],[c,l]=e[a];s>n!=l>n&&t<o+(c-o)*(n-s)/(l-s)&&(r=!r)}return r}var pe=(e,t)=>e>-6570&&e<-6225&&t>29755&&t<30130&&fe(de,e,t)?3.6:0,me=de;function he(e,t){if(e>-7110&&e<-6790&&t>30188&&t<30395)return 0;if(!te(e,t))return 1;let[n,r]=I(e,t);return n>-70&&r>-330&&r<330?0:.14}function ge({verts:e,faces:t}){let n=[];for(let r=0;r<t.length;r+=3){let i=[e[t[r]],e[t[r+1]],e[t[r+2]]];i.some(([e,t])=>O(e-M[0]+300,t-M[1]+150)<1500)&&n.push(i)}return(e,t)=>{for(let[[r,i,a],[o,s,c],[l,u,d]]of n){let n=(s-u)*(r-l)+(l-o)*(i-u);if(!n)continue;let f=((s-u)*(e-l)+(l-o)*(t-u))/n,p=((u-i)*(e-l)+(r-l)*(t-u))/n;if(f>=-1e-6&&p>=-1e-6&&f+p<=1.000001)return f*a+p*c+(1-f-p)*d}return 2}}var _e=[-448,-336,-224,-112,0,112,224,336,448,560],ve=[-48,-156,-264,-372,-480,-588,-696,-804],ye=[{name:`Holy Family Church`,kind:`steeple`,at:F(-212,262),w:15,d:31},{name:`Christ Episcopal Church`,kind:`chapel`,at:F(-453,60),w:8,d:17},{name:`Old Courthouse`,kind:`courthouse`,at:F(-534,166),w:26,d:20},{name:`Old Rittenhouse Inn`,kind:`mansion`,at:F(-452,-28),w:19,d:15},{name:`Waterfront inn`,kind:`inn`,at:F(-30,44),w:30,d:13},{name:`Ferry landing`,kind:`booth`,at:F(-27,113),w:7,d:6},{name:`Marina shed`,kind:`shed`,at:F(-30,-104),w:18,d:22},{name:`Coast Guard station`,kind:`station`,at:F(-34,-176),w:22,d:11}];function be(e,t){let n=oe(1856),r=[],i=[],a=(t,n,r)=>e(t,n)&&[0,1,2,3,4,5,6,7].every(i=>e(t+r*E(i*A/4),n+r*T(i*A/4)));for(let e of ye){let[n,i]=e.at;r.push({...e,x:n,z:i,y:t(n,i),yaw:ee,tone:0})}let o=(e,t,n)=>r.every(r=>O(r.x-e,r.z-t)>n+Math.max(r.w,r.d)*.6);for(let e=0;e<ve.length-1;e++)for(let i=0;i<_e.length-1;i++){let s=ve[e]-9,c=ve[e+1]+9,l=_e[i]+9,u=_e[i+1]-9,d=e<2&&_e[i]>=-224&&_e[i+1]<=224,f=(_e[i]+_e[i+1])/2,p=Math.max(0,(Math.abs(f-56)-240)/330)+e*.055,m=d?5:4;for(let e=0;e<3;e++)for(let i=0;i<m;i++){if(n()<(d?.1:.24+p*.75))continue;let[f,h]=F(s+(c-s)*(e+.5+(n()-.5)*.3)/3,l+(u-l)*(i+.5+(n()-.5)*.3)/m);if(!a(f,h,16))continue;let g=d&&n()<.8,_=g?9+n()*7:7.5+n()*3.5,v=g?15+n()*8:8.5+n()*4;o(f,h,Math.max(_,v)*.62)&&r.push({kind:g?`store`:`house`,x:f,z:h,y:t(f,h),w:_,d:v,yaw:ee+(g||n()<.6?0:A/2)+(n()-.5)*.05,tone:k(n()*8),floors:g?2+(n()<.3):1+(n()<.62)})}}for(let e=0;e<4200&&i.length<760;e++){let e=-860+n()*800,o=-450+n()*1e3,[s,c]=F(e,o);a(s,c,10)&&(ve.some(t=>Math.abs(t-e)<6.5)||_e.some(e=>Math.abs(e-o)<6.5)||r.some(e=>O(e.x-s,e.z-c)<Math.max(e.w,e.d)*.75+2.5)||i.push({x:s,z:c,y:t(s,c),h:8+n()*9,pine:n()<.3}))}return{buildings:r,trees:i}}function xe(e){let[t,n]=F(235,0);return{x:t,z:n,heading:e===`upwind`?304:244,direction:e===`upwind`?124:304}}function L(e,t,n,r,i=!1){let[a,o]=I(e,t),s=Math.abs((n-34+450)%180-90),c=Math.hypot(a-152.5,Math.max(0,Math.abs(o)-40)),l=Math.abs(r),u=!i&&c>=7&&c<=9&&o>-36&&o<40&&s<=30&&l<=1;return{distance:c,angle:s,knots:l,ready:u,score:u?Math.round(100-40*l-40*s/30):0}}var Se=([e,t],[n,r],[i,a])=>(n-e)*(a-t)-(r-t)*(i-e),Ce=([e,t],[n,r])=>Math.hypot(e-n,t-r),we=([e,t])=>[(e[0]+t[0])/2,(e[1]+t[1])/2];function R(e,t,n){if(!n(...t)||e.some(e=>Ce(e,t)<35))return!1;if(e.length===1){let[r,i]=e[0],a=Math.ceil(Ce(e[0],t)/3);for(let e=1;e<a;e++)if(!n(r+(t[0]-r)*e/a,i+(t[1]-i)*e/a))return!1}return!0}function Te(e,t,n){let[r,i]=e;return{course:e,prev:t,side:Math.sign(Se(r,i,t)),last:n,gun:n+10,next:0,sweep:0,penalties:[],elapsed:0,finished:!1}}function z(e){return e.next>=2&&e.next<e.course.length?e.course[e.next]:we(e.course)}function Ee(e,t){e.penalties.at(-1)!==t&&e.penalties.push(t),e.message=t}function De(e,t,n){if(e.finished)return;let{course:r,prev:i,side:a,next:o}=e,[s,c]=r;e.prev=t;let l=Se(s,c,i)*a,u=Se(s,c,t)*a,d=Se(i,t,s)*Se(i,t,c)<=0;if(e.elapsed=Math.max(0,n-e.gun),o===0){l>=0&&u<0&&d&&(n-(n-e.last)*u/(u-l)<e.gun?Ee(e,`Early start · Return and cross again`):(e.next=2,e.message=``)),e.last=n,u>0&&(e.message=``);return}if(o===r.length){l<=0&&u>0&&d&&(e.finished=!0,e.message=``);return}let f=r[o];if(Ce(f,t)>25){e.sweep=0,e.message=``;for(let n=o+1;n<r.length;n++)if(Ce(r[n],t)<12){Ee(e,`Skipped mark `+(o-1));break}return}if(Ce(f,i)>25)return;if(Ce(f,t)<1.2||Ce(f,i)<1.2){e.sweep=0,Ee(e,`Touch · Round mark `+(o-1)+` again`);return}let[p,m,h]=f,g=Math.atan2(Se(f,i,t),(i[0]-p)*(t[0]-p)+(i[1]-m)*(t[1]-m));e.sweep+=g*h,e.sweep<-Math.PI/3&&Ee(e,`Wrong side · Round mark `+(o-1)+` again`),e.sweep>=Math.PI*.4&&(e.next++,e.message=``,e.sweep=0)}function Oe(e,t){if(e.finished)return`Finished · `+e.elapsed.toFixed(1)+` s · `+e.penalties.length+` faults`;if(e.message)return e.message;if(t<e.gun)return`Start in `+Math.ceil(e.gun-t)+` s`;let n=e.course[e.next];return(e.next?n?`Mark `+(e.next-1)+` to `+(n[2]<0?`port`:`starboard`):`Cross finish`:`Cross start`)+` · `+e.elapsed.toFixed(1)+` s`}var ke=Math.PI/180,Ae=e=>(e+360)%360,{sin:je,cos:Me,atan2:Ne,hypot:Pe,abs:Fe}=Math;function Ie(e,t){let{course:n,side:r,gun:i}=e,[[a,o],[s,c]]=n,l=Pe(s-a,c-o),u=(o-c)*r/l,d=(s-a)*r/l;return[`Kite`,`Swift`,`Tern`].map((e,r)=>{let l=(r+1)/4,f=a+(s-a)*l,p=o+(c-o)*l,m=[f+u*9,p+d*9];return t(...m)?{name:e,id:`race-`+r,x:m[0],z:m[1],speed:0,sail:!0,length:6,course:Ae(Ne(-u,d)/ke),tack:r===1?-1:1,pace:.45+.024*r,gate:[f,p],nx:u,nz:d,run:Te(n,m,i-10)}:null}).filter(Boolean)}function Le(e){let{run:t,nx:n,nz:r,x:i,z:a}=e;if(!t.next||t.next===t.course.length){let[i,a]=t.next?we(t.course):e.gate,o=t.next?8:-8;return[i+n*o,a+r*o]}let[o,s,c]=z(t),l=i-o,u=a-s;if(Pe(l,u)>24)return[o,s];let d=Ne(u,l)+c*.86;return[o+14*Me(d),s+14*je(d)]}function Re(e,t,n,r,i,a){let{run:o,x:s,z:c}=e;if(o.finished||i<o.gun){e.speed=0;return}let[l,u]=Le(e),d=Ae(Ne(l-s,c-u)/ke),f=(d-n+540)%360-180,p=d;Fe(f)<46?(f*e.tack<-28&&(e.tack*=-1),p=Ae(n+e.tack*46)):e.tack=Math.sign(f);let m=(p-e.course+540)%360-180;e.course=Ae(e.course+Math.max(-32*r,Math.min(32*r,m)));let h=Fe((e.course-n+540)%360-180),g=Math.min(1,Math.max(0,(h-28)/24)),_=Math.min(7,t*e.pace)*g*(.74+.26*je(h*ke));e.speed+=(_-e.speed)*(1-Math.exp(-r*.8));let v=e.speed*.51444*r,y=s+v*je(e.course*ke),b=c-v*Me(e.course*ke);a(y,b)?(e.x=y,e.z=b):(e.speed=0,e.tack*=-1,e.course=Ae(e.course+90)),De(o,[e.x,e.z],i)}function ze(e,t){return[{name:`You`,run:e},...t].map(({name:e,run:t})=>{let[n,r]=z(t);return{name:e,leg:t.next,remaining:Pe(n-t.prev[0],r-t.prev[1]),time:t.finished?t.elapsed:1/0,faults:t.penalties.length}}).sort((e,t)=>e.time-t.time||t.leg-e.leg||e.remaining-t.remaining)}var Be=1e3,Ve=1001,He=1002,Ue=1003,We=1004,Ge=1005,Ke=1006,qe=1007,Je=1008,Ye=1009,Xe=1010,Ze=1011,Qe=1012,$e=1013,et=1014,tt=1015,nt=1016,rt=1017,it=1018,at=1020,ot=35902,st=35899,ct=1021,lt=1022,ut=1023,dt=1026,ft=1027,pt=1028,mt=1029,ht=1030,gt=1031,_t=1033,vt=33776,yt=33777,bt=33778,xt=33779,St=35840,Ct=35841,wt=35842,Tt=35843,Et=36196,Dt=37492,Ot=37496,kt=37488,At=37489,jt=37490,Mt=37491,Nt=37808,Pt=37809,Ft=37810,It=37811,Lt=37812,Rt=37813,zt=37814,Bt=37815,Vt=37816,Ht=37817,Ut=37818,Wt=37819,Gt=37820,Kt=37821,qt=36492,Jt=36494,Yt=36495,Xt=36283,Zt=36284,Qt=36285,$t=36286,en=2300,tn=2301,nn=2302,rn=2303,an=2400,on=2401,sn=2402,cn=3200,ln=`srgb`,un=`srgb-linear`,dn=`linear`,fn=`srgb`,pn=7680,mn=35044,hn=2e3;function gn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function _n(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function vn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function yn(){let e=vn(`canvas`);return e.style.display=`block`,e}var bn={};function xn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Sn(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=Sn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=Sn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Cn(...e){let t=e.join(` `);t in bn||(bn[t]=!0,B(...e))}function wn(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var Tn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},En=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Dn=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),On=Math.PI/180,kn=180/Math.PI;function An(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Dn[e&255]+Dn[e>>8&255]+Dn[e>>16&255]+Dn[e>>24&255]+`-`+Dn[t&255]+Dn[t>>8&255]+`-`+Dn[t>>16&15|64]+Dn[t>>24&255]+`-`+Dn[n&63|128]+Dn[n>>8&255]+`-`+Dn[n>>16&255]+Dn[n>>24&255]+Dn[r&255]+Dn[r>>8&255]+Dn[r>>16&255]+Dn[r>>24&255]).toLowerCase()}function jn(e,t,n){return Math.max(t,Math.min(n,e))}function Mn(e,t){return(e%t+t)%t}function Nn(e,t,n){return(1-n)*e+n*t}function Pn(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Fn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function In(e,t){if(t.constructor===Float32Array)return e;let n=Fn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Ln(e,t){if(t.constructor===Float32Array)return e;let n=Fn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var H=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=jn(this.x,e.x,t.x),this.y=jn(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=jn(this.x,e,t),this.y=jn(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(jn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(jn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Rn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(jn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Bn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Bn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=jn(this.x,e.x,t.x),this.y=jn(this.y,e.y,t.y),this.z=jn(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=jn(this.x,e,t),this.y=jn(this.y,e,t),this.z=jn(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(jn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return zn.copy(this).projectOnVector(e),this.sub(zn)}reflect(e){return this.sub(zn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(jn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},zn=new U,Bn=new Rn,Vn=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Cn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Hn.makeScale(e,t)),this}rotate(e){return Cn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Hn.makeRotation(-e)),this}translate(e,t){return Cn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Hn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Hn=new Vn,Un=new Vn().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wn=new Vn().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gn(){let e={enabled:!0,workingColorSpace:un,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=qn(e.r),e.g=qn(e.g),e.b=qn(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Jn(e.r),e.g=Jn(e.g),e.b=Jn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?dn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[un]:{primaries:t,whitePoint:r,transfer:dn,toXYZ:Un,fromXYZ:Wn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:t,whitePoint:r,transfer:fn,toXYZ:Un,fromXYZ:Wn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}}),e}var Kn=Gn();function qn(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Jn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Yn,Xn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Yn===void 0&&(Yn=vn(`canvas`)),Yn.width=e.width,Yn.height=e.height;let t=Yn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Yn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=vn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=qn(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(qn(t[e]/255)*255):t[e]=qn(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Zn=0,Qn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Zn++}),this.uuid=An(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push($n(r[t].image)):e.push($n(r[t]))}else e=$n(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function $n(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Xn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var er=0,tr=new U,nr=class e extends En{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Ve,i=Ve,a=Ke,o=Je,s=ut,c=Ye,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:er++}),this.uuid=An(),this.name=``,this.source=new Qn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new H(0,0),this.repeat=new H(1,1),this.center=new H(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Vn,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(tr).x}get height(){return this.source.getSize(tr).y}get depth(){return this.source.getSize(tr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Be:e.x-=Math.floor(e.x);break;case Ve:e.x=e.x<0?0:1;break;case He:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Be:e.y-=Math.floor(e.y);break;case Ve:e.y=e.y<0?0:1;break;case He:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nr.DEFAULT_IMAGE=null,nr.DEFAULT_MAPPING=300,nr.DEFAULT_ANISOTROPY=1;var rr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=jn(this.x,e.x,t.x),this.y=jn(this.y,e.y,t.y),this.z=jn(this.z,e.z,t.z),this.w=jn(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=jn(this.x,e,t),this.y=jn(this.y,e,t),this.z=jn(this.z,e,t),this.w=jn(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(jn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ir=class extends En{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ke,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new rr(0,0,e,t),this.scissorTest=!1,this.viewport=new rr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new nr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ke,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Qn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ar=class extends ir{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},or=class extends nr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ue,this.minFilter=Ue,this.wrapR=Ve,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},sr=class extends nr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ue,this.minFilter=Ue,this.wrapR=Ve,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},cr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/lr.setFromMatrixColumn(e,0).length(),i=1/lr.setFromMatrixColumn(e,1).length(),a=1/lr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(dr,e,fr)}lookAt(e,t,n){let r=this.elements;return hr.subVectors(e,t),hr.lengthSq()===0&&(hr.z=1),hr.normalize(),pr.crossVectors(n,hr),pr.lengthSq()===0&&(Math.abs(n.z)===1?hr.x+=1e-4:hr.z+=1e-4,hr.normalize(),pr.crossVectors(n,hr)),pr.normalize(),mr.crossVectors(hr,pr),r[0]=pr.x,r[4]=mr.x,r[8]=hr.x,r[1]=pr.y,r[5]=mr.y,r[9]=hr.y,r[2]=pr.z,r[6]=mr.z,r[10]=hr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=lr.set(r[0],r[1],r[2]).length(),o=lr.set(r[4],r[5],r[6]).length(),s=lr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ur.copy(this);let c=1/a,l=1/o,u=1/s;return ur.elements[0]*=c,ur.elements[1]*=c,ur.elements[2]*=c,ur.elements[4]*=l,ur.elements[5]*=l,ur.elements[6]*=l,ur.elements[8]*=u,ur.elements[9]*=u,ur.elements[10]*=u,t.setFromRotationMatrix(ur),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=hn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=hn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},lr=new U,ur=new cr,dr=new U(0,0,0),fr=new U(1,1,1),pr=new U,mr=new U,hr=new U,gr=new cr,_r=new Rn,vr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(jn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-jn(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(jn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-jn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(jn(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-jn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return gr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return _r.setFromEuler(this),this.setFromQuaternion(_r,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};vr.DEFAULT_ORDER=`XYZ`;var yr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},br=0,xr=new U,Sr=new Rn,Cr=new cr,wr=new U,Tr=new U,Er=new U,Dr=new Rn,Or=new U(1,0,0),kr=new U(0,1,0),Ar=new U(0,0,1),jr={type:`added`},Mr={type:`removed`},Nr={type:`childadded`,child:null},Pr={type:`childremoved`,child:null},Fr=class e extends En{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:br++}),this.uuid=An(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new U,n=new vr,r=new Rn,i=new U(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new cr},normalMatrix:{value:new Vn}}),this.matrix=new cr,this.matrixWorld=new cr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new yr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Sr.setFromAxisAngle(e,t),this.quaternion.multiply(Sr),this}rotateOnWorldAxis(e,t){return Sr.setFromAxisAngle(e,t),this.quaternion.premultiply(Sr),this}rotateX(e){return this.rotateOnAxis(Or,e)}rotateY(e){return this.rotateOnAxis(kr,e)}rotateZ(e){return this.rotateOnAxis(Ar,e)}translateOnAxis(e,t){return xr.copy(e).applyQuaternion(this.quaternion),this.position.add(xr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Or,e)}translateY(e){return this.translateOnAxis(kr,e)}translateZ(e){return this.translateOnAxis(Ar,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Cr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?wr.copy(e):wr.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cr.lookAt(Tr,wr,this.up):Cr.lookAt(wr,Tr,this.up),this.quaternion.setFromRotationMatrix(Cr),r&&(Cr.extractRotation(r.matrixWorld),Sr.setFromRotationMatrix(Cr),this.quaternion.premultiply(Sr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(V(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(jr),Nr.child=e,this.dispatchEvent(Nr),Nr.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Mr),Pr.child=e,this.dispatchEvent(Pr),Pr.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Cr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Cr.multiply(e.parent.matrixWorld)),e.applyMatrix4(Cr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(jr),Nr.child=e,this.dispatchEvent(Nr),Nr.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,e,Er),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,Dr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Fr.DEFAULT_UP=new U(0,1,0),Fr.DEFAULT_MATRIX_AUTO_UPDATE=!0,Fr.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ir=class extends Fr{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Lr={type:`move`},Rr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ir,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ir,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ir,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Lr)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ir;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},zr={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Br={h:0,s:0,l:0},Vr={h:0,s:0,l:0};function Hr(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var W=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Kn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Kn.workingColorSpace){return this.r=e,this.g=t,this.b=n,Kn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Kn.workingColorSpace){if(e=Mn(e,1),t=jn(t,0,1),n=jn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Hr(i,r,e+1/3),this.g=Hr(i,r,e),this.b=Hr(i,r,e-1/3)}return Kn.colorSpaceToWorking(this,r),this}setStyle(e,t=ln){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ln){let n=zr[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qn(e.r),this.g=qn(e.g),this.b=qn(e.b),this}copyLinearToSRGB(e){return this.r=Jn(e.r),this.g=Jn(e.g),this.b=Jn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ln){return Kn.workingToColorSpace(Ur.copy(this),e),Math.round(jn(Ur.r*255,0,255))*65536+Math.round(jn(Ur.g*255,0,255))*256+Math.round(jn(Ur.b*255,0,255))}getHexString(e=ln){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Kn.workingColorSpace){Kn.workingToColorSpace(Ur.copy(this),t);let n=Ur.r,r=Ur.g,i=Ur.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Kn.workingColorSpace){return Kn.workingToColorSpace(Ur.copy(this),t),e.r=Ur.r,e.g=Ur.g,e.b=Ur.b,e}getStyle(e=ln){Kn.workingToColorSpace(Ur.copy(this),e);let t=Ur.r,n=Ur.g,r=Ur.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Br),this.setHSL(Br.h+e,Br.s+t,Br.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Br),e.getHSL(Vr);let n=Nn(Br.h,Vr.h,t),r=Nn(Br.s,Vr.s,t),i=Nn(Br.l,Vr.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ur=new W;W.NAMES=zr;var Wr=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new W(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Gr=class extends Fr{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vr,this.environmentIntensity=1,this.environmentRotation=new vr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Kr=new U,qr=new U,Jr=new U,Yr=new U,Xr=new U,Zr=new U,Qr=new U,$r=new U,ei=new U,ti=new U,ni=new rr,ri=new rr,ii=new rr,ai=class e{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Kr.subVectors(e,t),r.cross(Kr);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Kr.subVectors(r,t),qr.subVectors(n,t),Jr.subVectors(e,t);let a=Kr.dot(Kr),o=Kr.dot(qr),s=Kr.dot(Jr),c=qr.dot(qr),l=qr.dot(Jr),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Yr)!==null&&Yr.x>=0&&Yr.y>=0&&Yr.x+Yr.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Yr)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Yr.x),s.addScaledVector(a,Yr.y),s.addScaledVector(o,Yr.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ni.setScalar(0),ri.setScalar(0),ii.setScalar(0),ni.fromBufferAttribute(e,t),ri.fromBufferAttribute(e,n),ii.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ni,i.x),a.addScaledVector(ri,i.y),a.addScaledVector(ii,i.z),a}static isFrontFacing(e,t,n,r){return Kr.subVectors(n,t),qr.subVectors(e,t),Kr.cross(qr).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Kr.subVectors(this.c,this.b),qr.subVectors(this.a,this.b),Kr.cross(qr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Xr.subVectors(r,n),Zr.subVectors(i,n),$r.subVectors(e,n);let s=Xr.dot($r),c=Zr.dot($r);if(s<=0&&c<=0)return t.copy(n);ei.subVectors(e,r);let l=Xr.dot(ei),u=Zr.dot(ei);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Xr,a);ti.subVectors(e,i);let f=Xr.dot(ti),p=Zr.dot(ti);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Zr,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Qr.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Qr,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Xr,a).addScaledVector(Zr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},oi=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ci.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ci.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ci.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ci):ci.fromBufferAttribute(r,t),ci.applyMatrix4(e.matrixWorld),this.expandByPoint(ci);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),li.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),li.copy(e.boundingBox)),li.applyMatrix4(e.matrixWorld),this.union(li)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ci),ci.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(gi),_i.subVectors(this.max,gi),ui.subVectors(e.a,gi),di.subVectors(e.b,gi),fi.subVectors(e.c,gi),pi.subVectors(di,ui),mi.subVectors(fi,di),hi.subVectors(ui,fi);let t=[0,-pi.z,pi.y,0,-mi.z,mi.y,0,-hi.z,hi.y,pi.z,0,-pi.x,mi.z,0,-mi.x,hi.z,0,-hi.x,-pi.y,pi.x,0,-mi.y,mi.x,0,-hi.y,hi.x,0];return!bi(t,ui,di,fi,_i)||(t=[1,0,0,0,1,0,0,0,1],!bi(t,ui,di,fi,_i))?!1:(vi.crossVectors(pi,mi),t=[vi.x,vi.y,vi.z],bi(t,ui,di,fi,_i))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ci).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ci).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(si)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},si=[new U,new U,new U,new U,new U,new U,new U,new U],ci=new U,li=new oi,ui=new U,di=new U,fi=new U,pi=new U,mi=new U,hi=new U,gi=new U,_i=new U,vi=new U,yi=new U;function bi(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){yi.fromArray(e,a);let o=i.x*Math.abs(yi.x)+i.y*Math.abs(yi.y)+i.z*Math.abs(yi.z),s=t.dot(yi),c=n.dot(yi),l=r.dot(yi);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var xi=new U,Si=new H,Ci=0,wi=class extends En{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ci++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=mn,this.updateRanges=[],this.gpuType=tt,this.version=0,this._normalizationScale=e===void 0?void 0:Fn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Si.fromBufferAttribute(this,t),Si.applyMatrix3(e),this.setXY(t,Si.x,Si.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xi.fromBufferAttribute(this,t),xi.applyMatrix3(e),this.setXYZ(t,xi.x,xi.y,xi.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xi.fromBufferAttribute(this,t),xi.applyMatrix4(e),this.setXYZ(t,xi.x,xi.y,xi.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xi.fromBufferAttribute(this,t),xi.applyNormalMatrix(e),this.setXYZ(t,xi.x,xi.y,xi.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xi.fromBufferAttribute(this,t),xi.transformDirection(e),this.setXYZ(t,xi.x,xi.y,xi.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?In(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Ln(e,this.array):Math.round(e*t)}},Ti=class extends wi{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Ei=class extends wi{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Di=class extends wi{constructor(e,t,n){super(new Float32Array(e),t,n)}},Oi=new oi,ki=new U,Ai=new U,ji=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Oi.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ki.subVectors(e,this.center);let t=ki.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ki,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ai.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ki.copy(e.center).add(Ai)),this.expandByPoint(ki.copy(e.center).sub(Ai))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Mi=0,Ni=new cr,Pi=new Fr,Fi=new U,Ii=new oi,Li=new oi,Ri=new U,zi=class e extends En{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mi++}),this.uuid=An(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(gn(e)?Ei:Ti)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Vn().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ni.makeRotationFromQuaternion(e),this.applyMatrix4(Ni),this}rotateX(e){return Ni.makeRotationX(e),this.applyMatrix4(Ni),this}rotateY(e){return Ni.makeRotationY(e),this.applyMatrix4(Ni),this}rotateZ(e){return Ni.makeRotationZ(e),this.applyMatrix4(Ni),this}translate(e,t,n){return Ni.makeTranslation(e,t,n),this.applyMatrix4(Ni),this}scale(e,t,n){return Ni.makeScale(e,t,n),this.applyMatrix4(Ni),this}lookAt(e){return Pi.lookAt(e),Pi.updateMatrix(),this.applyMatrix4(Pi.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fi).negate(),this.translate(Fi.x,Fi.y,Fi.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Di(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Ii.setFromBufferAttribute(n),this.morphTargetsRelative?(Ri.addVectors(this.boundingBox.min,Ii.min),this.boundingBox.expandByPoint(Ri),Ri.addVectors(this.boundingBox.max,Ii.max),this.boundingBox.expandByPoint(Ri)):(this.boundingBox.expandByPoint(Ii.min),this.boundingBox.expandByPoint(Ii.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ji);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new U,1/0);else if(e){let n=this.boundingSphere.center;if(Ii.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Li.setFromBufferAttribute(n),this.morphTargetsRelative?(Ri.addVectors(Ii.min,Li.min),Ii.expandByPoint(Ri),Ri.addVectors(Ii.max,Li.max),Ii.expandByPoint(Ri)):(Ii.expandByPoint(Li.min),Ii.expandByPoint(Li.max))}Ii.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Ri.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Ri));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Ri.fromBufferAttribute(a,t),o&&(Fi.fromBufferAttribute(e,t),Ri.add(Fi)),r=Math.max(r,n.distanceToSquared(Ri))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new wi(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new U,s[e]=new U;let l=new U,u=new U,d=new U,f=new H,p=new H,m=new H,h=new U,g=new U;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new U,b=new U,x=new U,S=new U;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new wi(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new U,i=new U,a=new U,o=new U,s=new U,c=new U,l=new U,u=new U;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ri.fromBufferAttribute(e,t),Ri.normalize(),e.setXYZ(t,Ri.x,Ri.y,Ri.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wi(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Bi=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=mn,this.updateRanges=[],this.version=0,this.uuid=An()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Vi(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Vi(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Vi(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=An()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var Hi=new U,Ui=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Fn(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Hi.fromBufferAttribute(this,t),Hi.applyMatrix4(e),this.setXYZ(t,Hi.x,Hi.y,Hi.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Hi.fromBufferAttribute(this,t),Hi.applyNormalMatrix(e),this.setXYZ(t,Hi.x,Hi.y,Hi.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Hi.fromBufferAttribute(this,t),Hi.transformDirection(e),this.setXYZ(t,Hi.x,Hi.y,Hi.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){xn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new wi(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){xn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?In(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Ln(e,this.data.array):Math.round(e*t)}},Wi=new U,Gi=new U,Ki=new Vn,qi=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Wi.subVectors(n,t).cross(Gi.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Wi),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ki.getNormalMatrix(e),r=this.coplanarPoint(Wi).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ji=0,Yi=class extends En{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ji++}),this.uuid=An(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new W(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=pn,this.stencilZFail=pn,this.stencilZPass=pn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new W().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new qi().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new H().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new H().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Xi=class extends Yi{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new W(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Zi,Qi=new U,$i=new U,ea=new U,ta=new H,na=new H,ra=new cr,ia=new U,aa=new U,oa=new U,sa=new H,ca=new H,la=new H,ua=class extends Fr{constructor(e=new Xi){if(super(),this.isSprite=!0,this.type=`Sprite`,Zi===void 0){Zi=new zi;let e=new Bi(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Zi.setIndex([0,1,2,0,2,3]),Zi.setAttribute(`position`,new Ui(e,3,0,!1)),Zi.setAttribute(`uv`,new Ui(e,2,3,!1))}this.geometry=Zi,this.material=e,this.center=new H(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&V(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),$i.setFromMatrixScale(this.matrixWorld),ra.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ea.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&$i.multiplyScalar(-ea.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;da(ia.set(-.5,-.5,0),ea,a,$i,r,i),da(aa.set(.5,-.5,0),ea,a,$i,r,i),da(oa.set(.5,.5,0),ea,a,$i,r,i),sa.set(0,0),ca.set(1,0),la.set(1,1);let o=e.ray.intersectTriangle(ia,aa,oa,!1,Qi);if(o===null&&(da(aa.set(-.5,.5,0),ea,a,$i,r,i),ca.set(0,1),o=e.ray.intersectTriangle(ia,oa,aa,!1,Qi),o===null))return;let s=e.ray.origin.distanceTo(Qi);s<e.near||s>e.far||t.push({distance:s,point:Qi.clone(),uv:ai.getInterpolation(Qi,ia,aa,oa,sa,ca,la,new H),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function da(e,t,n,r,i,a){ta.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?na.copy(ta):(na.x=a*ta.x-i*ta.y,na.y=i*ta.x+a*ta.y),e.copy(t),e.x+=na.x,e.y+=na.y,e.applyMatrix4(ra)}var fa=new U,pa=new U,ma=new U,ha=new U,ga=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,fa)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=fa.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(fa.copy(this.origin).addScaledVector(this.direction,t),fa.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){pa.copy(e).add(t).multiplyScalar(.5),ma.copy(t).sub(e).normalize(),ha.copy(this.origin).sub(pa);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ma),o=ha.dot(this.direction),s=-ha.dot(ma),c=ha.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(pa).addScaledVector(ma,d),f}intersectSphere(e,t){if(e.radius<0)return null;fa.subVectors(e.center,this.origin);let n=fa.dot(this.direction),r=fa.dot(fa)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,fa)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,ne=O-P*A,re=k-F*A,ie=j-P*N,ae=M-F*N,oe=ie*re-ae*ne,se=ee*ae-te*ie,ce=ne*te-re*ee;if(r){if(oe<0||se<0||ce<0)return null}else if((oe<0||se<0||ce<0)&&(oe>0||se>0||ce>0))return null;let le=oe+se+ce;if(le===0)return null;let ue=I*(oe*D+se*A+ce*N);return(le>0?ue<0:ue>0)?null:this.at(ue/le,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_a=class extends Yi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new W(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},va=new cr,ya=new ga,ba=new ji,xa=new U,Sa=new U,Ca=new U,wa=new U,Ta=new U,Ea=new U,Da=new U,Oa=new U,ka=class extends Fr{constructor(e=new zi,t=new _a){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Ea.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ta.fromBufferAttribute(s,e),a?Ea.addScaledVector(Ta,r):Ea.addScaledVector(Ta.sub(t),r))}t.add(Ea)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ba.copy(n.boundingSphere),ba.applyMatrix4(i),ya.copy(e.ray).recast(e.near),ba.containsPoint(ya.origin)===!1&&(ya.intersectSphere(ba,xa)===null||ya.origin.distanceToSquared(xa)>(e.far-e.near)**2)||(va.copy(i).invert(),ya.copy(e.ray).applyMatrix4(va),(n.boundingBox===null||ya.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ya)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=ja(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=ja(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=ja(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=ja(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Aa(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Oa.copy(s),Oa.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Oa);return l<n.near||l>n.far?null:{distance:l,point:Oa.clone(),object:e}}function ja(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Sa),e.getVertexPosition(c,Ca),e.getVertexPosition(l,wa);let u=Aa(e,t,n,r,Sa,Ca,wa,Da);if(u){let e=new U;ai.getBarycoord(Da,Sa,Ca,wa,e),i&&(u.uv=ai.getInterpolatedAttribute(i,s,c,l,e,new H)),a&&(u.uv1=ai.getInterpolatedAttribute(a,s,c,l,e,new H)),o&&(u.normal=ai.getInterpolatedAttribute(o,s,c,l,e,new U),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new U,materialIndex:0};ai.getNormal(Sa,Ca,wa,t.normal),u.face=t,u.barycoord=e}return u}var Ma=class extends nr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=Ue,l=Ue,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Na=class extends wi{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Pa=new cr,Fa=new cr,Ia=[],La=new oi,Ra=new cr,za=new ka,Ba=new ji,Va=class extends ka{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Na(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ra)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new oi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Pa),La.copy(e.boundingBox).applyMatrix4(Pa),this.boundingBox.union(La)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ji),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Pa),Ba.copy(e.boundingSphere).applyMatrix4(Pa),this.boundingSphere.union(Ba)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(za.geometry=this.geometry,za.material=this.material,za.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ba.copy(this.boundingSphere),Ba.applyMatrix4(n),e.ray.intersectsSphere(Ba)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Pa),Fa.multiplyMatrices(n,Pa),za.matrixWorld=Fa,za.raycast(e,Ia);for(let e=0,n=Ia.length;e<n;e++){let n=Ia[e];n.instanceId=i,n.object=this,t.push(n)}Ia.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Na(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ma(new Float32Array(r*this.count),r,this.count,pt,tt));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ha=new ji,Ua=new H(.5,.5),Wa=new U,Ga=class{constructor(e=new qi,t=new qi,n=new qi,r=new qi,i=new qi,a=new qi){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=hn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ha.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ha.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ha)}intersectsSprite(e){return Ha.center.set(0,0,0),Ha.radius=.7071067811865476+Ua.distanceTo(e.center),Ha.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ha)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Wa.x=r.normal.x>0?e.max.x:e.min.x,Wa.y=r.normal.y>0?e.max.y:e.min.y,Wa.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Wa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ka=new cr,qa=class e{constructor(){this.coordinateSystem=hn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Ka.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Ga),n[e].setFromProjectionMatrix(Ka,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Ga),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Ja=class extends Yi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new W(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ya=new U,Xa=new U,Za=new cr,Qa=new ga,$a=new ji,eo=new U,to=new U,no=class extends Fr{constructor(e=new zi,t=new Ja){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Ya.fromBufferAttribute(t,e-1),Xa.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Ya.distanceTo(Xa);e.setAttribute(`lineDistance`,new Di(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$a.copy(n.boundingSphere),$a.applyMatrix4(r),$a.radius+=i,e.ray.intersectsSphere($a)===!1)return;Za.copy(r).invert(),Qa.copy(e.ray).applyMatrix4(Za);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=ro(this,e,Qa,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=ro(this,e,Qa,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=ro(this,e,Qa,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=ro(this,e,Qa,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function ro(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Ya.fromBufferAttribute(s,i),Xa.fromBufferAttribute(s,a),n.distanceSqToSegment(Ya,Xa,eo,to)>r)return;eo.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(eo);if(!(c<t.near||c>t.far))return{distance:c,point:to.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var io=new U,ao=new U,oo=class extends no{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)io.fromBufferAttribute(t,e),ao.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+io.distanceTo(ao);e.setAttribute(`lineDistance`,new Di(n,1))}else B(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},so=class extends Yi{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new W(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},co=new cr,lo=new ga,uo=new ji,fo=new U,po=class extends Fr{constructor(e=new zi,t=new so){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),uo.copy(n.boundingSphere),uo.applyMatrix4(r),uo.radius+=i,e.ray.intersectsSphere(uo)===!1)return;co.copy(r).invert(),lo.copy(e.ray).applyMatrix4(co);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);fo.fromBufferAttribute(l,n),mo(fo,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)fo.fromBufferAttribute(l,a),mo(fo,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function mo(e,t,n,r,i,a,o){let s=lo.distanceSqToPoint(e);if(s<n){let n=new U;lo.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var ho=class extends nr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},go=class extends nr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},_o=class extends nr{constructor(e,t,n=et,r,i,a,o=Ue,s=Ue,c,l=dt,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Qn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},vo=class extends _o{constructor(e,t=et,n=301,r,i,a=Ue,o=Ue,s,c=dt){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},yo=class extends nr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},bo=class e extends zi{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Di(c,3)),this.setAttribute(`normal`,new Di(l,3)),this.setAttribute(`uv`,new Di(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new U;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},xo=class e extends zi{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new Di(u,3)),this.setAttribute(`normal`,new Di(d,3)),this.setAttribute(`uv`,new Di(f,2));function _(){let a=new U,_=new U,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new H,m=new U,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},So=class e extends xo{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Co=class e extends zi{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new Di(i,3)),this.setAttribute(`normal`,new Di(i.slice(),3)),this.setAttribute(`uv`,new Di(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new U,r=new U,i=new U;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new U;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new U;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new U,t=new U,n=new U,r=new U,o=new H,s=new H,c=new H;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},wo=class e extends Co{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},To=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new H:new U);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new U,r=[],i=[],a=[],o=new U,s=new cr;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new U)}i[0]=new U,a[0]=new U;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(jn(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(jn(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Eo=class extends To{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new H){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Do=class extends Eo{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Oo(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var ko=new U,Ao=new U,jo=new Oo,Mo=new Oo,No=new Oo,Po=class extends To{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new U){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Ao.subVectors(r[0],r[1]).add(r[0]),c=Ao);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(ko.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=ko),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),jo.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Mo.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),No.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(jo.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Mo.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),No.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(jo.calc(s),Mo.calc(s),No.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Fo(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Io(e,t){let n=1-e;return n*n*t}function Lo(e,t){return 2*(1-e)*e*t}function Ro(e,t){return e*e*t}function zo(e,t,n,r){return Io(e,t)+Lo(e,n)+Ro(e,r)}function Bo(e,t){let n=1-e;return n*n*n*t}function Vo(e,t){let n=1-e;return 3*n*n*e*t}function Ho(e,t){return 3*(1-e)*e*e*t}function Uo(e,t){return e*e*e*t}function Wo(e,t,n,r,i){return Bo(e,t)+Vo(e,n)+Ho(e,r)+Uo(e,i)}var Go=class extends To{constructor(e=new H,t=new H,n=new H,r=new H){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Wo(e,r.x,i.x,a.x,o.x),Wo(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ko=class extends To{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Wo(e,r.x,i.x,a.x,o.x),Wo(e,r.y,i.y,a.y,o.y),Wo(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qo=class extends To{constructor(e=new H,t=new H){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new H){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Jo=class extends To{constructor(e=new U,t=new U){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yo=class extends To{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(zo(e,r.x,i.x,a.x),zo(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Xo=class extends To{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(zo(e,r.x,i.x,a.x),zo(e,r.y,i.y,a.y),zo(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zo=class extends To{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new H){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Fo(o,s.x,c.x,l.x,u.x),Fo(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this}},Qo=Object.freeze({__proto__:null,ArcCurve:Do,CatmullRomCurve3:Po,CubicBezierCurve:Go,CubicBezierCurve3:Ko,EllipseCurve:Eo,LineCurve:qo,LineCurve3:Jo,QuadraticBezierCurve:Yo,QuadraticBezierCurve3:Xo,SplineCurve:Zo}),$o=class extends To{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Qo[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Qo[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},es=class extends $o{constructor(e){super(),this.type=`Path`,this.currentPoint=new H,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new qo(this.currentPoint.clone(),new H(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Yo(this.currentPoint.clone(),new H(e,t),new H(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new Go(this.currentPoint.clone(),new H(e,t),new H(n,r),new H(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Zo([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Eo(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},ts=class extends es{constructor(e){super(e),this.uuid=An(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new es().fromJSON(n))}return this}};function ns(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=rs(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=us(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return as(a,o,n,s,c,l,0),o}function rs(e,t,n,r,i){let a;if(i===Ps(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=js(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=js(i/r|0,e[i],e[i+1],a);return a&&Cs(a,a.next)&&(Ms(a),a=a.next),a}function is(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Cs(n,n.next)||Ss(n.prev,n,n.next)===0)){if(Ms(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function as(e,t,n,r,i,a,o){if(!e)return;!o&&a&&hs(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?ss(e,r,i,a):os(e))t.push(c.i,e.i,l.i),Ms(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=cs(is(e),t),as(e,t,n,r,i,a,2)):o===2&&ls(e,t,n,r,i,a):as(is(e),t,n,r,i,a,1);break}}}function os(e){let t=e.prev,n=e,r=e.next;if(Ss(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&bs(i,s,a,c,o,l,m.x,m.y)&&Ss(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ss(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Ss(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=_s(p,m,t,n,r),v=_s(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&bs(s,u,c,d,l,f,y.x,y.y)&&Ss(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&bs(s,u,c,d,l,f,b.x,b.y)&&Ss(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&bs(s,u,c,d,l,f,y.x,y.y)&&Ss(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&bs(s,u,c,d,l,f,b.x,b.y)&&Ss(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function cs(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Cs(r,i)&&ws(r,n,n.next,i)&&Os(r,i)&&Os(i,r)&&(t.push(r.i,n.i,i.i),Ms(n),Ms(n.next),n=e=i),n=n.next}while(n!==e);return is(n)}function ls(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&xs(o,e)){let s=As(o,e);o=is(o,o.next),s=is(s,s.next),as(o,t,n,r,i,a,0),as(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function us(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=rs(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(vs(o))}i.sort(ds);for(let e=0;e<i.length;e++)n=fs(i[e],n);return n}function ds(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function fs(e,t){let n=ps(e,t);if(!n)return t;let r=As(n,e);return is(r,r.next),is(n,n.next)}function ps(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Cs(e,n))return n;do{if(Cs(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&ys(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Os(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&ms(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function ms(e,t){return Ss(e.prev,e,t.prev)<0&&Ss(t.next,e,e.next)<0}function hs(e,t,n,r){let i=e;do i.z===0&&(i.z=_s(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,gs(i)}function gs(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function _s(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function vs(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function ys(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function bs(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&ys(e,t,n,r,i,a,o,s)}function xs(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Ds(e,t)&&(Os(e,t)&&Os(t,e)&&ks(e,t)&&(Ss(e.prev,e,t.prev)||Ss(e,t.prev,t))||Cs(e,t)&&Ss(e.prev,e,e.next)>0&&Ss(t.prev,t,t.next)>0)}function Ss(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Cs(e,t){return e.x===t.x&&e.y===t.y}function ws(e,t,n,r){let i=Es(Ss(e,t,n)),a=Es(Ss(e,t,r)),o=Es(Ss(n,r,e)),s=Es(Ss(n,r,t));return!!(i!==a&&o!==s||i===0&&Ts(e,n,t)||a===0&&Ts(e,r,t)||o===0&&Ts(n,e,r)||s===0&&Ts(n,t,r))}function Ts(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Es(e){return e>0?1:e<0?-1:0}function Ds(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&ws(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Os(e,t){return Ss(e.prev,e,e.next)<0?Ss(e,t,e.next)>=0&&Ss(e,e.prev,t)>=0:Ss(e,t,e.prev)<0||Ss(e,e.next,t)<0}function ks(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function As(e,t){let n=Ns(e.i,e.x,e.y),r=Ns(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function js(e,t,n,r){let i=Ns(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Ms(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Ns(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ps(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Fs=class{static triangulate(e,t,n=2){return ns(e,t,n)}},Is=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Ls(e),Rs(n,e);let a=e.length;t.forEach(Ls);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Rs(n,t[e]);let o=Fs.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Ls(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Rs(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var zs=class e extends zi{constructor(e=new ts([new H(.5,.5),new H(-.5,.5),new H(-.5,-.5),new H(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new Di(r,3)),this.setAttribute(`uv`,new Di(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?Bs:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new U,b=new U,x=new U}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!Is.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];Is.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||V(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new H(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new H(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let F;if(p===0)F=Is.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ie(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);ie(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}F=Is.triangulateShape(e,t)}let I=F.length,ee=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],ee):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ie(x.x,x.y,x.z)):ie(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],ee):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ie(x.x,x.y,x.z)):ie(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ie(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?ie(i.x,i.y+g[s-1].y,g[s-1].x+n):ie(i.x,i.y,c+n)}}}te(),ne();function te(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<I;e++){let n=F[e];ae(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<I;e++){let n=F[e];ae(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<I;e++){let t=F[e];ae(t[2],t[1],t[0])}for(let e=0;e<I;e++){let t=F[e];ae(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ne(){let e=r.length/3,t=0;re(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];re(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function re(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ie(e,t,n){a.push(e),a.push(t),a.push(n)}function ae(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ce(o[0]),ce(o[1]),ce(o[2])}function oe(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ce(s[0]),ce(s[1]),ce(s[3]),ce(s[1]),ce(s[2]),ce(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ce(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return Vs(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Qo[i.type]().fromJSON(i)),new e(r,t.options)}},Bs={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new H(a,o),new H(s,c),new H(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new H(o,1-c),new H(l,1-d),new H(f,1-m),new H(h,1-_)]:[new H(s,1-c),new H(u,1-d),new H(p,1-m),new H(g,1-_)]}};function Vs(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var Hs=class e extends zi{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Di(p,3)),this.setAttribute(`normal`,new Di(m,3)),this.setAttribute(`uv`,new Di(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Us=class e extends zi{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new U,d=new U,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Di(p,3)),this.setAttribute(`normal`,new Di(m,3)),this.setAttribute(`uv`,new Di(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Ws=class e extends zi{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new U,f=new U,p=new U;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new Di(c,3)),this.setAttribute(`normal`,new Di(l,3)),this.setAttribute(`uv`,new Di(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Gs(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(qs(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(qs(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Ks(e){let t={};for(let n=0;n<e.length;n++){let r=Gs(e[n]);for(let e in r)t[e]=r[e]}return t}function qs(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Js(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Ys(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Kn.workingColorSpace}var Xs={clone:Gs,merge:Ks},Zs=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Qs=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$s=class extends Yi{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Zs,this.fragmentShader=Qs,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gs(e.uniforms),this.uniformsGroups=Js(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new W().setHex(r.value);break;case`v2`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new rr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Vn().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new cr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ec=class extends $s{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},tc=class extends Yi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new W(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new H(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},nc=class extends Yi{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type=`MeshPhongMaterial`,this.color=new W(0xffffff),this.specular=new W(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new H(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vr,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},rc=class extends Yi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new W(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new H(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vr,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ic=class extends Yi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=cn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ac=class extends Yi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function oc(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function sc(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var cc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},lc=class extends cc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:an,endingEnd:an}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case on:i=e,o=2*t-n;break;case sn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case on:a=e,s=2*n-t;break;case sn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},uc=class extends cc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},dc=class extends cc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},fc=class extends cc{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=hc(n,t,g,y,r);i[p]=pc(x,o,_,b,m)}return i}};function pc(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function mc(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function hc(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=pc(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=mc(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var gc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=oc(t,this.TimeBufferType),this.values=oc(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:oc(e.times,Array),values:oc(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),sc(e.settings)&&(n.settings={inTangents:oc(e.settings.inTangents,Array),outTangents:oc(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new dc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new uc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new lc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new fc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case en:t=this.InterpolantFactoryMethodDiscrete;break;case tn:t=this.InterpolantFactoryMethodLinear;break;case nn:t=this.InterpolantFactoryMethodSmooth;break;case rn:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return en;case this.InterpolantFactoryMethodLinear:return tn;case this.InterpolantFactoryMethodSmooth:return nn;case this.InterpolantFactoryMethodBezier:return rn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;sc(this.settings)&&(_c(this.settings.inTangents,e),_c(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;sc(this.settings)&&(vc(this.settings.inTangents,e),vc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&_n(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===nn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,sc(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function _c(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function vc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}gc.prototype.ValueTypeName=``,gc.prototype.TimeBufferType=Float32Array,gc.prototype.ValueBufferType=Float32Array,gc.prototype.DefaultInterpolation=tn;var yc=class extends gc{constructor(e,t,n){super(e,t,n)}};yc.prototype.ValueTypeName=`bool`,yc.prototype.ValueBufferType=Array,yc.prototype.DefaultInterpolation=en,yc.prototype.InterpolantFactoryMethodLinear=void 0,yc.prototype.InterpolantFactoryMethodSmooth=void 0;var bc=class extends gc{constructor(e,t,n,r){super(e,t,n,r)}};bc.prototype.ValueTypeName=`color`;var xc=class extends gc{constructor(e,t,n,r){super(e,t,n,r)}};xc.prototype.ValueTypeName=`number`;var Sc=class extends cc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Rn.slerpFlat(i,0,a,c-o,a,c,s);return i}},Cc=class extends gc{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Sc(this.times,this.values,this.getValueSize(),e)}};Cc.prototype.ValueTypeName=`quaternion`,Cc.prototype.InterpolantFactoryMethodSmooth=void 0;var wc=class extends gc{constructor(e,t,n){super(e,t,n)}};wc.prototype.ValueTypeName=`string`,wc.prototype.ValueBufferType=Array,wc.prototype.DefaultInterpolation=en,wc.prototype.InterpolantFactoryMethodLinear=void 0,wc.prototype.InterpolantFactoryMethodSmooth=void 0;var Tc=class extends gc{constructor(e,t,n,r){super(e,t,n,r)}};Tc.prototype.ValueTypeName=`vector`;var Ec={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(Dc(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!Dc(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function Dc(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var Oc=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},kc=class{constructor(e){this.manager=e===void 0?Oc:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};kc.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var Ac=new WeakMap,jc=class extends kc{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=Ec.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=Ac.get(a);e===void 0&&(e=[],Ac.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=vn(`img`);function s(){l(),t&&t(this);let n=Ac.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}Ac.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),Ec.remove(`image:${e}`);let n=Ac.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}Ac.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ec.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},Mc=class extends kc{constructor(e){super(e)}load(e,t,n,r){let i=new nr,a=new jc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},Nc=class extends Fr{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new W(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Pc=class extends Nc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Fr.DEFAULT_UP),this.updateMatrix(),this.groundColor=new W(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Fc=new cr,Ic=new U,Lc=new U,Rc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new H(512,512),this.mapType=Ye,this.map=null,this.mapPass=null,this.matrix=new cr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ga,this._frameExtents=new H(1,1),this._viewportCount=1,this._viewports=[new rr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ic.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ic),Lc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Lc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Fc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Fc,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Fc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},zc=new U,Bc=new Rn,Vc=new U,Hc=class extends Fr{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new cr,this.projectionMatrix=new cr,this.projectionMatrixInverse=new cr,this.coordinateSystem=hn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(zc,Bc,Vc),Vc.x===1&&Vc.y===1&&Vc.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zc,Bc,Vc.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(zc,Bc,Vc),Vc.x===1&&Vc.y===1&&Vc.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zc,Bc,Vc.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Uc=new U,Wc=new H,Gc=new H,Kc=class extends Hc{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=kn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(On*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return kn*2*Math.atan(Math.tan(On*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Uc.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Uc.x,Uc.y).multiplyScalar(-e/Uc.z),Uc.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Uc.x,Uc.y).multiplyScalar(-e/Uc.z)}getViewSize(e,t){return this.getViewBounds(e,Wc,Gc),t.subVectors(Gc,Wc)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(On*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},qc=class extends Rc{constructor(){super(new Kc(90,1,.5,500)),this.isPointLightShadow=!0}},Jc=class extends Nc{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new qc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Yc=class extends Hc{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Xc=class extends Rc{constructor(){super(new Yc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Zc=class extends Nc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Fr.DEFAULT_UP),this.updateMatrix(),this.target=new Fr,this.shadow=new Xc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Qc=-90,$c=1,el=class extends Fr{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Kc(Qc,$c,e,t);r.layers=this.layers,this.add(r);let i=new Kc(Qc,$c,e,t);i.layers=this.layers,this.add(i);let a=new Kc(Qc,$c,e,t);a.layers=this.layers,this.add(a);let o=new Kc(Qc,$c,e,t);o.layers=this.layers,this.add(o);let s=new Kc(Qc,$c,e,t);s.layers=this.layers,this.add(s);let c=new Kc(Qc,$c,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},tl=class extends Kc{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},nl=`\\[\\]\\.:\\/`,rl=RegExp(`[\\[\\]\\.:\\/]`,`g`),il=`[^\\[\\]\\.:\\/]`,al=`[^`+nl.replace(`\\.`,``)+`]`,ol=`((?:WC+[\\/:])*)`.replace(`WC`,il),sl=`(WCOD+)?`.replace(`WCOD`,al),cl=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,il),ll=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,il),ul=RegExp(`^`+ol+sl+cl+ll+`$`),dl=[`material`,`materials`,`bones`,`map`],fl=class{constructor(e,t,n){let r=n||pl.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},pl=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(rl,``)}static parseTrackName(e){let t=ul.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);dl.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){V(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};pl.Composite=fl,pl.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},pl.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},pl.prototype.GetterByBindingType=[pl.prototype._getValue_direct,pl.prototype._getValue_array,pl.prototype._getValue_arrayElement,pl.prototype._getValue_toArray],pl.prototype.SetterByBindingTypeAndVersioning=[[pl.prototype._setValue_direct,pl.prototype._setValue_direct_setNeedsUpdate,pl.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[pl.prototype._setValue_array,pl.prototype._setValue_array_setNeedsUpdate,pl.prototype._setValue_array_setMatrixWorldNeedsUpdate],[pl.prototype._setValue_arrayElement,pl.prototype._setValue_arrayElement_setNeedsUpdate,pl.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[pl.prototype._setValue_fromArray,pl.prototype._setValue_fromArray_setNeedsUpdate,pl.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function ml(e,t,n,r){let i=hl(r);switch(n){case ct:return e*t;case pt:case mt:return e*t/i.components*i.byteLength;case ht:case gt:return e*t*2/i.components*i.byteLength;case lt:return e*t*3/i.components*i.byteLength;case ut:case _t:return e*t*4/i.components*i.byteLength;case vt:case yt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case bt:case xt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ct:case Tt:return Math.max(e,16)*Math.max(t,8)/4;case St:case wt:return Math.max(e,8)*Math.max(t,8)/2;case Et:case Dt:case kt:case At:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Ot:case jt:case Mt:case Nt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Pt:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Ft:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case It:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Lt:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Rt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case zt:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Bt:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Vt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ht:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Ut:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Wt:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Gt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Kt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case qt:case Jt:case Yt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Xt:case Zt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Qt:case $t:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function hl(e){switch(e){case Ye:case Xe:return{byteLength:1,components:1};case Qe:case Ze:case nt:return{byteLength:2,components:1};case rt:case it:return{byteLength:2,components:4};case et:case $e:case tt:return{byteLength:4,components:1};case ot:case st:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function gl(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function _l(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var vl={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},G={common:{diffuse:{value:new W(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Vn},alphaMap:{value:null},alphaMapTransform:{value:new Vn},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Vn}},envmap:{envMap:{value:null},envMapRotation:{value:new Vn},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Vn}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Vn}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Vn},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Vn},normalScale:{value:new H(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Vn},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Vn}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Vn}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Vn}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new W(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new W(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Vn},alphaTest:{value:0},uvTransform:{value:new Vn}},sprite:{diffuse:{value:new W(0xffffff)},opacity:{value:1},center:{value:new H(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Vn},alphaMap:{value:null},alphaMapTransform:{value:new Vn},alphaTest:{value:0}}},yl={basic:{uniforms:Ks([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:vl.meshbasic_vert,fragmentShader:vl.meshbasic_frag},lambert:{uniforms:Ks([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new W(0)},envMapIntensity:{value:1}}]),vertexShader:vl.meshlambert_vert,fragmentShader:vl.meshlambert_frag},phong:{uniforms:Ks([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new W(0)},specular:{value:new W(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:vl.meshphong_vert,fragmentShader:vl.meshphong_frag},standard:{uniforms:Ks([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new W(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:vl.meshphysical_vert,fragmentShader:vl.meshphysical_frag},toon:{uniforms:Ks([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new W(0)}}]),vertexShader:vl.meshtoon_vert,fragmentShader:vl.meshtoon_frag},matcap:{uniforms:Ks([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:vl.meshmatcap_vert,fragmentShader:vl.meshmatcap_frag},points:{uniforms:Ks([G.points,G.fog]),vertexShader:vl.points_vert,fragmentShader:vl.points_frag},dashed:{uniforms:Ks([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:vl.linedashed_vert,fragmentShader:vl.linedashed_frag},depth:{uniforms:Ks([G.common,G.displacementmap]),vertexShader:vl.depth_vert,fragmentShader:vl.depth_frag},normal:{uniforms:Ks([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:vl.meshnormal_vert,fragmentShader:vl.meshnormal_frag},sprite:{uniforms:Ks([G.sprite,G.fog]),vertexShader:vl.sprite_vert,fragmentShader:vl.sprite_frag},background:{uniforms:{uvTransform:{value:new Vn},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:vl.background_vert,fragmentShader:vl.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Vn}},vertexShader:vl.backgroundCube_vert,fragmentShader:vl.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:vl.cube_vert,fragmentShader:vl.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:vl.equirect_vert,fragmentShader:vl.equirect_frag},distance:{uniforms:Ks([G.common,G.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:vl.distance_vert,fragmentShader:vl.distance_frag},shadow:{uniforms:Ks([G.lights,G.fog,{color:{value:new W(0)},opacity:{value:1}}]),vertexShader:vl.shadow_vert,fragmentShader:vl.shadow_frag}};yl.physical={uniforms:Ks([yl.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Vn},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Vn},clearcoatNormalScale:{value:new H(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Vn},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Vn},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Vn},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Vn},sheen:{value:0},sheenColor:{value:new W(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Vn},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Vn},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Vn},transmissionSamplerSize:{value:new H},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Vn},attenuationDistance:{value:0},attenuationColor:{value:new W(0)},specularColor:{value:new W(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Vn},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Vn},anisotropyVector:{value:new H},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Vn}}]),vertexShader:vl.meshphysical_vert,fragmentShader:vl.meshphysical_frag};var bl={r:0,b:0,g:0},xl=new cr,Sl=new Vn;Sl.set(-1,0,0,0,1,0,0,0,1);function Cl(e,t,n,r,i,a){let o=new W(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new ka(new bo(1,1,1),new $s({name:`BackgroundCubeMaterial`,uniforms:Gs(yl.backgroundCube.uniforms),vertexShader:yl.backgroundCube.vertexShader,fragmentShader:yl.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(xl.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Sl),l.material.toneMapped=Kn.getTransfer(i.colorSpace)!==fn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new ka(new Hs(2,2),new $s({name:`BackgroundMaterial`,uniforms:Gs(yl.background.uniforms),vertexShader:yl.background.vertexShader,fragmentShader:yl.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Kn.getTransfer(i.colorSpace)!==fn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(bl,Ys(e)),n.buffers.color.setClear(bl.r,bl.g,bl.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function wl(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Tl(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function El(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Dl(e){let t=this,n=null,r=0,i=!1,a=!1,o=new qi,s=new Vn,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ol=class extends ar{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ho(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new bo(5,5,5),i=new $s({name:`CubemapFromEquirect`,uniforms:Gs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new ka(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Ke),new el(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},kl=256,Al=3,jl=20,Ml=256,Nl=16,Pl=3,Fl=new U,Il=new W,Ll=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new el(1,10,null),this._boxMesh=new ka(new bo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Fl}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Il));let h=new el(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ul(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(kl,Pn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?kl:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Rl(e,!1,!1),n=Math.log2(e)-Al;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Rl(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wl()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ul()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Bl(),this._integrationMaterial=Vl());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Nl);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Pl)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Ml*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Hl());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Rl(e,t,n){return new Ol(e,{minFilter:Je,generateMipmaps:t,type:nt,colorSpace:un,depthBuffer:n})}function zl(e,t,n){return new $s({name:e,uniforms:t,vertexShader:vl.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Bl(){return zl(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ml}u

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
	`)}function Vl(){return zl(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Nl}},`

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
	`)}function Hl(){return zl(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jl}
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
	`)}function Ul(){return zl(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function Wl(){return zl(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Gl(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Ol(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Ll(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Ll(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Kl(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Cn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function ql(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Ei:Ti)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Jl(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Yl(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Xl(e,t,n){let r=new WeakMap,i=new rr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new or(h,p,m,u);g.type=tt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new H(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Zl(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Ql={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function $l(e,t,n,r,i,a){let o=new ar(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new zi;u.setAttribute(`position`,new Di([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Di([0,2,0,0,2,0],2));let d=new ec({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new ka(u,d),p=new Yc(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new ar(t,n,{type:nt,depthBuffer:!1,stencilBuffer:!1}),c=new ar(t,n,{type:nt,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new _o(t,n),a===!0&&(l.format=ft,l.type=at)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Kn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Ql[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var eu=new nr,tu=new _o(1,1),nu=new vo(1),ru=new or,iu=new sr,au=new ho,ou=[],su=[],cu=new Float32Array(16),lu=new Float32Array(9),uu=new Float32Array(4);function du(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ou[i];if(a===void 0&&(a=new Float32Array(i),ou[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function fu(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function pu(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function mu(e,t){let n=su[t];n===void 0&&(n=new Int32Array(t),su[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function hu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function gu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fu(n,t))return;e.uniform2fv(this.addr,t),pu(n,t)}}function _u(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(fu(n,t))return;e.uniform3fv(this.addr,t),pu(n,t)}}function vu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fu(n,t))return;e.uniform4fv(this.addr,t),pu(n,t)}}function yu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fu(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),pu(n,t)}else{if(fu(n,r))return;uu.set(r),e.uniformMatrix2fv(this.addr,!1,uu),pu(n,r)}}function bu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fu(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),pu(n,t)}else{if(fu(n,r))return;lu.set(r),e.uniformMatrix3fv(this.addr,!1,lu),pu(n,r)}}function xu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fu(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),pu(n,t)}else{if(fu(n,r))return;cu.set(r),e.uniformMatrix4fv(this.addr,!1,cu),pu(n,r)}}function Su(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Cu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fu(n,t))return;e.uniform2iv(this.addr,t),pu(n,t)}}function wu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(fu(n,t))return;e.uniform3iv(this.addr,t),pu(n,t)}}function Tu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fu(n,t))return;e.uniform4iv(this.addr,t),pu(n,t)}}function Eu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Du(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fu(n,t))return;e.uniform2uiv(this.addr,t),pu(n,t)}}function Ou(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(fu(n,t))return;e.uniform3uiv(this.addr,t),pu(n,t)}}function ku(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fu(n,t))return;e.uniform4uiv(this.addr,t),pu(n,t)}}function Au(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function ju(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Au(tu):eu,n.setTexture2D(t||a,i)}function Mu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||iu,i)}function Nu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Au(nu):au,n.setTextureCube(t||a,i)}function Pu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ru,i)}function Fu(e){switch(e){case 5126:return hu;case 35664:return gu;case 35665:return _u;case 35666:return vu;case 35674:return yu;case 35675:return bu;case 35676:return xu;case 5124:case 35670:return Su;case 35667:case 35671:return Cu;case 35668:case 35672:return wu;case 35669:case 35673:return Tu;case 5125:return Eu;case 36294:return Du;case 36295:return Ou;case 36296:return ku;case 35678:case 36198:case 36298:case 36306:case 35682:return ju;case 35679:case 36299:case 36307:return Mu;case 35680:case 36300:case 36308:case 36293:return Nu;case 36289:case 36303:case 36311:case 36292:return Pu}}function Iu(e,t){e.uniform1fv(this.addr,t)}function Lu(e,t){let n=du(t,this.size,2);e.uniform2fv(this.addr,n)}function Ru(e,t){let n=du(t,this.size,3);e.uniform3fv(this.addr,n)}function zu(e,t){let n=du(t,this.size,4);e.uniform4fv(this.addr,n)}function Bu(e,t){let n=du(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Vu(e,t){let n=du(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Hu(e,t){let n=du(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Uu(e,t){e.uniform1iv(this.addr,t)}function Wu(e,t){e.uniform2iv(this.addr,t)}function Gu(e,t){e.uniform3iv(this.addr,t)}function Ku(e,t){e.uniform4iv(this.addr,t)}function qu(e,t){e.uniform1uiv(this.addr,t)}function Ju(e,t){e.uniform2uiv(this.addr,t)}function Yu(e,t){e.uniform3uiv(this.addr,t)}function Xu(e,t){e.uniform4uiv(this.addr,t)}function Zu(e,t,n){let r=this.cache,i=t.length,a=mu(n,i);fu(r,a)||(e.uniform1iv(this.addr,a),pu(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Au(tu):eu;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Qu(e,t,n){let r=this.cache,i=t.length,a=mu(n,i);fu(r,a)||(e.uniform1iv(this.addr,a),pu(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||iu,a[e])}function $u(e,t,n){let r=this.cache,i=t.length,a=mu(n,i);fu(r,a)||(e.uniform1iv(this.addr,a),pu(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Au(nu):au;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function ed(e,t,n){let r=this.cache,i=t.length,a=mu(n,i);fu(r,a)||(e.uniform1iv(this.addr,a),pu(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ru,a[e])}function td(e){switch(e){case 5126:return Iu;case 35664:return Lu;case 35665:return Ru;case 35666:return zu;case 35674:return Bu;case 35675:return Vu;case 35676:return Hu;case 5124:case 35670:return Uu;case 35667:case 35671:return Wu;case 35668:case 35672:return Gu;case 35669:case 35673:return Ku;case 5125:return qu;case 36294:return Ju;case 36295:return Yu;case 36296:return Xu;case 35678:case 36198:case 36298:case 36306:case 35682:return Zu;case 35679:case 36299:case 36307:return Qu;case 35680:case 36300:case 36308:case 36293:return $u;case 36289:case 36303:case 36311:case 36292:return ed}}var nd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Fu(t.type)}},rd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=td(t.type)}},id=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ad=/(\w+)(\])?(\[|\.)?/g;function od(e,t){e.seq.push(t),e.map[t.id]=t}function sd(e,t,n){let r=e.name,i=r.length;for(ad.lastIndex=0;;){let a=ad.exec(r),o=ad.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){od(n,l===void 0?new nd(s,e,t):new rd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new id(s),od(n,e)),n=e}}}var cd=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);sd(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ld(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ud=37297,dd=0;function fd(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var pd=new Vn;function md(e){Kn._getMatrix(pd,Kn.workingColorSpace,e);let t=`mat3( ${pd.elements.map(e=>e.toFixed(4))} )`;switch(Kn.getTransfer(e)){case dn:return[t,`LinearTransferOETF`];case fn:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function hd(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+fd(e.getShaderSource(t),r)}return i}function gd(e,t){let n=md(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var _d={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function vd(e,t){let n=_d[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var yd=new U;function bd(){return Kn.getLuminanceCoefficients(yd),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${yd.x.toFixed(4)}, ${yd.y.toFixed(4)}, ${yd.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function xd(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(wd).join(`
`)}function Sd(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Cd(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function wd(e){return e!==``}function Td(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Ed(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Dd=/^[ \t]*#include +<([\w\d./]+)>/gm;function Od(e){return e.replace(Dd,kd)}function kd(e,t){let n=vl[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Od(n)}var Ad=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jd(e){return e.replace(Ad,Md)}function Md(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Nd(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Pd={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Fd(e){return Pd[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Id={302:`ENVMAP_MODE_REFRACTION`};function Ld(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Id[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Rd={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function zd(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Rd[e.combine]||`ENVMAP_BLENDING_NONE`}function Bd(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Fd(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Ld(n),d=zd(n),f=xd(n),p=Sd(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(wd).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(wd).join(`
`),g.length>0&&(g+=`
`)):(h=[Nd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(wd).join(`
`),g=[Nd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:vl.tonemapping_pars_fragment,n.toneMapping===0?``:vd(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,vl.colorspace_pars_fragment,gd(`linearToOutputTexel`,n.outputColorSpace),bd(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(wd).join(`
`)),o=Od(o),o=Td(o,n),o=Ed(o,n),s=Od(s),s=Td(s,n),s=Ed(s,n),o=jd(o),s=jd(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=ld(i,i.VERTEX_SHADER,v),x=ld(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=hd(i,b,`vertex`),n=hd(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new cd(i,m),w=Cd(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,ud)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=dd++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Vd=0,Hd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ud(e),t.set(e,n)),n}},Ud=class{constructor(e){this.id=Vd++,this.code=e,this.usedTimes=0}};function Wd(e){return e===1030||e===37490||e===36285}function Gd(e,t,n,r,i,a){let o=new yr,s=new Hd,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=yl[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,ee=I&&b.isPMREMTexture===!0,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,ie=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=le&&!!i.anisotropyMap,ve=ue&&!!i.clearcoatMap,ye=ue&&!!i.clearcoatNormalMap,be=ue&&!!i.clearcoatRoughnessMap,xe=de&&!!i.diffuseRoughnessMap,L=me&&!!i.iridescenceMap,Se=me&&!!i.iridescenceThicknessMap,Ce=he&&!!i.sheenColorMap,we=he&&!!i.sheenRoughnessMap,R=!!i.specularMap,Te=!!i.specularColorMap,z=!!i.specularIntensityMap,Ee=ge&&!!i.transmissionMap,De=ge&&!!i.thicknessMap,Oe=!!i.gradientMap,ke=!!i.alphaMap,Ae=i.alphaTest>0,je=!!i.alphaHash,Me=!!i.extensions,Ne=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ne=e.toneMapping);let Pe=ee?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Fe={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Kn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:ee,envMapMaxLod:ee?Pe.length-1:null,envMapSize:ee?Pe[0].width:null,aoMap:te,lightMap:ne,bumpMap:re,normalMap:ie,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,packedNormalMap:ie&&i.normalMapType===0&&Wd(i.normalMap.format),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:_e,clearcoat:ue,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:de,diffuseRoughnessMap:xe,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:L,iridescenceThicknessMap:Se,sheen:he,sheenColorMap:Ce,sheenRoughnessMap:we,specularMap:R,specularColorMap:Te,specularIntensityMap:z,transmission:ge,transmissionMap:Ee,thicknessMap:De,gradientMap:Oe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ke,alphaTest:Ae,alphaHash:je,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:te&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:ie&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:L&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Se&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ce&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:we&&p(i.sheenRoughnessMap.channel),specularMapUv:R&&p(i.specularMap.channel),specularColorMapUv:Te&&p(i.specularColorMap.channel),specularIntensityMapUv:z&&p(i.specularIntensityMap.channel),transmissionMapUv:Ee&&p(i.transmissionMap.channel),thicknessMapUv:De&&p(i.thicknessMap.channel),alphaMapUv:ke&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ie||le),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||ke),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ne,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Kn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&Kn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Me&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Me&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Fe.vertexUv1s=c.has(1),Fe.vertexUv2s=c.has(2),Fe.vertexUv3s=c.has(3),c.clear(),Fe}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=yl[t];n=Xs.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Bd(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Kd(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function qd(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Jd(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Yd(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||qd),r.length>1&&r.sort(t||Jd),i.length>1&&i.sort(t||Jd)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Xd(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Yd,e.set(t,[i])):n>=r.length?(i=new Yd,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Zd(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new U,color:new W};break;case`SpotLight`:n={position:new U,direction:new U,color:new W,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new U,color:new W,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new U,skyColor:new W,groundColor:new W};break;case`RectAreaLight`:n={color:new W,position:new U,halfWidth:new U,halfHeight:new U}}return e[t.id]=n,n}}}function Qd(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var $d=0;function ef(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function tf(e){let t=new Zd,n=Qd(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new U);let i=new U,a=new cr,o=new cr;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(ef);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=$d++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function nf(e){let t=new tf(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function rf(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new nf(e),t.set(n,[a])):r>=i.length?(a=new nf(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var af=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,of=`uniform sampler2D shadow_pass;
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
}`,sf=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],cf=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],lf=new cr,uf=new U,df=new U;function ff(e,t,n){let r=new Ga,i=new H,a=new H,o=new rr,s=new ic,c=new ac,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new $s({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new H},radius:{value:4}},vertexShader:af,fragmentShader:of}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new zi;m.setAttribute(`position`,new wi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new ka(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){B(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ar(i.x,i.y,{format:ht,type:nt,minFilter:Ke,magFilter:Ke,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new _o(i.x,i.y,tt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=dt,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ue,d.map.depthTexture.magFilter=Ue}else l.isPointLight?(d.map=new Ol(i.x),d.map.depthTexture=new vo(i.x,et)):(d.map=new ar(i.x,i.y),d.map.depthTexture=new _o(i.x,i.y,et)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=dt,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Ke,d.map.depthTexture.magFilter=Ke):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ue,d.map.depthTexture.magFilter=Ue);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),uf.setFromMatrixPosition(l.matrixWorld),e.position.copy(uf),df.copy(e.position),df.add(sf[t]),e.up.copy(cf[t]),e.lookAt(df),e.updateMatrixWorld(),n.makeTranslation(-uf.x,-uf.y,-uf.z),lf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(lf,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new ar(i.x,i.y,{format:ht,type:nt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function pf(e,t){function n(){let t=!1,n=new rr,r=null,i=new rr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Tn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new W(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new rr().fromArray(te),ie=new rr().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),se(e.DEPTH_TEST),o.setFunc(3),ge(!1),_e(1),se(e.CULL_FACE),me(0);function se(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ce(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function le(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function ue(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function de(t){return h!==t&&(e.useProgram(t),h=t,!0)}let fe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};fe[103]=e.MIN,fe[104]=e.MAX;let pe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function me(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ce(e.BLEND),g=!1);else if(g===!1&&(se(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(fe[n],fe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(pe[r],pe[i],pe[o],pe[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function he(t,n){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ge(r),t.blending===1&&t.transparent===!1?me(0):me(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ye(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)}function ge(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function _e(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ve(t){t!==k&&(N&&e.lineWidth(t),k=t)}function ye(t,n,r){t?(se(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ce(e.POLYGON_OFFSET_FILL)}function be(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)}function xe(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function L(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)}function Se(){let t=ee[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ce(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function we(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function R(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Te(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function z(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ee(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function De(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Oe(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function ke(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ae(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function je(t){return d[t]===void 0?e.getParameter(t):d[t]}function Me(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ne(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))}function Pe(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))}function Fe(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Ie(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Le(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,ee={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new W(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:se,disable:ce,bindFramebuffer:le,drawBuffers:ue,useProgram:de,setBlending:me,setMaterial:he,setFlipSided:ge,setCullFace:_e,setLineWidth:ve,setPolygonOffset:ye,setScissorTest:be,activeTexture:xe,bindTexture:L,unbindTexture:Se,compressedTexImage2D:Ce,compressedTexImage3D:we,texImage2D:ke,texImage3D:Ae,pixelStorei:Me,getParameter:je,updateUBOMapping:Fe,uniformBlockBinding:Ie,texStorage2D:De,texStorage3D:Oe,texSubImage2D:R,texSubImage3D:Te,compressedTexSubImage2D:z,compressedTexSubImage3D:Ee,scissor:Ne,viewport:Pe,reset:Le}}function mf(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new H,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):vn(`canvas`)}function v(e,t,n){let r=1,i=ye(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?dn:Kn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&_e(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ce(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let te={[Be]:e.REPEAT,[Ve]:e.CLAMP_TO_EDGE,[He]:e.MIRRORED_REPEAT},ne={[Ue]:e.NEAREST,[We]:e.NEAREST_MIPMAP_NEAREST,[Ge]:e.NEAREST_MIPMAP_LINEAR,[Ke]:e.LINEAR,[qe]:e.LINEAR_MIPMAP_NEAREST,[Je]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ie(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ae(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function oe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function se(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=oe(n.start,r.width,4),c=oe(t.start,r.width,4);n.start<=i+1&&a===c&&oe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ce(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ae(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Kn.getPrimaries(Kn.workingColorSpace),r=o.colorSpace===``?null:Kn.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=ve(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ie(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===ft,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&se(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=ml(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=ml(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=ye(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=ye(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,o,s){if(o.image.length!==6)return;let c=ae(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Kn.getPrimaries(Kn.workingColorSpace),r=o.colorSpace===``?null:Kn.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ve(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);ie(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===ft,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ye(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,he(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function fe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ee(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=he(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function pe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)fe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?fe(i.__webglFramebuffer[0],t,0):fe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let me=[];function he(e){return Math.min(i.maxSamples,e.samples)}function ge(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function _e(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function ve(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Kn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function ye(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ee,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ue(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&pe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ge(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=he(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),de(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ie(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ue(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ue(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ie(c,a),ue(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ie(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ue(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ue(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&pe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ge(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(me.length=0,me.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&me.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,me))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=ge,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function hf(e,t){function n(n,r=``){let i,a=Kn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var gf=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_f=`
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

}`,vf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new yo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new $s({vertexShader:gf,fragmentShader:_f,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ka(new Hs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yf=class extends En{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new vf,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new H,C=null,w=null,T=new Kc;T.viewport=new rr;let E=new Kc;E.viewport=new rr;let D=[T,E],O=new tl,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Rr,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Rr,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Rr,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ft:dt,a=_.stencil?at:et);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new ar(d.textureWidth,d.textureHeight,{format:ut,type:Ye,depthTexture:new _o(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ar(f.framebufferWidth,f.framebufferHeight,{format:ut,type:Ye,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=kn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null;function ee(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new Kc,o.layers.enable(n),o.viewport=new rr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new yo,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let te=new gl;te.setAnimationLoop(ee),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},bf=new cr,xf=new Vn;xf.set(-1,0,0,0,1,0,0,0,1);function Sf(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Ys(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(bf.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(xf),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Cf(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var wf=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Tf=null;function Ef(){return Tf===null&&(Tf=new Ma(wf,16,16,ht,nt),Tf.name=`DFG_LUT`,Tf.minFilter=Ke,Tf.magFilter=Ke,Tf.wrapS=Ve,Tf.wrapT=Ve,Tf.generateMipmaps=!1,Tf.needsUpdate=!0),Tf}var Df=class{constructor(e={}){let{canvas:t=yn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Ye}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([_t,gt,mt]),g=new Set([Ye,et,Qe,at,rt,it]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=ln;let j=0,M=0,N=null,P=-1,F=null,I=new rr,ee=new rr,te=null,ne=new W(0),re=0,ie=t.width,ae=t.height,oe=1,se=null,ce=null,le=new rr(0,0,ie,ae),ue=new rr(0,0,ie,ae),de=!1,fe=new Ga,pe=new qa,me=!1,he=!1,ge=new cr,_e=new U,ve=new rr,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},be=!1;function xe(){return N===null?oe:1}let L=n;function Se(e,n){return t.getContext(e,n)}let Ce,we,R,Te,z,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,Ke,!1),t.addEventListener(`webglcontextrestored`,qe,!1),t.addEventListener(`webglcontextcreationerror`,Xe,!1),L===null){let t=`webgl2`;if(L=Se(t,e),L===null)throw Se(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}We()}catch(e){throw t.removeEventListener(`webglcontextlost`,Ke,!1),t.removeEventListener(`webglcontextrestored`,qe,!1),t.removeEventListener(`webglcontextcreationerror`,Xe,!1),V(`WebGLRenderer: `+e.message),e}function We(){Ce=new Kl(L),Ce.init(),Ve=new hf(L,Ce),we=new El(L,Ce,e,Ve),R=new pf(L,Ce),we.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),O=L.createFramebuffer(),k=L.createFramebuffer(),A=L.createFramebuffer(),Te=new Yl(L),z=new Kd,Ee=new mf(L,Ce,R,z,we,Ve,Te),De=new Gl(T),Oe=new _l(L),He=new wl(L,Oe),ke=new ql(L,Oe,Te,He),Ae=new Zl(L,ke,Oe,He,Te),Re=new Xl(L,we,Ee),Fe=new Dl(z),je=new Gd(T,De,Ce,we,He,Fe),Me=new Sf(T,z),Ne=new Xd,Pe=new rf(Ce),Le=new Cl(T,De,R,Ae,p,s),Ie=new ff(T,Ae,we),Ue=new Cf(L,Te,we,R),ze=new Tl(L,Ce,Te),Be=new Jl(L,Ce,Te),Te.programs=je.programs,T.capabilities=we,T.extensions=Ce,T.properties=z,T.renderLists=Ne,T.shadowMap=Ie,T.state=R,T.info=Te}m!==1009&&(w=new $l(m,t.width,t.height,o,r,i));let Ge=new yf(T,L);this.xr=Ge,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(e){e!==void 0&&(oe=e,this.setSize(ie,ae,!1))},this.getSize=function(e){return e.set(ie,ae)},this.setSize=function(e,n,r=!0){Ge.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(ie=e,ae=n,t.width=Math.floor(e*oe),t.height=Math.floor(n*oe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ie*oe,ae*oe).floor()},this.setDrawingBufferSize=function(e,n,r){ie=e,ae=n,oe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(le)},this.setViewport=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),R.viewport(I.copy(le).multiplyScalar(xe()).round())},this.getScissor=function(e){return e.copy(ue)},this.setScissor=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),R.scissor(ee.copy(ue).multiplyScalar(xe()).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(e){R.setScissorTest(de=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){ce=e},this.getClearColor=function(e){return e.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor(...arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Le.getClearColor(),r=Le.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,L.clearBufferuiv(L.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,L.clearBufferiv(L.COLOR,0,v))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Ke,!1),t.removeEventListener(`webglcontextrestored`,qe,!1),t.removeEventListener(`webglcontextcreationerror`,Xe,!1),Le.dispose(),Ne.dispose(),Pe.dispose(),Ee.dispose(),z.dispose(),De.dispose(),Ae.dispose(),ke.dispose(),He.dispose(),Ue.dispose(),je.dispose(),Ge.dispose(),Ge.removeEventListener(`sessionstart`,lt),Ge.removeEventListener(`sessionend`,ut),dt.stop()};function Ke(e){e.preventDefault(),xn(`WebGLRenderer: Context Lost.`),E=!0}function qe(){xn(`WebGLRenderer: Context Restored.`),E=!1;let e=Te.autoReset,t=Ie.enabled,n=Ie.autoUpdate,r=Ie.needsUpdate,i=Ie.type;We(),Te.autoReset=e,Ie.enabled=t,Ie.autoUpdate=n,Ie.needsUpdate=r,Ie.type=i}function Xe(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ze(e){let t=e.target;t.removeEventListener(`dispose`,Ze),$e(t)}function $e(e){tt(e),z.remove(e)}function tt(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){je.releaseProgram(e)}),e.isShaderMaterial&&je.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ye);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Tt(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=ke.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;He.setup(i,r,s,n,c);let h,g=ze;if(c!==null&&(h=Oe.get(c),g=Be,g.setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*xe()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*xe()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(Ce.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Oe.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ot(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),me===!0&&Fe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,xt(e,t,r),e.side=0,e.needsUpdate=!0,xt(e,t,r),e.side=2):xt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Pe.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),he=this.localClippingEnabled,me=Fe.init(this.clippingPlanes,he),me===!0&&Fe.setGlobalState(this.clippingPlanes,t),D!==null&&Ie.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ot(o,n,t,e),r.add(o)}else ot(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=z.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ce.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let st=null;function ct(e){st&&st(e)}function lt(){dt.stop()}function ut(){dt.start()}let dt=new gl;dt.setAnimationLoop(ct),typeof self<`u`&&dt.setContext(self),this.setAnimationLoop=function(e){st=e,Ge.setAnimationLoop(e),e===null?dt.stop():dt.start()},Ge.addEventListener(`sessionstart`,lt),Ge.addEventListener(`sessionend`,ut),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ge.enabled===!0&&Ge.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ge.enabled===!0&&Ge.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ge.cameraAutoUpdate===!0&&Ge.updateCamera(t),t=Ge.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Pe.get(e,C.length),x.init(t),x.state.textureUnits=Ee.getTextureUnits(),C.push(x),ge.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?pe.setFromArrayCamera(t):fe.setFromProjectionMatrix(ge,hn,t.reversedDepth),he=this.localClippingEnabled,me=Fe.init(this.clippingPlanes,he),b=Ne.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Ge.enabled===!0&&Ge.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&ft(e,t,-1/0,T.sortObjects)}ft(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(se,ce),be=Ge.enabled===!1||Ge.isPresenting===!1||Ge.hasDepthSensing()===!1,be&&Le.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),me===!0&&Fe.beginShadows();let i=x.state.shadowsArray;if(Ie.render(i,e,t),me===!0&&Fe.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)ht(n,r,e,i[t]);be&&Le.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];pt(b,e,n,n.viewport)}}else r.length>0&&ht(n,r,e,t),be&&Le.render(e),pt(b,e,t)}N!==null&&M===0&&(Ee.updateMultisampleRenderTarget(N),Ee.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),He.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],Ee.setTextureUnits(x.state.textureUnits),me===!0&&Fe.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function ft(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?pe:fe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ve.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ge);let i=Ae.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ve.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?pe:fe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ae.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ve.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ve.copy(e.boundingSphere.center)),ve.applyMatrix4(e.matrixWorld).applyMatrix4(ge)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ve.z,s,t)}}else a.visible&&b.push(e,i,a,n,ve.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ft(i[e],t,n,r)}function pt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),me===!0&&Fe.setGlobalState(T.clippingPlanes,n),r&&R.viewport(I.copy(r)),i.length>0&&vt(i,t,n),a.length>0&&vt(a,t,n),o.length>0&&vt(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function ht(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Ce.has(`EXT_color_buffer_half_float`)||Ce.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ar(1,1,{generateMipmaps:!0,type:e?nt:Ye,minFilter:Je,samples:Math.max(4,we.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Kn.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ne),re=T.getClearAlpha(),re<1&&T.setClearColor(0xffffff,.5),T.clear(),be&&Le.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),me===!0&&Fe.setGlobalState(T.clippingPlanes,r),vt(e,n,r),Ee.updateMultisampleRenderTarget(a),Ee.updateRenderTargetMipmap(a),Ce.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,yt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Ee.updateMultisampleRenderTarget(a),Ee.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ne,re),d!==void 0&&(r.viewport=d),T.toneMapping=u}function vt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&yt(o,t,n,s,l,c)}}function yt(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function bt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function xt(e,t,n){t.isScene!==!0&&(t=ye);let r=z.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=je.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=je.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=De.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ze),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return wt(e,s),d}else s.uniforms=je.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=je.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Fe.uniform),wt(e,s),r.needsLights=Dt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=bt(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function St(e,t,n,r,i){let a=z.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=xt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Ct(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=cd.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function wt(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Tt(e,t,n,r,i){t.isScene!==!0&&(t=ye),Ee.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Kn.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=De.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=z.get(r),b=x.state.lights;if(me===!0&&(he===!0||e!==F)){let t=e===F&&r.id===P;Fe.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Fe.numPlanes||v.numIntersection!==Fe.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===bt(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?St(r,t,i,s,h):xt(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(R.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(L,`projectionMatrix`,e.projectionMatrix),A.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(L,_e.setFromMatrixPosition(e.matrixWorld)),we.logarithmicDepthBuffer&&A.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(L,`sunShadowMap`,b.state.sunShadowMap,Ee),b.state.directionalShadowMap.length>0&&A.setValue(L,`directionalShadowMap`,b.state.directionalShadowMap,Ee),b.state.spotShadowMap.length>0&&A.setValue(L,`spotShadowMap`,b.state.spotShadowMap,Ee),b.state.pointShadowMap.length>0&&A.setValue(L,`pointShadowMap`,b.state.pointShadowMap,Ee)),i.isSkinnedMesh){A.setOptional(L,i,`bindMatrix`),A.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(L,`boneTexture`,e.boneTexture,Ee))}i.isBatchedMesh&&(A.setOptional(L,i,`batchingTexture`),A.setValue(L,`batchingTexture`,i._matricesTexture,Ee),A.setOptional(L,i,`batchingIdTexture`),A.setValue(L,`batchingIdTexture`,i._indirectTexture,Ee),A.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(L,`batchingColorTexture`,i._colorsTexture,Ee));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Re.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Ef()),O){if(A.setValue(L,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&Et(j,k),a&&r.fog===!0&&Me.refreshFogUniforms(j,a),Me.refreshMaterialUniforms(j,r,oe,ae,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}cd.upload(L,Ct(v),j,Ee)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(cd.upload(L,Ct(v),j,Ee),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(L,`center`,i.center),A.setValue(L,`modelViewMatrix`,i.modelViewMatrix),A.setValue(L,`normalMatrix`,i.normalMatrix),A.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ue.update(n,w),Ue.bind(n,w)}}return w}function Et(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Dt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=z.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,R.viewport(I),R.scissor(ee),R.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)Ee.setupRenderTarget(e);else if(o.__hasExternalTextures)Ee.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Ee.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Ee.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(le).multiplyScalar(oe).floor(),ee.copy(ue).multiplyScalar(oe).floor(),te=de;if(n!==0&&(r=O),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(I),R.scissor(ee),R.setScissorTest(te),i){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}P=-1};function Ot(e){let t=z.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=we.textureFormatReadable(e.format),t.__typeReadable=we.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){R.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=Ot(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,Ve.convert(c),Ve.convert(l),a)}finally{let e=N===null?null:z.get(N).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let d=Ot(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,Ve.convert(l),Ve.convert(u),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let p=N===null?null:z.get(N).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,p);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await wn(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(f),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Ee.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ve.convert(t.format),_=Ve.convert(t.type),v;t.isData3DTexture?(Ee.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Ee.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(Ee.setTexture2D(t,0),v=L.TEXTURE_2D),R.activeTexture(L.TEXTURE0),R.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(L.UNPACK_ROW_LENGTH),b=R.getParameter(L.UNPACK_IMAGE_HEIGHT),x=R.getParameter(L.UNPACK_SKIP_PIXELS),S=R.getParameter(L.UNPACK_SKIP_ROWS),C=R.getParameter(L.UNPACK_SKIP_IMAGES);R.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(L.UNPACK_SKIP_PIXELS,l),R.pixelStorei(L.UNPACK_SKIP_ROWS,u),R.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,k),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(L.UNPACK_ROW_LENGTH,y),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(L.UNPACK_SKIP_PIXELS,x),R.pixelStorei(L.UNPACK_SKIP_ROWS,S),R.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&Ee.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Ee.setTextureCube(e,0):e.isData3DTexture?Ee.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Ee.setTexture2DArray(e,0):Ee.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,R.reset(),He.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return hn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Kn._getDrawingBufferColorSpace(e),t.unpackColorSpace=Kn._getUnpackColorSpace()}},Of=e=>document.getElementById(e);function kf(e,t,n,r,i,a){let o=[],s=new Ir,c=new So(1.1,2.6,12),l=[0xffd548,0xff5324,2156460].map(e=>new _a({color:e}));e.add(s);let u=null,d=!1,f=[],p=!0;function m(){Of(`standings`).hidden=!f.length,f.length&&Of(`standings`).replaceChildren(...ze(u,f).map(e=>{let t=document.createElement(`li`),n=Number.isFinite(e.time)?e.time.toFixed(1)+` s`:e.leg?e.leg===o.length?`Finish line`:`Mark `+(e.leg-1):`Start`;return t.textContent=e.name+` · `+n+` · `+e.faults+` faults`,t}))}function h(){m(),Of(`fleetRow`).hidden=!!u,Of(`raceStart`).disabled=o.length<3,Of(`raceStart`).textContent=u?`Restart race`:`Start race`,Of(`raceUndo`).disabled=!o.length||!!u,Of(`roundSide`).hidden=o.length<2||!!u,Of(`raceInfo`).textContent=u?Oe(u,n().time):o.length<2?`Tap two points in open water for the start and finish line.`:`Tap to add mark `+(o.length-1)+`. Pass within 25 m and sweep at least 72° around each mark on its chosen side.`,r()}function g(e){d=e,document.body.classList.toggle(`racing`,e),Of(`raceTools`).hidden=!e,Of(`courseMode`).textContent=e?`End course`:`Buoy race`,e||(f=[],u=null,o.length=0,s.clear()),h()}return Of(`courseMode`).onclick=()=>g(!d),Of(`raceUndo`).onclick=()=>{o.pop(),s.remove(s.children.at(-1)),h()},Of(`raceStart`).onclick=()=>{let{x:e,z:r,time:s}=n(),c=Te(o,[e,r],s);if(!c.side)Of(`raceInfo`).textContent=`Move clear of the line before starting.`;else if(f=p&&Of(`regatta`).checked?Ie(c,t):[],p&&Of(`regatta`).checked&&f.length<2)f=[],Of(`raceInfo`).textContent=`Leave more open water behind the start line.`;else{for(let e of f)e.wind=a();u=c,h(),i()}},{get fleet(){return f},mode(e){p=e===`sim`,Of(`regatta`).disabled=!p,p||(Of(`regatta`).checked=!1,f.length&&(f=[],u=null,h()))},get course(){return d?o:null},get run(){return u},get label(){return u?Oe(u,n().time):`Set course on chart`},reset(){d&&g(!1)},tap(e,n){if(u)return;if(!R(o,[e,n],t)){Of(`raceInfo`).textContent=`Keep the line and buoys in open water, at least 35 m apart.`;return}let r=o.length<2?0:+Of(`roundSide`).value;o.push([e,n,r]);let i=new ka(c,l[r===0?0:r<0?1:2]);i.position.set(e,.8,n),s.add(i),h()},step(e,n,r,i,a){if(u){De(u,[e,n],r);for(let e of f){let n=e.wind(i,e.x,e.z,a.wind,a.direction),o=Math.max(1,Math.ceil(i/.2));for(let a=1;a<=o;a++)Re(e,n.wind,n.direction,i/o,r-i+a*i/o,t)}}},report(){u&&(Of(`raceInfo`).textContent=this.label,m())},flag(){if(!u||u.finished)return null;let[e,t]=z(u);return[e,t,u.next===0?`Start`:u.next===o.length?`Finish`:`M `+(u.next-1)]}}}var Af=[[`Bayfield start`,-5300,29400],[`Basswood west`,-3150,24900],[`East Channel`,-1020,20700],[`Oak west`,-2760,17700],[`Raspberry Channel`,-3600,13600],[`York south`,-8100,12100],[`Sand southeast`,-13600,11500],[`Sand Passage`,-16e3,14950],[`Sand west`,-21e3,13400],[`Sand north`,-21100,6900],[`Devils northwest`,-1600,-850],[`Devils northeast`,2e3,-850],[`North Twin north`,11100,-850],[`Outer north`,25900,-850],[`Outer east`,27500,3500],[`Gull east`,26e3,19e3],[`Michigan south`,22400,26200],[`Madeline southeast`,1e4,35200],[`Long Island channel`,-1800,37500],[`Madeline southwest`,-6300,36900],[`Bayfield finish`,-5700,30400]],jf=Af.map(([e,t,n],r)=>{let[,i,a]=Af[r?r-1:1],o=r?1:-1,s=Math.hypot(t-i,n-a),c=o*(t-i)/s,l=o*(n-a)/s;return{name:e,x:t,z:n,dx:c,dz:l,left:[t+l*160,n-c*160],right:[t-l*160,n+c*160]}});function Mf(e){let{next:t,metres:n,seconds:r,jumps:i}=e||{};return Number.isInteger(t)&&t>=0&&t<=jf.length&&Number.isInteger(i)&&i>=0&&Number.isFinite(n)&&n>=0&&Number.isFinite(r)&&r>=0?{next:t,metres:n,seconds:r,jumps:i}:{next:0,metres:0,seconds:0,jumps:0}}function Nf(e,t,n,r,i,a){let o=jf[e.next];if(!o)return!1;let s=Math.hypot(r-t,i-n);if(a<0||s>a*25+1)return e.next&&e.jumps++,!1;e.next&&(e.seconds+=a,e.metres+=s);let{x:c,z:l,dx:u,dz:d}=o,f=(t-c)*u+(n-l)*d,p=(r-c)*u+(i-l)*d;if(f>=0||p<0)return!1;let m=-f/(p-f);return Math.abs((t-c+(r-t)*m)*d-(n-l+(i-n)*m)*u)>160?!1:(e.next++,!0)}var Pf=(e,t,n)=>Math.min(n,Math.max(t,e));function Ff(e){let t=e?.trim;return{up:e?.up===!0,trim:Number.isFinite(t)&&t>=20&&t<=90?t:58}}function If(e,t,n,r,i,a){let{up:o,trim:s}=t,c=Pf((e?.hoist||0)+(o?1:-1)*n/2,0,1),l=Math.abs(i.angle),u=s-Pf(l*.54,20,90),d=Pf((r-75)/15,0,1)*Pf((l-55)/15,0,1),f=d*Math.min(1,a,i.speed)*Math.exp(-((u/32)**2)),p=c*(1-f)*Math.min(1,i.speed/8,a),m=-Math.sign(i.angle)*s*Math.PI/180,h=e?.turn??m;return{hoist:c,flow:f,loose:p,error:u,turn:h+(m-h)*Math.min(1,n*3),drive:f*c*.32,collapsed:!d}}var{sin:Lf,min:Rf,max:zf}=Math;function Bf(e,t,n=!1,r=!1){let{widthSegments:i,heightSegments:a}=e.geometry.parameters,o=e.geometry.attributes.position,s=r?null:o.array.slice(),c=(e,t)=>t*(i+1)+(n?i-e:e),l=[];for(let t of[-1,1])for(let n of[.22,.47]){let r=new ka(new Hs(1,1,10,1),new _a({color:t===1?33614:0xe01523,side:2}));r.name=t===1?`Starboard telltale`:`Port telltale`,r.frustumCulled=!1,e.parent.add(r),l.push({side:t,row:n,yarn:r})}let u=new U,d=new U;return(n,f,p,m,h,g,_,v=1)=>{let y=e.visible&&e.scale.y>.5,b=e.scale.x;if(r||(e.scale.x=1),e.visible){for(let e=0;e<=a;e++)for(let l=0;l<=i;l++){let u=c(l,e),d=l/i,f=e/a,m=Lf(13*d+5*f-19*n)+.44*Lf(27*d-11*f-31*n),h=p*t*v*.048*d*(1-f)*Rf(1,f*10);o.setX(u,(r?o.getX(u):s[u*3]*b)+m*h)}o.needsUpdate=!0}for(let{side:r,row:s,yarn:f}of l){if(f.visible=y,!y)continue;let l=Math.round(i*.23),p=Math.round(a*s);u.fromBufferAttribute(o,c(l,p)),d.fromBufferAttribute(o,c(l+1,p)).sub(u),d.y=0,d.normalize();let b=Rf(1,zf(0,(r*m>0?h:-h)/19)),x=zf(1-g,b),S=t*v*.225,C=zf(0,1-_/2),w=f.geometry.attributes.position;f.position.copy(e.position),f.scale.y=e.scale.y,f.scale.z=e.scale.z;let T=Math.atan2((1-C)*x*.68-C,(1-.65*x)*(1-.88*C)),E=-Lf(T),D=Math.cos(T);for(let e=0;e<=10;e++){let i=e/10,a=n*14+s*35+r-7*i,o=S*i*((1-C)*(x*(.68+.32*Lf(a))+.055*Lf(a))-C),c=S*i*(1-.65*x)*(1-.88*C),l=u.x+c*d.x+r*t*(.012+i*.047)*d.z,f=u.z+c*d.z-r*t*(.012+i*.047)*d.x;for(let n=0;n<2;n++){let r=(n-.5)*t*.035*(1-.36*i);w.setXYZ(e+11*n,l+r*E*d.x,u.y+o+r*D,f+r*E*d.z)}}w.needsUpdate=!0}}}var Vf=[1,.75,.5,.3];function Hf(e){let t=Math.max(0,Math.min(3,Number(e))),n=Math.min(2,Math.floor(t));return Math.sqrt(Vf[n]+(Vf[n+1]-Vf[n])*(t-n))}function Uf(e){return e===!0?1:Number.isInteger(e)&&e>=0&&e<=3?e:0}var Wf=e=>[.25,.5,.75,1].includes(e)?e:1;function Gf(e,t){if(!e.balance||t.speed<=0)return 0;let n=t.power[0]*Hf(t.reef??0)**2,r=t.power[1]*(t.jibArea??1),i=e.drive.length===3?.82*r+.18*t.power[2]:r,a=Math.abs(t.heel),o=n-i+Math.max(0,a-17)*.035*n;return Math.sign(t.heel)*Math.min(1,t.speed/3)*Math.min(1,a/7)*o*(e.small?1.1:.8)}function Kf(e,t,n,r,i){let a=Hf(n),o=Math.max(.03,t)*a;e.visible=t>.03,e.scale.y=o,e.position.y=r*(1-o),e.scale.z=a,e.position.z=i*(1-a),e.material.map.repeat.y=a,e.material.map.offset.y=1-a}var qf=`sailing-sim:v1:`,Jf=(e,t)=>qf+`sail:`+e+`:`+t;function Yf(e){try{let t=localStorage.getItem(e);return t===null?null:JSON.parse(t)}catch{return Zf(e),null}}function Xf(e,t){try{return localStorage.setItem(e,t),!0}catch{return!1}}function Zf(e){try{localStorage.removeItem(e)}catch{}}var Qf=(e,t,n)=>typeof e==`number`&&Number.isFinite(e)&&e>=t&&e<=n,$f=1e6,ep=e=>typeof e==`object`&&!!e&&!Array.isArray(e);function tp(){let e=Yf(qf+`settings`),t={};if(!ep(e))return e!==null&&Zf(qf+`settings`),t;typeof e.auto==`boolean`&&(t.auto=e.auto),[`hub`,`public`].includes(e.traffic)&&(t.traffic=e.traffic);let n=e.gauges;if(ep(n)){let{order:e,hidden:r}=n;Array.isArray(e)&&e.length===4&&[`speed`,`wind`,`depth`,`heel`].every(t=>e.includes(t))&&Array.isArray(r)&&r.length<=4&&r.every(t=>e.includes(t))&&(t.gauges={order:e,hidden:r})}if(e.lesson===!0&&(t.lesson=!0),e.haptics===!0&&(t.haptics=!0),e.cues===!0&&(t.cues=!0),ep(e.wind)){t.wind={};for(let n of Object.keys(e.wind).slice(0,12))n.length<24&&Qf(e.wind[n],0,40)&&(t.wind[n]=e.wind[n])}if(e.capsize===!0&&(t.capsize=!0),e.heelAlert===!0&&(t.heelAlert=!0),e.lens===!0&&(t.lens=!0),Qf(e.glow,25,100)&&(t.glow=e.glow),[1.15,1.3].includes(e.text)&&(t.text=e.text),ep(e.units)){t.units={};for(let n of[`depth`,`distance`,`temperature`,`pressure`])typeof e.units[n]==`string`&&e.units[n].length<12&&(t.units[n]=e.units[n])}if(ep(e.alarm)){let n={};for(let t of Object.keys(e.alarm).slice(0,12))t.length<24&&Qf(e.alarm[t],0,99)&&(n[t]=e.alarm[t]);t.alarm=n}e.slow===!0&&(t.slow=!0);for(let n of[`rate`,`weather`,`clock`,`palette`,`graphics`])typeof e[n]==`string`&&e[n].length<24&&(t[n]=e[n]);return t}function np(){return Yf(qf+`log`)}function rp(e){return Xf(qf+`log`,JSON.stringify(e))}function ip(){return Yf(qf+`routes`)}function ap(e){return Xf(qf+`routes`,JSON.stringify(e))}function op(e){return Xf(qf+`settings`,JSON.stringify(e))}function sp(e,t){let n=[],r=0,i=0;for(let a=(e.length-1)%t;a<e.length;a+=t){let t=Math.round(e[a][0]*10),o=Math.round(e[a][1]*10);n.push(t-r,o-i),r=t,i=o}return n}function cp(e){if(!Array.isArray(e)||e.length<2||e.length>12e3||e.length%2)return null;let t=[],n=0,r=0;for(let i=0;i<e.length;i+=2){if(n+=e[i],r+=e[i+1],!Number.isInteger(n)||!Number.isInteger(r)||Math.abs(n)>$f*10||Math.abs(r)>$f*10)return null;t.push([n/10,r/10])}return t}var lp=()=>globalThis.navigator?.standalone||globalThis.matchMedia?.(`(display-mode: standalone)`).matches,up=()=>qf+`home:`+new URL(`./`,location.href).pathname;function dp(){if(!lp())return null;let e=Yf(up());return typeof e?.lake==`string`&&typeof e.boat==`string`&&hp(e.lake,e.boat)?e:null}function fp(e,t,n){let{track:r,...i}=n;for(let n=1;n<64;n*=2){let a=JSON.stringify({...i,track:sp(r,n)});if(a.length<15e4)return Xf(Jf(e,t),a)?!lp()||Xf(up(),JSON.stringify({lake:e,boat:t})):!1}}function pp(e,t){Zf(Jf(e,t))}function mp(e){if(!ep(e))return null;let t=(e,t)=>Qf(e,-1e6,$f)&&Qf(t,-1e6,$f);if(!t(e.x,e.z)||!Qf(e.a,0,360)||!Qf(e.speed,-10,40)||!Qf(e.simTime,0,1e9)||!Qf(e.epoch,0,1e14)||!Number.isInteger(e.locationId)||e.locationId<0||e.locationId>99||!Array.isArray(e.trims)||e.trims.length!==3||!e.trims.every(e=>Qf(e,0,90))||!Array.isArray(e.waypoints)||e.waypoints.length>500||!e.waypoints.every(e=>Array.isArray(e)&&e.length===3&&t(e[0],e[1])&&Number.isInteger(e[2])&&e[2]>0&&e[2]<1e6))return null;let n=cp(e.track);if(!n)return null;let r=null;if(e.fix!=null){if(!ep(e.fix)||!t(e.fix.x,e.fix.z)||!Qf(e.fix.az,-360,360)||!Qf(e.fix.brg,-360,360))return null;r={x:e.fix.x,z:e.fix.z,az:e.fix.az,brg:e.fix.brg}}let i=e.mooring,a=null;return i?.dock===!0?a={dock:!0}:i&&t(i.x,i.z)&&Qf(i.rode,1,2e3)&&Qf(i.radius,0,i.rode)&&(a={x:i.x,z:i.z,rode:i.rode,radius:i.radius}),{kite:e.kite,circuit:ep(e.circuit)?Mf(e.circuit):null,capsized:[-1,1].includes(e.capsized)?e.capsized:0,mooring:a,reef:Uf(e.reef),jibArea:Wf(e.jibArea),x:e.x,z:e.z,a:e.a,speed:e.speed,simTime:e.simTime,epoch:e.epoch,locationId:e.locationId,strength:Qf(e.strength,0,40)?e.strength:void 0,direction:Qf(e.direction,0,359)?e.direction:void 0,trims:e.trims.slice(),waypoints:e.waypoints.map(e=>e.slice()),track:n,fix:r,weather:typeof e.weather==`string`&&e.weather.length<60?e.weather:void 0,totals:ep(e.totals)?e.totals:null,leg:Array.isArray(e.leg)&&e.leg.length===2&&t(e.leg[0],e.leg[1])?e.leg.slice():null,raised:Array.isArray(e.raised)&&e.raised.length===3&&e.raised.every(e=>typeof e==`boolean`)?e.raised.slice():[!0,!0,!0],motor:e.motor===!0,throttle:Qf(e.throttle,-1,1)?e.throttle:+(e.motor===!0)}}function hp(e,t){let n=Yf(Jf(e,t)),r=null;try{r=mp(n)}catch{}return!r&&n!==null&&Zf(Jf(e,t)),r}var gp=`modulepreload`,_p=function(e,t){return new URL(e,t).href},vp={},yp={},bp=function(e){return e.pathname.endsWith(`.css`)},xp=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Sp=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=_p(t,n);let r=s(t),i=bp(r);return xp(vp,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?yp[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:gp,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete yp[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(yp[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Cp={apostles:{name:`Apostle Islands`,region:`Lake Superior`,origin:[47.07945,-90.72804],scale:.0206,mini:.092,wind:13,defaultBoat:`cutter`},portage:{name:`Portage Lake`,region:`Houghton–Hancock, MI`,scale:.105,mini:.47,wind:12,defaultBoat:`cutter`,bounds:[-4700,-2890,5050,2990],starts:[[`Lift bridge · West approach`,-208,35,81,175],[`Lift bridge · East approach`,270,-40,279,9],[`Michigan Tech`,2300,257,283,18],[`West channel`,-3e3,-200,104,202],[`East channel`,4370,1050,295,35]],routes:[[-2070,55,235,46,11,2],[1490,13,205,52,7,3],[3030,570,235,90,14,1]],note:`NOAA Keweenaw Waterway · Interpolated depths. Steer between the towers. Joy triggers a simulated lift at 175 m. Wait for green. Smaller boats fit under the 35 ft span. Simulation only.`},harriet:{name:`Lake Harriet`,region:`Minneapolis, MN`,scale:.56,mini:.42,wind:9,defaultBoat:`sloop`,bounds:[-730,-750,720,750],starts:[[`Bandshell bay`,-204,-490,112,205],[`South basin`,-180,390,15,110],[`East shore`,432,-210,213,307]],routes:[[80,30,255,345,15,.6],[-180,42,190,274,28,1.6],[68,-265,316,186,-20,3.6]],note:`USGS shore · Minneapolis streets and trails · FEMA/ORNL buildings · USDA imagery. Green dashes mark trails. Minnesota DNR depth estimates under 10 ft are light blue.`},dowling:{name:`Dowling Lake`,region:`Douglas Co., WI`,scale:.735,mini:.53,wind:8,defaultBoat:`sloop`,bounds:[-420,-530,450,550],starts:[[`East shore`,212,-115,244,338],[`South basin`,-130,300,357,92],[`North basin`,48,-330,128,222]],routes:[[68,117,162,126,0,1.7],[-28,-305,159,64,0,4.1]],note:`USGS shore · FEMA/ORNL buildings · Census roads · USDA aerial imagery. Depths estimated from the 1971 Wisconsin DNR survey. Light blue marks depths under 4 ft.`}},wp={cutter:{name:`Joy`,model:`Island Packet 38`,description:`38 ft cutter · Wheel · Main, jib and staysail`,drive:[.51,.32,.17],draft:1.37,limit:8.3,motor:6.4,zoom:33.8,focus:6.38,eye:[0,2.82,5.73],size:1},sloop:{name:`Training sloop`,description:`12 ft · Tiller · Main and jib`,drive:[.69,.31],draft:.86,limit:5.6,motor:4.4,zoom:11.2,focus:2.02,eye:[.26,1.34,2.32],size:.324},hobie:{name:`Hobie 16`,description:`16 ft 7 in catamaran · Tiller · Main and jib · Trapeze`,drive:[.73,.27],draft:.6,limit:17,motor:5,zoom:14.5,focus:2.3,eye:[.78,1.62,1.35],size:.435,cat:{pace:.8,close:7,stiff:128,crew:1.38}},sunfish:{name:`Sunfish`,description:`13 ft 9 in · Tiller · One lateen sail`,drive:[1],draft:.83,limit:6.4,motor:4,zoom:11.7,focus:1.87,eye:[.26,1.23,2.5],size:.36}},Tp=new URLSearchParams(location.search),Ep=Tp.get(`offlineHome`)===`1`,Dp=!location.search||Ep?dp():null;if(Dp&&Object.hasOwn(Cp,Dp.lake)&&Object.hasOwn(wp,Dp.boat)){if(Ep&&Dp.lake!==Tp.get(`lake`)){let e=new URL(`./`,location.href).href;try{await(await caches.open(`sailing-sim:offline:`+e)).match(e+`saved/`+Dp.lake)&&(location.replace(`?`+new URLSearchParams({lake:Dp.lake,boat:Dp.boat})),await new Promise(e=>setTimeout(e,5e3)))}catch{}}else Tp.set(`lake`,Dp.lake),Tp.set(`boat`,Dp.boat)}var Op=Object.hasOwn(Cp,Tp.get(`lake`))?Tp.get(`lake`):`apostles`,kp=Cp[Op],Ap=(...e)=>Promise.all(e).then(e=>e.map(e=>e.default)),jp=Op===`apostles`,[Mp,Np]=jp?await Ap(Sp(()=>import(`./coast-tjAKE4wR.js`),[],import.meta.url),Sp(()=>import(`./depth-Dyu4u6fY.js`),[],import.meta.url)):[],Pp=Op===`portage`,[Fp,Ip]=jp||Pp?[]:await Ap(Sp(()=>import(`./lakes-CfIDI3qw.js`),[],import.meta.url),Op===`harriet`?Sp(()=>import(`./harriet-Bf64HA0o.js`),[],import.meta.url):Sp(()=>import(`./dowling-D1y9ip9G.js`),[],import.meta.url)),K=Pp?(await Sp(()=>import(`./portage-C35mSgyE.js`),[],import.meta.url)).default:Fp?.[Op],Lp=Ip||null,Rp=Object.hasOwn(wp,Tp.get(`boat`))?Tp.get(`boat`):kp.defaultBoat,zp=wp[Rp],Bp=Rp!==`cutter`,[Vp,Hp]=K?.origin||kp.origin,Up=Op===`dowling`?4:Bp?5:10,{land:Wp,shoals:Gp,lights:Kp}=K||Mp,qp=kp.starts||[[`Devils Island • sea caves`,240,-178,271,7],[`Raspberry Island Light`,-6150,12210,330,66],[`Sand Island Light`,-15740,8160,260,356],[`Stockton • Presque Isle Bay`,13440,19240,90,186],[`Oak Island • west shore`,-3160,16350,350,86],[`Bayfield • East Channel`,-5840,29960,42,138],[`Outer Island Light`,23780,-70,260,356],[`Bayfield • off the City Dock`,-6253,29831,214,300]],Jp=kp.bounds||[-28300,-1620,30500,42900],Yp=new Map,Xp=[];for(let e of Wp){let{edge:t}=e;e.outline=new Path2D;let n=0;t.forEach(([r,i,a],o)=>{o===0?e.outline.moveTo(r,i):e.outline.lineTo(r,i);let[s,c,l]=t[(o+1)%t.length],u=s-r,d=c-i,f=Math.hypot(u,d);if(!f)return;let p={x:r,z:i,h:a,H:l,dx:u,dz:d,len:f,distance:n,name:e.name};n+=f,Xp.push(p);for(let e=Math.floor((Math.min(r,s)-55)/300);e<=Math.floor((Math.max(r,s)+55)/300);e++)for(let t=Math.floor((Math.min(i,c)-55)/300);t<=Math.floor((Math.max(i,c)+55)/300);t++){let n=e+t*1e3;Yp.has(n)||Yp.set(n,[]),Yp.get(n).push(p)}}),e.outline.closePath()}var Zp=Wp.find(e=>e.surround)?.outline,Qp=Wp.filter(e=>!e.surround);function $p({x:e,z:t,dx:n,dz:r,len:i},a,o){let s=Math.max(0,Math.min(1,((a-e)*n+(o-t)*r)/(i*i)));return Math.hypot(a-e-s*n,o-t-s*r)}function em(e,t){let n=60;for(let r of Yp.get(Math.floor(e/300)+1e3*Math.floor(t/300))||[])n=Math.min(n,$p(r,e,t));return n}function tm(e,t){return e>Jp[0]&&e<Jp[2]&&t>Jp[1]&&t<Jp[3]}function nm(e,t){return Wp.some(({edge:n,surround:r})=>{let i=!1;for(let r=0,a=n.length-1;r<n.length;a=r++){let[o,s]=n[r],[c,l]=n[a];s>t!=l>t&&e<o+(c-o)*(t-s)/(l-s)&&(i=!i)}return r?!i:i})}var rm=K?.depth||Np,{points:im,bands:am}=rm,{triangles:om,nodes:sm}=rm,cm=new Map,lm=(e,t)=>Math.floor(e/400)+1e3*Math.floor(t/400);function um(e,t,n){let r=1/0,i=1/0,a=-1/0,o=-1/0;for(let[t,n]of e)r=Math.min(r,t),a=Math.max(a,t),i=Math.min(i,n),o=Math.max(o,n);for(let e=Math.floor(r/400);e<=Math.floor(a/400);e++)for(let r=Math.floor(i/400);r<=Math.floor(o/400);r++){let i=e+1e3*r;cm.has(i)||cm.set(i,[[],[]]),cm.get(i)[t].push(n)}}for(let e=0;e<om.length;e+=3){let t=[sm[om[e]],sm[om[e+1]],sm[om[e+2]]];um(t,0,t)}for(let e of am)e[1]<=9.1&&um(e[2][0],1,e);var dm=new Path2D,fm=document.createElement(`canvas`).getContext(`2d`);function pm(e){let t=new Path2D;for(let n of e){t.moveTo(...n[0]);for(let e of n)t.lineTo(...e);t.closePath()}return t}for(let e of am)e.path=pm(e[2]),dm.addPath(e.path);var mm=new Set(im.map(([e,t])=>e*1e5+t));function hm(e,t,n,r){let i=Math.hypot(e-n,t-r);return i<20&&mm.has(n*1e5+r)?1-i/20:0}var gm;function _m(e,t){if(gm&&gm.x===e&&gm.z===t)return gm.depth;let n=K?0:pe(e,t),r=n&&!nm(e,t)?Math.max(n,vm(e,t)??0):vm(e,t);return gm={x:e,z:t,depth:r},r}function vm(e,t){let n=cm.get(lm(e,t));if(!n||(K?nm(e,t):!fm.isPointInPath(dm,e,t)))return null;for(let[[r,i,a],[o,s,c],[l,u,d]]of n[0]){let f=(s-u)*(r-l)+(l-o)*(i-u);if(!f)continue;let p=((s-u)*(e-l)+(l-o)*(t-u))/f,m=((u-i)*(e-l)+(r-l)*(t-u))/f;if(p<-1e-7||m<-1e-7||p+m>1.0000001)continue;let h=p*a+m*c+(1-p-m)*d;if(K)return h;let g=Math.max(9.1,h);for(let r of n[1])if(fm.isPointInPath(r.path,e,t,`evenodd`)){g=Math.max(r[0],Math.min(r[1],h));break}return g+(h-g)*Math.max(hm(e,t,r,i),hm(e,t,o,s),hm(e,t,l,u))}return null}var ym={apostles:8,portage:2.5,harriet:4,dowling:2};function bm(e,t){return!Number.isFinite(e)||e<0||!Object.hasOwn(ym,t)?0:Math.exp(-2*e/ym[t])}function xm(e,t){let n,r,i=new Uint8Array(1089),a=new Uint8Array(1089);function o(o,s){let c=Math.round(o/5)-16,l=Math.round(s/5)-16;if(c!==n||l!==r){i.set(a);for(let o=0;o<33;o++)for(let s=0;s<33;s++){let u=c+s-n,d=l+o-r;a[o*33+s]=u>=0&&u<33&&d>=0&&d<33?i[d*33+u]:Math.round(255*bm(t((c+s)*5,(l+o)*5),e))}return n=c,r=l,[(c+16)*5,(l+16)*5,165]}}return{size:33,data:a,update:o}}function Sm(e,t){let n=new Date(e-(t===`portage`?4:5)*36e5),r=(Date.UTC(2e3,n.getUTCMonth(),n.getUTCDate())-Date.UTC(2e3,0,1))/864e5,i=t===`harriet`?0:9,a=(e,t)=>Math.max(0,Math.min(1,(r-e)/(t-e)));return{spring:a(105+i,145+i),fall:a(248-i,288-i),bare:a(294-i,319-i)}}var{sin:Cm,cos:wm,abs:Tm,hypot:Em,min:Dm,max:Om}=Math;function km(e,t){let n=[],r=new zi,i=[],a=new wi(new Float32Array(1152),3),o=new wi(new Float32Array(1536),4);for(let e=1;e<64;e++)for(let t of[0,1,3,4]){let n=e*6+t;i.push(n-6,n,n+1,n-6,n+1,n-5)}r.setAttribute(`position`,a),r.setAttribute(`color`,o),r.setIndex(i);let s=new ka(r,new _a({color:0xc4eff5,vertexColors:!0,transparent:!0,depthWrite:!1,side:2})),c=new zi,l=new wi(new Float32Array(288),3);c.setAttribute(`position`,l);let u=new po(c,new so({color:0xeafaff,size:.057*Math.sqrt(t),transparent:!0,opacity:.64,depthWrite:!1}));s.frustumCulled=u.frustumCulled=!1,e.add(s,u);let d;return(e,i,f,p,m,h,g,_,v)=>{let y=m<0,b=p+(y?Math.PI:0),x=Dm(1,Tm(m)/6),S=wm(b),C=Cm(b);(v||!d||e<d.t||Em(i-d.x,f-d.z)>12*t||d.reverse!==y)&&(n.length=0),d={x:i,z:f,t:e,reverse:y},n.length&&e-n[n.length-1].t>18&&n.pop();let w=i-4.8*t*C,T=f+4.8*t*S;x>.04&&(!n.length||Em(w-n[0].x,T-n[0].z)>.48*t)&&(n.unshift({x:w,z:T,right:S,aft:C,t:e,speed:x}),n.length>64&&n.pop());let E=Dm(n.length,_?28:64);s.visible=E>1,r.setDrawRange(0,Om(0,E-1)*24);for(let r=0;r<E;r++){let i=n[r],s=e-i.t,c=.56*i.speed*Om(0,1-s/18)*(1-r/(_?28:64));for(let e=0;e<6;e++){let n=e<3?-1:1,l=r*6+e,u=t*n*(1+s*.43+(e%3-1)*(.48+s*.14)+.13*Cm(r+s)),d=i.x+u*i.right,f=i.z+u*i.aft;a.setXYZ(l,d,g(d,f)+.028,f),o.setXYZW(l,1,1,1,e%3==1?c*(.78+.22*Cm(i.t*17)):0)}}if(a.needsUpdate=o.needsUpdate=!0,u.visible=x>.15&&!_,!u.visible)return;let D=x*Dm(1,.26+h),O=Math.floor(96*D);c.setDrawRange(0,O);for(let n=0;n<O;n++){let r=(e*2.5+n*.618)%1,a=(n%2?1:-1)*t*(.76+r*(1.1+.46*Cm(n))),o=t*(-4.4+r*(1.7+x)+.4*Cm(n*9)),s=i+a*S-o*C,c=f+a*C+o*S;l.setXYZ(n,s,g(s,c)+.035+t*D*r*(1-r)*(2.6+Cm(n*3)),c)}l.needsUpdate=!0}}var{sin:Am,cos:jm,hypot:Mm,PI:Nm}=Math,Pm=Op===`harriet`,Fm=Pm?1100:800,Im=new Path2D;function Lm(e,t){e.moveTo(...t[0]);for(let n of t.slice(1))e.lineTo(...n)}var Rm=new Path2D,zm=new Path2D,Bm=new Path2D;if(Lp){for(let e of Lp.roads)e.path=new Path2D,Lm(e.path,e.line),Rm.addPath(e.path);for(let e of Lp.trails||[])Lm(Im,e);for(let[e,t,,n,r,i]of Lp.buildings){let a=new Path2D;a.rect(-n/2,-r/2,n,r),zm.addPath(a,new DOMMatrix([jm(i),-Am(i),Am(i),jm(i),e,t]))}for(let[e,t,n,r]of Lp.docks)Bm.moveTo(e,t),Bm.lineTo(n,r)}function Vm(e){let t=document.createElement(`canvas`);t.width=t.height=2048;let n=t.getContext(`2d`),r=t.width/(2*Fm);n.translate(1024,1024),n.scale(r,r),n.fillStyle=`#82944d`,n.fillRect(-Fm,-Fm,2*Fm,2*Fm);for(let t=0;t<24e3;t++)n.fillStyle=t%2?`#32492a18`:`#dbbb7421`,n.beginPath(),n.arc((e()*2-1)*Fm,(e()*2-1)*Fm,4+e()*15,0,2*Nm),n.fill();for(let[e,t,,r,i]of Lp.buildings)n.fillStyle=`#aac06381`,n.beginPath(),n.ellipse(e,t,r*1.3,i*1.5,0,0,2*Nm),n.fill();n.lineJoin=n.lineCap=`round`;for(let[e,t]of[[6,`#a3a15f`],[2,`#b8ae91`],[0,`#686964`]])for(let r of Lp.roads)n.lineWidth=r.width+e,n.strokeStyle=!e&&r.width<5?`#bab499`:t,n.stroke(r.path);if(Pm){for(let e of Lp.beaches)n.lineWidth=17,n.strokeStyle=`#dec993`,n.beginPath(),Lm(n,e),n.stroke();n.lineWidth=3,n.strokeStyle=`#d6c5a3`,n.stroke(Im),n.beginPath(),Lm(n,Lp.garden),n.fillStyle=`#586b30`,n.fill(),n.strokeStyle=`#ead9b8`,n.stroke();for(let e=1;e<7;e++)for(let t=1;t<6;t++){let[[r,i],[a,o],,[s,c]]=Lp.garden;n.fillStyle=[`#ad344f`,`#f1c3ce`,`#f9e5a7`][e%3],n.fillRect(r+(a-r)*e/7+(s-r)*t/6-2,i+(o-i)*e/7+(c-i)*t/6-2,4,4)}}for(let[e,t,,r]of Lp.trees)n.fillStyle=`#162b1e52`,n.beginPath(),n.ellipse(e-r*.23,t-r*.12,r*.54,r*.32,.4,0,2*Nm),n.fill();n.fillStyle=`#251c19a0`,n.translate(-2.6,-1.3),n.fill(zm),n.resetTransform();for(let e=0;e<4;e++){let e=n.createLinearGradient(0,0,0,130);e.addColorStop(0,`#586b3e`),e.addColorStop(1,`#586b3e00`),n.fillStyle=e,n.fillRect(0,0,2048,130),n.translate(2048,0),n.rotate(Nm/2)}let i=new go(t);return i.anisotropy=8,i.colorSpace=ln,new rc({map:i,side:2})}var Hm={value:new U(1,0,0)};function Um(e){let t=document.createElement(`canvas`);t.width=768,t.height=320;let n=t.getContext(`2d`);for(let t=0;t<3;t++){let r=128+t*256;n.strokeStyle=`#493626`,n.lineCap=`round`;for(let t=0;t<20;t++)n.beginPath(),n.lineWidth=2+e()*2,n.moveTo(r,252-t*4),n.lineTo(r+(e()-.5)*145,65+e()*120),n.stroke();n.lineWidth=9,n.beginPath(),n.moveTo(r,320),n.lineTo(r,140),n.stroke();for(let i=0;i<170;i++){let i=e()*2*Nm,a=Math.sqrt(e()),o=r+jm(i)*a*(95-t*8),s=130+Am(i)*a*100,c=28+e()*16+(130-s)*.095;for(let r=0;r<90;r++){let r=e()*Nm*2,i=Math.sqrt(e())*23;n.fillStyle=`hsl(`+(76+t*9)+` 39% `+(c-Am(r)*i*.5+e()*13)+`%)`,n.fillRect(o+jm(r)*i,s+Am(r)*i,2+e()*4,2+e()*4)}}}let r=new go(t);r.colorSpace=ln;let i=new rc({map:r,side:2,alphaTest:.42,vertexColors:!0});return i.onBeforeCompile=e=>{e.uniforms.season=Hm,e.fragmentShader=`uniform vec3 season;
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
   }`)},i}function Wm(e,t){let n=Pm?27001600:2858300,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0)/4294967296,{verts:i,faces:a}=Lp.terrain,o=new zi;o.setAttribute(`position`,new Di(i.flatMap(([e,t,n])=>[e,n,t]),3)),o.setAttribute(`uv`,new Di(i.flatMap(([e,t])=>[.5+e/(2*Fm),.5-t/(2*Fm)]),2)),o.setIndex(a),o.computeVertexNormals(),e.add(new ka(o,Vm(r)));let s=[],c=[],l=[],u=[],d=2638155;function f(e,t,n,r,i,a,o,s,c=0,l=0){e.push([t,n,r,i,a,o,s,c,l])}for(let[e,t,n,i,a,o,l]of Lp.buildings){let u=i*.97,p=a*.97,m=i*a>79,h=m?3.2+(r()<(Pm?.8:.22)?2.2:0):2.65,g=Math.min(3.6,p*(.19+.1*r())),_=Math.atan2(g,p/2),v=[4539202,8862509,2377790,0xa2a5a2][l],y=[9197365,0xab7950,7617840,5400923,0xc7ba9f,0xdcc8a4,7505290][Math.floor(r()*7)],b=r()>.35?0xf7edd1:5518621,x=(r,i,a,c,l,u,d,p=0,m=s)=>f(m,r,e+jm(o)*i+Am(o)*c,n+a,t-Am(o)*i+jm(o)*c,l,u,d,o,p);x(6577747,0,-1.45,0,u,3,p),x(y,0,h/2,0,u,h,p),x(y,0,h,0,u,g,p,0,c);for(let e of[-1,1]){let t=p/4+.19;x(v,0,h+g-t*Math.tan(_),e*t,u+.85,.21,(p/2+.48)/jm(_),e*_),x(b,0,h-.25,e*(p/2+.32),u+.85,.19,.13);for(let t of[-1,1])x(b,e*(u/2-.04),h/2,t*p/2,.14,h,.13);for(let t=-1;t<=1;t+=2)x(b,e*u/2,1.7,t*p*.245,.09,1.34,1.3),x(d,e*(u/2+.06),1.7,t*p*.245,.07,1.16,1.13)}if(m){let e=Math.min(5,Math.max(3,Math.floor(u/2.6)));for(let t=0;t<(h>4?2:1);t++)for(let n=0;n<e;n++){let r=u*((n+.5)/e-.5),i=!t&&n===Math.floor(e/2),a=i?1.14:1.69+t*2.1,o=i?2.23:1.44,s=i?1.08:Math.min(2.25,u/e*.73);x(b,r,a,p/2+.04,s+.2,o+.16,.13),x(i?5714717:d,r,a,p/2+.12,s,o,.06),i||x(b,r,a,p/2+.16,.065,o,.04)}if(r()<.59&&x(7619640,u*.28,h+g-.2,-p*.14,.63,2.1,.7),r()<.68){x(0xa27446,0,.06,p/2+.95,u*.84,.24,1.9);for(let e=0;e<6;e++)x(b,(e-2.5)*u*.162,.47,p/2+1.82,.1,1,.1);x(b,0,.97,p/2+1.82,u*.84,.1,.1)}}else x(b,0,1.08,p/2+.04,Math.min(4,u*.68),2.25,.09)}for(let[e,t,n,r]of Lp.docks){let i=Mm(n-e,r-t),a=Math.atan2(n-e,r-t);f(s,0xc8ac82,(e+n)/2,.67,(t+r)/2,1.42,.24,i+.8,a);for(let e=0;e<i;e+=3.8)for(let t of[-1,1])f(s,6773319,n-Am(a)*e+jm(a)*t*.65,.2,r-jm(a)*e-Am(a)*t*.65,.12,1.65,.12,a)}for(let[e,t,n,i]of Lp.trees)(r()<(Pm?.17:.53)?u:l).push([e,n,t,i]);let p=new rc({side:2}),m=new bo,h=new zi;h.setAttribute(`position`,new Di([-.5,0,-.5,.5,0,-.5,0,1,-.5,-.5,0,.5,.5,0,.5,0,1,.5],3)),h.setIndex([0,3,4,0,4,1,2,5,3,3,0,2,2,1,4,2,4,5]),h.computeVertexNormals();for(let[t,n]of[[s,m],[c,h]]){let r=new Va(n,p,t.length),i=new Fr;t.forEach(([e,t,n,a,o,s,c,l,u],d)=>{i.position.set(t,n,a),i.scale.set(o,s,c),i.rotation.set(u,l,0,`YXZ`),i.updateMatrix(),r.setMatrixAt(d,i.matrix),r.setColorAt(d,new W(e))}),e.add(r)}g(u,t,[0,382,690,1060,1460,1774],2.4),g(l,Um(r),[0,256,512,768],2.4);function g(t,n,i,a){let o=[],s=[],c=[],l=[],u=[],d=i.at(-1),f=0;for(let[e,n,p,m]of t){let t=f++%2?c:s,h=Math.floor(r()*(i.length-1)),g=(i[h]+4)/d,_=(i[h+1]-4)/d,v=r()*Nm,y=.52+r()*.57;for(let r of[v,v+Nm/2]){let i=o.length/3;for(let t=0;t<4;t++){let i=t%2,s=t>>1,c=(i-.5)*m*(_-g)*a;o.push(e+jm(r)*c,n-.6+s*m,p+Am(r)*c),l.push(i?_:g,s),u.push(y*(s?.83:.54),y,y*.8)}t.push(i,i+1,i+2,i+1,i+3,i+2)}}let p=new zi;p.setAttribute(`position`,new Di(o,3)),p.setAttribute(`uv`,new Di(l,2)),p.setAttribute(`color`,new Di(u,3)),p.setIndex([...s,...c]);let m=new ka(p,n);m.userData.forest={all:s.length+c.length,half:s.length},e.add(m)}}function Gm(e,t,n,r){if(e.save(),e.lineCap=e.lineJoin=`round`,e.strokeStyle=`#566453`,e.lineWidth=Math.max(9,5/t),e.stroke(Rm),e.strokeStyle=`#f4e4ba`,e.lineWidth=Math.max(5.7,3/t),e.stroke(Rm),n){if(Pm){e.strokeStyle=`#315d4a`,e.lineWidth=Math.max(2.6,2.5/t),e.setLineDash([8/t,4/t]),e.stroke(Im),e.setLineDash([]);let[n,r]=Lp.bandshell;e.fillStyle=`#30425d`,e.fillRect(n-15,r-7,30,14)}e.strokeStyle=`#dec295`,e.lineWidth=Math.max(1.8,3/t),e.stroke(Bm),e.fillStyle=`#694837`,e.fill(zm),e.strokeStyle=`#ffe6c2`,e.lineWidth=.95/t,e.stroke(zm),e.fillStyle=`#174033`,e.strokeStyle=`#f9f6d8`,e.lineWidth=5/t,e.font=`600 `+(r?28:20)/t+`px Inter Variable`;let n=Pm?[[-640,-210,-1.19,`W Lake Harriet Pkwy`],[737,68,-1.22,`E Lake Harriet Pkwy`],[520,-735,0,`Lyndale Park`]]:[[-450,20,-Nm/2],[490,55,-Nm/2],[96,-610,.02]];n.forEach(([t,r,i],a)=>{e.save(),e.translate(t,r),e.rotate(i);let o=Pm?n[a][3]:Lp.roads[a].name;e.strokeText(o,0,0),e.fillText(o,0,0),e.restore()})}e.restore()}var{PI:Km,sin:qm,cos:Jm,asin:Ym,atan2:Xm,acos:Zm}=Math,Qm=Km/180,$m=e=>(e%360+360)%360,eh=e=>String(Math.round($m(e))%360).padStart(3,`0`)+`°`;function th(e,t){let n=Vp-t/111172,r=e/(111508*Jm(n*Qm));return[n-r*r*Qm*qm(n*Qm)*Jm(n*Qm)/2,Hp+r]}function nh(e,t){let n=(t-Hp)*Qm;return[n*6389550*Jm(e*Qm),-(e-Vp)*111172-n*n*3194775*qm(e*Qm)*Jm(e*Qm)]}function rh(e,t,n){let[r,i]=th(t,n),a=r*Qm,o=e/864e5-10957.5,s=(280.46061837+360.98564736629*o+i)*Qm,c=Qm*(23.4393-3.563e-7*o),l=(i-Hp)*qm(a);function u(e,t,n=!1){let r=Xm(qm(e)*Jm(c)-Math.tan(t)*qm(c),Jm(e)),i=Ym(qm(t)*Jm(c)+Jm(t)*qm(c)*qm(e)),o=s-r,u=$m(Xm(-qm(o),Math.tan(i)*Jm(a)-Jm(o)*qm(a))/Qm),d=Ym(qm(a)*qm(i)+Jm(a)*Jm(i)*Jm(o));n&&(d-=.95*Qm*Jm(d));let f=(u-l)*Qm;return{bearing:u,alt:d/Qm,vector:[qm(f)*Jm(d),qm(d),-Jm(f)*Jm(d)]}}let d=(357.5291+.98560028*o)*Qm,f=(280.46646+.98564736*o+1.9148*qm(d)+.02*qm(2*d))*Qm,p=(218.316+13.176396*o)*Qm,m=(93.272+13.22935*o)*Qm,h=(134.963+13.064993*o)*Qm,g=(297.85+12.190749*o)*Qm,_=p+Qm*(6.289*qm(h)+1.274*qm(2*g-h)+.658*qm(2*g)+.214*qm(2*h)-.186*qm(d)-.114*qm(2*m)),v=Qm*(5.128*qm(m)+.28*qm(h+m)+.277*qm(h-m)+.173*qm(2*g-m)),y=(1-Jm(_-f)*Jm(v))*.5;return{sun:u(f,0),moon:u(_,v,!0),phase:y,gridAngle:l,sidereal:s,day:Math.max(0,Math.min(1,(qm(u(f,0).alt*Qm)+.11)*3.45))}}var ih=[[44.975975,-93.272499,241.4],[44.976311,-93.268585,236.5],[44.976795,-93.270966,236.3],[44.978111,-93.27282,203.6],[44.973743,-93.270004,177.2],[44.977222,-93.267609,171],[44.977261,-93.249863,166.7],[44.977985,-93.270721,164.1],[44.981483,-93.269318,159.3],[44.978176,-93.268028,153.5],[44.97517,-93.269165,151.6],[44.97369,-93.276237,149.9],[44.977123,-93.273529,144.6],[44.981792,-93.263023,142.9],[44.975662,-93.273842,142.5],[44.973839,-93.272522,142.3],[44.974232,-93.267555,138.5],[44.974468,-93.271515,136.6],[44.98304,-93.2768,127.4],[44.977425,-93.266708,126.8],[44.975819,-93.26664,123.2],[44.978439,-93.271957,123.1],[44.977753,-93.27343,119.4],[44.976341,-93.275162,117.6],[44.977222,-93.268753,114.8],[44.969086,-93.280228,114.1],[44.969215,-93.248299,111.1],[44.978443,-93.268669,108.4],[44.977608,-93.265188,103.9],[44.981194,-93.26577,103.8],[44.979885,-93.269112,101.7],[44.970135,-93.276619,99.8],[44.976667,-93.26764,97.9],[44.975567,-93.272957,97],[44.982704,-93.265114,96.2],[44.979076,-93.268959,95],[44.98595,-93.257431,95],[44.97744,-93.269722,94.7],[44.97073,-93.280334,94.2],[44.971493,-93.272614,91.9],[44.985939,-93.253258,91.4]],ah=nh(...ih[2]);function oh(e){let t=document.createElement(`canvas`);t.width=256,t.height=512;let n=t.getContext(`2d`);n.fillStyle=`#96a5b2`,n.fillRect(0,0,256,512);for(let e=0;e<512;e+=10)for(let t=0;t<256;t+=16)n.fillStyle=(t*7+e*13)%29<12?`#fafcff`:`#e3ecf6`,n.fillRect(t,e,14,8);let r=new go(t);r.colorSpace=ln;let i=[];function a(e,t,n,r,a,o,s){i.push([e,(r+n)*.5,t,a,r-n,o,s])}let o=[3427944,6849691,0xe6c697,8945010,7240071,4613248,9082523];ih.forEach(([t,n,r],i)=>{let[s,c]=nh(t,n),l=6+r,u=o[i%o.length],d=30+i*13%19,f=34+i*7%21;if(i===0){a(s,c,6,l,52,40,u),a(s,c,6,l,40,52,u);for(let e of[-9,9])a(s+e,c,l,l+29,1.8,1.8,4478823)}else if(i===1){a(s,c,6,l-20,49,42,u);let t=new ka(new xo(25,25,22,30,1,!0,-2,4.7),new rc({color:0xb4c8d1,side:2}));t.position.set(s,l-11,c),e.add(t)}else if(i===2){a(s,c,6,l-36,50,55,u);for(let e=0;e<4;e++)a(s,c,l-36+9*e,l-27+9*e,42-9*e,47-9*e,u)}else a(s,c,6,l,d,f,u),i%3==1&&a(s,c,l,l+4,d*.46,f*.55,8750209)});let s=new Va(new bo,new rc({map:r}),i.length),c=new Fr;i.forEach(([e,t,n,r,i,a,o],l)=>{c.position.set(e,t,n),c.scale.set(r,i,a),c.rotation.y=.53,c.updateMatrix(),s.setMatrixAt(l,c.matrix),s.setColorAt(l,new W(o))}),e.add(s)}var{sin:sh,cos:ch,hypot:lh,abs:uh,PI:dh,min:fh,max:ph}=Math,mh=dh/180,hh=1.87,gh=.53,_h=1.68;function vh([e,t],[n,r],i,a){let o=n-e,s=r-t,c=o*o+s*s,l=ph(0,fh(1,((i-e)*o+(a-t)*s)/c));return[lh(i-e-o*l,a-t-s*l),l]}function yh(e,t,n,r){let i=e.floats.map(({from:e,to:t})=>{let n=lh(t[0]-e[0],t[1]-e[1]);return{from:[e[0]-(t[0]-e[0])/n*8,e[1]-(t[1]-e[1])/n*8],to:e}});function a(t,a){for(let{from:n,to:r,width:i}of e.piers)if(vh(n,r,t,a)[0]<=i/2-.15)return hh;for(let{from:n,to:r}of e.floats)if(vh(n,r,t,a)[0]<=1.1)return gh;for(let{from:e,to:o}of i){let[i,s]=vh(e,o,t,a);if(i<=.9)return ph(gh+(r(...e)-gh)*(1-s),n(t,a)?r(t,a):0)}for(let{from:n,to:r}of e.fingers)if(vh(n,r,t,a)[0]<=.5)return .49000000000000005;return n(t,a)&&e.inTown(t,a)?r(t,a):null}function o(e,n){for(let r of t){let t=e-r.x,i=n-r.z;if(uh(t)>40||uh(i)>40)continue;let a=[`steeple`,`chapel`,`shed`].includes(r.kind),o=a?r.d:r.w,s=a?r.w:r.d,c=r.yaw+(a?dh/2:0),l=t*ch(c)-i*sh(c),u=t*sh(c)+i*ch(c);if(uh(l)<o/2+.45&&uh(u)<s/2+.45)return!0}return!1}return{ground:a,blocked:o,ramps:i}}function bh(e,t,n){let r=null;for(let{from:i,to:a,width:o}of e.piers){let[s,c]=vh(i,a,t,n);(!r||s<r.d)&&(r={d:s,x:i[0]+(a[0]-i[0])*c,z:i[1]+(a[1]-i[1])*c,width:o,stem:i===e.piers[0].from})}if(!r||r.d>r.width/2+14)return null;let[i,a]=e.piers[0].to,o=lh(i-r.x,a-r.z)>3,[s,c]=r.stem||!o?[-e.out[0],-e.out[1]]:[i-r.x,a-r.z];return{x:r.x,z:r.z,y:hh,a:(Math.atan2(s,-c)/mh+360)%360,pitch:0}}function xh(e,t,n,{ground:r,blocked:i}){let a=(e.a+(t.turn||0)*95*n+360)%360,o=a*mh,s=(t.ahead||0)*5*(t.ahead<0?.6:1)*n,c=sh(o)*s,l=-ch(o)*s,u=(t,n)=>{let a=r(t,n);return a!==null&&!i(t,n)&&uh(a-e.y)<ph(.9,uh(s)*2.2)?a:null},d=e.x,f=e.z,p=e.y,m=!1;for(let[t,n]of[[c,l],[c,0],[0,l]]){let r=u(e.x+t,e.z+n);if(r!==null){d=e.x+t,f=e.z+n,p=r,m=!0;break}}let h=!!s&&!m;return{...e,x:d,z:f,a,y:e.y+(p-e.y)*fh(1,n*12),stopped:h}}var Sh={0:`Rittenhouse Avenue`,[-112]:`Manypenny Avenue`,112:`Washington Avenue`};function Ch(e,t,n){let r=null;for(let e of t)if(e.name){let t=lh(e.x-n.x,e.z-n.z)-ph(e.w,e.d)/2;t<16&&(!r||t<r.d)&&(r={d:t,name:e.name})}if(r)return r.name;if(wh(e,n))return wh(e,n);let[i,a]=e.place(n.x,n.z);if(i<0){for(let t of e.avenues)if(Sh[t]&&uh(a-t)<7)return Sh[t]}return null}function wh(e,t){for(let{name:n,from:r,to:i,width:a}of e.piers)if(vh(r,i,t.x,t.z)[0]<=a/2)return`City Dock`;for(let{from:n,to:r}of e.floats)if(vh(n,r,t.x,t.z)[0]<=2)return`Marina`;return null}var{sin:Th,cos:Eh,atan2:Dh,hypot:Oh,floor:kh,PI:Ah}=Math,jh=Ah/180;function Mh(e,t,n,r,i,a){let o=new ka(t,new rc({color:n}));return e.add(o),o.position.set(r,i,a),o}var Nh=(e,t,n,r,i,a,o,s)=>Mh(e,new bo(a,o,s),t,n,r,i),Ph=(e,t,n,r,i,a,o)=>Mh(e,new xo(a,a,o,12),t,n,r,i),Fh=Wp.find(e=>!e.name&&!e.surround),Ih=[];Fh&&Fh.edge.forEach(([e,t],n)=>{let[r,i]=Fh.edge[(n+1)%Fh.edge.length];Math.max(t,i)>=28800&&Math.min(t,i)<=30600&&Ih.push([e,t,r,i])});function Lh(e,t){let n=!1;for(let[r,i,a,o]of Ih)i>t!=o>t&&e<r+(a-r)*(t-i)/(o-i)&&(n=!n);return n}var Rh=Fh?ge(Fh):()=>2,zh=Fh?be(Lh,Rh):{buildings:[],trees:[]},Bh=yh(w,zh.buildings,Lh,Rh),Vh=null;function Hh(e,t){let n=[],r=[],i=[],a=[],o=[],s=[],c=(e,t,n,r,i,a,o,s,c=0,l=0)=>e.push([t,n,r,i,a,o,s,c,l]),l=1883,u=()=>(l=Math.imul(l,1664525)+0x3c6ef35f>>>0)/4294967296,d=()=>u()<.45?o:a,f=({x:e,y:t,z:n,yaw:r})=>(i,a,o,s,l,u,d,f,p=0,m=0)=>c(i,a,e+Eh(r)*o+Th(r)*l,t+s,n-Th(r)*o+Eh(r)*l,u,d,f,r+p,m);function p(e,t,a,o,s,c=1){let l=f(e);l(n,7038041,0,-1.4,0,e.w+.3,3,e.d+.3),l(n,o,0,t/2,0,e.w,t,e.d),l(i,o,0,t,0,e.w,a,e.d),l(r,s,0,t,0,e.w+.9,a*(1+.9/e.d),e.d+.9);let u=Math.max(2,kh(e.w/3));for(let t=0;t<c;t++)for(let n=0;n<u;n++)for(let r of[-1,1])l(d(),2835020,e.w*((n+.5)/u-.5),1.55+t*2.7,r*(e.d/2+.04),1.05,1.35,.1);return c&&(l(n,3811874,0,1.05,e.d/2+.09,1.05,2.1,.12),l(n,0x9a958a,0,.1,e.d/2+.6,1.7,.24,1)),l}let m=[0xf4f0e6,0xf4f0e6,0xece3cc,0xd3dcd9,0xdccca6,0xbcc8b4,0xa3b1bb,0xcfa98e],h=[4868166,6113858,3752522,7155495],g=[9194042,8011571,0x9b5b45,7622719,0xcbb89a,0xd8d2c4,5792878,9071178],_=8211515;for(let t of zh.buildings)if(t.kind===`house`)p(t,3+(t.floors-1)*2.6,Math.min(4.4,t.d*.34),m[t.tone],h[t.tone%4],t.floors);else if(t.kind===`store`){let e=f(t),r=t.floors*3.4+.7;e(n,7038041,0,-1.4,0,t.w+.2,3,t.d+.2),e(n,g[t.tone],0,r/2,0,t.w,r,t.d),e(n,4143670,0,r+.2,0,t.w+.5,.4,t.d+.5);let i=Math.max(2,kh(t.w/3.2));for(let r of[-1,1]){e(d(),2835020,0,1.6,r*(t.d/2+.04),t.w*.78,2.1,.1),e(n,3811874,0,1.1,r*(t.d/2+.1),1.2,2.2,.12);for(let n=1;n<t.floors;n++)for(let a=0;a<i;a++)e(d(),2835020,t.w*((a+.5)/i-.5),1.9+n*3.4,r*(t.d/2+.04),1.1,1.7,.1)}}else if(t.kind===`steeple`){let r={...t,w:t.d,d:t.w,yaw:t.yaw+Ah/2},i=p(r,9,7.5,_,4014660);i(n,_,-t.d/2-2.4,11,0,6.2,22,6.2),i(n,0xd9d2c0,-t.d/2-2.4,20.4,0,6.6,.5,6.6);let a=new ka(new So(4.5,16,4),new rc({color:3951172})),o=-t.d/2-2.4;a.position.set(t.x+Eh(r.yaw)*o,t.y+30,t.z-Th(r.yaw)*o),a.rotation.y=t.yaw+Ah/4,e.add(a)}else if(t.kind===`chapel`){let e=p({...t,w:t.d,d:t.w,yaw:t.yaw+Ah/2},4.4,5.2,8088152,4472892);e(n,8088152,-t.d/2+1.5,11,0,2.1,3,2.1),e(n,4472892,-t.d/2+1.5,13,0,2.6,1,2.6)}else if(t.kind===`courthouse`){let e=p(t,10.5,4.2,9067076,4869970,2);for(let r=0;r<4;r++)e(n,0xe9e2d0,(r-1.5)*3.4,5,t.d/2+2.4,.75,10,.75);e(n,0xe9e2d0,0,10.3,t.d/2+1.5,13,.8,3.4),e(n,0xe9e2d0,0,16.4,0,4.6,4.4,4.6),e(n,4869970,0,19,0,5.2,.8,5.2)}else if(t.kind===`mansion`){let e=9383722,r=0xf4f0e6,i=4146247,a=p(t,8.8,5.2,e,i,3);a(n,_,0,.5,0,t.w+.5,1.2,t.d+.5),p({...t,x:t.x+Eh(t.yaw)*-3.5+Th(t.yaw)*(t.d/2+1.2),z:t.z-Th(t.yaw)*-3.5+Eh(t.yaw)*(t.d/2+1.2),w:5.2,d:6.4,yaw:t.yaw+Ah/2},9.6,3.4,e,i,3);for(let n of[3,7])p({...t,x:t.x+Eh(t.yaw)*n+Th(t.yaw)*(t.d/2-2.2),z:t.z-Th(t.yaw)*n+Eh(t.yaw)*(t.d/2-2.2),w:2.2,d:2.6,yaw:t.yaw+Ah/2},10.2,1.5,e,i,0);a(n,0xb9a888,0,1.1,t.d/2+1.6,t.w+3.4,.25,3.2),a(n,i,0,4.3,t.d/2+1.6,t.w+3.8,.25,3.6),a(n,0xb9a888,t.w/2+1.6,1.1,0,3.2,.25,t.d),a(n,i,t.w/2+1.6,4.3,0,3.6,.25,t.d+.4);for(let e=0;e<9;e++)a(n,r,(e-4)*(t.w+3)/8,2.7,t.d/2+3.05,.2,3,.2);for(let e=0;e<5;e++)a(n,r,t.w/2+3.05,2.7,(e-2)*t.d/4.4,.2,3,.2);a(n,r,0,8.75,t.d/2+.05,t.w+.1,.3,.12),a(n,_,-t.w/2+2.5,14.3,-2,1.1,3.4,1.1)}else if(t.kind===`inn`){let e=p(t,9.4,3.6,0xe9dfc5,7155495,3);e(n,0xb9a888,0,3,t.d/2+1.5,t.w,.25,3);for(let r=0;r<7;r++)e(n,0xf4f0e6,(r-3)*t.w/6.2,1.5,t.d/2+2.8,.22,3,.22)}else if(t.kind===`shed`)p({...t,w:t.d,d:t.w,yaw:t.yaw+Ah/2},9,2.6,7309204,9279388,0)(n,3753035,t.d/2+.05,3.6,0,.12,7,9);else if(t.kind===`station`){let e=p(t,6.2,2.8,0xf4f1ea,0x9e2b22,2);e(n,0xf4f1ea,t.w/2-2.5,9.5,0,3.4,4.6,3.4),e(n,0x9e2b22,t.w/2-2.5,12,0,4.1,.5,4.1),e(n,0xdddddd,-t.w/2+2,11,t.d/2+3,.16,17,.16)}else p(t,2.9,1.2,0xf4f0e6,3752522);let v=new _a({color:0xffe9b8});for(let{from:t,to:r,width:i}of ne){let a=r[0]-t[0],o=r[1]-t[1],s=Oh(a,o),l=Dh(a,o),u=a/s,d=o/s;c(n,0xb9b3a3,(t[0]+r[0])/2,1.62,(t[1]+r[1])/2,i,.5,s,l),c(n,9275256,(t[0]+r[0])/2,1.2,(t[1]+r[1])/2,i-.5,.5,s-.4,l);for(let e=3;e<s;e+=7)for(let r of[-1,1])c(n,5063737,t[0]+u*e+d*r*(i/2-.25),-.3,t[1]+d*e-u*r*(i/2-.25),.42,3.6,.42,l);for(let r=26;r<s-4;r+=26){let a=t[0]+u*r+d*(i/2-.6),o=t[1]+d*r-u*(i/2-.6);c(n,3095104,a,3.9,o,.14,4.1,.14,l);let s=new ka(new Us(.26,10,8),v);s.position.set(a,6.05,o),e.add(s)}}for(let{from:e,to:t}of re){let r=Oh(t[0]-e[0],t[1]-e[1]);c(n,0xc9b48f,(e[0]+t[0])/2,.36,(e[1]+t[1])/2,2.4,.34,r,Dh(t[0]-e[0],t[1]-e[1]))}for(let{from:e,to:t}of se)c(n,0xc9b48f,(e[0]+t[0])/2,.34,(e[1]+t[1])/2,.95,.3,Oh(t[0]-e[0],t[1]-e[1]),Dh(t[0]-e[0],t[1]-e[1])),c(n,7106933,t[0],.9,t[1],.28,3.4,.28);let y=[2573934,2573934,7221034,3104073,0xd8d4c6];ce.forEach((e,t)=>{let r=Ah-e.heading*jh,i=.55+e.length*.045,o=(t,n,i,a,o,s,l)=>c(t,n,e.x+Th(r)*i,a,e.z+Eh(r)*i,o,s,l,r);o(s,e.color,0,-.28,e.beam,i+.28,e.length),o(n,0xe4ddc9,0,i+.02,e.beam*.8,.06,e.length*.82),e.sail?(o(n,0xf2efe6,e.length*.04,i+.27,e.beam*.58,.5,e.length*.36),o(n,0xd9dcdc,e.length*.12,i+e.length*.62,.11,e.length*1.24,.11),o(n,y[t%y.length],-e.length*.11,i+1.3,.22,.24,e.length*.4)):(o(n,0xf2efe6,e.length*.02,i+.6,e.beam*.72,1.2,e.length*.46),o(a,2241082,e.length*.02,i+.85,e.beam*.74,.42,e.length*.4),o(n,0xf2efe6,-e.length*.06,i+1.45,e.beam*.6,.5,e.length*.26))});for(let{from:e,to:t}of Bh.ramps){let r=Rh(...e),i=Oh(t[0]-e[0],t[1]-e[1],r-gh);c(n,9275256,(e[0]+t[0])/2,(r+gh)/2,(e[1]+t[1])/2,1.5,.14,i,Dh(t[0]-e[0],t[1]-e[1]),Math.asin((r-gh)/i))}let b=[],x=[],S=[];function C(e,t,n,r,i,a){let o=Oh(t[0]-e[0],t[1]-e[1]),s=Math.ceil(o/6),c=null;for(let o=0;o<=s;o++){let l=e[0]+(t[0]-e[0])*o/s,u=e[1]+(t[1]-e[1])*o/s,d=[-1,1].map(e=>F(l+n[0]*r*e,u+n[1]*r*e));if(d.every(([e,t])=>Lh(e,t))){let e=b.length/3;for(let[e,t]of d)b.push(e,Rh(e,t)+i,t),x.push(...a);c!==null&&S.push(c,c+1,e,c+1,e+1,e),c=e}else c=null}}let w=[.2,.21,.22],T=[.6,.59,.55];for(let e of _e){C([-826,e],[-30,e],[0,1],3.6,.13,w);for(let t of[-1,1])C([-826,e+t*4.7],[-36,e+t*4.7],[0,1],.9,.07,T)}for(let e of ve){C([e,-452],[e,564],[1,0],3.6,.13,w);for(let t of[-1,1])C([e+t*4.7,-452],[e+t*4.7,564],[1,0],.9,.07,T)}let E=new zi;E.setAttribute(`position`,new Di(b,3)),E.setAttribute(`color`,new Di(x,3)),E.setIndex(S),E.computeVertexNormals(),e.add(new ka(E,new rc({vertexColors:!0,side:2,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3})));function D(t,r,i,a,o=!0){let s=document.createElement(`canvas`),l=s.getContext(`2d`);l.font=`600 44px Georgia,serif`,s.width=Math.ceil(l.measureText(t).width)+56,s.height=76,l.fillStyle=`#1d4a3a`,l.fillRect(0,0,s.width,s.height),l.strokeStyle=`#f1e7c9`,l.lineWidth=4,l.strokeRect(5,5,s.width-10,s.height-10),l.font=`600 44px Georgia,serif`,l.fillStyle=`#f6efd8`,l.textAlign=`center`,l.textBaseline=`middle`,l.fillText(t,s.width/2,s.height/2+2);let u=new go(s);u.colorSpace=ln;let d=new ua(new Xi({map:u}));d.scale.set(s.width/76*.62,.62,1),d.position.set(r,i,a),e.add(d),o&&c(n,3817276,r,i-1.5,a,.1,2.5,.1)}for(let[e,t]of[[0,`Rittenhouse Ave`],[-112,`Manypenny Ave`],[112,`Washington Ave`]])for(let n of[-43,-259]){let[r,i]=F(n,e+5.6);Lh(r,i)&&D(t,r,Rh(r,i)+3,i)}for(let e of zh.buildings)if(e.name){let t=([`steeple`,`chapel`,`shed`].includes(e.kind),e.d/2+(e.kind===`steeple`?9:6)),n=e.x+Th(ee)*t,r=e.z+Eh(ee)*t;D(e.name,n,(Lh(n,r)?Rh(n,r):e.y)+2.2,r)}D(`City Dock`,...(([e,t])=>[e,hh+2.6,t])(F(14,3.2)));let O=new rc({side:2}),k=new bo,A=[-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,-.5,.5,0,.5,.5,1,0],j=new zi,M=new zi;for(let[e,t]of[[j,[0,2,5,0,5,3,1,4,5,1,5,2]],[M,[0,1,2,3,5,4]]])e.setAttribute(`position`,new Di(A,3)),e.setIndex(t),e.computeVertexNormals();let N=new zs(new ts([[-.4,-.5],[.4,-.5],[.5,-.08],[.38,.28],[0,.5],[-.38,.28],[-.5,-.08]].map(e=>new H(...e))),{depth:1,bevelEnabled:!1}).rotateX(Ah/2).translate(0,1,0);function P(t,n,r=O){let i=new Va(t,r,n.length),a=new Fr,o=new W;return n.forEach(([e,t,n,r,s,c,l,u,d],f)=>{a.position.set(t,n,r),a.scale.set(s,c,l),a.rotation.set(d,u,0,`YXZ`),a.updateMatrix(),i.setMatrixAt(f,a.matrix),i.setColorAt(f,o.set(e))}),e.add(i),i}P(k,n),P(j,r),P(M,i),P(N,s),P(k,a),Vh=P(k,o,new rc({emissive:0})).material;let I=new Ir;e.add(I),I.position.set(ae.at[0],0,ae.at[1]),I.rotation.y=Ah-ae.heading*jh;let{length:te,beam:oe}=ae;Nh(I,1382684,0,.55,0,oe,1.9,te),Nh(I,0x9e2b22,0,.02,0,oe+.06,.3,te+.06),Nh(I,6055016,0,1.53,0,oe-.5,.06,te-.6);for(let e of[-1,1])Nh(I,0xf4f1ea,e*(oe/2-.15),2.2,0,.3,1.4,te-3);Nh(I,9080980,0,1.7,te/2+1.6,oe-2.4,.18,3.6).rotation.x=-.12;for(let e of[-1,1])for(let t of[-1,1])Nh(I,0xf4f1ea,e*(oe/2-.5),3.9,t*2.2,.3,4.7,.3);Nh(I,0xf4f1ea,0,6.5,0,oe-.2,.3,6),Nh(I,0xf4f1ea,0,7.9,-.3,4.6,2.5,4.2),Nh(I,1977653,0,8.2,-.3,4.7,.8,4.3),Nh(I,0x9e2b22,0,10.1,-1.6,.9,1.9,.9),[[0x9b2f2a,-1.9,6],[3103354,1.9,5],[0xd7d7d2,-1.9,-6.5],[4016704,1.9,-7.4]].forEach(([e,t,n])=>{Nh(I,e,t,2.05,n,1.8,.9,4.3),Nh(I,1977653,t,2.7,n-.2,1.6,.5,2.2)});let[le,ue]=F(-3,110),de=Nh(e,9079428,le,2.02,ue,11,.3,16);de.rotation.y=ee;for(let{at:[t,n],color:r,height:i}of ie){let a=r===`red`?0xff3b30:2745194;Ph(e,r===`red`?0xb3261e:2067020,t,i/2,n,.16,i);let o=new ka(new Us(.42,12,10),new _a({color:a}));o.position.set(t,i+.35,n),e.add(o)}let fe=[],pe=[],me=[],he=[],ge=[0,382,690,1060,1460,1774];for(let{x:e,y:t,z:n,h:r,pine:i}of zh.trees){let a=kh(u()*5),o=(ge[a]+4)/1774,s=(ge[a+1]-4)/1774,c=i?.3+u()*.4:.62+u()*.5,l=u()*Ah;for(let a=0;a<2;a++){let a=fe.length/3;for(let a of[0,1,2,3]){let u=a%2,d=a>>1,f=(u-.5)*r*(s-o)*(i?2.4:3.1);fe.push(e+Eh(l)*f,t-.8+d*r,n+Th(l)*f),pe.push(u?s:o,d),me.push(c*(d?i?.72:.9:.25),c*(d?i?.86:1:.3),c*(d?i?.92:.55:.3))}he.push(a,a+1,a+2,a+1,a+3,a+2),l+=Ah/2}}let ye=new zi;for(let[e,t,n]of[[`position`,fe,3],[`color`,me,3],[`uv`,pe,2]])ye.setAttribute(e,new Di(t,n));ye.setIndex(he),e.add(new ka(ye,t))}function Uh(e){Vh&&Vh.emissive.setHex(e?0xffb35c:0)}function Wh(e){e.beginPath(),e.moveTo(...me[0]);for(let t of me)e.lineTo(...t);e.closePath(),e.fillStyle=`#164662`,e.fill()}function Gh(e,t,n,r){let i=(t,n)=>{e.moveTo(...t),e.lineTo(...n)};if(e.save(),e.lineCap=`butt`,e.lineJoin=`round`,t>.07){e.beginPath();for(let e of _e)i(F(-40,e),F(-820,e));for(let e of ve)i(F(e,-450),F(e,562));if(e.save(),Fh?.outline&&e.clip(Fh.outline),e.strokeStyle=`#f4e4ba`,e.lineWidth=Math.max(5,1.2/t),e.stroke(),t>.3){e.fillStyle=`#694837`;for(let{x:t,z:n,w:r,d:i,yaw:a}of zh.buildings)e.save(),e.translate(t,n),e.rotate(-a),e.fillRect(-r/2,-i/2,r,i),e.restore()}e.restore();for(let{from:n,to:r,width:a}of ne)e.beginPath(),i(n,r),e.strokeStyle=`#e9dcc0`,e.lineWidth=Math.max(a,2.2/t),e.stroke();e.beginPath();for(let{from:e,to:t}of re)i(e,t);if(e.strokeStyle=`#dec295`,e.lineWidth=Math.max(2.4,1.4/t),e.stroke(),t>.3){e.beginPath();for(let{from:e,to:t}of se)i(e,t);e.lineWidth=Math.max(1,.8/t),e.stroke(),e.fillStyle=`#f6f3ea`;for(let t of ce)e.save(),e.translate(t.x,t.z),e.rotate(t.heading*jh),e.beginPath(),e.ellipse(0,0,t.beam/2,t.length/2,0,0,2*Ah),e.fill(),e.restore()}let n=ae;e.save(),e.translate(...n.at),e.rotate(n.heading*jh),e.fillStyle=`#f6f3ea`,e.strokeStyle=`#15191c`,e.lineWidth=Math.max(1,.8/t),e.fillRect(-n.beam/2,-n.length/2,n.beam,n.length),e.strokeRect(-n.beam/2,-n.length/2,n.beam,n.length),e.restore();for(let{at:[n,r],color:i}of ie)e.beginPath(),e.arc(n,r,Math.max(3.5,4.5/t),0,2*Ah),e.fillStyle=i===`red`?`#ff5a4d`:`#35e07a`,e.fill(),e.lineWidth=1.4/t,e.strokeStyle=`#10202b`,e.stroke()}else{let[n,r]=F(-60,40);e.fillStyle=`#f4e4ba`,e.strokeStyle=`#513527`,e.lineWidth=2/t,e.beginPath(),e.rect(n-5/t,r-5/t,10/t,10/t),e.fill(),e.stroke()}e.textAlign=`center`,e.lineWidth=5/t,e.strokeStyle=`#0b2533`,e.fillStyle=`#fff`;let a=(n,[r,i],a)=>{e.font=`600 `+a/t+`px Inter Variable`,e.strokeText(n,r,i),e.fillText(n,r,i)};if((n||t>.07)&&a(`Bayfield`,t>.07?F(-330,60):F(-900,300),n?r?30:21:24),n&&t>.55){let e=r?25:19;a(`City Dock`,F(95,34),e),a(`Marina`,[-6510,30092],e),a(`Ferry`,F(52,134),e)}e.restore()}var Kh=class extends ka{constructor(e,t={}){super(e),this.isWater=!0;let n=this,r=t.textureWidth===void 0?512:t.textureWidth,i=t.textureHeight===void 0?512:t.textureHeight,a=t.clipBias===void 0?0:t.clipBias,o=t.alpha===void 0?1:t.alpha,s=t.time===void 0?0:t.time,c=t.waterNormals===void 0?null:t.waterNormals,l=t.sunDirection===void 0?new U(.70707,.70707,0):t.sunDirection,u=new W(t.sunColor===void 0?0xffffff:t.sunColor),d=new W(t.waterColor===void 0?8355711:t.waterColor),f=t.eye===void 0?new U(0,0,0):t.eye,p=t.distortionScale===void 0?20:t.distortionScale,m=t.side===void 0?0:t.side,h=t.fog!==void 0&&t.fog,g=new qi,_=new U,v=new U,y=new U,b=new cr,x=new U(0,0,-1),S=new rr,C=new U,w=new U,T=new rr,E=new cr,D=new Kc,O=new ar(r,i,{type:nt}),k={name:`MirrorShader`,uniforms:Xs.merge([G.fog,G.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new cr},sunColor:{value:new W(8355711)},sunDirection:{value:new U(.70707,.70707,0)},eye:{value:new U},waterColor:{value:new W(5592405)}}]),vertexShader:`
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
				}`},A=new $s({name:k.name,uniforms:Xs.clone(k.uniforms),vertexShader:k.vertexShader,fragmentShader:k.fragmentShader,lights:!0,side:m,fog:h});A.uniforms.mirrorSampler.value=O.texture,A.uniforms.textureMatrix.value=E,A.uniforms.alpha.value=o,A.uniforms.time.value=s,A.uniforms.normalSampler.value=c,A.uniforms.sunColor.value=u,A.uniforms.waterColor.value=d,A.uniforms.sunDirection.value=l,A.uniforms.distortionScale.value=p,A.uniforms.eye.value=f,n.material=A,n.onBeforeRender=function(e,t,r){if(v.setFromMatrixPosition(n.matrixWorld),y.setFromMatrixPosition(r.matrixWorld),b.extractRotation(n.matrixWorld),_.set(0,0,1),_.applyMatrix4(b),C.subVectors(v,y),C.dot(_)>0)return;C.reflect(_).negate(),C.add(v),b.extractRotation(r.matrixWorld),x.set(0,0,-1),x.applyMatrix4(b),x.add(y),w.subVectors(v,x),w.reflect(_).negate(),w.add(v),D.position.copy(C),D.up.set(0,1,0),D.up.applyMatrix4(b),D.up.reflect(_),D.lookAt(w),D.far=r.far,D.updateMatrixWorld(),D.projectionMatrix.copy(r.projectionMatrix),E.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),E.multiply(D.projectionMatrix),E.multiply(D.matrixWorldInverse),g.setFromNormalAndCoplanarPoint(_,v),g.applyMatrix4(D.matrixWorldInverse),S.set(g.normal.x,g.normal.y,g.normal.z,g.constant);let i=D.projectionMatrix;T.x=(Math.sign(S.x)+i.elements[8])/i.elements[0],T.y=(Math.sign(S.y)+i.elements[9])/i.elements[5],T.z=-1,T.w=(1+i.elements[10])/i.elements[14],S.multiplyScalar(2/S.dot(T)),i.elements[2]=S.x,i.elements[6]=S.y,i.elements[10]=S.z+1-a,i.elements[14]=S.w,f.setFromMatrixPosition(r.matrixWorld);let o=e.getRenderTarget(),s=e.xr.enabled,c=e.shadowMap.autoUpdate;n.visible=!1,e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(O),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,D),n.visible=!0,e.xr.enabled=s,e.shadowMap.autoUpdate=c,e.setRenderTarget(o);let l=r.viewport;l!==void 0&&e.state.viewport(l)}}};function qh(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new zi;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Jh(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Jh(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Jh(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new wi(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var{min:Yh,max:Xh,abs:Zh,floor:Qh,sin:$h}=Math,eg=(e,t=0,n=1)=>Xh(t,Yh(n,e)),tg=e=>{let t=$h(e*127.1+311.7)*43758.5453;return t-Qh(t)};function ng(e,t){return(9e3-8200*eg((t-32)/24))*(.55+.9*tg(e))}function rg(e){let t=e/1e3;return{delay:e/343,level:t>24?0:.62/(1+(t/1.6)**1.35),cutoff:eg(2600/(1+t),90,2600),seconds:eg(1.6+t*.75,1.6,9),crack:eg(1-t/1.2)}}function ig(){let e=[],t=null;return{strike(n,r,i){if(r===t)return!1;t=r;let a=rg(i);return a.level>.004&&e.push({...a,at:n+a.delay,distance:i}),!0},due(t){let n=e.filter(e=>e.at<=t);return e=e.filter(e=>e.at>t),n},clear(){e=[],t=null},get pending(){return e.length}}}function ag(e=Math.random){let t=0,n=null,r=null,i=0;return function(a,o,s){(r===null||a<r||a-r>2)&&(t=a+.4+e(),n=null,i=s);let c=r===null?0:Xh(.001,a-r),l=c?Zh(s-i)/c:0;r=a,i=s;let u=eg((o-3.5)/6);if(n&&a>=n.at){let e=n;return n=null,u?e:null}if(a<t)return null;if(!u)return t=a+1,null;let d=eg((o-4)/22);t=a+(1.7-1.4*d)*(.5+1.25*e())/(1+Yh(1.6,l*6));let f=u*(.35+.65*d)*(.55+.45*e()),p=.86+.3*e();return e()<.4&&(n={at:a+.07+.08*e(),level:f*.45,pitch:p*1.04}),{level:f,pitch:p}}}function og(e,t=2.4){let n=null,r=[];return function(i,a){let o=i.map(()=>({run:0,clicks:0,easing:!1}));return n&&a>0&&a<1&&i.forEach((i,s)=>{let c=i-n[s],l=Zh(c)/a;l<1||(o[s].run=Yh(1,l/28),o[s].easing=c>0,e[s]&&c<0&&(r[s]=(r[s]||0)-c,o[s].clicks=Qh(r[s]/t),r[s]-=o[s].clicks*t))}),n=[...i],o}}var{sin:sg,cos:cg,PI:lg,max:ug,min:dg,exp:fg}=Math,pg=lg/180,mg=e=>ug(0,dg(1,e)),hg=(e,t,n)=>{let r=mg((n-e)/(t-e));return r*r*(3-2*r)},gg={showers:`Passing showers`,clear:`Fair weather`,rain:`Steady rain`,storm:`Thunderstorms`,fog:`Lake fog`},_g=new Float32Array(65536),vg=14973;for(let e=0;e<_g.length;e++)vg=Math.imul(1664525,vg)+0x3c6ef35f>>>0,_g[e]=vg/0x80000000-1;function yg(e,t){let n=Math.floor(e),r=Math.floor(t),i=hg(0,1,e-n),a=hg(0,1,t-r),o=n&255,s=n+1&255,c=(r&255)<<8,l=(r+1&255)<<8;return(1-a)*((1-i)*_g[c+o]+i*_g[c+s])+a*((1-i)*_g[l+o]+i*_g[l+s])}var bg=class{constructor(e,t,n,r,i){this.mode=e,this.x=t,this.z=n,this.time=0,this.driftX=this.driftZ=0,this.axis=r*pg,this.gusts=[],this.advance(0,t,n,r,i)}frame(e=0){let t=this.x+this.driftX+e*this.vx,n=this.z+this.driftZ+e*this.vz,r=this.mode,i=sg(this.axis),a=cg(this.axis),o=(this.time+e)/420;return r===`clear`||r===`fog`?()=>0:(e,s)=>{let c=((e-t)*a+(s-n)*i)*.001,l=(-(e-t)*i+(s-n)*a)*.001+(r===`showers`?4.65:0),u=yg(c*.44+5,l*.61+1+o*.25),d=yg(c*1.02+31-o*.18,l*1.14+13),f=yg(c*3.5,l*3.5+o*.4),p=l-1.2*sg(c*.51+o*.19)-c*.14-.86*u,m=p-17*Math.round(p/17),h=fg(-m*m*.21),g=yg(c*.21+o*.08,l*.19+9),_=9*u+6*d+3*f+2*yg(c*10+1,l*10);return r===`rain`?ug(9,dg(43,23+6*g+_*.63+10*h)):mg((ug(h*(r===`storm`?45:36)+13*g+_,38*fg(-.5*((c-5.5)**2/5+(l-4.2)**2/3))+_*.75)+1)/56)*(r===`storm`?56:48)}}advance(e,t,n,r,i){this.time+=e;let a=this.time,o=r*pg;this.vx=-sg(o)*(.51444*i+3.1),this.vz=cg(o)*(.51444*i+3.1),this.driftX+=e*this.vx,this.driftZ+=e*this.vz;let s=this.frame();this.dbz=s(t,n);let c=this.dbz>=10?(10**(this.dbz/10)/200)**.625:0;this.mm=c,this.wet=mg(Math.log(1+c)/3.9);let l=hg(20,51,s(t-this.vx*45,n-this.vz*45)),u=sg(.24*a)*.38+sg(.77*a)*.17+yg(.085*a,3)*.7,d=this.mode===`storm`;for(this.direction=(360+r+3.4*u+5*sg(a*.018)+l*(d?26:13)+sg(a*.06)*l*8)%360,this.wind=i===0?0:ug(0,i*(1+.1*u)+l*(d?15:6)+this.wet*(d?7:3)),this.gusts.push([a,this.wind]);this.gusts[0][0]<a-60;)this.gusts.shift();this.gust=this.gusts.reduce((e,t)=>ug(e,t[1]),0);let f={clear:.05,showers:.29,rain:.86,storm:.74,fog:.82,live:.3}[this.mode];if(this.cover=mg(f+hg(8,41,this.dbz)*.58),this.dark=mg(.39*this.cover+.43*this.wet+(d?.24:0)),this.visibility=this.mode===`fog`?.22+.11*cg(a*.023):ug(.24,13*fg(-.94*this.cover-2.55*this.wet)),this.condition=this.mode===`fog`?`Fog`:d&&this.dbz>38?`Thunderstorm`:c>7?`Heavy rain`:c>2?`Rain`:c>0?`Light rain`:this.cover>.7?`Overcast`:this.cover>.22?`Partly cloudy`:`Fair`,this.temperature=20-4*this.cover-4*this.wet-5*(this.mode===`fog`)+1.2*sg(a*.001),this.pressure=1018-7*this.cover-4*this.wet-4*l+2*sg(9e-4*a),this.humidity=this.mode===`fog`?99:dg(100,54+24*this.cover+32*this.wet+4*sg(a*.002)),this.flash=0,this.strike=null,d&&this.dbz>32){let e=(a+12)%17,t=Math.floor((a+12)/17),n=ng(t,this.dbz);this.strike={id:t,distance:n},this.flash=fg(-e*5)*.34*ug(.3,dg(1,1.12-n/11e3))}}};function xg(e,t,n){let r=e.current;if(![`wind_speed_10m`,`wind_direction_10m`,`wind_gusts_10m`,`temperature_2m`,`relative_humidity_2m`,`pressure_msl`,`precipitation`,`cloud_cover`,`time`].every(e=>Number.isFinite(r?.[e]))||Math.abs(Date.now()-1e3*r.time)>36e5)throw Error(`No recent model data`);let i=new bg(`live`,t,n,r.wind_direction_10m,r.wind_speed_10m),a=r.snowfall>0||[71,73,75,77,85,86].includes(r.weather_code),o=r.precipitation*3600/(r.interval||900),s=r.weather_code,c=o>0?ug(10,dg(58,10*Math.log10(200*o**1.6))):0;return i.frame=()=>()=>0,i.observed=1e3*r.time,i.advance=function(e){this.time+=e,this.driftX+=this.vx*e,this.driftZ+=this.vz*e;let t=ug(0,sg(this.time*.24)*.65+sg(this.time*.4)*.35)**3;this.wind=r.wind_speed_10m+t*ug(0,r.wind_gusts_10m-r.wind_speed_10m),this.gust=ug(r.wind_gusts_10m,r.wind_speed_10m),this.direction=$m(r.wind_direction_10m+t*4),this.mm=o,this.dbz=c,this.snow=a,this.wet=mg(Math.log(1+o)/3.9),this.cover=r.cloud_cover/100,this.dark=mg(.51*this.cover+.46*this.wet),this.visibility=ug(.08,(r.visibility??15e3)/1852),this.condition=a?`Snow`:s>=95?`Thunderstorm`:o>0?`Rain`:s===45||s===48?`Fog`:this.cover>.7?`Overcast`:this.cover>.2?`Partly cloudy`:`Fair`,this.temperature=r.temperature_2m,this.humidity=r.relative_humidity_2m,this.pressure=r.pressure_msl,this.flash=0},i.advance(0),i}async function Sg(e,t,n){let[r,i]=th(e,t),a=new URLSearchParams({latitude:r.toFixed(4),longitude:i.toFixed(4),current:`wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,precipitation,snowfall,cloud_cover,temperature_2m,relative_humidity_2m,pressure_msl,visibility`,wind_speed_unit:`kn`,timeformat:`unixtime`}),o=await fetch(`https://api.open-meteo.com/v1/forecast?`+a,{signal:n});if(!o.ok)throw Error(`Weather unavailable`);return xg(await o.json(),e,t)}var{sin:q,cos:Cg,PI:wg,abs:Tg}=Math,Eg=wg/180,Dg=new Gr,Og=new Kc(49,1,.15,19e3),kg=(...e)=>new U(...e);function Ag(e,t,n,r=0,i=0,a=0){let o=new ka(t,n.isMaterial?n:new nc({color:n,side:2}));return e.add(o),o.position.set(r,i,a),o}var jg=(e,t,n,r,i,a,o,s)=>Ag(e,new bo(a,o,s),t,n,r,i),Mg=(e,t,n,r,i,a,o,s=a)=>Ag(e,new xo(a,s,o,20),t,n,r,i);function J(e,t,n,r,i=.014){let a=kg(...r).sub(kg(...n)),o=Mg(e,t,...kg(...n).addScaledVector(a,.5),i,a.length());return o.quaternion.setFromUnitVectors(kg(0,1,0),a.normalize()),o}function Ng(e,t,n,r,i){let a=new Hs(1,1,t,n),o=a.attributes.position,s=a.attributes.uv,c=[];for(let e=0;e<=n;e++)for(let i=0;i<=t;i++){let a=e*(t+1)+i,[l,u,d,f=i/t,p=e/n,m=1]=r(i/t,e/n,i,e);o.setXYZ(a,l,u,d),s.setXY(a,f,p),c.push(m,m,m)}return a.setAttribute(`color`,new Di(c,3)),a.computeVertexNormals(),Ag(e,a,i)}function Pg(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t,n(r.getContext(`2d`),e,t);let i=new go(r);return i.colorSpace=ln,i.anisotropy=4,i}var Fg=3617;function Ig(){return Fg=Math.imul(Fg,1664525)+0x3c6ef35f>>>0,Fg/4294967296}var Lg=new Mc;function Rg(e,t=!0){let n=Lg.load(window.sailingAssets?.[e]??`./`+e);return t&&(n.colorSpace=ln),n.wrapS=n.wrapT=Be,n}var zg=new Uint8Array(65536);for(let e=0;e<256;e++)for(let t=0;t<256;t++)zg[t+e*256]=128+127*yg(t,e);var Bg=new Ma(zg,256,256,pt);Bg.wrapS=Bg.wrapT=Be,Bg.magFilter=Bg.minFilter=Ke,Bg.needsUpdate=!0;var Vg=new Uint8Array(16384),Hg=new Ma(Vg,128,128,pt);Hg.magFilter=Hg.minFilter=Ke,Hg.needsUpdate=!0;var Ug={field:{value:Hg},randomMap:{value:Bg},flow:{value:new H},sunVec:{value:kg()},moonVec:{value:kg()},light:{value:1},dim:{value:0},cover:{value:0},mist:{value:0},flash:{value:0},starTime:{value:0}},Wg=Rg(`sky.webp`);Wg.mapping=303;var Gg=Ag(Dg,new Us(17300,48,32),new $s({side:1,depthWrite:!1,uniforms:{...Ug,sky:{value:Wg}},vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:`varying vec3 dir;uniform sampler2D sky;
 uniform sampler2D field,randomMap;
 uniform vec2 flow;
 uniform vec3 sunVec,moonVec;
 uniform float light,dim,cover,mist,flash,starTime;
 float f(vec2 p){return texture2D(randomMap,p/256.).r;}
 float cloud(vec2 p){return .49*f(p)+.25*f(p*2.13)+.14*f(p*4.28)+.08*f(p*9.31)+.04*f(p*18.37);}
 vec3 atmosphere(vec3 d,vec3 c){
  vec2 ray=d.xz*(1200./sqrt(.009+pow(max(d.y,0.),2.)));
  float horizon=smoothstep(.014,.165,d.y);
  float echo=texture2D(field,.5+ray/26000.).r*horizon;
  vec2 p=(ray+flow)/1260.;
  float n=cloud(p),sunlight=clamp(dot(sunVec,d),0.,1.);
  float layer=smoothstep(.64,.84,n+.48*cover+.38*echo);
  float rim=clamp(.47+4.*(n-cloud(p-.24*sunVec.xz)),0.,1.);
  float sunset=smoothstep(-.17,.025,sunVec.y)*(1.-smoothstep(.025,.31,sunVec.y));
  vec3 amber=vec3(1.,.34,.087);
  vec3 skyColor=mix(vec3(.004,.009,.027),mix(c,vec3(.025,.2,.45),.48*(1.-cover)),light);
  skyColor=mix(skyColor,amber,sunset*pow(sunlight,4.)*.85);
  skyColor+=sunset*vec3(.38,.055,.025)*exp(-abs(d.y)*6.);
  vec2 star=vec2(atan(d.x,d.z)+starTime,asin(d.y))*360.;
  float hash=texture2D(randomMap,(floor(star)+.5)/256.).r;
  skyColor+=step(.988,hash)*(1.-smoothstep(.04,.42,length(fract(star)-.5)))*(1.-light)*.66;
  vec3 daylight=mix(amber,vec3(1.,.92,.78),smoothstep(.02,.32,sunVec.y));
  skyColor+=daylight*(.35*pow(sunlight,24.)+3.*pow(sunlight,750.)+3.*(1.-smoothstep(.0043,.0054,length(d-sunVec))))*smoothstep(-.055,.01,sunVec.y);
  vec3 disk=(d-moonVec)/.00465;
  float moonDist=length(disk);
  vec3 normal=disk-moonVec*sqrt(max(0.,1.-moonDist*moonDist));
  float phase=smoothstep(-.025,.025,dot(normal,sunVec));
  skyColor+=vec3(.85,.9,1.)*(phase+.03)*(1.-smoothstep(.9,1.15,moonDist));
  skyColor+=vec3(.08,.105,.15)*pow(max(0.,dot(d,moonVec)),2100.)*(1.-light)*(1.-dot(sunVec,moonVec));
  vec3 vapor=mix(vec3(.16,.215,.285),vec3(.98,.99,1.),rim);
  vapor*=mix(vec3(1.),amber,sunset*.48)*(.024+light)*max(.085,1.-dim*.8-echo*.63);
  vec3 result=mix(skyColor,vapor,clamp(layer+.35*dim,0.,1.)*horizon);
  vec3 haze=vec3(.55,.66,.78)*(.024+light)*(1.-.76*dim);
  result=mix(result,haze,clamp(mist*.88+exp(-abs(d.y)*15.)*.74+.45*echo*exp(-d.y*5.),0.,1.));
  return result+vec3(.65,.75,1.)*flash;
 }

 void main(){
 vec3 d=normalize(dir);
 vec2 uv=vec2(atan(d.z,d.x)*.159155+.81,asin(clamp(abs(d.y)*1.38,0.,1.))*.31831+.5);
 vec2 gradX=dFdx(uv),gradY=dFdy(uv);
 gradX.x-=round(gradX.x);gradY.x-=round(gradY.x);
 vec3 c=textureGrad(sky,uv,gradX,gradY).rgb; c=mix(c,vec3(.022,.19,.42),smoothstep(.035,.64,d.y)*.87);
 float k=smoothstep(.0,.36,d.y);
 c=pow(c,vec3(1.26,1.04,.91))*vec3(1.02,1.25,1.46);
 c=mix(c,vec3(.58,.76,.94),.33*(1.-k));
 gl_FragColor=vec4(atmosphere(d,c),1.);
 #include <colorspace_fragment>
 }`}));Gg.frustumCulled=!1,Gg.renderOrder=4,Dg.backgroundIntensity=1.32,Dg.fog=new Wr(0xacc9e1,157e-6);var Kg=new Pc(0xf2f8ff,0xa3b7cf,1.5);Dg.add(Kg);var qg=new Zc(0xffeed4,2.12);qg.position.set(80,70,22),Dg.add(qg);var Jg=new Hs(2,2,190,190),Yg=Jg.attributes.position;for(let e=0;e<Yg.count;e++)for(let t=0;t<2;t++){let n=Yg.getComponent(e,t);Yg.setComponent(e,t,n*54+n**9*13e3)}var Xg=new Kh(Jg,{waterNormals:Rg(`water.jpg`,!1),textureWidth:640,textureHeight:384,sunDirection:kg(.14,.42,-.89).normalize(),sunColor:0xfff8e2,waterColor:354442,distortionScale:2.5,fog:!0});Xg.rotation.x=-wg/2,Xg.frustumCulled=!1,Dg.add(Xg);var Zg=Xg.material,Qg=Zg.uniforms;Qg.rough={value:1},Qg.gray={value:0},Qg.daylight={value:1},Qg.size.value=13.1,Qg.boat={value:kg()},Qg.speed={value:1};var $g=xm(Op,_m),e_=new Ma($g.data,$g.size,$g.size,pt);e_.minFilter=e_.magFilter=Ke,Qg.bottomMap={value:e_},Qg.bottomArea={value:kg()};var t_=km(Dg,zp.size),n_=[new rr,new rr,new rr];Qg.trains={value:n_},Zg.vertexShader=`uniform vec4 trains[3];uniform vec3 origin;
`+Zg.vertexShader.replace(`mirrorCoord = modelMatrix`,`
 vec3 p=position;
 vec2 q=(modelMatrix*vec4(p,1.)).xz-origin.xz;
 for(int i=0;i<3;i++)p.z+=trains[i].w*sin(dot(q,trains[i].xy)+trains[i].z);
 mirrorCoord = modelMatrix`).replaceAll(`vec4( position,`,`vec4( p,`),Qg.origin={value:kg()};var r_;function i_(e,t){let n=0;for(let r of n_)n+=r.w*q((e-Qg.origin.value.x)*r.x+(t-Qg.origin.value.z)*r.y+r.z);return n}var a_=Xg.onBeforeRender,o_=1,s_=0;Xg.onBeforeRender=function(...e){s_++%o_===0&&a_.apply(this,e)};function c_(e){o_=Math.max(1,e)}function l_(e,t,n,r,i,a,o=9.8,s=1){let c=r_==null?0:Math.max(0,e-r_);r_=e;let l=t-Qg.origin.value.x,u=n-Qg.origin.value.z;Qg.origin.value.set(t,0,n);let d=Math.min(Bp?.29:1.2,a)*.55;for(let e=0;e<3;e++){let t=n_[e],n=i*Eg+[0,.42,-.63][e],r=2*wg/o*[1,1.86,3.28][e];t.set(-q(n)*r,Cg(n)*r,(t.z+l*t.x+u*t.y-c*Math.sqrt(9.81*r))%(2*wg),d*[.62,.25,.13][e])}let f=(e,r,i)=>Math.atan2(i_(t+e*i,n+r*i)-i_(t-e*i,n-r*i),2*i);return{y:i_(t,n),pitch:s*f(q(r),-Cg(r),4*zp.size),roll:s*f(Cg(r),q(r),1.6*zp.size)}}Zg.fragmentShader=`uniform sampler2D bottomMap;uniform vec3 bottomArea;uniform float rough,gray,daylight;uniform vec3 boat;uniform float speed;
`+Zg.fragmentShader.replace(`1.5, 1.0, 1.5`,`1.37+rough*.15, 1.0, 1.37+rough*.15`).replace(`100.0, 2.0, 0.5`,`380.0, 33.0, 0.05`).replace(`vec3 outgoingLight = albedo;`,`
vec2 d=worldPosition.xz-boat.xy;
vec2 q=vec2(dot(d,vec2(cos(boat.z),sin(boat.z))),dot(d,vec2(-sin(boat.z),cos(boat.z))));
float f=noise.x+noise.y;
// Keep the water plane out of the recessed dinghy cockpit.
${!Bp||Rp===`hobie`?``:Rp===`sloop`?`if(abs(q.x)<.50 && q.y>-.60 && q.y<1.56)discard;`:`if(abs(q.x)<.36 && q.y>-.12 && q.y<1.15)discard;`}
q/=${zp.size.toFixed(3)};
if(speed<0.)q.y=-q.y;
q.x+=sin(q.y*.7+time)*.12;
float spray=texture2D(normalSampler,worldPosition.xz*.48+time*.03).g;
float x=abs(q.x+.25*f),z=q.y+5.;
float wake=smoothstep(0.,3.,z)*exp(-abs(x-1.1-z*.17)*3./(1.+max(0.,z)*.07))*exp(-max(z,0.)*.045);
wake+=smoothstep(8.,11.,z)*exp(-abs(x-1.3)*1.1)*exp(-abs(z-11.)*.09);
wake*=(1.-smoothstep(6.,12.,z))*(.74+.36*min(rough,1.6));
float foam=texture2D(normalSampler,q*.048+vec2(0.,-time*.21)).x;
float bubbles=smoothstep(.24,.76,foam+f*.78+texture2D(normalSampler,q*.28).x-.5);
wake*=.6+smoothstep(.25,.75,texture2D(normalSampler,q*.39).x);
albedo*=vec3(.33,.49,.61);
albedo+=specularLight*.24;
albedo+=vec3(.01,.04,.049)*max(0.,f);
albedo+=vec3(.001,.024,.059)*(1.-reflectance);
// Attenuate the sandy lake bed under deeper water and at grazing angles.
vec2 bedUV=(worldPosition.xz-bottomArea.xy)/bottomArea.z;
float through=texture2D(bottomMap,bedUV+.5).r*(1.-smoothstep(.33,.48,length(bedUV)));
float sand=texture2D(normalSampler,worldPosition.xz*.027+noise.xy*.009).r;
vec3 floorLight=mix(vec3(.08,.33,.24),vec3(.48,.43,.22),sand);
albedo=mix(albedo,floorLight,through*(1.-reflectance)*.86);
albedo*=.35+.65*smoothstep(1.4,3.,length(q*vec2(1.,.39)));
albedo+=vec3(.68,.89,1.)*abs(speed)*(.16*sqrt(wake)+1.96*wake*bubbles*smoothstep(.22,.62,spray));
albedo+=vec3(.46,.58,.6)*smoothstep(.44,.91,f)*smoothstep(1.1,3.4,rough);
albedo=mix(albedo,vec3(.69,.85,.97)*dot(albedo,vec3(.22,.62,.16)),gray*.73);
vec3 outgoingLight = albedo*(.14+.86*daylight);`);function u_(e,t,n,r,i,a,o){let s=$g.update(t,n);s&&(Qg.bottomArea.value.set(...s),e_.needsUpdate=!0),t_(e,t,n,r,i,Qg.rough.value,i_,a,o),Xg.position.set(Og.position.x,0,Og.position.z),Qg.time.value=e,Qg.boat.value.set(t,n,r),Qg.speed.value=Math.sign(i)*Math.min(1,Tg(i)/(Bp?5:6))}var d_=Rg(`stone.webp`),f_=new rc({map:d_,color:new W(2.65,1.94,1.51),side:2,vertexColors:!0}),p_=Rg(`detail.webp`);f_.onBeforeCompile=e=>{e.uniforms.detail={value:p_},e.fragmentShader=`uniform sampler2D detail;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
 #include <map_fragment>
 vec2 uv=vMapUv;
 vec3 grit=texture2D(detail,uv*vec2(.58,1.32)).rgb;
 float s=uv.y+.016*cos(uv.x*2.4)+.04*grit.r;
 float layer=texture2D(map,vec2(uv.x*.11,s*3.)).r;
 float cracks=smoothstep(.0,.12,abs(fract(s*4.)-.55));
 diffuseColor.rgb*=clamp(pow(grit.r*4.8,1.38)*(.32+4.8*layer)*(.57+.52*cracks),.17,2.5);
 `)};var m_=new _a({map:Rg(`pine.webp`),transparent:!1,alphaTest:.37,side:2,vertexColors:!0}),h_=new rc({map:p_,color:6588240,side:2});Lp&&Wm(Dg,m_),K||Hh(Dg,m_);for(let{verts:e,faces:t,edge:n,surround:r}of Wp){if(!Lp||!r){let n=new zi;n.setAttribute(`position`,new Di(e.flatMap(([e,t,n])=>[e,n,t]),3)),n.setAttribute(`uv`,new Di(e.flatMap(([e,t])=>[e/85,t/85]),2)),n.setIndex(t),n.computeVertexNormals(),Ag(Dg,n,h_)}Ng(Dg,n.length,1,(e,t,r)=>{let[i,a,o]=n[r%n.length];return[i,t?o:-3,a,r*.4,t,t?.8:.22]},K?h_:f_)}var g_=103,__=Um(()=>(g_=Math.imul(g_,1664525)+0x3c6ef35f>>>0)/4294967296),v_=new Map,y_=new rc({map:d_,color:0xaf9890});function b_(e){let{x:t,z:n,h:r,H:i,dx:a,dz:o,len:s,distance:c,name:l}=e,u=new Ir,d=-o/s,f=a/s,p=l===`Devils`&&n<400,m=Math.ceil(s/(p?1.3:4)),h=Math.round(t*781+n*83);function g(){return h=Math.imul(h,1664525)+0x3c6ef35f>>>0,h/4294967296}Ng(u,m,p?26:7,(e,l)=>{let u=e*s+c,m=-2+(r+(i-r)*e+.34*q((t+a*e)*.37+(n+o*e)*.29)+2)*l,h=Math.max(0,q(u*.132+1.35*q(u*.067)+.43*q(u*.34))-.24),_=p?Math.min(1,Math.max(0,(h*9-m*m/6)*.51)):0,v=(K?.34:1)*(1-l**12)*(1.35+.23*q(m*3.1+.65*q(u*.13))+.44*q(m*1.3)+.36*q(u*.76)+g()*.48+1.55*_);return[t+a*e+d*v,m,n+o*e+f*v,u/10,m/5,.97*(1-_*.99)*(.7+g()*.45)*(m<.8?.34:m<1.6?.72:1)]},K?h_:f_);let _=[],v=[],y=[],b=[],x=[],S=[0,382,690,1060,1460,1774],C=Op===`portage`?Math.abs(t)<1700?.035:.28:Lp&&l!==`Island`?0:.84;for(let e=0;e<s*C;e++){let e=g(),s=g()**1.5*66+1,c=t+a*e-d*s,u=n+o*e-f*s,p=r+(i-r)*e-(K?.72:2.1);if(Op===`portage`&&(!nm(c,u)||Math.abs(c-.154*u)<22)||K&&l===`Island`&&s>6)continue;if(!K&&!l){let e=he(c,u);if(e<1&&((c*7.31+u*3.17)%1+1)%1>=e)continue}if(Kp.some(([e,t])=>Math.hypot(e-c,t-u)<25||l===`Devils`&&u<10&&Math.abs(c+1.22*u)<31))continue;let m=(K?9+g()*17:8+g()*13)*(l===`Long`?.53:1),h=Math.floor(g()*5),C=(S[h]+4)/1774,w=(S[h+1]-4)/1774,T=.19+g()*.59,E=h<2;if(E){let t=Math.floor(e*3);C=(t*256+4)/768,w=((t+1)*256-4)/768}let D=Math.atan2(o,a)+g()-.5;for(let e=0;e<2;e++){let e=_.length/3;for(let e of[0,1,2,3]){let t=e%2,n=e>>1,r=(t-.5)*m*(w-C)*2.4;_.push(c+Cg(D)*r,p+n*m,u+q(D)*r),v.push(t?w:C,n),y.push(T*(n?.72:.22),T*(n?.86:.27),T*(n?.92:.4))}(E?x:b).push(e,e+1,e+2,e+1,e+3,e+2),D+=wg/2}}let w=new zi;for(let[e,t,n]of[[`position`,_,3],[`color`,y,3],[`uv`,v,2]])w.setAttribute(e,new Di(t,n));w.setIndex(b.concat(x)),b.length&&w.addGroup(0,b.length,0),x.length&&w.addGroup(b.length,x.length,1),u.add(new ka(w,[m_,__]));let T=[];for(let e=0;e<s*.22;e++){let e=g(),r=g()*(K?.6:4),i=(g()**3*2.1+.32)*(K?.18:1);T.push(new wo(i,0).scale(1.4,.53,1).rotateY(g()*wg).translate(t+a*e+d*r,-.1,n+o*e+f*r))}Ag(u,qh(T),y_),Dg.add(u),v_.set(e,u)}var x_=1/0,S_=1/0;function C_(e,t){if(!(Math.hypot(x_-e,S_-t)<90)){x_=e,S_=t;for(let n of Xp){let r=$p(n,e,t),i=v_.get(n);r<1650&&!i&&b_(n),r>2e3&&i&&(Dg.remove(i),i.children.forEach(e=>e.geometry.dispose()),v_.delete(n))}}}var w_=new Ir;K||Dg.add(w_),w_.position.set(0,10,0);var T_=0xfbf3df,E_=0x9e2616,D_=1385260;Mg(w_,T_,0,9,0,1.7,21,3.2),Mg(w_,D_,0,19,0,2.7,.5,2),Mg(w_,D_,0,19.5,0,2.8,.2),Mg(w_,D_,0,21.2,0,1.53,3.5),Mg(w_,E_,0,23.5,0,.14,1.6,2.1),Mg(w_,D_,0,24.8,0,.12,2);for(let e=0;e<16;e++){let t=e*wg/8;Mg(w_,D_,2.65*q(t),20.1,2.65*Cg(t),.05,1.2),J(w_,D_,[2.65*q(t),20.7,2.65*Cg(t)],[2.65*q(t+.393),20.7,2.65*Cg(t+.393)],.07)}for(let e=0;e<4;e++){let t=new Ir;w_.add(t),t.rotation.y=e*wg/2;for(let e of[6,12,16])jg(t,D_,0,e,3.14-e*.075,.77,1.28,.19);jg(t,new _a({color:0xffedaf}),0,21.7,1.48,.65,.8,.25)}jg(w_,T_,10,3,0,13,8,8);for(let e of[-1,1])jg(w_,E_,10,8,e*2.3,14,.5,5.6).rotation.x=e*.51;for(let e=5;e<=15;e+=3)jg(w_,D_,e,5,4.05,1,1.75,.13);for(let[e,t,n]of Kp){if(!e&&!t)continue;let r=w_.clone();r.position.set(e,n,t),r.scale.setScalar(e===-5829?.56:.88),Dg.add(r)}var O_=[];for(let e=0;e<6;e++){let e=new Ir;Dg.add(e);for(let t of[-1,1])Ng(e,6,1,(e,n)=>[e*t*1.07,.26*q(e*wg)-e*.12,(n-.5)*.29*(1-e)+.3*e*e],new _a({color:3162448,side:2}));O_.push(e)}function k_(e){O_.forEach((t,n)=>{let r=e*.095+n*.29;t.position.set(80+q(r)*38,25+n*1.42+3*Cg(r*2+n),-213+Cg(r)*20-n*6),t.rotation.y=.64*Cg(r),t.rotation.z=.18*q(r*2+n),t.children.forEach((t,r)=>t.rotation.z=(2*r-1)*(.17+Math.max(0,q(2*e+n))*.42*q(11*e+n)))})}var A_=5200,j_=new zi,M_=[],N_=[];for(let e=0;e<A_;e++){let e=[Math.random(),Math.random(),Math.random()];M_.push(...e,...e),N_.push(0,1)}j_.setAttribute(`position`,new Di(M_,3)),j_.setAttribute(`tail`,new Di(N_,1));var P_=new oo(j_,new $s({uniforms:{shelter:{value:0},rainTime:{value:0},travel:{value:kg()},fall:{value:kg()},snow:{value:0},alpha:{value:0}},transparent:!0,depthWrite:!1,vertexShader:`uniform float rainTime,snow,shelter;
 uniform vec3 fall,travel;attribute float tail;varying float opacity;
 void main(){
 vec3 p=mod(position*34.+travel,34.)-17.;
 p+=tail*fall*mix(.033,.014,snow);
 p.x+=snow*.31*sin(1.7*rainTime+position.y*50.);
 opacity=(.15+.85*tail)*smoothstep(.6+shelter,2.+shelter,length(p))*(1.-smoothstep(11.,17.,length(p)));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`uniform float alpha;varying float opacity;
 void main(){gl_FragColor=vec4(.78,.87,.99,opacity*alpha);}`}));P_.frustumCulled=!1,Dg.add(P_);var F_=-1/0,I_,L_;function R_(e,t,n,r,i,a,o=!1){let s=Math.floor(a/36e5);if(s!==L_){let{spring:e,fall:t,bare:n}=Sm(a,Op);Hm.value.set(e,t,n),L_=s}let{day:c,sun:l,moon:u}=t,{wet:d,dark:f,cover:p,flash:m}=e;if(I_!==e||e.time-F_>3){let t=e.frame();for(let e=0;e<128;e++)for(let n=0;n<128;n++)Vg[e*128+n]=Math.round(t(r+(n-63.5)*203.125,i+(e-63.5)*203.125)*4.55);Hg.needsUpdate=!0,F_=e.time,I_=e}let h=Math.min(1,.48/e.visibility);Ug.flow.value.set(r-e.driftX,i-e.driftZ),Ug.sunVec.value.fromArray(l.vector),Ug.moonVec.value.fromArray(u.vector),Ug.starTime.value=t.sidereal%(wg*2);for(let[e,t]of Object.entries({light:c,dim:f,cover:p,mist:h,flash:m}))Ug[e].value=t;let g=(1-.77*f)*(.035+c)+m;Dg.fog.color.setRGB(.55*g,.66*g,.78*g),Dg.fog.density=1.9/(e.visibility*1852),qg.position.copy(Ug.sunVec.value).multiplyScalar(110),qg.color.setRGB(1,.6+.33*c,.3+.53*c),qg.intensity=2.2*c*Math.max(0,1-f*1.38-h*.6),Kg.intensity=.1+1.56*g+m;let _=Math.max(.055,Math.min(1,g*1.16));m_.color.setScalar(_),Qg.sunDirection.value.copy(Ug.sunVec.value),Qg.sunColor.value.setScalar(qg.intensity*.45),Qg.rough.value=Math.min(Bp?.88:3.4,e.local.waves/(K?.28:.32)),Qg.gray.value=Math.min(1,f+.65*(1-c)),Qg.daylight.value=Math.max(.08,g);let v=e.local.wind*.5144,y=e.local.direction*Eg,b=P_.material.uniforms;b.shelter.value=o?3:0,P_.position.copy(Og.position),P_.visible=e.mm>.01,j_.setDrawRange(0,2*Math.floor((.12+.88*d)*A_));let x=Math.max(0,n-b.rainTime.value);b.rainTime.value=n,b.snow.value=+!!e.snow,b.fall.value.set(-q(y)*v*.56,e.snow?-1.6:-9,Cg(y)*v*.56),b.travel.value.addScaledVector(b.fall.value,x);for(let e of[`x`,`y`,`z`])b.travel.value[e]%=34;return b.alpha.value=(e.snow?.95:.28+.4*d)*(.4+.6*c),_}if(Op===`harriet`){oh(Dg);let[e,t,n]=Lp.bandshell,r=new Ir;Dg.add(r),r.position.set(e,n,t),r.rotation.y=.46,jg(r,0xa6bfd0,0,4,0,29,8,12),jg(r,1321269,0,3.8,6.1,16,7.5,.4);for(let e of[-12,0,12]){let t=e?4.6:10,n=e?7:10;Mg(r,0xb4c6c9,e,n*.5,0,t*.88,n),Ag(r,new So(t,n*1.21,8),3364214,e,n*1.6,0),Mg(r,0xede1b0,e,n*2.24,0,.09,3);for(let i=0;i<8;i++)Mg(r,0xfff5dc,e+t*.93*q(i*wg/4),n*.48,t*.93*Cg(i*wg/4),.23,n)}jg(r,6576457,0,-1,0,29,2,12)}function z_(e,t){let n=new Ir;n.name=`Asymmetric spinnaker`,e.add(n),n.visible=!1;let r=Ng(n,28,36,(e,t)=>[0,0,0,e,t,.75+.24*Math.sin(Math.PI*e)-.09*Math.cos(e*8)],new _a({map:Pg(256,256,e=>{e.fillStyle=`#ea442a`,e.fillRect(0,0,256,256);for(let[t,n]of[`#ff9b28`,`#fff0bc`,`#0c6d89`].entries())e.fillStyle=n,e.beginPath(),e.moveTo(0,30+t*52),e.quadraticCurveTo(122,112+t*50,256,48+t*56),e.lineTo(256,83+t*56),e.quadraticCurveTo(122,145+t*50,0,64+t*52),e.fill()}),side:2,vertexColors:!0}));r.frustumCulled=!1;let i=r.geometry.attributes.position,a=t?2.25:7.8,o=Bf(r,a,!1,!0),s=t?-1.87:-7,c=t?.5:1.65,l=t?-.51:-1.5,u=t?4.7:14.9,d=new no(new zi().setFromPoints([new U,new U]),new Ja({color:0xf1e5bd}));return d.frustumCulled=!1,n.add(d),(e,r,f)=>{if(n.visible=r?.hoist>.02,!n.visible)return;let{turn:p,hoist:m,flow:h,loose:g,error:_}=r,v=Math.tanh(p*5);for(let e=0;e<=36;e++)for(let t=0;t<=28;t++){let n=t/28,r=e/36,o=a*(1-r**1.7)*m,d=a*h*Math.sin(r*Math.PI)*.37,f=n*o*(.3+.7*h),g=Math.sin(p)*f+v*(d*.6+Math.sin(n*Math.PI)*o*h*.23),_=c+(u*r+a*.24*n*(1-r))*m,y=s+(l-s)*r*m+Math.cos(p)*f-d*(1.3-n)-Math.sin(Math.PI*n)*o*h*.24;i.setXYZ(e*29+t,g,_,y)}i.needsUpdate=!0,o(e,p,g,f.angle,_,h,f.speed,m);let y=d.geometry.attributes.position;y.setXYZ(0,i.getX(28),i.getY(28),i.getZ(28)),y.setXYZ(1,v*(t?.6:1.6),c-.15,t?1.1:3.5),y.needsUpdate=!0}}var B_=new U;function V_(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;B_.copy(t),B_[r]=0,B_.normalize();let l=.5*o/(o+s),u=1-B_.angleTo(e)/c;return Math.sign(B_[n])===1?u*l:s/(o+s)+l+l*(1-u)}var H_=class e extends bo{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new U,c=new U,l=new U(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new U,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=V_(m,c,`z`,`y`,i,n),f[a+1]=1-V_(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-V_(m,c,`z`,`y`,i,n),f[a+1]=1-V_(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-V_(m,c,`x`,`z`,i,e),f[a+1]=V_(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-V_(m,c,`x`,`z`,i,e),f[a+1]=1-V_(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-V_(m,c,`x`,`y`,i,e),f[a+1]=1-V_(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=V_(m,c,`x`,`y`,i,e),f[a+1]=1-V_(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function U_(e,{scale:t=1,offset:n=0}={}){let r=new Ir;r.name=`Saloon`,e.add(r),r.scale.setScalar(t),r.visible=!1;let{PI:i}=Math,a=e=>new tc({color:e,roughness:.77,side:2}),o=a(8865061),s=a(0xb26a39),c=a(5384465),l=a(0xf6ebce),u=a(2184041),d=a(1058102),f=a(0xf2ba65),p=document.createElement(`canvas`);p.width=512,p.height=256;let m=p.getContext(`2d`);m.fillStyle=`#fff4ec`,m.fillRect(0,0,512,256);for(let e=0;e<340;e++){m.strokeStyle=`rgba(79,32,11,`+(.08+.045*Math.sin(37*e))+`)`,m.beginPath();for(let t=0;t<=512;t+=4)m.lineTo(t,e*.76+2*Math.sin(t*.021+e*.04)+Math.sin(t*.05+e*.9));m.stroke()}o.map=s.map=new go(p);let h=new _a({color:0xffebbb});function g(e,t,n,i,a,o=r){let s=new ka(e,t);return s.position.set(n,i,a),o.add(s),s}let _=(e,t,n,r,i,a,o,s=0)=>g(s?new H_(i,a,o,2,s):new bo(i,a,o),e,t,n,r),v=(e,t,n,r,i,a)=>g(new xo(i,i,a,16),e,t,n,r),y=4.5;for(let e=-8;e<=8;e++)_(e%2?o:s,e*.17,.08,0,.164,.07,y);_(l,0,2.08,0,3,.1,y),_(o,0,1,2.23,3,2,.06);for(let e of[-1.96,-1.16,-.36,.44,1.24,2.04])_(o,0,2.01,e,3,.07,.08),_(h,0,1.96,e,.36,.03,.06);for(let e of[-1,1]){let t=e*1.46;_(o,t,.62,0,.08,1.24,y),_(l,t,1.88,0,.08,.32,y);for(let e of[1.24,1.73])_(s,t*.97,e,0,.11,.065,y);for(let e=0;e<=5;e++){let n=-2.25+e*.9;_(l,t,1.48,n,.08,.49,.24);for(let e of[-1,1])_(f,t*.97,1.48,n+.12*e,.09,.45,.026)}_(o,e*.94,1.04,-2.25,1.04,2,.1),_(s,e*.45,1.05,-2.18,.08,2,.12),_(u,e*1.04,.54,-.55,.7,.18,2.68,.075).name=`Berth`,_(s,e*1.04,.29,-.55,.7,.35,2.68),_(u,e*1.33,.85,-.55,.15,.54,2.68,.06).rotation.z=-e*.15,_(l,e*.99,.7,-1.58,.52,.2,.43,.095).rotation.y=e*.2;for(let t of[-1.35,-.6,.15])_(c,e*.68,.33,t,.04,.24,.7),_(o,e*.65,.33,t,.03,.21,.66),_(f,e*.62,.35,t,.04,.03,.15);v(f,e*.36,.96,-1.95,.024,1.55)}_(s,0,.54,-2.23,.92,1.07,.06);for(let e=0;e<5;e++)_(o,0,.22+e*.205,-1.3-e*.19,.74,.064,.19);for(let e of[-1,1]){let t=e*.96;_(c,t,1.41,-2.18,.64,.7,.05),_(s,t,1.41,-2.14,.59,.65,.04);for(let e=0;e<6;e++)_(o,t,1.32+e*.057,-2.109,.45,.037,.043).rotation.x=.4;v(f,t,1.17,-2.085,.046,.046).rotation.x=i/2}let b=new Jc(0xffdda7,4,4);b.position.set(0,1.87,.64),r.add(b),_(o,0,.49,-.24,.6,.74,.45),_(s,0,.86,-.24,1.19,.09,.7,.026);for(let e of[-1,1])_(c,e*.573,.93,-.24,.034,.074,.69);_(c,0,.92,.105,1.16,.045,.028);let x=new Ir;x.position.set(0,1.067,-.18),x.rotation.x=-.32,r.add(x),g(new H_(.91,.42,.085,2,.032),d,0,0,0,x);for(let e of[-1,1])for(let t of[-.11,.11])g(new xo(.025,.025,.025,18),f,e*.41,t,.05,x).rotation.x=i/2;let S=document.createElement(`canvas`);S.width=960,S.height=440;let C=S.getContext(`2d`),w=new go(S);w.colorSpace=ln;let T=g(new Hs(.72,.33),new _a({map:w}),0,0,.045,x);T.name=`Chart table`;let E=new U,D=-1/0;return{room:r,view(e,t,a,o){r.quaternion.copy(e.quaternion),r.rotateY(i),r.position.copy(e.position).add(E.set(0,0,n).applyQuaternion(e.quaternion)),t.position.copy(r.localToWorld(E.set(0,1.46,1.03))),t.quaternion.copy(r.quaternion),t.rotateY(a),t.rotateX(o)},paint(e,t,n){e-D<150||(D=e,C.fillStyle=`#061f2b`,C.fillRect(0,0,960,440),t&&C.drawImage(t,0,0,440,440),n.forEach(([e,t],n)=>{C.fillStyle=`#87cdd7`,C.font=`bold 34px sans-serif`,C.fillText(e,490,46+n*140),C.fillStyle=`#fff8dc`,C.font=`bold 76px monospace`,C.fillText(t,490,126+n*140,441)}),w.needsUpdate=!0)}}}var W_=e=>document.getElementById(e),{abs:G_,PI:K_}=Math,q_=K_/180,J_=e=>(e%360+360)%360,Y_=[`N`,`NE`,`E`,`SE`,`S`,`SW`,`W`,`NW`];function X_(e){let t=W_(e),n=t.getContext(`2d`);return n.resetTransform(),n.clearRect(0,0,t.width,t.height),n.translate(t.width/2,t.height/2),n.textAlign=`center`,n.textBaseline=`middle`,n}function Z_(e,t,n,r,i){e.beginPath();for(let[n,r]of t)e.lineTo(n,r);i&&(e.closePath(),e.fillStyle=i,e.fill()),n&&(e.strokeStyle=n,e.lineWidth=r,e.stroke())}function Q_(e){let t=X_(`tape`);for(let n=Math.floor(e/5)*5-50;n<e+53;n+=5){let r=(n-e)*8.1,i=J_(n);G_(r)<Math.max(96,38400/W_(`tape`).clientWidth)||(Z_(t,[[r,21],[r,i%15?10:1]],`#fff`,i%15?2:3),i%15==0&&(t.fillStyle=`white`,t.font=i%45?`500 26px Inter Variable`:`bold 30px Inter Variable`,t.fillText(i%45?i:Y_[i/45],r,-23)))}W_(`course`).textContent=String(J_(Math.round(e))).padStart(3,`0`)+`°`}function $_({a:e,relative:t,wind:n,angles:r,small:i,rudder:a,walker:o}){Q_(o?o.a:e);let s;s=X_(`windDial`),s.save(),s.rotate(-e*q_);for(let t=0;t<360;t+=3)Z_(s,[[0,-193],[0,t%15?-186:-175]],t%15?`#b9cfde99`:`white`,t%15?1.8:3),t%45==0&&(s.save(),s.translate(0,-149),s.rotate((e-t)*q_),s.fillStyle=t===0?`#ffb358`:`#eef6ff`,s.font=t%90?`500 20px Inter Variable`:`600 29px Inter Variable`,s.fillText(Y_[t/45],0,0),s.restore()),s.rotate(q_*3);s.restore();for(let e=0;e<2;e++)s.beginPath(),s.arc(0,0,117,e*K_+.05,(e+1)*K_-.05),s.lineWidth=5,s.strokeStyle=e?`#f3816a`:`#61d7bd`,s.setLineDash(e||!W_(`cues`).checked?[]:[16,8]),s.stroke(),s.setLineDash([]);if(s.save(),s.rotate(t*q_),n||(s.globalAlpha=0),s.beginPath(),s.moveTo(0,0),s.arc(0,0,114,-124*q_,-56*q_),s.closePath(),s.fillStyle=`#f3816a38`,s.fill(),Z_(s,[[0,-112],[0,-69]],`#ffb052`,5),Z_(s,[[0,-61],[-15,-93],[0,-86],[15,-93]],null,0,`#ffac49`),s.restore(),s.beginPath(),s.moveTo(0,-63),s.quadraticCurveTo(39,-22,24,54),s.quadraticCurveTo(0,62,-24,54),s.quadraticCurveTo(-39,-22,0,-63),s.fillStyle=`#f8fbff`,s.fill(),Z_(s,[[0,-45],[0,35]],`#20415a`,3),s.save(),s.rotate(-r[0]*q_),Z_(s,[[0,-5],[0,46]],`#81deed`,6),s.restore(),i)s.translate(0,58),s.rotate(-a*35*q_),s.lineCap=`round`,Z_(s,[[0,22],[0,-91]],`#182435`,17),Z_(s,[[0,20],[0,-91]],`#f8b969`,10),Z_(s,[[0,-62],[0,-91]],`#a44c20`,11);else{s.rotate(a*K_*1.28),s.beginPath(),s.arc(0,0,83,0,2*K_),s.strokeStyle=`#e5eff3b0`,s.lineWidth=5,s.stroke();for(let e=0;e<8;e++)Z_(s,[[0,-67],[0,-97]],e?`#d9e7ee`:`#ffbb57`,e?5:9),s.rotate(K_/4)}W_(`dial`).setAttribute(`aria-valuenow`,Math.round(35*a))}var e1=.153,t1=38.1,n1=10.6,r1=31.3,i1=Math.cos(e1),a1=Math.sin(e1),o1=(e,t)=>[e*i1+t*a1,t*i1-e*a1];function s1(e){let t=[-1,1].flatMap(e=>[-11,0,11].map(t=>[...o1(t,e*t1),...o1(t,e*220)])),n=[-11,0,11].map(e=>[...o1(e,-38.1),...o1(e,t1)]),r=[...t,...n],i=n1,a=!1;return{get height(){return i},banks:t,get lines(){return e&&i<31.3?r:t},step(t,n,r,o=!1){let s=Math.hypot(t,n);a=e&&s<(a&&!o?240:175),o&&(i=a&&s<40?r1:n1);let c=Math.max(0,r)*.72;return i=a?Math.min(r1,i+c):Math.max(n1,i-c)},status(t,n){return Math.hypot(t,n)>245?``:e?i===31.3?`Span open · 103 ft clearance`:a?`Bridge lifting · Wait for green`:`Lift bridge · Auto request at 175 m`:`Lift bridge · 35 ft clearance`}}}function c1(e){let t=[[],[]],n=new Fr,r=new U(0,1,0);function i(e,r,i,a,o,s,c,l,u){n.position.set(i,a,o),n.scale.set(s,c,l),u?.isQuaternion?n.quaternion.copy(u):n.rotation.set(0,u||0,0),n.updateMatrix(),t[e].push([n.matrix.clone(),new W(r)])}function a(e,t,n,a,o=!1){let s=new U(...n).sub(new U(...t)),c=new U(...t).addScaledVector(s,.5);i(+o,e,...c,a,s.length(),a,new Rn().setFromUnitVectors(r,s.normalize()))}function o(){t.forEach((t,n)=>{if(!t.length)return;let r=new Va(n?new xo(.5,.5,1,14):new bo,new tc({roughness:.82}),t.length);t.forEach(([e,t],n)=>{r.setMatrixAt(n,e),r.setColorAt(n,t)}),e.add(r)})}return{box:(...e)=>i(0,...e),beam:a,finish:o}}function l1(e,t){let n=new Ir,r=new Ir,i=new Ir;n.name=`Portage Lake Lift Bridge`,r.name=`US 41 lift span`,e.add(n),n.rotation.y=e1,n.add(r,i);let a=c1(n),o=c1(r),s=c1(i),c=5343385,l=8433079,u=2376530,d=0xaba99b,f=5396578,p=new _a({color:0xff3826}),m=new _a;function h(e,t,n,r,i){let a=new ka(new Us(.48,8,6),i);a.position.set(t,n,r),e.add(a)}function g(e,t,n,r){e.box(u,0,r+.55,t,20.6,1.1,n),e.box(f,0,r+1.15,t,20,.12,n),e.box(0xf1cd68,0,r+1.23,t,.21,.04,n);for(let i of[-1,1]){e.box(l,i*10,r+1.76,t,.32,1.25,n);for(let a=3;a<n;a+=10)e.box(0xffffff,i*4.6,r+1.23,t-n/2+a,.14,.03,4)}}g(o,0,82,0),g(o,0,82,8.5);for(let e of[-1,1]){for(let t=0;t<12;t++){let n=-41+82*t/12,r=10.3*e;o.beam(c,[r,1,n],[r,8.7,n],.42),o.beam(l,[r,t%2?1:8.7,n],[r,t%2?8.7:1,n+82/12],.52),o.box(c,0,.24,n,20.9,.44,.44)}h(r,e*10.6,.65,0,m);let t=e*49;a.box(d,0,2.6,t,26,8.8,21.8),a.box(u,0,.5,t,29,2.4,21.9);for(let t=-13;t<=13;t+=2)a.box(6770233,t,1.2,e*38.6,.85,4,.85);g(a,e*120.5,159,10.6);for(let t=0;t<4;t++){let n=e*(65+38*t);a.box(d,0,4.4,n,19,12.3,2.6),a.box(c,0,9.8,n,21,1.8,4)}a.box(d,0,4.7,e*197,21,12,6);let i=e===1?2.1:8;for(let t=0;t<30;t++){let n=11.8-(11.8-i)*(t+.5)/30;a.box(d,0,n/2-1,e*(201.5+3*t),21,n+1.7,3),a.box(f,0,n-.14,e*(201.5+3*t),20,.36,3.1)}for(let e of[-1,1]){let r=e*11.25;for(let e of[t-7.4,t+7.4])a.box(c,r,28,e,1.48,46,1.48);for(let e=0;e<6;e++){let n=6+e*7.3;a.box(l,r,n,t,1,.8,15);for(let e of[-1,1])a.beam(c,[r,n,t-7*e],[r,n+7.3,t+7*e],.56)}for(let n of[-1,1]){let i=t+n*7.4;a.box(c,0,46,i,23,1.4,1.4),a.beam(l,[r,46,i],[0,50,i],.7);for(let t=0;t<3;t++)a.beam(u,[r-e*(.6+t*.29),10.8,i],[r-e*(.6+t*.29),51,i],.13,!0);a.beam(u,[r-1,50,i],[r+1,50,i],4.3,!0),a.beam(l,[r-1.1,50,i],[r+1.1,50,i],3.45,!0)}s.box(6911609,r,0,t,1.8,7.6,11.3),h(n,r,54.6,t,p),a.box(0xe2d9c1,r,17,t,3.6,5.2,7),a.box(2440780,r,18,t,3.75,1.6,7.1),a.box(c,r,19.7,t,4.1,.4,7.6)}a.box(c,0,50,t,24,2.3,16.6),a.box(l,0,52.3,t,19,3.5,11.6),a.box(u,0,53,t,19.2,.9,11.8),a.box(c,0,54.2,t,20,.45,12.4)}a.finish(),s.finish(),o.finish();let _=c1(e);for(let e of t.roads)for(let t=1;t<e.length;t++){let[n,r,i]=e[t-1],[a,o,s]=e[t];_.box(7830136,(n+a)/2,(i+s)/2+.12,(r+o)/2,Math.hypot(a-n,o-r),.22,6,-Math.atan2(o-r,a-n))}let v=[9521458,0xe0ccab,0x996856,0xdcd8c9,0xb08563,8078392];for(let[e,[n,r,i,a]]of t.blocks.entries()){let t=r>0&&r<450&&n>0&&n<1250,o=t?28:12+e%6,s=t?21:11,c=t?10+e%11:5+e%5;if(_.box(v[e%6],n,i+c/2-2,r,o,c+4,s,-a),_.box(4540748,n,i+c,r,o+1,.85,s+1,-a),Math.hypot(n,r)<1300){let e=Math.sin(a),t=Math.cos(a),l=r<0?1:-1;for(let u=1;u<c/3;u++)for(let c=-o/2+2;c<o/2-1;c+=4){let o=l*(s/2+.08);_.box(3294294,n+c*t-o*e,i+u*3-1,r+c*e+o*t,1.75,1.65,.22,-a)}}}return _.finish(),(e,t)=>{r.position.y=e,i.position.y=51-e,m.color.setHex(t||e>=31.3?4521864:0xff3011)}}function u1(e,t,n){e.save(),e.strokeStyle=`#d0c2a4`,e.lineWidth=Math.max(4,1/n),e.beginPath();for(let n of t.roads){e.moveTo(n[0][0],n[0][1]);for(let[t,r]of n.slice(1))e.lineTo(t,r)}e.stroke(),e.rotate(-e1),e.fillStyle=`#263e4b`;let r=Math.max(22,4/n);for(let t of[-1,1])e.fillRect(-r/2,t1*t,r,t*162);e.strokeStyle=`#f9db8a`,e.lineWidth=Math.max(2,2/n),e.setLineDash([8,5]),e.beginPath(),e.moveTo(0,-t1),e.lineTo(0,t1),e.stroke(),e.restore()}var d1={depth:[[`ft`,`Feet`],[`m`,`Metres`]],distance:[[`nautical`,`Knots and nautical miles`],[`metric`,`km/h and kilometres`],[`statute`,`mph and miles`]],temperature:[[`F`,`Fahrenheit`],[`C`,`Celsius`]],pressure:[[`inHg`,`Inches of mercury`],[`hPa`,`Hectopascals`]]},f1={depth:`ft`,distance:`nautical`,temperature:`F`,pressure:`inHg`};function p1(e){let t={...f1};for(let n in d1)d1[n].some(([t])=>t===e?.[n])&&(t[n]=e[n]);return t}var m1={nautical:[1852,`NM`],metric:[1e3,`km`],statute:[1609.344,`mi`]},h1={nautical:[1,`kn`],metric:[1.852,`km/h`],statute:[1.150779,`mph`]};function g1(e=f1){let[t,n]=m1[e.distance],[r,i]=h1[e.distance],a=e.depth===`ft`;return{depthUnit:a?`ft`:`m`,speedUnit:i,distanceUnit:n,depth:(e,t=1)=>(a?e/.3048:e).toFixed(t),sounding:e=>a?String(Math.round(e/.3048)):e<10?e.toFixed(1):String(Math.round(e)),alarms:()=>(a?[3,4,5,6,8,10,12,15,20,25,30,40,50]:[1,1.5,2,2.5,3,4,5,6,8,10,12,15]).map(e=>[a?e*.3048:e,e+(a?` ft`:` m`)]),speed:(e,t=1)=>(e*r).toFixed(t),distance(r,i=2){let a=e.distance===`statute`?[.3048,` ft`]:[1,` m`];return r<185?Math.round(r/a[0])+a[1]:(r/t).toFixed(i)+` `+n},range:(e,r=2)=>(e/t).toFixed(r)+` `+n,temperature:t=>e.temperature===`F`?Math.round(t*1.8+32)+`°F`:Math.round(t)+`°C`,pressure:t=>e.pressure===`inHg`?(t*.029529983).toFixed(2)+` inHg`:Math.round(t)+` hPa`}}var Y=g1();function _1(e){Object.assign(Y,g1(p1(e)))}var v1=e=>document.getElementById(e),{abs:y1,sin:b1,cos:x1,PI:S1}=Math,C1=S1/180,w1=(e,t,n)=>Math.max(t,Math.min(n,e));function T1(e,t,n,r,i,a,o,s){let{waypoints:c,plotWarningUntil:l,legSummary:u,speed:d,sky:f,traffic:p,fix:m,berth:h,mooring:g,track:_,offered:v,shifting:y,shiftTo:b,picked:x,x:S,z:C,a:w,moving:T}=s,E=([e,r])=>[t(e),n(r)];if(o){let e=c.length,t=e?e+(e===1?` waypoint`:` waypoints`):`Tap water to add a waypoint`;if(v1(`routeCount`).textContent!==t&&(v1(`routeCount`).textContent=t),v1(`sailRoute`).hidden=!e||T,performance.now()>l){let t=e?u():``;v1(`leg`).textContent!==t&&(v1(`leg`).textContent=t)}let[n,r]=th(S,C);v1(`boatCoords`).textContent=n.toFixed(5)+`° N · `+(-r).toFixed(5)+`° W · `+Y.speed(y1(d))+` `+Y.speedUnit+(d<-.05?` astern`:``)+` · HDG `+eh(w+f.gridAngle)+` T`,v1(`trafficLabel`).textContent=p.mode===`sim`?`Simulated vessels`:p.message===`AIS`?p.items.length+` AIS reports`:p.message;for(let e of[`undo`,`skip`,`resetRoute`,`saveRoute`])v1(e).disabled=!c.length;v1(`clearFix`).disabled=!m;let i=h();v1(`berth`).hidden=T,v1(`secure`).disabled=!i.ok,v1(`secure`).textContent=i.title,v1(`rode`).textContent=i.hint}if(g&&!g.dock){let i=t(g.x),a=n(g.z);e.save(),e.strokeStyle=`#ffd37b`,e.lineWidth=o?4:2,e.setLineDash([7,6]),e.beginPath(),e.arc(i,a,g.radius*r,0,2*S1),e.stroke(),e.fillStyle=`#ffd37b`,e.beginPath(),e.arc(i,a,o?9:4,0,2*S1),e.fill(),e.restore()}if(_.length>1&&Z_(e,_.map(E),`#83eeed`,o?4:3),s.buoy){let r=s.buoy;r.track.length>1&&Z_(e,r.track.map(E),`#ffb05a`,o?6:4),e.beginPath(),e.arc(t(r.x),n(r.z),o?15:10,0,2*S1),e.fillStyle=`#ff6824`,e.fill(),e.strokeStyle=`white`,e.lineWidth=3,e.stroke()}m&&(e.setLineDash([8,5]),Z_(e,[E([m.x,m.z]),E([m.x+9e4*b1(m.az*C1),m.z-9e4*x1(m.az*C1)])],`#fbea8b`,3),e.setLineDash([]));for(let r of p.items){let i=t(r.x),a=n(r.z);y1(i)>620||y1(a)>510||(e.save(),e.translate(i,a),e.rotate((r.course||0)*C1),Z_(e,[[0,-10],[-7,7],[7,7]],`#092939`,2,`white`),e.restore())}if(o&&v){let t=v.points.map(E),n=innerWidth<700?20:13;e.save(),e.setLineDash([10,8]),t.length>1&&Z_(e,t,`#ffe27a`,3),e.setLineDash([]),e.font=innerWidth<700?`bold 26px sans-serif`:`bold 18px sans-serif`,t.forEach(([t,r],i)=>{e.beginPath(),e.arc(t,r,n,0,S1*2),e.fillStyle=`#3d3a1ccc`,e.fill(),e.strokeStyle=`#ffe27a`,e.lineWidth=3,e.stroke(),e.fillStyle=`#ffe27a`,e.fillText(i+1,t,r)}),e.restore()}if(s.circuit){let r=s.circuit.next;e.save(),e.setLineDash([7,8]),Z_(e,jf.map(({x:e,z:t})=>E([e,t])),`#f9d16a`,3),e.setLineDash([]);for(let[i,{x:a,z:s,left:c,right:l}]of jf.entries()){let u=i===r?`#fff68d`:i<r?`#86d7ac`:`#ffb553`;Z_(e,[E(c),E(l)],u,6),(o||i===r)&&(e.beginPath(),e.arc(t(a),n(s),i===r?20:15,0,2*S1),e.fillStyle=u,e.fill(),e.font=`bold 20px sans-serif`,e.fillStyle=`#112e45`,e.fillText(i+1,t(a),n(s)))}e.restore()}if(s.course){let t=s.course.map(E);t.length>1&&Z_(e,t.slice(0,2),`#ffd548`,6),t.forEach(([t,n],r)=>{let i=s.course[r][2],a=o?22:10;e.beginPath(),e.arc(t,n,a,0,2*S1),e.fillStyle=i?i<0?`#ff7956`:`#20e7ac`:`#ffd548`,e.fill(),o&&(e.fillStyle=`#082435`,e.font=`bold 20px sans-serif`,e.fillText(i?r-1+(i<0?`P`:`S`):`AB`[r],t,n))});return}if(!c.length)return;Z_(e,[E([S,C]),...c.map(E)],`#f995db`,4);let D=o?innerWidth<700?27:18:11;if(o&&y&&b){let r=[x?c[x-1]:[S,C],b,c[x+1]].filter(Boolean).map(E);if(e.save(),e.setLineDash([10,8]),Z_(e,r,b[2]?`#ffe27a`:`#ff8f6b`,3),e.setLineDash([]),e.beginPath(),e.arc(t(b[0]),n(b[1]),D,0,S1*2),e.strokeStyle=b[2]?`#ffe27a`:`#ff8f6b`,e.lineWidth=4,e.stroke(),!b[2]){let r=D*.7,i=t(b[0]),a=n(b[1]);Z_(e,[[i-r,a-r],[i+r,a+r]],`#ff8f6b`,4)}e.restore()}c.forEach(([r,i,a],s)=>{e.beginPath(),e.arc(t(r),n(i),D,0,S1*2),e.fillStyle=`#992d75`,e.fill(),e.strokeStyle=`#ffe2f5`,e.lineWidth=3,e.stroke(),o&&s===x&&(e.beginPath(),e.arc(t(r),n(i),D+7,0,S1*2),e.strokeStyle=`#ffe27a`,e.lineWidth=4,e.stroke()),o&&(e.font=innerWidth<700?`bold 32px sans-serif`:`bold 22px sans-serif`,e.fillStyle=`#fff`,e.fillText(a,t(r),n(i)))})}var E1=Gp.map(e=>{let t=new Path2D;for(let n of e){t.moveTo(...n[0]);for(let e of n)t.lineTo(...e);t.closePath()}return t});function D1(e,t){let{x:n,z:r,a:i,walker:a,lift:o,zoomLevel:s,panX:c,panZ:l,maxZoom:u,moving:d,movePoint:f,port:p}=t,m=X_(e?`chart`:`mini`),h=e?kp.scale*2**s:kp.mini,g=m.canvas.width,_=m.canvas.height,v=e&&innerWidth<700,y=n,b=r;e&&s===0&&(y=K?0:850,b=K?0:20550),e&&!K&&s===1&&(y=w1(n,-15e3,17e3),b=w1(r,8900,31800)),t.drill&&(y=K?0:850,b=K?0:20550),e&&(y+=c,b+=l);let x=e=>(e-y)*h,S=e=>(e-b)*h;m.fillStyle=Zp?`#87a576`:`#164662`,m.fillRect(-g/2,-_/2,g,_),m.save(),m.scale(h,h),m.translate(-y,-b),m.save(),Zp&&(m.fillStyle=`#164662`,m.fill(Zp),m.clip(Zp));let C=o&&h<.4?500:K?100:h>.08?1852:9260;for(let e=K?-5500:-37040;e<(K?5600:54e3);e+=C)Z_(m,[[-4e4,e],[4e4,e]],`#9be7ff2b`,1/h),Z_(m,[[e,-4e4],[e,54e3]],`#9be7ff2b`,1/h);m.fillStyle=`#4095aa`;for(let e of E1)m.fill(e,`evenodd`);p&&Wh(m),m.restore(),m.lineJoin=`round`,m.lineWidth=3/h,m.strokeStyle=`#e0d1a4`,Zp&&m.stroke(Zp),m.fillStyle=`#87a576`;for(let{outline:e}of Qp)m.stroke(e),m.fill(e);if(Lp&&Gm(m,h,e,v),o&&u1(m,K,h),p&&Gh(m,h,e,v),a&&!t.drill&&(m.beginPath(),m.arc(a.x,a.z,5/h,0,2*S1),m.fillStyle=`#ffd166`,m.fill(),m.lineWidth=2/h,m.strokeStyle=`#10202b`,m.stroke()),m.restore(),e&&s>=2){let e=[];m.font=v?`500 36px Inter Variable`:`italic 21px Georgia`,m.fillStyle=`#d2efff`;for(let[i,a,o]of im){let s=x(i),c=S(a);y1(s)>562||y1(c)>472||!t.drill&&Math.hypot(s-x(n),c-S(r))<75||e.some(([e,t])=>y1(s-e)<(v?94:60)&&y1(c-t)<(v?52:34))||Wp.some(({label:[e,t]})=>y1(s-x(e))<95&&y1(c-S(t))<45)||(m.fillText(Y.sounding(o),s,c),e.push([s,c]))}}m.font=e?v?s?`600 40px Inter Variable`:`600 29px Inter Variable`:`600 22px Inter Variable`:`italic 28px Georgia`,m.shadowBlur=5,m.shadowColor=`#00182e`,m.shadowOffsetY=2;for(let{name:i,label:[a,o]}of Wp){let c=x(a),l=S(o);!e&&(y1(c)>151||y1(l)>172)||(e&&!s&&i===`Rocky`&&(c-=13,l-=8),e&&!s&&i===`North Twin`&&(l+=5),e&&!s&&i===`South Twin`&&(c+=33,l+=28),e&&!s&&i===`Cat`&&v&&(c+=42),e&&!s&&i===`York`&&v&&(c-=12),e&&!s&&i===`Devils`&&(c+=71),!t.drill&&Math.hypot(c-x(n),l-S(r))<44&&(l+=36),m.fillStyle=`#fff`,m.fillText(i||`Bayfield Peninsula`,c,l))}if(o&&e)for(let[e,t,n]of[[`Hancock`,-950,-500],[`Houghton`,850,540],[`Lift bridge`,0,-150]])(s||e!==`Lift bridge`)&&(m.fillStyle=e===`Lift bridge`?`#ffdf94`:`white`,m.fillText(e,x(t),S(n)));m.shadowBlur=0,m.shadowOffsetY=0;for(let[e,t]of Kp)m.beginPath(),m.arc(x(e),S(t),5.5,0,2*S1),m.fillStyle=`#ffcf76`,m.fill(),m.lineWidth=2,m.strokeStyle=`#513527`,m.stroke();t.drill||T1(m,x,S,h,y,b,e,t);let w=t.drill?t.drill.pin:d&&f;if(e&&w){let[e,t]=w;m.save(),m.translate(x(e),S(t)),m.strokeStyle=`#fff`,m.lineWidth=5,m.fillStyle=`#05b7ad`,m.beginPath(),m.arc(0,0,29,0,2*S1),m.fill(),m.stroke(),Z_(m,[[-15,0],[15,0]],`#fff`,5),Z_(m,[[0,-15],[0,15]],`#fff`,5),m.restore()}if(t.drill||(m.save(),m.translate(x(n),S(r)),m.rotate(i*C1),m.setLineDash([11,8]),Z_(m,[[0,0],[0,-(e?155:203)]],`#fff8cd`,3),m.setLineDash([]),m.shadowBlur=6,Z_(m,[[0,-23],[15,17],[0,10],[-15,17]],`white`,4,`#ff913e`),m.restore()),m.font=`bold 28px Inter Variable`,m.fillStyle=`#fff`,m.fillText(`N`,e?553:0,-_/2+35),e){let e=o?[1e3,500,250,100,50,25,10][s]:K?[250,100,50,25,10][s]:[5,5,1,1,.5,.25,.1,.05,.025][s],t=e*(K?1:1852)*h;m.fillStyle=`#092332d9`,m.fillRect(-585,421,t+46,65),Z_(m,[[-562,461],[-562,470],[-562+t,470],[-562+t,461]],`white`,3),m.font=`500 21px Inter Variable`,m.fillStyle=`white`,m.fillText(e+(K?` m`:` NM`),-562+t/2,445),v1(`position`).textContent=(K?kp.name:`Lake Superior`)+` · `+(s>=2?`Depths in `+(Y.depthUnit===`ft`?`feet`:`metres`):`North up`),v1(`minus`).disabled=!s,v1(`plus`).disabled=s>=u}return{sc:h,cx:y,cz:b}}function O1(e,t,n,r){let i=e.createGain();i.gain.value=0,i.connect(e.destination);let a=(n,r)=>{let a=e.createBufferSource(),o=e.createBiquadFilter(),s=e.createGain();return a.buffer=t,a.loop=!0,o.type=r,o.frequency.value=n,s.gain.value=0,a.connect(o).connect(s).connect(i),a.start(0,Math.random()*t.duration),s.gain},o=a(370,`lowpass`),s=a(1800,`bandpass`),c=a(170,`bandpass`),l=a(690,`bandpass`),u=a(1150,`bandpass`),d=5,f=9;function p(t,n,r,a,o){let s=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner(),u=e.currentTime;l.pan.value=a,s.type=o===`horn`?`triangle`:`sine`,s.frequency.setValueAtTime(t,u),o!==`horn`&&(s.frequency.exponentialRampToValueAtTime(t*(o===`loon`?1.48:1.32),u+n*.32),s.frequency.exponentialRampToValueAtTime(t*(o===`loon`?1.38:.67),u+n)),c.gain.setValueAtTime(0,u),c.gain.linearRampToValueAtTime(r,u+n*.2),c.gain.linearRampToValueAtTime(r*.8,u+n*.65),c.gain.linearRampToValueAtTime(0,u+n),s.connect(c).connect(l).connect(i),s.start(),s.stop(u+n)}let m=[];function h({level:n,cutoff:r,seconds:a,crack:o}){let s=e.createBufferSource(),c=e.createBiquadFilter(),l=e.createGain(),u=e.createStereoPanner(),d=e.currentTime;s.buffer=t,s.loop=!0,c.type=`lowpass`,c.frequency.setValueAtTime(r*(1+2*o),d),c.frequency.exponentialRampToValueAtTime(Math.max(70,r*.35),d+a),u.pan.value=Math.random()*1.4-.7,l.gain.setValueAtTime(0,d),l.gain.linearRampToValueAtTime(n*(1+o),d+.03+.5*(1-o));let f=d+.25+.5*(1-o),p=n;for(;f<d+a-.4;)p*=.5+.35*Math.random(),l.gain.linearRampToValueAtTime(p*(.55+.6*Math.random()),f),f+=.3+.7*Math.random();l.gain.linearRampToValueAtTime(0,d+a),s.connect(c).connect(l).connect(u).connect(i),s.start(0,Math.random()*t.duration),s.stop(d+a+.05),m.push(l),s.onended=()=>{m=m.filter(e=>e!==l)}}function g({level:n,pitch:r}){let a=e.createBufferSource(),o=e.createBiquadFilter(),s=e.createGain(),c=e.createOscillator(),l=e.createGain(),u=e.currentTime;a.buffer=t,o.type=`bandpass`,o.frequency.value=2300*r,o.Q.value=7,s.gain.setValueAtTime(.2*n,u),s.gain.exponentialRampToValueAtTime(4e-4,u+.06),c.frequency.value=1480*r,l.gain.setValueAtTime(.016*n,u),l.gain.exponentialRampToValueAtTime(2e-4,u+.19),a.connect(o).connect(s).connect(i),c.connect(l).connect(i),a.start(u,Math.random()*(t.duration-.2),.08),c.start(u),c.stop(u+.2)}let _=e.createGain();return _.gain.value=0,_.connect(e.destination),{enable(t,n=t){i.gain.setTargetAtTime(+!!t,e.currentTime,.035),_.gain.setTargetAtTime(+!!n,e.currentTime,.01)},thunder:h,slap:g,sheet(t){u.setTargetAtTime(.11*t,e.currentTime,.03)},click(){let n=e.createBufferSource(),r=e.createBiquadFilter(),a=e.createGain(),o=e.currentTime;n.buffer=t,r.type=`bandpass`,r.frequency.value=1700+500*Math.random(),r.Q.value=4,a.gain.setValueAtTime(.16,o),a.gain.exponentialRampToValueAtTime(5e-4,o+.028),n.connect(r).connect(a).connect(i),n.start(o,Math.random()*(t.duration-.1),.04)},pips(){for(let t of[0,.17]){let n=e.createOscillator(),r=e.createGain(),i=e.currentTime+t;n.type=`square`,n.frequency.value=1320,r.gain.setValueAtTime(0,i),r.gain.linearRampToValueAtTime(.035,i+.008),r.gain.setValueAtTime(.035,i+.09),r.gain.linearRampToValueAtTime(0,i+.11),n.connect(r).connect(_),n.start(i),n.stop(i+.12)}},hush(){for(let t of m)t.gain.cancelScheduledValues(e.currentTime),t.gain.setTargetAtTime(0,e.currentTime,.05);m=[]},mix(t,i,a,u,m,h,g,_){let v=Math.min(1,Math.abs(i)/6),y=e.currentTime,b=Math.max(0,Math.sin(t*2.7)+.38*Math.sin(t*4.1));if(o.setTargetAtTime((.11+.14*b)*(1-.65*v),y,.09),s.setTargetAtTime(v*(.1+.09*b),y,.07),c.setTargetAtTime(Math.min(.85,a*(.25+v)*b**4),y,.05),l.setTargetAtTime(u*(.12+.32*Math.max(0,Math.sin(19*t))**3),y,.018),t<1&&(d=5,f=9),t>=d){d=t+22+Math.random()*46;let e=Math.random()*1.6-.8;n===`dowling`&&p(510,1.8,.045,e,`loon`),n===`apostles`&&p(940,.56,.036,e,`gull`)}if(n===`apostles`&&_<1.2&&t>=f){f=t+32;let e=4500,n=0;for(let[t,i]of r){let r=Math.hypot(t-m,i-h);r<e&&(e=r,n=((t-m)*Math.cos(g)+(i-h)*Math.sin(g))/Math.max(1,r))}e<4500&&p(146,2.7,.09*(1-e/4500),Math.max(-1,Math.min(1,n)),`horn`)}}}}var{abs:k1}=Math,A1=Math.PI/180;function j1({vessel:e,small:t,lakeId:n,lights:r}){let i=e.drive.length,a=ig(),o=ag(),s=og(e.drive.map(()=>!t)),c=0,l,u,d,f,p=!1;function m(e,t,n,r){l&&(f.enable(p&&!e,p&&(!e||t)),u.gain.setTargetAtTime(p&&!e?.32:0,l.currentTime,.12),d.gain.setTargetAtTime(p&&n&&!e?.035+.05*k1(r):0,l.currentTime,.12))}function h(){if(!l){l=new AudioContext,u=l.createGain(),u.gain.value=0,u.connect(l.destination),d=l.createGain(),d.gain.value=0,d.connect(l.destination);for(let[e,t]of[[46,`sawtooth`],[92,`triangle`]]){let n=l.createOscillator(),r=l.createBiquadFilter();n.type=t,n.frequency.value=e,r.type=`lowpass`,r.frequency.value=210,n.connect(r).connect(d),n.start()}let e=l.createBuffer(1,l.sampleRate*6,l.sampleRate),t=e.getChannelData(0);for(let e=0;e<t.length;e++)t[e]=Math.random()*2-1;f=O1(l,e,n,r);for(let[t,n,r]of[[250,.19,1.35],[1200,.27,.23],[4600,.36,.05]]){let i=l.createBufferSource(),a=l.createBiquadFilter(),o=l.createGain(),s=l.createOscillator(),c=l.createGain();i.buffer=e,i.loop=!0,a.type=`lowpass`,a.frequency.value=t,o.gain.value=r,s.frequency.value=n,c.gain.value=r*.54,s.connect(c).connect(o.gain),s.start(),i.connect(a).connect(o).connect(u),i.start(0,Math.random()*6)}}l.resume(),p=!p}function g({wx:t,t:n,speed:r,loose:m,x:h,z:g,a:_,wind:v,heel:y,wave:b,hoist:x,trims:S,motor:C,throttle:w,paused:T}){if(t.strike&&a.strike(n,t.strike.id,t.strike.distance),l){p&&f.mix(n,r,t.local.waves,Math.max(...m),h,g,_*A1,t.visibility);for(let e of a.due(n))p&&!T&&f.thunder(e);let E=o(n,v,y*A1+b.roll),D=Math.max(1-Math.max(...e.drive.map((e,t)=>x[t])),.3*Math.max(0,1-k1(r)/3));E&&p&&D>.05&&f.slap({...E,level:E.level*D});let O=s(S.slice(0,i),n-c);c=n;let k=p&&!T;if(f.sheet(k?Math.max(...O.map((e,t)=>e.run*x[t])):0),k)for(let e=Math.min(3,O.reduce((e,t,n)=>e+(x[n]>.5?t.clicks:0),0));e>0;e--)f.click();u.gain.setTargetAtTime(p&&!T?.15+v*.012+t.wet*.21:0,l.currentTime,.25),d.gain.setTargetAtTime(p&&C&&!T?.035+.05*k1(w):0,l.currentTime,.3)}}return{frame:g,volumeUpdate:m,toggle:h,get enabled(){return p},pips:()=>f.pips(),reset(){a.clear(),f?.hush()}}}var M1=e=>document.getElementById(e),{sin:N1,cos:P1,PI:F1}=Math,I1=(e,t,n)=>Math.max(t,Math.min(n,e));function L1(e,{keys:t,panel:n,sailKeys:r,sailsCount:i,trims:a,maxTrim:o,vessel:s,small:c,raised:l,cam:u,wheel:d,show:f,binoculars:p,toggleRadar:m,changeCamera:h,recenter:g,secure:_,plan:v,moveCrew:y,setMotor:b,setSail:x,feet:S,setAshore:C}){function w(n,r){n.length===1&&`adwsrftg`.includes(n)&&(r&&(i<3&&`tg`.includes(n)||i<2&&`rf`.includes(n))||(e.walker?`adws`.includes(n)&&(S[n]=+!!r,document.querySelector(`[data-walk="`+n+`"]`)?.classList.toggle(`down`,r)):(r&&`ad`.includes(n)&&e.manualHelm(),t[n]=r,r&&`wsrftg`.includes(n)&&(M1(`auto`).checked=!1),document.querySelector(`[data-key="`+n+`"]`)?.classList.toggle(`down`,r))))}let T=e=>({ArrowLeft:`a`,ArrowRight:`d`,ArrowUp:`w`,ArrowDown:`s`})[e.key]||e.key.toLowerCase();window.onkeydown=t=>{let r=T(t);t.ctrlKey||t.altKey||t.metaKey||[`INPUT`,`SELECT`].includes(t.target.tagName)||(!n.open||r===`m`&&!M1(`atlas`).hidden||r===` `&&!M1(`break`).hidden||r===`?`&&!M1(`guide`).hidden)&&(r===` `&&t.preventDefault(),t.repeat||(r===` `&&f(`break`),r===`b`&&p(!e.sight),r===`escape`&&(e.sight?p(!1):m(!1)),r===`v`&&!e.sight&&m(),r===`m`&&(e.sight&&p(!1),f(`atlas`)),r===`c`&&!e.walker&&(e.sight&&p(!1),h()),r===`h`&&document.body.classList.toggle(`clean`),r===`k`&&_(),r===`o`&&!M1(`quickAshore`).hidden&&C(!e.walker),r===`z`&&v.step(t.shiftKey?-1:1),r===`t`&&s.cat&&y(e.crewPlace+1),r===`e`&&b(!0,e.order+1),r===`q`&&b(!0,e.order-1),r===`x`&&b(!1),r.length===1&&`123`.includes(r)&&x(r-1,!l[r-1]),r===`?`&&(e.sight&&p(!1),f(`guide`)),w(r,!0)))},window.onkeyup=e=>w(T(e),!1);function E(){O=null,e.helm=null;for(let e of`adwsrftg`)w(e,!1);for(let e of`adws`)S[e]=0}window.onblur=E;for(let e of document.querySelectorAll(`[data-key]`)){let t=e.dataset.key;e.onpointerdown=n=>{e.setPointerCapture(n.pointerId),w(t,!0);let i=r.findIndex(e=>e.includes(t));i>=0&&(a[i]=I1(a[i]+(r[i][0]===t?-1:1),4,o[i]))},e.onlostpointercapture=()=>w(t,!1),e.oncontextmenu=e=>e.preventDefault()}for(let e of document.querySelectorAll(`[data-walk]`))e.onpointerdown=t=>{e.setPointerCapture(t.pointerId),w(e.dataset.walk,!0)},e.onlostpointercapture=()=>w(e.dataset.walk,!1),e.oncontextmenu=e=>e.preventDefault();let D=M1(`scene`),O=null,k=e=>I1(e,85,800);function A(e){return{id:e.pointerId,x:e.clientX,y:e.clientY}}function j(e,t){return Math.max(8,Math.hypot(e.x-t.x,e.y-t.y))}let M=M1(`steering`);function N(){let t=e.helm?.slider?e.helm.value:e.rudder,n=Math.round(35*t),r=50+50*Math.sign(t)*Math.sqrt(Math.abs(t));M.style.setProperty(`--position`,r.toFixed(1)+`%`),M.getAttribute(`aria-valuenow`)!==String(n)&&(M.setAttribute(`aria-valuenow`,n),M.setAttribute(`aria-valuetext`,n?Math.abs(n)+` degrees `+(n<0?`port`:`starboard`):`Centered`),M1(`deflection`).textContent=Math.abs(n)+`°`)}function P(t){if(!e.helm?.slider||e.helm.id!==t.pointerId)return;let n=M.querySelector(`i`).getBoundingClientRect(),r=I1(2*(t.clientX-n.left)/n.width-1,-1,1);e.helm.value=r*Math.abs(r),N()}M.onpointerdown=t=>{t.button!==0||e.helm||(M.setPointerCapture(t.pointerId),e.helm={slider:!0,id:t.pointerId,value:0},P(t))},M.onpointermove=P,M.oncontextmenu=e=>e.preventDefault(),M.onpointerup=M.onpointercancel=M.onlostpointercapture=t=>{e.helm?.slider&&e.helm.id===t.pointerId&&(e.helm=null)},M.onkeydown=t=>{let n={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[t.key];!n||e.helm&&!e.helm.keyboard||(t.preventDefault(),t.stopPropagation(),e.helm={slider:!0,keyboard:!0,value:I1((e.helm?.value??0)+n/35,-1,1)})},M.onkeyup=M.onblur=()=>{e.helm?.keyboard&&(e.helm=null)};function F(e){let t=e=>(e.applyMatrix4(d.matrixWorld).project(u),[(e.x+1)*innerWidth/2,(1-e.y)*innerHeight/2,e.z]);if(c){let[n,r,i]=t(new U(0,.041,-1.23)),[a,o]=t(new U(0,.01,-.27)),s=a-n,c=o-r,l=I1(((e.clientX-n)*s+(e.clientY-r)*c)/(s*s+c*c||1),0,1);return[n+l*s,r+l*c,i>1||i<-1?0:20]}let[n,r,i]=t(new U),[a,o]=t(new U(.61,0,0));return[n,r,i>1||i<-1?0:Math.hypot(a-n,o-r)]}function I(t){let n=t.currentTarget===M1(`dial`);if((e.walker||e.view===4)&&!n){D.setPointerCapture(t.pointerId),O={id:t.pointerId,x:t.clientX,y:t.clientY};return}if(!n&&e.view===3&&!e.sight&&t.pointerType===`touch`){if(O?.second)return;D.setPointerCapture(t.pointerId),O?.shore?(O.second=A(t),O.scale=e.zoom*j(O,O.second)):O={...A(t),shore:!0};return}let r=M1(`dial`).getBoundingClientRect(),[i,a,o]=n?[r.x+r.width/2,r.y+r.height/2,r.width/2]:F(t),s=t.clientX-i,l=t.clientY-a;t.currentTarget.setPointerCapture(t.pointerId),n||!e.sight&&o>0&&Math.hypot(s,l)<Math.max(18,o*1.24)?e.helm={id:t.pointerId,cx:i,cy:a,r:o,angle:Math.atan2(l,s),value:e.rudder,initial:e.rudder,horizontal:c||Math.hypot(s,l)<o*.45,start:t.clientX}:O={id:t.pointerId,x:t.clientX,y:t.clientY}}function ee(t){if(O?.second&&(O.id===t.pointerId||O.second.id===t.pointerId)){let n=O.id===t.pointerId?O:O.second;n.x=t.clientX,n.y=t.clientY,e.view===3&&!e.sight&&(e.zoom=k(O.scale/j(O,O.second)))}else if(e.helm?.id===t.pointerId){let n=e.helm,r=Math.atan2(t.clientY-n.cy,t.clientX-n.cx),i=r-n.angle;n.value=I1(n.horizontal?n.initial+(c?-1:1)*(t.clientX-n.start)/Math.max(42,n.r):n.value+Math.atan2(N1(i),P1(i))/(1.28*F1),-1,1),n.angle=r}else if(O?.id===t.pointerId){if(e.sight){let n=60/e.magnification/innerHeight;e.sightYaw=$m(e.sightYaw-(t.clientX-O.x)*n),e.sightAlt=I1(e.sightAlt+(t.clientY-O.y)*n,-65,89),O.x=t.clientX,O.y=t.clientY;return}if(e.walker){e.walker.a=$m(e.walker.a-(t.clientX-O.x)*.16),e.walker.pitch=I1(e.walker.pitch+(t.clientY-O.y)*.003,-1.2,1.2),O.x=t.clientX,O.y=t.clientY;return}e.yaw+=(t.clientX-O.x)*.006,e.elev=I1(e.elev+(t.clientY-O.y)*.004,e.view===1||e.view===4?-.89:.075,1.48),O.x=t.clientX,O.y=t.clientY}}for(let t of[D,M1(`dial`)])t.onpointerdown=I,t.onpointermove=ee,t.onpointerup=t.onpointercancel=t.onlostpointercapture=t=>{e.helm?.id===t.pointerId&&(e.helm=null),O?.id===t.pointerId?O=O.second?{...O.second,shore:!0}:null:O?.second?.id===t.pointerId&&(O.second=null)};return D.onwheel=t=>{e.view===3?e.zoom=k(e.zoom+t.deltaY*.32):e.view!==1&&(e.zoom=I1(e.zoom+t.deltaY*.02*s.size,14*s.size,78*s.size))},D.ondblclick=()=>{g()||e.sight||e.walker||(e.view=3,h())},{resetInput:E,updateSteering:N,dragging:()=>!!O}}function R1(e,t,n,r,i,a){let o=e=>document.getElementById(e),s=e===`cutter`?3:e===`sloop`?2:0,c=e===`cutter`,l=0,u=1,d=Vf.slice(0,s+1).map((e,t)=>[t,t?`Reef `+t+` · `+Math.round(e*100)+`%`:`Full main · 100%`]),f=[[1,`Full jib · 100%`],[.75,`75% exposed`],[.5,`50% exposed`],[.25,`25% exposed`],[0,`Fully furled`]];o(`reefControl`).hidden=o(`reefGuide`).hidden=o(`heelControl`).hidden=!s,o(`jibControl`).hidden=o(`jibGuide`).hidden=!c;for(let[e,t]of[[`reef`,d],[`jibArea`,f]])for(let[n,r]of t)o(e).add(new Option(r,n));function p(){o(`reef`).value=l,o(`jibArea`).value=n[1]?u:0,o(`mainLabel`).textContent=l?`Reef `+l:`Main`,o(`jibLabel`).textContent=!n[1]||u===1?`Jib`:Math.round(u*100)+`%`}function m(e,t){e===0?t<0?n[0]=!1:(l=t,n[0]=!0):(n[1]=t>0,t>0&&(u=t)),p(),a()}o(`reef`).onchange=()=>m(0,+o(`reef`).value),o(`jibArea`).onchange=()=>m(1,+o(`jibArea`).value);function h(e){let a=n[e]?e?u:l:e?0:-1;o(`planBoat`).textContent=t,o(`planTitle`).textContent=e?`Jib furler`:`Mainsail`,o(`planHint`).textContent=e?`Choose how much jib to expose. The staysail stays as set.`:`A smaller main reduces heel. Dousing keeps your reef for the next hoist.`;let s=e?f:[...d,[-1,`Douse main`]];o(`planChoices`).replaceChildren(...s.map(([t,n])=>{let r=document.createElement(`button`);return r.textContent=n,r.setAttribute(`aria-pressed`,t===a),r.onclick=()=>{m(e,t),i()},r})),r()}function g(e,t){if(t===0?!s:t!==1||!c)return;e.setAttribute(`aria-haspopup`,`dialog`),e.title+=` · Hold for sail options`,e.classList.add(`adjustable`);let n,r=!1,i=()=>clearTimeout(n);e.onpointerdown=a=>{if(!a.isPrimary||a.button!==0)return;i(),r=!1;let o=a.clientX,s=a.clientY;e.onpointermove=e=>{Math.hypot(e.clientX-o,e.clientY-s)>12&&i()},e.setPointerCapture(a.pointerId),n=setTimeout(()=>{r=!0,h(t)},480)},e.onpointercancel=e.onpointerup=e.onlostpointercapture=i,e.oncontextmenu=e=>e.preventDefault(),e.addEventListener(`click`,e=>{r&&e.detail&&(r=!1,e.stopImmediatePropagation(),e.preventDefault())},!0),e.addEventListener(`keydown`,e=>{e.key===`ArrowDown`&&(e.preventDefault(),e.stopPropagation(),h(t))})}return{max:s,bind:g,sync:p,get level(){return l},get jib(){return u},restore(e={}){l=Math.min(s,Uf(e.reef)),u=c?Wf(e.jibArea):1,p()},step(e){let t=Math.max(0,Math.min(s,l+e));t!==l&&(l=t,p(),a())},summary(){return(n[0]&&l?` · Reef `+l:``)+(c&&!n[1]?` · Jib furled`:u<1?` · Jib `+u*100+`%`:``)}}}var{sin:z1,cos:B1,hypot:V1,exp:H1,min:U1,max:W1,abs:G1,sqrt:K1,PI:q1}=Math,J1=Math.PI/180,Y1=(e,t,n)=>U1(n,W1(t,e)),X1=(e,t)=>(e-t+540)%360-180;function Z1(e,t=[],n=[]){let r=new Map,i=(e,t)=>Math.floor(e/32)+Math.floor(t/32)*1e4;function a(e,t,n){let a=i(e,t);r.set(a,W1(r.get(a)||0,n))}for(let[e,n,r,i]of t)a(e,n,r+i);for(let[e,t,r]of n)a(e,t,r);let o=e.map(e=>{let n=e.x+e.dx/2,a=e.z+e.dz/2,o=W1(e.h,e.H)+(t.length?1:9);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)o=W1(o,r.get(i(n+e*32,a+t*32))||0);return{...e,height:U1(o,65)}});function s(e,t,n){let r=z1(n*J1),i=-B1(n*J1),a=45e3,s=0;for(let n of o){let o=r*n.dz-i*n.dx;if(G1(o)<1e-9)continue;let c=n.x-e,l=n.z-t,u=(c*i-l*r)/o;if(u<0||u>1)continue;let d=(c*n.dz-l*n.dx)/o;d>0&&d<a&&(a=d,s=n.height)}return{fetch:a,loss:s?.72*H1(-a/(s*7)):0}}return(e,t,n)=>{let r=0,i=0,a=0;for(let o=-2;o<=2;o++){let c=s(e,t,n+o*7),l=(3-G1(o))/9;r+=c.loss*l,i-=o*c.loss*l*27,a+=c.fetch*l}return{loss:r,bend:i,fetch:a}}}var Q1=3,$1=70,e0=e=>U1($1,W1(Q1,9.81*e*e/(2*q1))),t0=(e,t)=>U1(1,W1(0,(e-.5*t)/(2*t)));function n0(e){let t,n=0,r;return(i,a,o,s,c,l=!1)=>{n+=i,(l||!t||n>.4||V1(a-t.x,o-t.z)>12||G1(X1(c,t.dir))>4)&&(t={...e(a,o,c),x:a,z:o,dir:c},n=0),(l||!r)&&(r={loss:t.loss,bend:t.bend,fetch:t.fetch,waves:0,direction:c});let u=1-H1(-i/1.6);for(let e of[`loss`,`bend`,`fetch`])r[e]+=(t[e]-r[e])*u;let d=s*(1-r.loss),f=(c+r.bend+360)%360,p=(d*.51444)**2,m=p?U1(1.85,.283*p/9.81*Math.tanh(.0125*(9.81*r.fetch/p)**.42)):0,h=p?e0(7.54*K1(p)/9.81*Math.tanh(.077*(9.81*r.fetch/p)**.25)):Q1;return l&&(r.waves=m,r.length=h),r.waves+=(m-r.waves)*(1-H1(-i/(m>r.waves?38:68))),r.length=(r.length||Q1)+(h-(r.length||Q1))*(1-H1(-i/(h>r.length?38:68))),d>.1&&(r.direction=(r.direction+X1(f,r.direction)*(1-H1(-i/10))+360)%360),{wind:d,direction:f,waves:r.waves,waveFrom:r.direction,fetch:r.fetch,waveLength:r.length}}}function r0(e,t,n,r,i){let a=null;for(let[o,s,c,l]of e||[]){let e=c-o,u=l-s,d=V1(e,u);if(!d)continue;let f=Y1(((t-o)*e+(n-s)*u)/(d*d),0,1),p=V1(t-o-e*f,n-s-u*f);p>(i?5:9)||a&&a.dist<=p||(a={dist:p,alongside:G1(z1(r*J1)*e-B1(r*J1)*u)/d>=B1(30*J1)&&f>.05&&f<1})}return a}function i0(e,t,n,r){let i=n+(r?.5:1.2),a=Math.ceil(i*5);return{x:e,z:t,rode:a,radius:Math.sqrt(a**2-i**2)}}function a0(e,t,n,r,i,a){let o=-z1(i*J1),s=B1(i*J1),c=W1(0,r-(a?23:30))*.025*n,l=U1(1,n*U1(.2,r*.0015)),u=e.x+c*o,d=e.z+c*s,f=(t.x-u)*(1-l)+o*e.radius*l,p=(t.z-d)*(1-l)+s*e.radius*l,m=U1(1,e.radius/(V1(f,p)||1));return{anchor:{...e,x:u,z:d},x:u+f*m,z:d+p*m,a:(t.a+X1(i,t.a)*U1(1,n*U1(.14,r*.01))+360)%360,dragging:c>0}}function o0(){let e=`clear`,t=0,n=0;return{get state(){return e},update(r,i,a){return a>0?i==null?(n||=r,r-n>1.5&&e!==`unknown`&&(e=`unknown`),e):(n=0,e===`unknown`&&(e=`clear`),i<a?(e===`clear`&&(e=`alarm`),t=r):e!==`clear`&&i>a*1.1+.15&&r-t>2&&(e=`clear`),e):e=`clear`},acknowledge(){return e===`alarm`&&(e=`silenced`,!0)},reset(){e=`clear`,t=n=0}}}var{hypot:s0,sin:c0,cos:l0,PI:u0}=Math,d0=.514444,f0=(e,t)=>[c0(e*u0/180)*t*d0,-l0(e*u0/180)*t*d0];function p0(e,t){let n=t.x-e.x,r=t.z-e.z,i=t.velocity[0]-e.velocity[0],a=t.velocity[1]-e.velocity[1],o=i*i+a*a,s=s0(n,r);if(o<1e-4)return{cpa:s,tcpa:0,range:s,steady:!0};let c=-(n*i+r*a)/o;return{cpa:s0(n+i*c,r+a*c),tcpa:c,range:s,steady:!1}}function m0(e,t){let n=new Set,r=null;return function(i,a,o){o!==r&&(r=o,n=new Set);let s=new Set,c=null;for(let r of a){if(r.course==null||r.speed==null)continue;let a=p0(i,{x:r.x,z:r.z,velocity:f0(r.course,r.speed)}),o=a.cpa<(n.has(r.id)?e*1.3:e);a.steady||a.tcpa<=0||a.tcpa>t||!o||(s.add(r.id),(!c||a.tcpa<c.tcpa)&&(c={id:r.id,name:r.name,...a}))}return n=s,c}}function h0(e,t=e=>Math.round(e)+` m`){let n=Math.max(0,Math.round(e.tcpa));return e.name+` · CPA `+t(e.cpa)+` in `+Math.floor(n/60)+`:`+String(n%60).padStart(2,`0`)}var g0=new U,_0=document.getElementById(`nextMark`);function v0(e,t,n,r,i){g0.set(t,n,r).applyMatrix4(e.matrixWorldInverse);let a=g0.z>=0,o=g0.x>=0;g0.applyMatrix4(e.projectionMatrix);let s=innerWidth,c=innerHeight,l=(1+g0.x)*s/2,u=(1-g0.y)*c/2,d=a||l<i||l>s-i,f=a?!o:l<s/2;return{x:d?f?i:s-i:l,y:d?c*.46:u,edge:d?f?`left`:`right`:``}}function y0(e,t){e.style.transform=`translateX(`+Math.round(t.x)+`px)`,e.style.setProperty(`--mark-y`,Math.round(t.y)+`px`),e.dataset.edge=t.edge}function b0(e,t,n=!1){if(_0.hidden=!e,!e)return;y0(_0,v0(t,e[0],2,e[1],42));let r=n?e[2]:`WP `+e[2];_0.firstElementChild.textContent!==r&&(_0.firstElementChild.textContent=r)}function x0(e,{tap:t,pan:n,zoom:r}){let i=null,a=null,o=null,s=0;function c(e,t,n){return{id:t,x:e.clientX,y:e.clientY,tolerance:n,moved:!1}}function l(e,t){let r=e.x-t.clientX,i=e.y-t.clientY;!e.moved&&Math.hypot(r,i)<=e.tolerance||(e.moved=!0,(r||i)&&n(r,i),e.x=t.clientX,e.y=t.clientY)}function u(e,n){s=performance.now()+700,l(e,n),e.moved||t(e.x,e.y)}function d(){i=a=o=null,s=performance.now()+700}let f=e=>Math.max(8,Math.hypot(e[0].clientX-e[1].clientX,e[0].clientY-e[1].clientY));function p(e){let t=Math.round(Math.log2(f(e)/o.spread));if(t===o.steps)return;let n=e[0],i=e[1];r(t-o.steps,(n.clientX+i.clientX)/2,(n.clientY+i.clientY)/2),o.steps=t}e.addEventListener(`touchstart`,e=>{if(e.touches.length===2){d(),e.preventDefault(),o={spread:f(e.touches),steps:0};return}if(e.touches.length!==1){d();return}let t=e.touches[0];a=null,i=c(t,t.identifier,12),e.preventDefault()},{passive:!1}),e.addEventListener(`touchmove`,e=>{o?(e.preventDefault(),e.touches.length===2?p(e.touches):d()):i&&(e.touches.length!==1||e.touches[0].identifier!==i.id?d():(e.preventDefault(),l(i,e.touches[0])))},{passive:!1}),e.addEventListener(`touchend`,e=>{if(o){e.preventDefault(),d();return}if(!i)return;let t=Array.from(e.changedTouches).find(e=>e.identifier===i.id);if(!t)return;e.preventDefault();let n=i;i=null,u(n,t)},{passive:!1}),e.addEventListener(`touchcancel`,d),e.onpointerdown=t=>{i||(t.isPrimary?(t.pointerType!==`mouse`||t.button===0)&&(a=c(t,t.pointerId,t.pointerType===`touch`?12:5),t.pointerType===`mouse`&&e.hasPointerCapture!==void 0&&e.setPointerCapture(t.pointerId)):d())},e.onpointermove=e=>{a?.id===e.pointerId&&l(a,e)},e.onpointerup=e=>{if(a?.id!==e.pointerId)return;let t=a;a=null,u(t,e)},e.onpointercancel=e=>{a?.id===e.pointerId&&d()},e.onlostpointercapture=e=>{a?.id===e.pointerId&&(a=null)},e.onclick=e=>{performance.now()>=s&&t(e.clientX,e.clientY)};let m=0,h=0;return e.addEventListener(`wheel`,e=>{e.preventDefault(),e.timeStamp-h>300&&(m=0),h=e.timeStamp,m+=e.deltaY*(e.deltaMode===1?33:e.ctrlKey?8:1);let t=Math.trunc(m/100);t&&(m-=t*100,r(-t,e.clientX,e.clientY))},{passive:!1}),e.oncontextmenu=e=>e.preventDefault(),d}var{hypot:S0,max:C0,round:w0}=Math,T0=(e,t,n)=>typeof e==`number`&&Number.isFinite(e)&&e>=t&&e<=n;function E0(e){let t={seconds:0,metres:0,windSum:0,topSpeed:0,topWind:0,started:null};e&&T0(e.seconds,0,1e9)&&T0(e.metres,0,1e9)&&T0(e.windSum,0,1e12)&&T0(e.topSpeed,0,60)&&T0(e.topWind,0,200)&&(t={seconds:e.seconds,metres:e.metres,windSum:e.windSum,topSpeed:e.topSpeed,topWind:e.topWind,started:T0(e.started,0,1e14)?e.started:null});let n=null;return{step(e,r,i,a,o,s){e>0?(t.started===null&&(t.started=s),n&&(t.metres+=S0(r-n[0],i-n[1])),n=[r,i],t.seconds+=e,t.windSum+=o*e,t.topSpeed=C0(t.topSpeed,Math.abs(a)),t.topWind=C0(t.topWind,o)):n=[r,i]},jump(){n=null},get totals(){return{...t}},get worth(){return t.seconds>=60&&t.metres>=50},reset(){t={seconds:0,metres:0,windSum:0,topSpeed:0,topWind:0,started:null},n=null}}}function D0(e,{lake:t,boat:n,weather:r,logged:i}){return{lake:t,boat:n,weather:r,logged:i,started:e.started,seconds:w0(e.seconds),metres:w0(e.metres),knots:e.seconds?w0(e.metres/e.seconds/.514444*10)/10:0,wind:e.seconds?w0(e.windSum/e.seconds):0,topSpeed:w0(e.topSpeed*10)/10,topWind:w0(e.topWind)}}function O0(e){if(!Array.isArray(e))return[];let t=e=>typeof e==`string`&&e.length>0&&e.length<60;return e.filter(e=>e&&typeof e==`object`&&t(e.lake)&&t(e.boat)&&t(e.weather)&&T0(e.logged,0,1e14)&&T0(e.seconds,0,1e9)&&T0(e.metres,0,1e9)&&T0(e.knots,0,60)&&T0(e.wind,0,200)&&T0(e.topSpeed,0,60)&&T0(e.topWind,0,200)&&(e.started===null||T0(e.started,0,1e14))).map(e=>({lake:e.lake,boat:e.boat,weather:e.weather,logged:e.logged,started:e.started,seconds:e.seconds,metres:e.metres,knots:e.knots,wind:e.wind,topSpeed:e.topSpeed,topWind:e.topWind})).slice(0,200)}function k0(e){let t=w0(e/60);return t<60?t+` min`:Math.floor(t/60)+` h `+String(t%60).padStart(2,`0`)+` min`}var{abs:A0,sign:j0,min:M0}=Math,N0=(e,t)=>A0((e-t+540)%360-180),P0=[{id:`steer`,title:`Steer`,text:`Drag the helm, or hold Port or Stbd, and turn the boat a good way off her course.`,keys:`A and D steer.`,start:e=>({from:e.heading}),done:(e,t)=>N0(e.heading,t.from)>=25,hold:0},{id:`nogo`,title:`Find the no-go zone`,text:`Now turn toward the wind, shown by the arrow on the dial, until the sails flap and she slows. No boat sails straight into the wind.`,done:e=>A0(e.wind)<34,hold:2},{id:`reach`,title:`Bear away to a reach`,text:`Turn away until the wind blows across the boat from the side. Feel her pick up speed.`,done:e=>A0(e.wind)>60&&A0(e.wind)<125&&e.speed>1.2,hold:3},{id:`ease`,title:`Ease the mainsail`,text:`Let the main right out with Out. Watch the power bar under Main drop and the telltales go limp.`,keys:`S eases, W trims in.`,done:e=>e.power<.5,hold:.5},{id:`trim`,title:`Trim for power`,text:`Bring it back with In until the bar is full and both telltales stream aft. Stop there: too tight loses power too.`,done:e=>e.power>=.9,hold:2},{id:`tack`,title:`Tack`,text:`Turn toward the wind and keep turning, through the no-go zone, until the wind is on the other side and the sails fill again.`,start:e=>({side:j0(e.wind)||1,through:!1}),done(e,t){return A0(e.wind)<30&&(t.through=!0),t.through&&j0(e.wind)===-t.side&&A0(e.wind)>42&&A0(e.wind)<140&&e.speed>.8},hold:1.5,tip:e=>A0(e.wind)<34&&e.speed<.4?`Stalled head to wind? Keep the helm hard over and she will fall off. Next time, start the turn with more speed.`:``},{id:`gybe`,title:`Gybe`,text:`This time turn away from the wind and keep turning, until the wind passes behind you and the boom swings across.`,start:e=>({side:j0(e.wind)||1,through:!1}),done(e,t){return A0(e.wind)>150&&(t.through=!0),t.through&&j0(e.wind)===-t.side&&A0(e.wind)<140&&A0(e.wind)>42},hold:1.5}];function F0(e){return e.moored?`Weigh anchor or cast off to carry on.`:e.sail?e.motor?`Stop the motor so the sails do the work.`:e.breeze<4?`There is too little wind. Set at least Force 2 in Settings.`:``:`Raise the mainsail: tap Main, or press 1.`}function I0(){let e=-1,t=null,n=0,r=(r,i)=>{e=r,n=0,t=r<P0.length?P0[r].start?.(i)||{}:null};return{get active(){return e>=0&&e<P0.length},get finished(){return e>=P0.length},get index(){return e},start(e){r(0,e)},leave(){e=-1,t=null},skip(t){this.active&&r(e+1,t)},update(i,a){if(!this.active)return null;let o=P0[e],s=F0(i);if(!s&&o.done(i,t)?(n+=a,n>=o.hold&&r(e+1,i)):n=0,!this.active)return{finished:!0};let c=P0[e];return{id:c.id,number:e+1,of:P0.length,title:c.title,text:c.text,keys:c.keys||``,blocked:s||c.tip?.(i)||``,progress:c.hold?M0(1,n/c.hold):0}}}}function L0(e,t,n,r,i,a){let o=i-n,s=a-r,c=Math.max(0,Math.min(1,((e-n)*o+(t-r)*s)/(o*o+s*s||1)));return(e-n-o*c)**2+(t-r-s*c)**2}function R0(e,t,n,r,i=n,a=r){if(!e)return!1;let o=Math.min(n,i)-t,s=Math.max(n,i)+t,c=Math.min(r,a)-t,l=Math.max(r,a)+t,u=i-n,d=a-r;for(let[f,p,m,h]of e){if(f<o&&m<o||f>s&&m>s||p<c&&h<c||p>l&&h>l)continue;let e=L0(n,r,f,p,m,h);if(!u&&!d){if(e<t*t)return!0;continue}if(e<t*t){let e=m-f,t=h-p,i=Math.max(0,Math.min(1,((n-f)*e+(r-p)*t)/(e*e+t*t||1)));if((n-f-e*i)*u+(r-p-t*i)*d<-1e-9)return!0;continue}if(L0(i,a,f,p,m,h)<t*t||L0(f,p,n,r,i,a)<t*t||L0(m,h,n,r,i,a)<t*t)return!0;let g=u*(h-p)-d*(m-f);if(!g)continue;let _=((f-n)*(h-p)-(p-r)*(m-f))/g,v=((f-n)*d-(p-r)*u)/g;if(_>=0&&_<=1&&v>=0&&v<=1)return!0}return!1}var{sin:z0,cos:B0,abs:V0}=Math,H0=Math.PI/180,U0=(e,t,n)=>Math.max(t,Math.min(n,e)),W0=e=>(e%360+360)%360;function G0(e,t,n){let r=t*z0(e*H0),i=t*B0(e*H0)+n;return{angle:Math.atan2(r,i)/H0,speed:Math.hypot(r,i)}}var K0=(e,t)=>e.motor&&t.engine?U0(t.throttle||0,-1,1):0,q0=e=>({...e,trims:[...e.trims],angles:[...e.angles],loose:[...e.loose],power:[...e.power||[0,0,0]],ideal:[...e.ideal||[0,0,0]],hoist:[...e.hoist||[1,1,1]]});function J0(e,t,n,r){let i=q0(e),{small:a}=n.boat;i.rudder+=(t.rudder-i.rudder)*r*8;let o=a?0:Math.max(0,K0(n.boat,t))*1.4,s=i.speed+o,c=e.notice?.startsWith(`Aground`)?a?14:5:0,l=(n.boat.cat?25:a?36:21)*Math.tanh(s/(a?3.6:4)),u=Math.abs(l)<c?c:l;return i.turn+=(i.rudder*u+Gf(n.boat,i)-i.turn)*r*(a?5:3),i.a=W0(i.a+i.turn*r),i.rate=V0(i.rudder)>.02||n.gap(i.x,i.z)<55||i.depth!==null&&i.depth<n.feetWarning*.3048?1:Math.min(n.inland?5:60,t.rate),i}function Y0(e,t,n,r){let i=q0(e),{boat:a,feetWarning:o,gap:s}=n,{small:c}=a,l=n.wind,u=i.rate,d=t.auto;i.relative=W0(n.direction-i.a+180)-180;let f=i.relative,p=V0(f),m=G0(f,l,i.speed),h=U0((V0(m.angle)-29)*.565,6,85),g=a.cat,_=g?g.close:0,v=U0((p-31-_)/21,0,1)*Math.min(1,l,m.speed),y=i.reef??0;i.reef=y+U0(Number(t.reef||0)-y,-r/2,r/2);let b=i.jibArea??1;i.jibArea=b+U0((t.jibArea??1)-b,-r/3,r/3);let x=Hf(i.reef),S=0,C=0,w=0,T=0;i.notice=``;for(let e=0;e<a.drive.length;e++){let n=U0(h*[1,.72,.58][e],4,a.maxTrim[e]),o=t.manual[e];o&&(d=!1),i.trims[e]=U0(i.trims[e]+r*(d?(n-i.trims[e])*2:o*28),4,a.maxTrim[e]);let s=(i.trims[e]-n)/[38,30,24][e],c=!t.raised||t.raised[e]?1:0;i.hoist[e]=U0(i.hoist[e]+U0(c-i.hoist[e],-r/1.5,r/1.5),0,1),T+=i.hoist[e];let l=v*Math.exp(-s*s)*i.hoist[e];i.power[e]=l,i.ideal[e]=n;let u=l*a.drive[e]*(e===0?x**2:e===1?i.jibArea:1);S+=u,C+=u*(e===0?x:1),i.loose[e]=(1-v*U0(1.16-s,0,1))*i.hoist[e]*Math.min(1,m.speed/8),i.angles[e]+=(-Math.sign(f)*Math.min(i.trims[e],V0(m.angle))*i.hoist[e]-i.angles[e])*r*2.8,i.hoist[e]>.5&&V0(s)>Math.max(.8,w)&&(w=V0(s),i.notice=[`Main`,`Jib`,`Staysail`][e]+(s>0?` · Trim in`:` · Ease out`))}if(t.kite){let e=i.kite=If(i.kite,t.kite,r,p,m,l);S+=e.drive,C+=e.drive,T+=e.hoist,e.hoist>.5&&e.collapsed&&(i.notice=`Spinnaker collapsed · Bear away or douse`)}i.auto=d;let E=K0(a,t),D=E!==0;p<34+_&&T>.5&&!D&&(i.notice=`In irons · Turn away from the wind`),p<31+_&&T>.5&&!D&&V0(i.speed)<.15&&a.motor&&(i.notice=`In irons · Use the motor to regain steerage`),l||(i.notice=T>.5&&!D?`Calm · Start the motor or increase wind`:``),T<.5&&!D&&V0(i.speed)<1&&(i.notice=t.engine&&a.motor?`Motor in neutral · Choose Ahead or Astern`:`Sails down · Raise a sail or start the motor`);let O=0;g&&(O=U0((m.speed**2*z0(V0(m.angle)*H0)*S/(g.stiff*(1+g.crew*(t.crew??.5)))-1)*24,0,34),O>18&&!D&&(i.notice=`Hull flying high · Ease the main or get the crew out`));let k=g?(1+.05*U0(O/6,0,1))*(1-.55*U0((O-20)/14,0,1)):1,A=Math.min(a.limit,l*(g?g.pace:c?.48:.51))*(.72+.28*z0((p-26)*1.26*H0))*S*k,j=E>0?Math.max(A,a.motor*E):E<0?A+a.motor*.5*E:A,M=V0(j)<V0(i.speed)&&j*i.speed>=0?g?.3:c?.2:.13:c?.59:.27;i.speed+=(j-i.speed)*(1-Math.exp(-M*r)),i.speed*=Math.exp(-V0(i.turn)*H0*V0(i.rudder)*(g?.3:.16)*r),!j&&V0(i.speed)<.001&&(i.speed=0);let N=Math.sign(f)*(g?O:Math.min(c?25:29,m.speed*(c?1.31:.95))*z0(V0(m.angle)*H0)*C);i.heel+=(N-i.heel)*r*(g?1.6:1);let P=i.speed*.51444*r*u,F=-V0(P)*(c?.105:.07)*z0(f*H0)*S,I=i.x,ee=i.z,te=i.a*H0,ne=I+z0(te)*P+B0(te)*F,re=ee-B0(te)*P+z0(te)*F,ie=s(ne,re),ae=s(I,ee);if(n.bridge&&R0(n.bridge,c?3:7,I,ee,ne,re))return i.speed=0,i.notice=n.bridge.length>6?`Bridge · Wait for green`:`Bridge pier · Steer between towers`,i;if((ie<40||n.open)&&R0(n.docks,c?3:7,I,ee,ne,re))return i.speed=0,i.notice=`Dock · Steer clear`,i;let oe=n.sound(ne,re);return ie<40&&ie<ae&&(i.notice=`Close to shore · Turn away`),oe!==null&&oe<o*.3048&&(i.notice=`Shoal water · Under `+o+` ft`),n.inBounds(ne,re)?ie<(c?3.6:10)&&ie<ae||oe!==null&&oe<a.draft&&i.depth!==null&&oe<i.depth?(i.speed=0,i.notice=`Aground · Hold the helm over to turn her, or motor astern`):(i.x=ne,i.z=re,i.depth=oe):(i.notice=`Chart limit · Turn back`,i.speed=0),i}var X0=Math.PI/180,Z0={gap:()=>1e5,sound:()=>100,inBounds:()=>!0,docks:null,inland:!1,feetWarning:1};function Q0(e,t,n,r=[!0,!0,!0],i=.5,a=0,o=1,s=null){let c={...Z0,boat:e,wind:t,direction:n},l={kite:s,rudder:0,manual:[0,0,0],auto:!0,rate:1,raised:r,crew:i,reef:a,jibArea:o},u={jibArea:o,reef:Number(a),x:0,z:0,a:0,speed:0,heel:0,turn:0,rudder:0,depth:100,trims:[38,27,22],angles:[0,0,0],loose:[0,0,0],power:[0,0,0],hoist:r.map(Number),notice:``,relative:0,rate:1};for(let e=0;e<400;e++){let t=u.speed;if(u=Y0(u,l,c,.5),u.x=u.z=0,e>20&&Math.abs(u.speed-t)<1e-4)break}return Math.max(0,u.speed)}function $0(e,t,n=[!0,!0,!0],r=5,i=.5,a=0,o=1,s=null){let c=[];for(let l=0;l<=180;l+=r){let r=Q0(e,t,l,n,i,a,o,s);c.push({angle:l,speed:r,vmg:r*Math.cos(l*X0)})}let l=e=>c.reduce((t,n)=>e(n)>e(t)?n:t),u=l(e=>e.vmg),d=l(e=>-e.vmg);return{points:c,top:Math.max(...c.map(e=>e.speed)),upwind:u.vmg>.05?u:null,downwind:d.vmg<-.05?d:null}}function ev(e){let t=``,n=null;return function(r,i,a=.5,o=0,s=1,c=null){let l=Math.round(r*2)/2,u=l+`|`+a+`|`+Number(o)+`|`+s+`|`+(c?.up?c.trim:0)+`|`+i.map(Number).join(``);return u!==t&&(t=u,n=$0(e,l,i,5,a,o,s,c)),n}}function tv(e=Math.random,t=70){let n=[],r=0;return{get drops(){return n},step(i,a,o=!1){let s=Math.round(t*(o?.5:1)*Math.min(1,a*2.5));for(r+=i*a*(o?15:30);r>=1;)--r,n.length<s&&n.push({x:e(),y:e(),r:.006+.016*e()**2*(.5+a),age:0,life:3+5*e(),slide:e()<.25?.01+.03*e():0});a||(r=0);for(let e of n)e.age+=i*(a?1:2.5),e.y+=e.slide*i*(1+e.r*40);return n=n.filter(e=>e.age<e.life&&e.y<1.05)},clear(){n=[],r=0}}}var nv=e=>Math.min(1,e.age*6)*Math.min(1,(e.life-e.age)/1.2),{hypot:rv}=Math;function iv(e,t,n,r){let i=t[0]-e[0],a=t[1]-e[1],o=rv(i,a),s=t[0]-n[0],c=t[1]-n[1],l=rv(s,c);return{xte:o<1e-6?0:(i*(n[1]-e[1])-a*(n[0]-e[0]))/o,vmg:l<1e-6?0:(r[0]*s+r[1]*c)/l/.51444,range:l}}function av(){let e=null,t=[0,0];return(n,r,i,a=!1)=>{if(a&&(e=null,t=[0,0]),!e||i<=e.seconds||rv(n-e.x,r-e.z)>200)return e={x:n,z:r,seconds:i},t;let o=i-e.seconds;if(o<.05)return t;let s=Math.min(1,o/1.5);return t=[t[0]+((n-e.x)/o-t[0])*s,t[1]+((r-e.z)/o-t[1])*s],e={x:n,z:r,seconds:i},t}}function ov(e,t,n,r){let i=-1,a=r;return e.forEach(([e,r],o)=>{let s=rv(e-t,r-n);s<=a&&(a=s,i=o)}),i}function sv(e,t){return t>=0&&t<e.length?[...e.slice(0,t),...e.slice(t+1).map(([e,t,n])=>[e,t,n-1])]:e}function cv(e,t,[n,r]){return t>=0&&t<e.length?e.map((e,i)=>i===t?[n,r,e[2]]:e):e}function lv(e){let t={};if(!e||typeof e!=`object`||Array.isArray(e))return t;let n=e=>typeof e==`number`&&Number.isFinite(e)&&Math.abs(e)<1e6;for(let r of Object.keys(e).slice(0,20)){if(r.length>24||!Array.isArray(e[r]))continue;let i=e[r].filter(e=>e&&typeof e.name==`string`&&e.name.trim()&&e.name.length<=40&&Array.isArray(e.points)&&e.points.length>0&&e.points.length<=500&&e.points.every(e=>Array.isArray(e)&&e.length===2&&n(e[0])&&n(e[1]))).slice(0,30).map(e=>({name:e.name.trim(),points:e.points.map(e=>[e[0],e[1]])}));i.length&&(t[r]=i)}return t}var uv=e=>String(e??``).replace(/\s+/g,` `).trim().slice(0,40);function dv(e,t,n,r){let i={name:n,points:r.map(e=>[e[0],e[1]])},a=e[t]||[],o=a.findIndex(e=>e.name.toLowerCase()===n.toLowerCase());return o<0&&a.length>=30?e:{...e,[t]:o<0?[i,...a]:a.map((e,t)=>t===o?i:e)}}function fv(e,t,n,r){let i=e[t]||[];return!i[n]||i.some((e,t)=>t!==n&&e.name.toLowerCase()===r.toLowerCase())?e:{...e,[t]:i.map((e,t)=>t===n?{...e,name:r}:e)}}function pv(e,t,n){let r=(e[t]||[]).filter((e,t)=>t!==n),i={...e,[t]:r};return r.length||delete i[t],i}var mv={high:{label:`High`,ratio:2,mirror:1,trees:1,few:!1},balanced:{label:`Balanced`,ratio:1.6,mirror:1,trees:1,few:!1},low:{label:`Low`,ratio:1,mirror:3,trees:.5,few:!0}},hv={high:`balanced`,balanced:`low`};function gv({slow:e=.045,sustain:t=4,warmup:n=3}={}){let r=0,i=0,a=0,o=0;return{add(s){return!(s>0)||s>1||(r+=s,o++,r<n)||(i=i?i+(s-i)*Math.min(1,+s):s,a=i>e?a+s:0,a<t)?!1:(a=0,!0)},reset(){r=0,i=0,a=0},get average(){return i}}}function _v(e,t,n,r,i,a,o=!1){let{widthSegments:s,heightSegments:c}=e.geometry.parameters,l=e.geometry.attributes.position,u=e.parent,d=new tc({color:0xb57d36,metalness:.35,roughness:.5}),f=new rc({color:0xf2ead4}),p=new rc({color:0x9c3925}),m=new Va(new Ws(t*.014,t*.0045,6,14),d,a*2),h=new Va(new xo(t*.0027,t*.0027,1,6),p,a*2+5);m.frustumCulled=h.frustumCulled=!1;let g=new xo(1,1,1,12,60),_=g.attributes.position;for(let e=0;e<_.count;e++){let t=_.getY(e)+.5,n=(.9+.16*Math.cos(t*10*Math.PI))*(1-.35*t);_.setXYZ(e,_.getX(e)*n,t,_.getZ(e)*n+.12*Math.sin(t*26))}g.computeVertexNormals();let v=new ka(g,f);u.add(v,m,h);let y=new Fr,b=new U,x=b.clone(),S=new U(0,1,0),C=(t,n,r)=>{let i=Math.round(s*(o?1-t:t)),a=Math.round(n*c);return r.fromBufferAttribute(l,a*(s+1)+i).multiply(e.scale).add(e.position)};function w(e){y.position.lerpVectors(b,x,.5),y.scale.set(1,b.distanceTo(x),1),y.quaternion.setFromUnitVectors(S,x.sub(b).normalize()),y.updateMatrix(),h.setMatrixAt(e,y.matrix)}return(e,o)=>{if(v.visible=e>.01&&o>.03,h.visible=m.visible=o>.03,!h.visible)return;let s=0;for(let o=1;o<=a;o++){let a=1-Hf(o)/Hf(e);if(!(a<-.001))for(let e of[0,1])C(e?.97:.03,Math.max(0,a),b),y.position.copy(b),y.rotation.set(0,Math.PI/2,0),y.scale.setScalar(1),y.updateMatrix(),m.setMatrixAt(s,y.matrix),x.set(0,r+i*(e?Hf(o):0),n+(e?t*Hf(o):0)),w(s++)}if(m.count=s,v.visible){let a=t*(.016+.011*e)*Math.min(1,e*3),o=t*Hf(e);v.scale.set(a,o,a),v.position.set(0,r+a,n),v.rotation.x=Math.atan2(t,i);for(let e=0;e<5;e++){let c=(e+.1)/5,l=n+c*o,u=r+c*i*o/t;b.set(0,u+a,l),y.position.copy(b),y.rotation.set(0,0,0),y.scale.set(a*1.04/(t*.0027),.006*t,a*1.04/(t*.0027)),y.rotation.x=v.rotation.x,y.updateMatrix(),h.setMatrixAt(s++,y.matrix)}}h.count=s,m.instanceMatrix.needsUpdate=h.instanceMatrix.needsUpdate=!0}}var{sin:vv,cos:yv,PI:bv}=Math,xv=bv/180,Sv=5.05,Cv=8.08,wv=.37,Tv=2.04,Ev=Sv/2,Dv=Tv/2,Ov=.64,kv=-.92,Av=1.12,jv=[0,.67,kv],Mv=5.2*xv,Nv=[0,jv[1]+Cv*yv(Mv),kv+Cv*vv(Mv)],Pv=e=>[0,jv[1]+(Nv[1]-jv[1])*e,kv+(Nv[2]-kv)*e],Fv=.085,Iv=7.45,Lv=2.62,Rv=.43,zv=e=>Lv*(1-e)**Rv,Bv=Pv(.66),Vv=[0,.92,-2.105],Hv=2.02,Uv=0xf7f8f4,Wv=3159611,Gv=0xb9c2c6,Kv=1581867,qv=1780275;function Jv(e){return new _a({map:Pg(512,1536,(t,n,r)=>{let i=e?[`#fffdf6`,`#ffd23f`,`#ff8a2b`,`#f2482f`,`#fffdf6`]:[`#fffdf6`,`#ffd23f`,`#ffab2e`,`#ff7a2b`,`#f2482f`,`#c92d5c`,`#2aa7c9`,`#fffdf6`];i.forEach((e,a)=>{t.fillStyle=e,t.fillRect(0,r-(a+1)*r/i.length,n,r/i.length+1)});for(let i=1;i<(e?4:9);i++)t.fillStyle=`#3c2f2455`,t.fillRect(0,i*r/(e?4:9),n,5);t.strokeStyle=`#5a534866`,t.lineWidth=12,t.strokeRect(0,0,n,r)}),vertexColors:!0,side:2})}function Yv(e,t){let n=Mg(e,t,0,0,0,.007,1);return(e,t)=>{let r=t.clone().sub(e);n.position.copy(e).lerp(t,.5),n.scale.y=r.length(),n.quaternion.setFromUnitVectors(kg(0,1,0),r.normalize())}}function Xv(e,t){let n=new Ir;return e.add(n),J(n,2503484,[0,0,0],[.78,0,0],.085),J(n,t,[.72,0,0],[1.32,0,0],.14),Ag(n,new Us(.115),0xd9a57c,1.5,0,0),n}var Zv=.5;function Qv(e){Zv=e}function $v(){let e=new Ir,t=new Ir,n=new Ir;Dg.add(e),e.add(t,n);let r=e=>wv*q(wg*(.03+.93*e)**.8)**.62,i=e=>.33+.13*(2*e-1)**2,a=e=>.2+.34*q(wg*(.06+.9*e))**.7;for(let t of[-1,1]){Ng(e,60,14,(e,n)=>{let o=n*wg,s=Cg(o)*t>0?1.12:.82;return[t*Dv+Cg(o)*r(e)/2*s,i(e)-a(e)*q(o)**.8,Sv*e-Ev]},Uv),Ng(e,60,2,(e,n)=>[t*Dv+(n-.5)*r(e)*.94,i(e)+.015*q(wg*n),Sv*e-Ev],0xe9ece7);for(let n of[kv,Av])J(e,Gv,[t*Dv,i((n+Ev)/Sv)-.02,n],[t*Dv,Ov,n],.028);J(e,Wv,[t*Dv,Ov,kv],[t*Dv,Ov,Av],.026),J(e,qv,[t*Dv,i(.47)+.02,-.1],Bv,.004),J(e,qv,[t*Dv,i(.04)+.02,-Ev+.2],Vv,.004)}for(let t of[kv,Av])J(e,Wv,[-Dv,Ov,t],[Dv,Ov,t],.034);jg(e,Kv,0,Ov-.01,(kv+Av)/2,Tv-.09,.012,Av-kv-.07),J(e,Gv,[0,Ov-.03,kv],[0,Ov-.3,kv],.012);for(let t of[-1,1])J(e,Gv,[0,Ov-.3,kv],[t*Dv*.92,Ov-.02,kv],.006);J(e,Wv,jv,Nv,.047),J(e,qv,Vv,Bv,.004);let o=[-1,1].map(t=>{let n=new Ir;return e.add(n),n.position.set(t*Dv,i(1)-.02,Ev+.04),jg(n,2238766,0,-.07,.02,.05,.34,.09),jg(n,Uv,0,-.52,.06,.032,.78,.2).rotation.x=-.12,J(n,Gv,[0,.06,0],[0,.1,-.62],.014),n}),s=J(e,Gv,[-Dv,i(1)+.08,Ev-.58],[Dv,i(1)+.08,Ev-.58],.012),c=J(e,Gv,[0,i(1)+.09,Ev-.58],[.5,Ov+.16,Ev-1.5],.011);n.position.set(...jv);let l=Fv+.52,u=l-.06;J(n,Wv,[0,l-.05,.05],[0,u-.05,Lv+.06],.03);let d=Ng(n,34,46,(e,t)=>{let n=zv(t),r=l+Iv*Cg(Mv)*t+(u-l)*e*(1-t);return[q(wg*e**.8)*(1-t)**.5*.11*n,r,Iv*q(Mv)*t+n*e,1-e,t,.97-.14*e**3+.05*Cg(e*wg*2)]},Jv()),f=new Ir;e.add(f),f.position.set(...Vv);let p=Bv[1]-Vv[1],m=Bv[2]-Vv[2],h=kg(0,p,m).normalize(),g=Ng(f,24,36,(e,t)=>[.16*q(wg*e)*(1-t),p*t+.1*e*(1-t),m*t+Hv*e*(1-t),e,t,.98-.16*e],Jv(!0)),_=Bf(d,Lv),v=Bf(g,Hv),y=Yv(e,0xd5452f),b=Yv(e,2785192),x=Xv(e,2785192),S=Xv(e,0xe2572b),C=Yv(e,qv);return{boat:e,wheel:t,rig:(e,t,r,i,a,p,m)=>{for(let e of o)e.rotation.y=i*32*Eg;s.position.x=-q(i*32*Eg)*.6,c.position.x=s.position.x*.6;let w=t[0]+r[0]*.022*q(15*e);n.rotation.y=w,d.scale.x=Math.tanh(w*8)*(1-.88*r[0]);let T=Math.max(.05,p[0]);d.scale.y=T,d.position.y=l*(1-T),d.visible=p[0]>.03,_(e,w,r[0],...m[0]);let E=kg(q(w)*Lv*.92,jv[1]+u-.08,kv+Cg(w)*Lv*.92);y(E,kg(0,Ov+.02,Av));let D=t[1]+r[1]*.04*q(21*e);f.quaternion.setFromAxisAngle(h,D),g.scale.x=Math.tanh(8*D)*(1-.85*r[1]),g.scale.y=Math.max(.04,p[1]),g.visible=p[1]>.03,v(e,D,r[1],...m[1]),b(kg(0,.1,Hv).applyQuaternion(f.quaternion).add(f.position),kg(.55*Math.sign(D),Ov+.03,kv+.25));let O=-(Math.sign(w)||1),k=Zv>=1,A=Zv<=0?Dv-.42:Dv-.02,j=k?.06:Zv<=0?1.15:.78;S.position.set(O*A,Ov+(k?.02:Zv<=0?-.3:.1),kv+.55),S.rotation.set(0,O>0?0:wg,0),S.rotateZ(j),x.position.set(O*(Dv-.05),Ov+.1,Av-.35),x.rotation.set(0,O>0?0:wg,0),x.rotateZ(.82),C(k?kg(O*(A+.95),Ov+.12,kv+.55):kg(...Bv),kg(...Bv))}}}var ey=.0254,ty=Math.PI/180,ny=164*ey,ry=120.25*ey,iy=66*ty,ay=13*ty,oy=ay+iy,sy=Math.sqrt(21600*ey**2/Math.sin(iy)/1.02),cy=sy*1.02,ly=(e,t,n)=>[e[0]+t*Math.cos(n),e[1]+t*Math.sin(n)],uy=[-.46,.465],dy=ly(uy,ny,ay),fy=ly(uy,ny,oy),py=ly(uy,.115,ay+iy/2),my=ly(py,sy,ay),hy=ly(py,cy,oy),gy=ly(uy,-uy[0]/Math.cos(oy),oy);function _y(e,t){let n=e*(1-t),r=1-n-t,i=r*py[1]+n*my[1]+t*hy[1],a=r*py[0]+n*my[0]+t*hy[0];return[8.1*r*n*t,i,a,.02+.96*r,.5+.5*(t-n),.96-.14*n+.06*Math.cos(6*r)]}var vy=Rp===`sunfish`,yy=12140,by=vy?0xfffae9:0xffffff,xy=vy?1388097:yy,Sy=0xbcc6c8,Cy=0xb86524;function wy(e=!1){return new _a({map:Pg(768,1536,(t,n,r)=>{if(t.fillStyle=vy?`#fffbee`:`#ffffff`,t.fillRect(0,0,n,r),vy)[`#f43b2d`,`#fc782d`,`#ffc436`,`#fff6dd`,`#17b2bc`,`#075177`,`#fff6dd`,`#f65927`].forEach((e,i)=>{t.fillStyle=e,t.fillRect(0,i*r/8,n,r/8)});else if(t.fillStyle=`#002f6c`,e)t.fillRect(0,r*.88,n,r*.09),t.fillRect(0,r*.844,n,r*.013);else{t.fillRect(0,r*.605,n,r*.09),t.beginPath();for(let e=r;e>0;e--)t.lineTo(n*(1-.17*r/e),e);for(let e=1;e<=r;e++)t.lineTo(n*(1-.35*r/e),e);t.fill()}for(let e=0;e<8;e++){let i=e*r/8,a=t.createLinearGradient(0,i,0,i+r/8);for(let[e,t]of[[0,`#18253645`],[.04,`#ffffff18`],[.5,`#fff6eb10`],[1,`#533c291f`]])a.addColorStop(e,t);t.fillStyle=a,t.fillRect(0,i,n,r/8),t.fillStyle=`#59463545`,t.fillRect(0,i,n,3)}t.strokeStyle=`#6b645966`,t.lineWidth=13,t.strokeRect(0,0,n,r);for(let e of[16,n-18])t.strokeStyle=`#ffffff80`,t.lineWidth=6,t.strokeRect(e,0,1,r)}),vertexColors:!0,side:2})}function Ty(e,t){let n=Mg(e,t,0,0,0,.006,1);return(e,t)=>{let r=t.clone().sub(e);n.position.copy(e).lerp(t,.5),n.scale.y=r.length(),n.quaternion.setFromUnitVectors(kg(0,1,0),r.normalize())}}function Ey(){let e=new Ir,t=new Ir,n=new Ir;Dg.add(e),e.add(t,n);let r=vy?4.19:3.66,i=r/2,a=vy?.61:.745,o=vy?-.97:-.51,s=vy?ry-.06:5.34,c=vy?0xdf3825:yy,l=e=>a*q(e*(vy?2.67:2.48))**.73,u=e=>(vy?.208:.356)+.116*(2*e-1)**2,d=e=>Math.min(1,Math.max(0,Math.min((e-(vy?.48:.34))*32,((vy?.765:.908)-e)*32)))*(vy?.326:.45);for(let t of[-1,1]){for(let[n,a,o]of[[0,.08,xy],[.08,.19,by],[.19,.62,c],[.62,1,by]])Ng(e,58,5,(e,o)=>{let s=n+(a-n)*o;return[t*l(e)*(1-s**3),u(e)*(1-s)-.19*s,r*e-i]},o);Ng(e,100,6,(e,n)=>[t*(d(e)+(l(e)-d(e))*n),u(e)+.025*(1-n),e*r-i],by),Ng(e,100,2,(e,n)=>[t*d(e),.067+n*(u(e)-.042),e*r-i],vy?0xd2e1df:0xe2eaf5),vy||(jg(e,yy,t*.48,.397,.46,.152,.034,1.53),J(e,Sy,[t*.647,.38,-.2],[0,s-.22,o],.004),J(e,xy,[t*.29,.13,-.35],[t*.29,.13,1.26],.023)),Mg(e,xy,t*.51,vy?.25:.41,.15,.029,.05)}if(Ng(e,20,8,(e,t)=>[(e*2-1)*l(1)*(1-t**3),u(1)*(1-t)-.19*t,i],c),jg(e,vy?9219246:0xb4c4d7,0,.055,.5,vy?.65:.91,.025,vy?1.24:2.21),jg(e,by,0,.12,-.08,.083,vy?.36:.64,.38),jg(e,0xb79b66,0,-.39,-.08,.045,.91,.34),jg(e,Cy,0,vy?.32:.46,-.08,.155,.045,.39),vy)for(let t of[-1,1])J(e,by,[0,.38,-.36],[t*.46,.25,-.1],.036);t.position.set(0,vy?.35:.52,i+.058),jg(t,Cy,0,-.27,.064,.06,.58,.166),jg(t,by,0,-.52,.12,.044,.74,.219).rotation.x=-.19,J(t,Cy,[0,0,.1],[0,.041,-1.22],.032),J(t,xy,[0,.041,-1.23],[0,.038,-1.02],.035);for(let n of[-.22,-.08])J(e,Sy,[0,t.position.y+n,i-.03],[0,t.position.y+n,i+.09],.021);let f=vy?-.06:.39;Mg(e,Sy,0,(s+f)/2,o,.024,s-f,.04);let p=Ng(e,12,2,(e,t)=>[-e*.49,s+.105*t*(1-e),o+.044*q(e*9)],vy?0xe04416:yy);n.position.z=o;let[m,h]=vy?uy:[.04,1.12],[g,_]=vy?dy:[2.03,1.23];if(vy){let[t,r]=fy,[i,a]=gy;J(n,Sy,[0,h,m],[0,_,g],.026),J(n,Sy,[0,h,m],[0,r,t],.026),J(n,xy,[0,s,0],[0,a,i],.007),J(e,xy,[.045,s,o],[.045,.28,o],.005);for(let[e,t]of[[my,dy],[hy,fy]])for(let r=0;r<=13;r++){let i=r/13,a=(e,t)=>[0,e[1]+i*(t[1]-e[1]),e[0]+i*(t[0]-e[0])];J(n,by,a(uy,t),a(py,e),.009)}}else J(n,Sy,[0,h,m],[0,_,g+.12],.032);let v=Ng(n,34,45,vy?_y:(e,t)=>{let n=m+(g-m)*e;return[q(wg*e)*(1-t)*.12*(g-m),(h+.04+(_-h)*e)*(1-t)+t*5.21,n*(1-t)+t*.025,1-e,t,.96-.15*e**3+.053*Cg(e*wg*2)]},wy()),y=kg(0,vy?.19:.16,.19);Mg(e,xy,0,(y.y+.065)/2,.19,.035,y.y-.065);let b=Ty(e,vy?1198178:yy),x=Ty(e,2310484),S=new Ir,C,w,T=-i+.08,E=4.1,D=o-T,O=kg(0,E,D).normalize();vy||(e.add(S),S.position.set(0,.51,T),J(e,Sy,[0,.47,T],[0,4.609999999999999,o],.005),C=Ng(S,24,36,(e,t)=>[.195*q(wg*e)*(1-t),E*t+.24*e*(1-t),D*t+1.57*e*(1-t),e,t,.98-.17*e],wy(!0)),w=Ty(e,yy));let k=Bf(v,vy?2.6:2),A=vy?null:Bf(C,1.57),j=vy?null:_v(v,g-m,m,h,_-h,2);return{boat:e,wheel:t,rig:(e,r,a,s,c,l,u,d=0)=>{t.rotation.y=s*35*Eg;let f=r[0]+a[0]*.026*q(17*e);if(n.rotation.y=f,v.scale.x=Math.tanh(f*8)*(1-.9*a[0]),vy){let e=Math.max(.05,l[0]);n.scale.y=e,n.position.y=h*(1-e),v.visible=l[0]>.03}else Kf(v,l[0],d,h,m);k(e,f,a[0],...u[0]),j&&j(d,l[0]),p.scale.x=-Math.sign(f)||1;let T=vy?g-.88:g,E=kg(q(f)*T,h+(_-h)*(T-m)/(g-m),o+Cg(f)*T);if(b(E,kg(0,t.position.y+.03,i-.075)),x(kg(q(f)*1.02,h+(_-h)*(1.02-m)/(g-m),o+Cg(f)*1.02),y),!vy){let t=r[1]+a[1]*.04*q(21*e);S.quaternion.setFromAxisAngle(O,t),C.scale.x=Math.tanh(8*t)*(1-.85*a[1]),C.scale.y=Math.max(.04,l[1]),C.visible=l[1]>.03,A(e,t,a[1],...u[1]),w(kg(0,.24,1.57).applyQuaternion(S.quaternion).add(S.position),kg(.47*Math.sign(t),.41,.15))}}}}var{boat:Dy,rig:Oy,wheel:ky}=Rp===`hobie`?$v():Bp?Ey():Ay();function Ay(){let e=new Ir,t=new Ir,n=new Ir;Dg.add(e),e.add(t,n);let r=1059656,i=0xf8edd0,a=1383976,o=0xa8b6c0,s=0xa66439,c=new nc({color:0xa2a6ae,specular:0xffffff,shininess:19});function l(e){return new nc({map:e,side:2,vertexColors:!0})}function u(e,t,n,r,i){e.fillStyle=r,e.fillRect(0,t,2048,i)}let d=l(Pg(256,512,e=>{e.fillStyle=`#faedce`,e.fillRect(0,0,256,512),u(e,0,0,`#112c47`,56),u(e,21,0,`#dca754`,9),u(e,68,0,`#122f52`,6),u(e,419,0,`#122c47`,93),u(e,400,0,`#173755`,10)})),f=l(Pg(512,1024,e=>{e.fillStyle=`#432714`,e.fillRect(0,0,512,1024);for(let t=0;t<512;t+=14){e.fillStyle=`hsl(29,42%,`+(48+Ig()*15)+`%)`,e.fillRect(t,0,12.7,1024);for(let n=0;n<160;n++)e.fillStyle=`rgba(70,30,10,.14)`,e.fillRect(t+Ig()*13,Ig()*1024,1,Ig()*120)}})),p=e=>1.96*Math.sin(e*2.39)**.77,m=e=>1.38-.43*e+.17*Cg(e*5.8);for(let t of[-1,1]){Ng(e,56,14,(e,n)=>[t*p(e)*(1-.34*n*n),m(e)-1.6*n,e*11.6-6-.52*n*e,e,1-n,.99-.45*n],d);let n;for(let r=0;r<=10;r++){let i=r/10,a=t*p(i),o=m(i),l=i*11.6-6;if(J(e,c,[a,o,l],[a,o+.64,l],.021),n)for(let t of[0,.33,.64])J(e,t===0?s:c,[n[0],n[1]+t,n[2]],[a,o+t,l],t?r<3||r>8?.022:.009:.044);n=[a,o,l]}for(let n of[-1.65,.21])J(e,o,[1.81*t,1.18,n],[0,15.9,-1.5],.012),J(e,o,[1.81*t,1.18,n],[0,8.8,-1.5],.017);J(e,a,[1.36*t,1.13,5.4],[0,16.6,-1.5],.013);for(let n of[8.8,12.6]){let r=(17-n)*.151*t;J(e,o,[0,n,-1.5],[r,n+.12,-1.4],.041),J(e,o,[r,n+.12,-1.4],[1.81*t,1.2,-.1],.01),J(e,o,[r,n+.12,-1.4],[0,16.6,-1.5],.01)}for(let n of[2,4.1])Mg(e,c,1.4*t,1.43,n,.12,.24,.16),Mg(e,a,1.4*t,1.56,n,.16,.05);jg(e,i,t*1.26,1.17,3.14,.47,.34,3.81),jg(e,s,t*1.24,1.35,3.14,.42,.043,3.74),J(e,c,[t*1.48,1.1,5.58],[t*.74,1.1,5.58],.043),J(e,c,[t*1.48,1.76,5.58],[t*.74,1.76,5.58],.031),J(e,c,[t*.74,1.76,5.58],[t*.74,1.1,5.58],.031)}Ng(e,20,50,(e,t)=>[(2*e-1)*p(t),m(t),t*11.6-6,e,t],f),Ng(e,20,12,(e,t)=>[(e*2-1)*p(1)*(1-.34*t*t),m(1)-1.6*t,5.6-.52*t,e,1-t],l(Pg(1024,512,e=>{e.fillStyle=`#faedce`,e.fillRect(0,0,1024,512),u(e,0,0,`#122d4c`,64),u(e,82,0,`#112c47`,8),u(e,390,0,`#173453`,122),e.fillStyle=`#102a46`,e.textAlign=`center`,e.font=`bold 156px Georgia, serif`,e.fillText(zp.name.toUpperCase().split(``).join(` `),512,239),e.font=`42px sans-serif`,e.fillText(`B A Y F I E L D`,512,305)}))),jg(e,i,0,1.34,-.72,2.4,.64,4.56),jg(e,i,0,1.68,-.65,2.29,.17,4.6),jg(e,s,0,1.42,1.62,1.15,.74,.14);for(let t=0;t<9;t++)jg(e,6961692,0,1.24+t*.057,1.698,.99,.012,.01);for(let t of[-2.15,-.28,.94])jg(e,s,0,1.797,t,.86,.1,.81),jg(e,r,0,1.855,t,.76,.03,.71);for(let t of[-1,1]){for(let n=0;n<5;n++){let r=n*.84-2.46;for(let[n,i,a]of[[0xae7945,.17,1.202],[1127236,.126,1.226]]){let o=Mg(e,n,a*t,1.47,r,i,.04);i<.15&&(e.userData.ports||=[]).push(o.material),o.rotation.z=wg/2,o.scale.z=1.55}}jg(e,s,t*.89,1.86,-.8,.062,.067,3.94);for(let n=-2.64;n<1.2;n+=.57)jg(e,s,t*.89,1.81,n,.062,.12,.09);J(e,c,[.31*t,1.57,-6.84],[.31*t,2.21,-6.84],.026),J(e,c,[.31*t,2.21,-6.84],[t*.76,2.02,-4.32],.025),J(e,o,[.26*t,1.51,-6.83],[.67*t,1.29,-4.68],.022),J(e,c,[1.18*t,1.54,1.63],[.93*t,2.27,1.27],.023);for(let n=0;n<4;n++)Mg(e,i,1.38*t,1.64+n*.024,2,.134,.021)}jg(e,s,0,1.53,-6.02,.55,.13,2.11),J(e,c,[-.31,2.21,-6.84],[.31,2.21,-6.84],.026),J(e,c,[0,.12,-5.87],[0,1.49,-6.97],.028),jg(e,1191236,0,-.66,.1,.42,1.42,7.8),Ng(e,22,5,(e,t)=>[(e-.5)*2.4,2.33-.23*(e*2-1)**4-.18*(1-t)**3,.64+t*.98],r),Ng(e,16,4,(e,t)=>[(e-.5)*2.4,1.74+t*(.41-.23*(e*2-1)**4),.43+t*.21],new nc({color:9026249,transparent:!0,opacity:.28,side:2}));for(let t of[-1,-.37,.37,1])J(e,r,[t*1.2,1.74,.43],[t*1.2,2.15-.23*t**4,.64],.025);let h=new Ir;e.add(h),h.position.set(0,1.93,3.68),Mg(e,i,0,1.56,3.39,.135,1.1,.175),Mg(e,a,0,2.13,3.39,.18,.19);let g=Ag(e,new xo(.169,.169,.096,64,1,!0),new _a({map:Pg(2048,112,(e,t,n)=>{e.fillStyle=`#0b1c2c`,e.fillRect(0,0,t,n),e.fillStyle=`#fbf0d4`,e.textAlign=`center`,e.font=`bold 45px sans-serif`;for(let n=0;n<=360;n+=5){let r=t*n/360;e.fillRect(r,0,3,n%30?16:37),n%30==0&&e.fillText(n%90?n/10:[`N`,`E`,`S`,`W`][n/90%4],r,92)}})}),0,2.23,3.39);Ag(e,new Us(.163,24,12),2373704,0,2.215,3.39),jg(e,0xf74c22,0,2.23,3.564,.007,.113,.007);for(let t of[-1,1])J(e,c,[t*.24,1.06,3.31],[t*.24,2.26,3.31],.026);J(e,c,[-.24,2.26,3.31],[.24,2.26,3.31],.026),Ag(h,new Ws(.61,.033,12,72),6567704),Ag(h,new Ws(.579,.012,8,72),c);for(let e=0;e<8;e++)J(h,c,[0,0,0],[q(e*wg/4)*.59,Cg(e*wg/4)*.59,0],.013);J(h,c,[0,0,-.27],[0,0,.052],.09),J(h,0xbe934c,[0,0,.052],[0,0,.067],.058),Ag(h,new Ws(.61,.037,12,12,.21),i).rotation.z=wg/2-.105,J(h,0xad6437,[0,.32,0],[0,.54,0],.026),Mg(e,o,0,9,-1.5,.084,15.5,.126);let _=Ng(e,12,2,(e,t)=>[-e*1.46,16.55+.41*t*(1-e)-e*.14,-1.5+.13*q(e*8)],0xf0421a);function v(e){return new _a({side:2,map:Pg(1024,2048,(t,n,r)=>{let i=t.createLinearGradient(0,0,1024,0);for(let[e,t]of[[0,`#e8e6d8`],[.18,`#fffef4`],[.7,`#f8f7ec`],[1,`#d1d2cc`]])i.addColorStop(e,t);t.fillStyle=i,t.fillRect(0,0,n,r),e?(u(t,1830,0,`#213c59`,61),u(t,1903,0,`#c49a50`,12),u(t,1928,0,`#193552`,21),t.fillStyle=`#193959`,t.font=`600 88px Arial`,t.textAlign=`center`,t.fillText(`USA`,512,660),t.fillText(`IP 38`,512,759),t.beginPath(),t.moveTo(560,261),t.lineTo(554,478),t.lineTo(278,478),t.quadraticCurveTo(471,418,560,261),t.fill(),t.beginPath(),t.moveTo(596,289),t.lineTo(755,478),t.lineTo(596,478),t.fill()):(u(t,1989,0,`#163959`,59),t.fillStyle=`#264563`,t.fillRect(996,0,28,2048));for(let e=0;e<r;e+=157){let r=t.createLinearGradient(0,e,0,e+157);r.addColorStop(0,`#3228012a`),r.addColorStop(.05,`#0000000f`),r.addColorStop(.35,`#00000000`),r.addColorStop(.98,`#ffffff22`),r.addColorStop(1,`#00000032`),t.fillStyle=r,t.fillRect(0,e,n,157)}for(let e=0;e<n;e+=205)t.fillStyle=`#453c3620`,t.fillRect(e,0,2,r);for(let e=0;e<45e3;e++)t.fillStyle=`rgba(20,42,62,.05)`,t.fillRect(Ig()*n,Ig()*r,1,6);t.strokeStyle=`#74675066`,t.lineWidth=12,t.strokeRect(0,0,n,r)}),vertexColors:!0})}t.position.set(0,2.85,-1.5),J(t,o,[0,0,0],[0,0,5.85],.112),Ng(t,30,64,(e,t)=>{let n=1-e,r=(1-t)**.84;return[-r*(.72*q(wg*n)+n*t*.8),.1+13.52*t+.18*n*r,5.73*n*r+.08,e,t,.93-.22*n**3+.06*Cg(7*n)-.25*t**5]},v(!0));function y(t,n,a,o,s){let l=-1.5-n,u=a-1.64;t.position.set(0,1.64,n),J(e,c,[0,1.58,n],[0,a,-1.5],.018);let d=Ng(t,22,36,(e,t)=>[0,u*t+s*e*(1-t),l*t+o*e*(1-t),e,t,.94-.25*e+.055*Cg(5*e)],v(!1)),f=o>4?J(t,i,[0,0,0],[0,u,l],.085):null;f&&Mg(t,r,0,.08,0,.15,.16);let p=Bf(d,o,!1,!0),m=d.geometry.attributes.position,h=J(e,0xe1d6ba,[0,0,0],[0,1,0],.016),g=b(),_=new U(0,u,l).normalize(),y=new U;return(e,n,r,i,a)=>{d.visible=h.visible=i>.03;let c=Math.tanh(e*7);for(let a=0;a<m.count;a++){let f=d.geometry.attributes.uv.getX(a),p=d.geometry.attributes.uv.getY(a),h=o*.119*c*q(wg*f)*(1-.8*r)+r*.09*q(f*16+n*16)*f;y.set(h,s*f,o*f).multiplyScalar((1-p)*i).applyAxisAngle(_,e),y.y+=u*p,y.z+=l*p,m.setXYZ(a,y.x,y.y,y.z),a===22&&g.copy(y).add(t.position)}f&&(f.visible=i<.99,f.scale.x=f.scale.z=Math.sqrt(1-i)),p(n,e,r,...a,i),m.needsUpdate=!0,x(h,g,new U(1.48*c,1.4,o>4?1.98:-.55))}}let b=()=>new U;function x(e,t,n){let r=n.clone().sub(t);e.position.copy(t).lerp(n,.5),e.scale.y=r.length(),e.quaternion.setFromUnitVectors(new U(0,1,0),r.normalize())}let S=new Ir;e.add(S);let C=y(n,-6.99,16.37,5.76,1.12),w=y(S,-4.98,12.1,3.16,.5),T=J(e,i,[0,1,2],[0,2,2],.022),E=Bf(t.children[1],5.73,!0),D=_v(t.children[1],5.73,.08,.1,.18,3,!0);function O(e,n,r,i,a,o,s,c=0,l=1){g.rotation.y=-a;let[u,d,f]=n;h.rotation.z=-i*wg*1.28,t.rotation.y=u+.012*r[0]*q(16*e),t.children[1].scale.x=-Math.tanh(u*9)*(1-r[0]*.82),Kf(t.children[1],o[0],c,.1,.08),E(e,u,r[0],...s[0]),D(c,o[0]),C(d,e,r[1],o[1]*l,s[1]),w(f,e,r[2],o[2],s[2]),_.scale.x=-Math.sign(u)||1,x(T,new U(q(u)*4.7,2.85,Cg(u)*4.7-1.5),new U(0,1.25,2.62))}return{boat:e,rig:O,wheel:h}}var jy={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`},My=([e,t,n])=>{let r=document.createElementNS(`http://www.w3.org/2000/svg`,e);return Object.keys(t).forEach(e=>{r.setAttribute(e,String(t[e]))}),n?.length&&n.forEach(e=>{let t=My(e);r.appendChild(t)}),r},Ny=(e,t={})=>My([`svg`,{...jy,...t},e]),Py=(...e)=>{let t=new Set;for(let n of e)if(typeof n==`string`)for(let e of n.split(/\s+/))e&&t.add(e);return[...t].join(` `)},Fy=e=>{if(typeof e!=`object`||!e)return!1;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith(`aria-`)||t===`role`||t===`title`)&&e[t]!=null)return!0;return!1},Iy=e=>{let t=``,n=!1;for(let r of e)r===`-`||r===`_`||r<=` `?n=t.length>0:(t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1);return t},Ly=e=>{let t=Iy(e);return t.charAt(0).toUpperCase()+t.slice(1)},Ry=e=>Array.from(e.attributes).reduce((e,t)=>(e[t.name]=t.value,e),{}),zy=e=>typeof e==`string`?e.split(` `).filter(Boolean):!e||!e.class?[]:e.class&&typeof e.class==`string`?e.class.split(` `).filter(Boolean):e.class&&Array.isArray(e.class)?e.class.filter(Boolean):[],By=(e,{nameAttr:t,icons:n,attrs:r})=>{let i=e.getAttribute(t);if(i==null)return;let a=n[Ly(i)];if(!a)return console.warn(`${e.outerHTML} icon name was not found in the provided icons object.`);let o=Ry(e),s=Fy(o)?{}:{"aria-hidden":`true`},c={...jy,"data-lucide":i,...s,...r,...o},l=zy(o),u=zy(r),d=Py(`lucide`,`lucide-${i}`,...l,...u);d&&Object.assign(c,{class:d});let f=Ny(a,c);return e.parentNode?.replaceChild(f,e)},Vy=[[`path`,{d:`M10 10h4`}],[`path`,{d:`M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3`}],[`path`,{d:`M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z`}],[`path`,{d:`M22 16H2`}],[`path`,{d:`M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z`}],[`path`,{d:`M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3`}]],Hy=[[`path`,{d:`M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z`}],[`circle`,{cx:`12`,cy:`13`,r:`3`}]],Uy=[[`path`,{d:`m6 9 6 6 6-6`}]],Wy=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`M12 6v6l4 2`}]],Gy=[[`path`,{d:`M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05`}],[`path`,{d:`M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97`}]],Ky=[[`path`,{d:`M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618z`}],[`path`,{d:`M12 12v.01`}]],qy=[[`path`,{d:`m12 14 4-4`}],[`path`,{d:`M3.34 19a10 10 0 1 1 17.32 0`}]],Jy=[[`path`,{d:`M15 3h6v6`}],[`path`,{d:`m21 3-7 7`}],[`path`,{d:`m3 21 7-7`}],[`path`,{d:`M9 21H3v-6`}]],Yy=[[`rect`,{x:`14`,y:`3`,width:`5`,height:`18`,rx:`1`}],[`rect`,{x:`5`,y:`3`,width:`5`,height:`18`,rx:`1`}]],Xy=[[`path`,{d:`M19.07 4.93A10 10 0 0 0 6.99 3.34`}],[`path`,{d:`M4 6h.01`}],[`path`,{d:`M2.29 9.62a10 10 0 1 0 19.02-1.27`}],[`path`,{d:`M16.24 7.76a6 6 0 1 0-8.01 8.91`}],[`path`,{d:`M12 18h.01`}],[`path`,{d:`M17.99 11.66a6 6 0 0 1-2.22 5.01`}],[`circle`,{cx:`12`,cy:`12`,r:`2`}],[`path`,{d:`m13.41 10.59 5.66-5.66`}]],Zy=[[`path`,{d:`M10 2v15`}],[`path`,{d:`M7 22a4 4 0 0 1-4-4 1 1 0 0 1 1-1h16a1 1 0 0 1 1 1 4 4 0 0 1-4 4z`}],[`path`,{d:`M9.159 2.46a1 1 0 0 1 1.521-.193l9.977 8.98A1 1 0 0 1 20 13H4a1 1 0 0 1-.824-1.567z`}]],Qy=[[`path`,{d:`M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915`}],[`circle`,{cx:`12`,cy:`12`,r:`3`}]],$y=[[`path`,{d:`M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0`}]],e2=[[`path`,{d:`M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z`}],[`path`,{d:`M16 9a5 5 0 0 1 0 6`}],[`path`,{d:`M19.364 18.364a9 9 0 0 0 0-12.728`}]],t2=[[`path`,{d:`M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z`}],[`path`,{d:`m16.5 14.5 5-5`}],[`path`,{d:`m16.5 9.5 5 5`}]],n2=[[`path`,{d:`M2 12q2.5 2 5 0t5 0 5 0 5 0`}],[`path`,{d:`M2 19q2.5 2 5 0t5 0 5 0 5 0`}],[`path`,{d:`M2 5q2.5 2 5 0t5 0 5 0 5 0`}]],r2=[[`path`,{d:`M12.8 19.6A2 2 0 1 0 14 16H2`}],[`path`,{d:`M17.5 8a2.5 2.5 0 1 1 2 4H2`}],[`path`,{d:`M9.8 4.4A2 2 0 1 1 11 8H2`}]],i2=[[`path`,{d:`M18 6 6 18`}],[`path`,{d:`m6 6 12 12`}]],a2=({icons:e={},nameAttr:t=`data-lucide`,attrs:n={},root:r=document,inTemplates:i}={})=>{if(!Object.values(e).length)throw Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(r===void 0)throw Error("`createIcons()` only works in a browser environment.");if(Array.from(r.querySelectorAll(`[${t}]`)).forEach(r=>By(r,{nameAttr:t,icons:e,attrs:n})),i&&Array.from(r.querySelectorAll(`template`)).forEach(r=>a2({icons:e,nameAttr:t,attrs:n,root:r.content,inTemplates:i})),t===`data-lucide`){let t=r.querySelectorAll(`[icon-name]`);t.length>0&&(console.warn(`[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide`),Array.from(t).forEach(t=>By(t,{nameAttr:`icon-name`,icons:e,attrs:n})))}},o2=[[-980,-745,1870,391,0,1.14],[2160,-380,1800,485,19,2.75],[-2e3,-390,1510,310,-7,0],[-1277,-697,950,322,67,0],[2637,-328,1084,291,24,0],[564,-6778,577,297,136,0],[-6892,11512,768,215,70,0],[-7289,13129,658,233,15,0],[-3840,12664,620,193,123,0],[-8156,9135,1109,258,156,0],[-15344,6910,918,201,122,0],[-16862,6790,1170,280,93,0],[-14049,6919,1031,182,62,0],[-13919,11539,652,261,142,0],[12136,18854,880,200,16,0],[12439,18863,538,298,111,0],[11974,19821,624,259,161,0],[11973,22844,1007,349,21,0],[-4147,15990,571,245,19,0],[-2579,16518,637,348,46,0],[-4861,13731,1199,243,25,0],[-5300,13705,1134,216,165,0],[-4923,28968,972,316,118,0],[-4341,29875,557,310,129,0],[-5038,30707,1105,339,39,0],[-5566,33246,850,240,47,0],[22979,-1054,1091,348,29,0],[23493,-1274,1100,260,138,0],[20568,-1171,1244,213,6,0],[20351,-258,645,308,152,0],[6444,38278,1684,1010,76,1.482],[17743,17898,2447,641,70,1.683],[27816,7779,1712,520,22,1.044],[18541,14095,3289,823,91,1.875],[18780,11854,1358,893,40,2.071],[18258,13052,2454,490,136,2.623],[-23499,12012,2612,887,151,3.662],[20131,25503,4606,452,0,4.411],[-25988,15389,2057,645,167,4.857],[5757,35167,1833,459,140,.874],[2779,38998,2506,689,34,5.091],[5342,9035,1941,499,125,.428],[2686,3e3,4609,677,128,4.47],[9798,31445,3135,318,67,3.667],[23395,10786,1570,390,153,2.268],[25583,16535,1469,616,104,4.482],[7002,37234,2938,340,76,3.172]],s2={port:{colour:`red`,from:-112.5,to:0},starboard:{colour:`green`,from:0,to:112.5},stern:{colour:`white`,from:112.5,to:247.5},masthead:{colour:`white`,from:-112.5,to:112.5},anchor:{colour:`white`,from:-180,to:180}};function c2(e){return e===`sail`?[`port`,`starboard`,`stern`]:e===`power`?[`port`,`starboard`,`stern`,`masthead`]:e===`anchor`?[`anchor`]:[]}var l2=e=>(e%360+360)%360;function u2(e,t){let{from:n,to:r}=s2[e];return r-n>=360||l2(t-n)<=r-n}var d2=(e,t=10)=>e<.22||t<1;function f2(e,t,n,r,i){return l2(Math.atan2(r-e,t-i)*180/Math.PI-n+180)-180}var p2=Pg(64,64,e=>{let t=e.createRadialGradient(32,32,1,32,32,31);t.addColorStop(0,`#fff`),t.addColorStop(.22,`#ffffffcc`),t.addColorStop(1,`#fff0`),e.fillStyle=t,e.fillRect(0,0,64,64)}),m2=Object.fromEntries(Object.entries({red:0xff2a1e,green:2490250,white:0xfff3d6}).map(([e,t])=>[e,new Xi({map:p2,color:t,blending:2,depthWrite:!1,transparent:!0,fog:!1})]));function h2(e,t,n){let r={port:[-.11*t,.13*t,-.36*t],starboard:[.11*t,.13*t,-.36*t],stern:[0,.14*t,.48*t],masthead:[0,n*.72,-.05*t],anchor:[0,n,0]},i={};for(let t in s2){let n=new ua(m2[s2[t].colour]);n.position.set(...r[t]),n.visible=!1,n.userData.lamp=t,e.add(n),i[t]=n}return e.userData.lamps=i,i}function g2(e,t,n,r,i){let a=e.userData.lamps;if(!a)return[];let o=t?c2(n):[],s=f2(e.position.x,e.position.z,r,i.x,i.z),c=Math.hypot(i.x-e.position.x,i.y-e.position.y,i.z-e.position.z),l=e.scale.x||1,u=[];for(let e in a){let t=a[e];t.visible=o.includes(e)&&u2(e,s),t.visible&&(u.push(e),t.scale.setScalar(Math.max(.55,c*.012)/l))}return u}var{hypot:_2,sin:v2,cos:y2}=Math;function b2([e,t,n,r,i,a],o){let s=[],c=y2(i*Eg),l=v2(i*Eg),u=0;for(let i=0;i<=512;i++){let o=y2(a+i*Math.PI/256)*n,d=v2(a+i*Math.PI/256)*r,f=e+c*o-l*d,p=t+l*o+c*d;i&&(u+=_2(f-s[i-1].x,p-s[i-1].z)),s.push({x:f,z:p,length:u})}let d=!!K||o%3!=1,f=K?2.4+o*.6:(d?4:10)+o*17%32/10;return e=>{let t=e*f*.514444%u,n=1;for(;s[n].length<t;)n++;let r=s[n-1],i=s[n],a=(t-r.length)/(i.length-r.length);return{id:`S`+(o+1),sail:d,name:(d?`Sailboat `:`Motorboat `)+(o+1),x:r.x*(1-a)+i.x*a,z:r.z*(1-a)+i.z*a,course:$m(Math.atan2(i.x-r.x,r.z-i.z)/Eg),speed:f}}}var x2=(kp.routes||o2).map(b2),S2=[];function C2(e){let t=new Ir;if(Ng(t,24,8,(e,t)=>[1.63*Math.sin(e*2.65)**.73*y2(Math.PI*t),1.05-.99*v2(Math.PI*t),e*11-5.5],1849430),jg(t,0xeee7dd,0,1.11,.48,2.5,.35,8.4),jg(t,0xffffff,0,1.65,0,2,.8,4.4),S2.push(jg(t,2175810,0,1.76,0,2.1,.29,4.45).material),e){Mg(t,5592405,0,9,0,.08,17);for(let e of[-1,1])Ng(t,9,3,(t,n)=>[-v2(t*Math.PI)*(1-n),2.4+14*n,(1-n)*(6*t+.2)*e],0xfff6e2)}else Mg(t,0xeeeedd,0,3,0,.06,2),jg(t,1520987,0,2.15,0,2.3,.18,4.6);return t}var w2=[C2(!1),C2(!0)],T2=new Map;function E2(){for(let e of T2.values())Dg.remove(e);T2.clear()}function D2(e,t,n,r,i=!1,a=null){for(let e of S2)e.emissive.setHex(i?0xffb766:0);let o=new Set;for(let s of e){if(_2(s.x-t,s.z-n)>6500)continue;o.add(s.id);let e=T2.get(s.id);e||(e=w2[+s.sail].clone(),K&&s.id.startsWith(`S`)?e.scale.setScalar(.4):s.length&&e.scale.setScalar(Math.min(9,Math.max(.55,s.length/11))),h2(e,11,s.sail?17:4),Dg.add(e),T2.set(s.id,e)),e.position.set(s.x,.09*v2(r*1.5+s.x),s.z),e.rotation.set(.022*v2(r+s.z),-(s.course||0)*Eg,s.sail?.112:.02,`YXZ`),e.userData.lit=a?g2(e,i,s.course==null?`unknown`:s.sail?`sail`:`power`,s.course||0,a):[]}for(let[e,t]of T2)o.has(e)||(Dg.remove(t),T2.delete(e))}var O2=`https://services8.arcgis.com/eQokUDmReWyB8og0/ArcGIS/rest/services/Current_Ship_Position/FeatureServer/1/query?`,k2=Op===`portage`?[-88.642,47.097,-88.507,47.151]:K?[Hp-.011,Vp-.008,Hp+.011,Vp+.008]:[-91.8,46.2,-89.6,47.7],A2=new URLSearchParams({f:`json`,where:`1=1`,geometry:k2.join(`,`),geometryType:`esriGeometryEnvelope`,spatialRel:`esriSpatialRelIntersects`,inSR:4326,returnGeometry:`false`,outFields:`AIS_MMSI,AIS_TIMESTAMP,AIS_LATITUDE,AIS_LONGITUDE,AIS_COURSE,AIS_SPEED,AIS_NAME,AIS_TYPE,AIS_A,AIS_B`});function j2(e){let t=Array.isArray(e);if(t?e[0]?.ERROR:!Array.isArray(e.features))throw Error(`Invalid AIS response`);let n=new Map;for(let r of t?e[1]:e.features){let e=t?r:r.attributes,i=e.LATITUDE??e.AIS_LATITUDE,a=e.LONGITUDE??e.AIS_LONGITUDE,o=String(e.MMSI??e.AIS_MMSI??``),s=e.TIME??e.AIS_TIMESTAMP;if(typeof s==`string`?s=Date.parse(s.replace(` `,`T`).replace(/Z?$/,`Z`)):s<1e11&&(s*=1e3),!o||!Number.isFinite(s)||s>Date.now()+6e4||s<Date.now()-9e5||s<=n.get(o)?.timestamp||!(i>k2[1]&&i<k2[3]&&a>k2[0]&&a<k2[2]))continue;let[c,l]=nh(i,a),u=t?e.COG:e.AIS_COURSE,d=t?e.SOG:e.AIS_SPEED,f=Number.isFinite(u)&&u<360?u:null,p=Number.isFinite(d)&&d<102?d:null;n.set(o,{id:o,x:c,z:l,timestamp:s,course:f,speed:p,name:(e.NAME||e.AIS_NAME||o).slice(0,32),sail:+(e.TYPE??e.AIS_TYPE)==36,length:t?e.A+e.B:e.AIS_A+e.AIS_B})}return[...n.values()]}var M2=class{constructor(){this.set(`sim`)}set(e,t){this.cancel?.abort(),E2(),this.items=[],this.live=[],this.next=0,this.mode=e,this.url=t,this.message=e===`sim`?`Simulated vessels`:`Checking AIS…`}async poll(){let e=this.cancel=new AbortController;this.next=Date.now()+65e3;try{let t=O2+A2;if(this.mode===`hub`&&(t=new URL(this.url),t.protocol!==`https:`))throw Error(`HTTPS required`);let n=await fetch(t,{signal:AbortSignal.any([e.signal,AbortSignal.timeout(13e3)]),cache:`no-store`,credentials:`omit`,referrerPolicy:`no-referrer`});if(!n.ok)throw Error(`Unavailable`);let r=j2(await n.json());if(e.signal.aborted)return;this.live=r,this.message=`AIS`}catch{e.signal.aborted||(this.live=[],this.message=`AIS unavailable`)}}update(e,t=[]){return this.mode===`sim`?this.items=x2.map(t=>t(e)).concat(t):(Date.now()>=this.next&&this.poll(),this.items=this.live.filter(e=>Date.now()-e.timestamp<9e5)),this.items}},N2=e=>document.getElementById(e),{sin:P2,cos:F2,hypot:I2,atan2:L2,PI:R2}=Math,z2=R2/180,B2=N2(`scopeMap`),X=B2.getContext(`2d`),V2=document.createElement(`canvas`);V2.width=V2.height=210;var H2=V2.getContext(`2d`),U2=[`3c83f1`,`4fdae8`,`2cbe67`,`9dd741`,`ffd434`,`ff982d`,`ef403f`,`d350d9`].map(e=>e.match(/../g).map(e=>parseInt(e,16))),W2=Hp-1,G2=Hp+1,K2=Vp+.8,q2=Vp-.8;K&&(N2(`range`).prepend(new Option(`0.5 NM`),new Option(`0.25 NM`)),N2(`range`).value=`0.5 NM`);var J2=K?.5:6,Y2=0,X2=!0,Z2=!0,Q2=[],$2,e4=-1e6,t4=null,n4,r4=0,i4=0,a4=!1;function o4(e,t,n){let r=e.frame(Y2*60),i=H2.createImageData(210,210),a=J2*1852/105;for(let e=0;e<210;e++)for(let o=0;o<210;o++){let s=r(t+a*(o-104.5),n+a*(e-104.5));if(s<10)continue;let c=Math.min(7,Math.floor((s-10)/5.75)),l=4*(o+e*210);i.data.set(U2[c],l),i.data[l+3]=Math.min(235,68+s*4)}H2.putImageData(i,0,0),t4=e,e4=e.time}async function s4(){if(!(a4||Date.now()<i4)){a4=!0;try{let e=`https://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0q.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=nexrad-n0q&STYLES=&SRS=EPSG:4326&BBOX=`+[W2,q2,G2,K2].join(`,`)+`&WIDTH=800&HEIGHT=800&FORMAT=image/png&TRANSPARENT=TRUE`,t=await fetch(e,{signal:AbortSignal.timeout(14e3)});if(!t.ok)throw Error();let n=await createImageBitmap(await t.blob());n4?.close(),n4=n,r4=Date.now(),i4=Date.now()+3e5}catch{n4=null,i4=Date.now()+6e4}finally{a4=!1}}}function c4(e=N2(`scope`).hidden){document.body.classList.contains(`visualFix`)&&(e=!1),N2(`scope`).hidden=!e,N2(`wxToggle`).setAttribute(`aria-expanded`,String(e)),e4=-1e6}N2(`wxToggle`).onclick=()=>c4(),N2(`hideRadar`).onclick=()=>c4(!1),N2(`range`).onchange=()=>{J2=parseFloat(N2(`range`).value),e4=-1e6,N2(`range`).blur()},N2(`rainLayer`).onclick=()=>{N2(`rainLayer`).setAttribute(`aria-pressed`,X2=!X2)},N2(`shipLayer`).onclick=()=>{N2(`shipLayer`).setAttribute(`aria-pressed`,Z2=!Z2),$2=null};for(let e of document.querySelectorAll(`[data-min]`))e.onclick=()=>{Y2=+e.dataset.min,e4=-1e6;for(let t of document.querySelectorAll(`[data-min]`))t.setAttribute(`aria-pressed`,e===t)};B2.onclick=e=>{let t=B2.getBoundingClientRect(),n=(e.clientX-t.left)*620/t.width-310,r=(e.clientY-t.top)*570/t.height-285,i=40;$2=null;for(let e of Q2){let t=I2(e.u-n,e.v-r);t<i&&(i=t,$2=e.id)}};function l4(){$2=null,Q2=[],X.clearRect(0,0,620,570),N2(`details`).textContent=``}function u4(e,t,n,r,i,a,o){if(N2(`scope`).hidden)return;let s=265/(J2*1852),c=N2(`scenario`).value===`live`;N2(`credit`).hidden=!c,N2(`legend`).hidden=c||!X2,N2(`forecast`).hidden=c||!X2,X.resetTransform(),X.clearRect(0,0,620,570),X.translate(310,285),X.save(),X.beginPath(),X.arc(0,0,265,0,R2*2),X.clip(),X.fillStyle=Zp?`#3d5552`:`#0b2432`,X.fillRect(-265,-265,530,530),X.save(),X.scale(s,s),X.translate(-n,-r),Zp&&(X.fillStyle=`#0b2432`,X.fill(Zp)),X.fillStyle=`#3d5552`;for(let e of Qp)X.fill(e.outline);if(X2&&c&&(s4(),n4&&Date.now()-r4<6e5)){let[e,t]=nh(K2,W2),[n,r]=nh(q2,G2);X.globalAlpha=.85,X.drawImage(n4,e,t,n-e,r-t),X.globalAlpha=1}X.restore(),X2&&!c&&((t4!==e||e.time-e4>1.75)&&o4(e,n,r),X.drawImage(V2,-265,-265,530,530)),X.save(),X.scale(s,s),X.translate(-n,-r),X.lineWidth=1.8/s,X.strokeStyle=`#a7d3be`;for(let e of Wp)X.stroke(e.outline);X.restore();let l=a*.87%(2*R2),u=X.createConicGradient(l,0,0);u.addColorStop(0,`#62efa400`),u.addColorStop(.87,`#62efa400`),u.addColorStop(1,`#62efa432`),X.fillStyle=u,X.fillRect(-265,-265,530,530);function d(e,t,n,r,i,a=1.5){X.strokeStyle=i,X.lineWidth=a,X.beginPath(),X.moveTo(e,t),X.lineTo(n,r),X.stroke()}d(0,0,265*F2(l),265*P2(l),`#9aefcc6b`);for(let e=0;e<8;e++)d(0,0,265*F2(e*R2/4),265*P2(e*R2/4),`#d0ffef40`);for(let e of[265/3,530/3,264])X.beginPath(),X.arc(0,0,e,0,2*R2),X.strokeStyle=`#bcf3f691`,X.stroke();X.textAlign=`center`,X.font=`bold 20px sans-serif`,X.fillStyle=`#ecffff`;for(let[e,t]of[`N`,`E`,`S`,`W`].entries())X.fillText(t,245*P2(e*R2/2),7-245*F2(e*R2/2));if(X.setLineDash([10,8]),d(0,0,266*P2(i*z2),-266*F2(i*z2),`#ffd192`,3),X.setLineDash([]),Q2=[],Z2)for(let e of t.items){let i=(e.x-n)*s,a=(e.z-r)*s;if(I2(i,a)>264)continue;Q2.push({...e,u:i,v:a});let o=e.id===$2;e.course!==null&&e.speed>0&&d(i,a,i+P2(e.course*z2)*29,a-F2(e.course*z2)*29,`white`,3),X.beginPath(),X.arc(i,a,o?12:8,0,2*R2),X.fillStyle=o?`#fff498`:`#fff`,X.fill(),X.strokeStyle=`#092238`,X.lineWidth=3,X.stroke(),o&&(X.beginPath(),X.arc(i,a,23,0,2*R2),X.strokeStyle=`#ffdd75`,X.stroke()),e.id===t.threat?.id&&(X.beginPath(),X.setLineDash([9,6]),X.arc(i,a,31,0,2*R2),X.strokeStyle=`#ff9d4d`,X.lineWidth=4,X.stroke(),X.setLineDash([]))}X.rotate(i*z2),X.beginPath(),X.moveTo(0,-17),X.lineTo(-10,12),X.lineTo(0,7),X.lineTo(10,12),X.closePath(),X.fillStyle=`#ff8e3a`,X.fill(),X.strokeStyle=`white`,X.lineWidth=2.5,X.stroke(),X.restore(),X.font=`500 20px Inter Variable`,X.textAlign=`left`,X.fillStyle=`#dafaf7`,X2&&X.fillText(c?`IEM`:Y2?`+`+Y2+`m`:`WX SIM`,-291,-248),X.fillText(J2+` NM`,211,263);let f=Q2.find(e=>e.id===$2),p=f?.timestamp?` · `+Math.floor((Date.now()-f.timestamp)/6e4)+`m old`:``;N2(`details`).textContent=f?f.name+` · `+Y.range(I2(f.u,f.v)/s)+` · BRG `+eh(L2(f.u,-f.v)/z2)+` · COG `+(f.course==null?`—`:eh(f.course))+` · `+(f.speed==null?`—`:Y.speed(f.speed))+` `+Y.speedUnit+p:Z2?t.threat?`Close approach · `+t.threat.text:Q2.length?`Tap a white vessel for range and bearing.`:`No vessels in range`:`Vessel overlay off`,N2(`trafficCount`).textContent=Z2?Q2.length+` in range`:`Hidden`,N2(`wxInfo`).textContent=eh(e.local?.direction??e.direction)+` local wind · Gust `+Y.speed(e.gust*(e.wind&&e.local?e.local.wind/e.wind:1),0)+` `+Y.speedUnit+` · Vis `+Y.range(e.visibility*1852,1)+` · `+(e.mm/25.4).toFixed(2)+` in/h`,N2(`wxSource`).textContent=c?o+(X2?` · `+(n4&&Date.now()-r4<6e5?`IEM NEXRAD fetched `+new Date(r4).toISOString().slice(11,16)+` UTC`:a4?`Loading NEXRAD…`:`Radar unavailable`):``):`Simulated weather · `+(Y2&&X2?`Rain forecast only. Vessels show current positions.`:`North up · Rings `+(J2/3).toFixed(J2<=1?2:0)+` NM`),N2(`shipSource`).textContent=t.mode===`sim`?`Simulated traffic`:(t.mode===`public`?`SubTel Forum · limited fleet. `:`AISHub · `)+(t.message===`AIS`?t.items.length?`Reports under 15 minutes old`:`No recent reports in area`:t.message)+`. No simulated vessels.`}var Z=e=>document.getElementById(e);Z(`scene`).getContext(`webgl2`,{antialias:!0,powerPreference:`high-performance`})||(Z(`loading`).textContent=`To sail, open in a browser with WebGL 2 and hardware acceleration enabled.`);var d4=new Df({canvas:Z(`scene`),antialias:!0,powerPreference:`high-performance`}),f4=1.6;function p4(){Og.aspect=innerWidth/innerHeight,Og.fov=g6?60/_6:m3?Og.aspect<.7?78:66:b4===4?Og.aspect<.7?86:68:b4===1?Og.aspect<.7?75:68:Og.aspect<.9?61:49,Og.updateProjectionMatrix(),d4.setPixelRatio(Math.min(f4,devicePixelRatio)),d4.setSize(innerWidth,innerHeight)}window.onresize=p4;var m4=(e,t,n)=>Math.max(t,Math.min(n,e)),h4=e=>(e%360+360)%360,Q,$,g4,_4,v4,y4,b4,x4,S4,C4,w4,T4,E4,D4,O4,k4=Op===`harriet`,A4=k4&&Tp.get(`view`)===`skyline`,j4=`off`,M4=``,N4=Rp===`sunfish`||Rp===`sloop`,P4=0,F4=0,I4=Op===`apostles`&&Rp===`cutter`&&[`upwind`,`downwind`].includes(Tp.get(`dock`))?Tp.get(`dock`):null,L4=``,R4;Z(`below`).hidden=Rp!==`cutter`,Z(`below`).onclick=()=>{B4.close(),b4===4?P8():(R4??=U_(Dg),b4=4,x4=0,S4=-.18,document.body.classList.remove(`cockpit`),p4())};var z4={},B4=Z(`panel`),V4=0,H4=null,U4=+!!A4,W4=[38,27,22],G4=[0,0,0],K4=[0,0,0],q4=[`ws`,`rf`,`tg`],J4=[`cutter`,`sloop`].includes(Rp)?z_(Dy,Bp):null,Y4=Ff(),X4;Z(`kiteRig`).hidden=!J4;function Z4(e){Y4=Ff(e),X4=null,Z(`kiteUp`).checked=Y4.up,Z(`kiteTrim`).value=Y4.trim,Z(`kiteAngle`).textContent=Y4.trim+`°`}Z(`kiteUp`).onchange=()=>{Y4.up=Z(`kiteUp`).checked,Fb(!0)},Z(`kiteTrim`).oninput=()=>{Y4.trim=+Z(`kiteTrim`).value,Z(`kiteAngle`).textContent=Y4.trim+`°`,Fb(!0)};var Q4=[0,0,0],$4=[38,27,22],e3=[!0,!0,!0],t3=[1,1,1],n3=0,r3=1,i3=0,a3=R1(Rp,zp.name,e3,()=>I8(`sailPlan`),()=>B4.close(),()=>{H8=-1/0,Fb(!0)}),o3=j1({vessel:zp,small:Bp,lakeId:Op,lights:Kp}),s3=o0(),c3,l3=E0(),u3=O0(np()),d3=I0(),f3=K?null:w,p3=Lp?.docks||f3?.docks||null,m3=null,h3={a:0,d:0,w:0,s:0},g3=Op===`portage`?s1(!Bp):null,_3=g3?l1(Dg,K):null,v3=g3?g3.banks:f3?.hazards||p3,y3=Bp?5:12,b3=(e,t)=>!R0(v3,y3,e,t),x3=[[0,`In`],[.5,`Hiked`],[1,`Trapeze`]],S3=1,C3=m4(+Tp.get(`warp`)||1,1,20),w3=Tp.get(`ashore`)===`1`,T3=mv.balanced,E3=`balanced`,D3=0,O3=gv(),k3=matchMedia(`(prefers-reduced-motion: reduce)`),A3=tv(),j3=!1,M3=0,N3=m0(K?25:185,K?90:300),P3=Up,F3=0,I3=[[-1,`Full astern`],[-.5,`Slow astern`],[0,`Neutral`],[1/3,`Slow ahead`],[2/3,`Half ahead`],[1,`Full ahead`]],L3=2,R3=!1,z3=L3,B3=[87,76,67],V3=new M2,H3=zp.drive.length,U3=e=>e.model?e.name+` · `+e.model:e.name;if(document.title=kp.name+` · `+zp.name+` · Sailing Sim`,Z(`lakeTitle`).textContent=kp.name,Z(`vesselTitle`).textContent=zp.name,Z(`pauseName`).textContent=kp.name+` · `+zp.name,Z(`boatName`).textContent=U3(zp),K&&(Z(`chartNote`).textContent=kp.note,Z(`sounder`).title=kp.note,Lp||g3)){let e=document.createElement(`a`);e.textContent=`Map sources`,e.href=`https://github.com/nurkkala/sailing-sim/blob/main/CHARTS.md#`+(g3?`portage-lake`:k4?`lake-harriet-shore`:`dowling-lake-shore`),e.target=`_blank`,e.rel=`noopener`,e.style.color=`#9ee9f8`,Z(`chartNote`).append(` `,e,`.`)}if(Bp){Z(`steerHelp`).textContent=`Drag the tiller on the boat or on the round dial. Push left to turn the bow right. Release to center. Steering reverses when backing up.`,Z(`dial`).title=`Drag tiller opposite the desired turn`,Z(`dial`).setAttribute(`aria-label`,Z(`dial`).title),Z(`stay`).closest(`.control`).hidden=!0,Z(`jib`).closest(`.control`).hidden=H3<2;for(let e of document.querySelectorAll(`[data-sail]`))e.hidden=+e.dataset.sail>=H3}for(let[e,t]of Object.entries(Cp))Z(`water`).add(new Option(t.name+` · `+t.region,e));for(let[e,t]of Object.entries(wp))Z(`vessel`).add(new Option(U3(t),e));h(Cp);var W3=!1;function G3(){Z(`launch`).disabled=!!I4||Z(`water`).selectedOptions[0]?.disabled||!1,Z(`boatInfo`).textContent=wp[Z(`vessel`).value].description}Z(`water`).onchange=()=>{W3||(Z(`vessel`).value=Cp[Z(`water`).value].defaultBoat),G3()},Z(`vessel`).onchange=()=>{W3=!0,G3()};for(let e of document.querySelectorAll(`[data-approach]`))e.onclick=()=>{let t=new URL(location.href);t.search=new URLSearchParams({lake:`apostles`,boat:`cutter`,weather:`clear`,dock:e.dataset.approach,backLake:Op,backBoat:Rp}),location.assign(t)};Z(`dockRetry`).onclick=()=>location.reload(),Z(`dockExit`).onclick=()=>{let e=new URL(location.href);e.search=new URLSearchParams({lake:Tp.get(`backLake`)||Op,boat:Tp.get(`backBoat`)||Rp}),location.assign(e)},I4&&(document.body.classList.add(`docking`),Z(`dockScore`).hidden=!1,Z(`launch`).disabled=!0,Z(`moveBoat`).disabled=Z(`go`).disabled=!0),Z(`launch`).onclick=()=>{let e=new URL(location.href);e.search=new URLSearchParams({lake:Z(`water`).value,boat:Z(`vessel`).value}),Z(`scenario`).value!==`showers`&&e.searchParams.set(`weather`,Z(`scenario`).value),V3.mode!==`sim`&&e.searchParams.set(`traffic`,V3.mode);let t=Z(`water`).value,n=Z(`vessel`).value,r=t===Op&&n===Rp;if(r&&!db){if(!ob())return}else{let e=hp(t,n);if(e&&!ab(E0(e.totals),t,n,e.weather||`Weather unknown`))return}pp(t,n),Nb=r,e.href===location.href?location.reload():location.assign(e.href)},Z(`direction`).value=qp[U4][4],Z(`strength`).value=kp.wind;var K3=Z1(Xp,Lp?.trees,Lp?.terrain.verts),q3=n0(K3),J3=!0,Y3=!0,X3=null,Z3=0;Z(`reduced`).checked=matchMedia(`(pointer: coarse), (prefers-reduced-motion: reduce)`).matches;var Q3,$3,e6,t6=0,n6=``,r6=0,i6=!1,a6,o6=!1,s6=null,c6=null,l6=new Ir,u6=new _a({color:0xff5614}),d6=new ka(new Us(.42,18,12),u6),f6=new ka(new xo(.035,.035,1.6),new _a({color:0xffffff}));f6.position.y=.8;var p6=new ka(new bo(.56,.32,.06),u6);p6.position.set(.26,1.45,0),l6.add(d6,f6,p6),l6.name=`Recovery buoy`,l6.visible=!1,Dg.add(l6);function m6(e){c6=e,l6.visible=!!c6&&!c6.done,Z(`buoyReport`).hidden=Z(`endBuoy`).hidden=!c6,Z(`dropBuoy`).textContent=c6?`Retry pickup · Drop another buoy`:`Drop recovery buoy`}Z(`dropBuoy`).onclick=()=>{let e=S(Q,$,g4);m8(e.x,e.z)?(m6(e),l8(e.x,e.z,1)):Z(`dropBuoy`).textContent=`Need 14 m of open water astern · Retry`},Z(`endBuoy`).onclick=()=>m6(null);function h6(){let e=Math.floor(c6.elapsed/60)+`:`+String(Math.floor(c6.elapsed%60)).padStart(2,`0`);return(c6.done?`Recovered`:c6.range<=5?`Slow down`:`Buoy `+Y.distance(c6.range))+` · `+e+` · Closest `+c6.closest.toFixed(1)+` m`}var g6=!1,_6=7,v6=0,y6=0,b6=null,x6=0,S6=0,C6=0,w6=g3?6:K?4:8,T6=!1,E6=null,D6=-1,O6=-1,k6=!1,A6=null,j6=lv(ip()),M6=null,N6=kf(Dg,(e,t)=>m8(e,t)&&_m(e,t)>zp.draft,()=>({x:Q,z:$,time:t6}),()=>D8(!0),()=>B4.close(),()=>n0(K3)),P6=null,F6=[],I6=[],L6,R6=!1,z6=0,B6=null,V6=null,H6=av(),U6,W6=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,minute:`2-digit`,hour12:!0,timeZone:Op===`portage`?`America/Detroit`:`America/Chicago`});function G6(e){return W6.format(e)}function K6(){let e=Date.parse((Z(`dateTime`).value||`2026-07-18T15:00`)+`Z`),t=new Intl.DateTimeFormat(`en-US`,{timeZone:Op===`portage`?`America/Detroit`:`America/Chicago`,hourCycle:`h23`,hour:`2-digit`});return e+(new Date(e+18e6).getUTCHours()-Number(t.format(e+18e6))+24)%24*36e5}function q6(){return Z(`clockMode`).value===`now`?Date.now():e6+t6*1e3}var J6=[[`Calm`,0,0],[`Light air`,1,2],[`Light breeze`,4,5],[`Gentle breeze`,7,9],[`Moderate breeze`,11,13],[`Fresh breeze`,17,19],[`Strong breeze`,22,25],[`Near gale`,28,31],[`Gale`,34,37]],Y6=e=>J6.findLastIndex(([,t])=>e>=t);J6.forEach(([e],t)=>Z(`beaufort`).add(new Option(`Force `+t+` · `+e,t))),Z(`beaufort`).onchange=()=>{Z(`strength`).value=J6[Z(`beaufort`).value][2],Z(`strength`).dispatchEvent(new Event(`input`)),Z(`beaufort`).blur()};for(let e of[Z(`scenario`),Z(`wxSetting`)]){for(let[t,n]of Object.entries({...gg,live:`Current weather`}))e.add(new Option(n,t));e.onchange=()=>{Z6(e.value),e.blur()}}async function X6(){i6=!0,r6=Date.now();let e=a6=new AbortController;Q3.observed||(n6=`Loading Open-Meteo…`);try{let t=await Sg(Q,$,AbortSignal.any([e.signal,AbortSignal.timeout(14e3)]));if(e.signal.aborted)return;Q3=t,o6=!1,n6=G6(Q3.observed)+(g3?` ET`:` CT`)}catch{if(e.signal.aborted)return;o6=!0,n6=Q3.observed?`Last data · `+G6(Q3.observed)+(g3?` ET`:` CT`):`Weather unavailable · holding previous conditions`}finally{e.signal.aborted||(i6=!1)}}function Z6(e){a6?.abort(),i6=!1,o6=!1;let t=e===`live`;Z(`wxSetting`).value=Z(`scenario`).value=e,Z(`strength`).disabled=Z(`direction`).disabled=Z(`beaufort`).disabled=t,Z(`wxNote`).textContent=t?`Current estimates from Open-Meteo at your boat. Radar uses IEM NEXRAD. Wind controls are disabled.`:`Base wind varies with gusts, squalls and passing rain.`,t?(U6??=Z(`clockMode`).value,Z(`clockMode`).value=`now`,Z(`dateTime`).disabled=!0,$6(),Q3||=new bg(`clear`,Q,$,7,13),X6()):(U6&&(Z(`clockMode`).value=U6,U6=null,Z(`dateTime`).disabled=Z(`clockMode`).value===`now`,$6()),Q3=new bg(e,Q,$,+Z(`direction`).value,+Z(`strength`).value))}function Q6(e){l4(),Z(`feedRow`).hidden=e!==`hub`,N6.mode(e),V3.set(e,Z(`feed`).value),V3.update(t6,N6.fleet)}Z(`traffic`).onchange=()=>{Q6(Z(`traffic`).value);let e=new URL(location.href);e.searchParams.set(`traffic`,V3.mode),location.protocol!==`file:`&&history.replaceState(null,``,e),Fb(),Z(`traffic`).blur()},Z(`connect`).onclick=()=>Q6(`hub`),Z(`dateTime`).onchange=()=>{e6=K6()-t6*1e3,$6()},Z(`clockMode`).onchange=()=>{U6=null,Z(`dateTime`).disabled=Z(`clockMode`).value===`now`,Z(`dateTime`).onchange()};function $6(){$3=rh(q6(),Q,$),Db();let e=e=>eh(e.bearing)+` · `+Math.round(e.alt)+`° alt`;Z(`ephemeris`).textContent=`Sun `+e($3.sun)+`  /  Moon `+e($3.moon)+` · `+Math.round(100*$3.phase)+`% lit`}function eb(e){g6=e,document.body.classList.toggle(`sighting`,e),Z(`optics`).hidden=!e,Dy.visible=!e,e&&(v6=m3?m3.a:g4,y6=0,c4(!1)),p4()}Z(`binoculars`).onclick=()=>eb(!0),Z(`exitSight`).onclick=()=>eb(!1),Z(`magnify`).onclick=()=>{_6=_6===7?12:_6===12?3:7,Z(`magnify`).textContent=_6+`×`,p4()},Z(`fix`).onclick=()=>{b6={x:Q,z:$,az:v6,brg:$m(v6+$3.gridAngle)},Z(`marked`).textContent=`Marked `+eh(b6.brg)+` T on chart`};for(let e of[`sun`,`moon`])Z(e+`Sight`).onclick=()=>{v6=$3[e].bearing-$3.gridAngle,y6=$3[e].alt};function tb(){let e=q6(),t=Z(`scenario`).value===`live`;if(t&&!i6&&(Date.now()-r6>(o6?6e4:6e5)||!o6&&Date.now()-r6>6e4&&Math.hypot(Q3.x-Q,Q3.z-$)>4e3)&&X6(),Z(`temp`).textContent=Y.temperature(Q3.temperature-(Q3.observed?0:5*(1-$3.day))),Z(`rh`).textContent=Math.round(Q3.humidity)+`% RH`,Z(`pressure`).textContent=Y.pressure(Q3.pressure),Z(`clock`).textContent=G6(e),Z(`condition`).textContent=(t?o6?`Offline · `:Q3.observed?`Current · `:`Loading · `:``)+Q3.condition+(V3.mode===`sim`?``:` · `+V3.message),g6){Z(`bearing`).textContent=eh(v6+$3.gridAngle)+` T`;for(let e of[`sun`,`moon`]){let t=$3[e];Z(e+`Sight`).textContent=(e===`sun`?`Sun `:`Moon `)+eh(t.bearing)+` / `+Math.round(t.alt)+`°`,Z(e+`Sight`).disabled=t.alt<0}Z(`skyTime`).textContent=G6(e)+(g3?` ET`:` CT`)+` · Moon `+Math.round(100*$3.phase)+`% lit · Drag to scan`}s6||u4(Q3,V3,Q,$,g4,y4,n6)}function nb(){return g3?-.11:Rp===`sunfish`?E4<0?-1.38:1.38:!Lp||U4!==0?.535:k4?2.06:1.74}var rb=()=>Z(`scenario`).selectedOptions[0]?.textContent||`Weather`;function ib(e){return rp(e)?(u3=e,!0):(alert(`Could not update the captain’s log. Check browser storage and try again.`),!1)}function ab(e,t,n,r){return!e.worth||ib([D0(e.totals,{lake:Cp[t].name,boat:wp[n].name,weather:r,logged:Date.now()}),...u3.slice(0,199)])}function ob(){return ab(l3,Op,Rp,rb())?(l3.reset(),!0):!1}function sb(){c3=p(),Zb(`off`),P4=F4=0,Z(`rightBoat`).hidden=!0,Z(`moveBoat`).disabled=!1,s6&&T8(!1),m6(null),N6.reset(),P6=null,Z4(),Ab=``,jb=0,A3.clear(),(d3.active||d3.finished)&&Z8(),X3=null,Z3=0,J3=Y3=!0,m3&&(m3=null,document.body.classList.remove(`ashore`)),Pb=!1,o3.reset(),s3.reset();let[,e,t,n]=qp[U4];if(Q=e,$=t,g4=n,I4){let e=xe(I4);Q=e.x,$=e.z,g4=e.heading,Z(`direction`).value=e.direction,Z(`strength`).value=9,Z(`scenario`).value=`clear`,Z(`clockMode`).value=`sim`,Z(`auto`).checked=!0,Z(`rate`).value=`1`}g3?.step(Q,$,0,!0),S6=C6=x6=0,e6=K6(),t6=0,I6=[[Q,$]],F6=[],b6=null,Z(`marked`).textContent=``,B6=V6=null,H6(Q,$,0,!0),Z6(Z(`scenario`).value),$6(),V3.update(t6,N6.fleet),y4=w4=V4=0,H4=null,_4=Bp?3.2:6.3,v4=10,T4=+Z(`strength`).value,E4=h4(+Z(`direction`).value-g4+180)-180,b4=0,x4=nb(),S4=Rp===`sunfish`?.32:.256,C4=zp.zoom,D4=``,O4=_m(Q,$),document.body.classList.remove(`cockpit`),p4(),W4.splice(0,3,38,27,22);for(let e=0;e<H3;e++)G4[e]=-Math.sign(E4)*W4[e];e3.fill(!0),t3.fill(1),cb(!1),n3=i3=0,r3=1,a3.restore()}function cb(e,t=L3){if(!(e&&(X3||F4||I4))){R3=e,z3=e?m4(t,0,I3.length-1):L3,Z(`motor`).setAttribute(`aria-pressed`,e),Z(`motor`).title=(e?`Stop`:`Start`)+` the motor`,Z(`engine`).hidden=!e,document.body.classList.toggle(`motoring`,e),Z(`throttle`).textContent=I3[z3][1],Z(`engine`).classList.toggle(`astern`,z3<L3);for(let e of document.querySelectorAll(`[data-throttle]`))e.disabled=z3===(+e.dataset.throttle<0?0:I3.length-1)}}Z(`motor`).onclick=()=>cb(!R3);for(let e of document.querySelectorAll(`[data-throttle]`))e.onclick=()=>cb(!0,z3+ +e.dataset.throttle);function lb(e,t){F4||e>=H3||(e3[e]=t,a3.sync(),H8=-1/0,Fb(!0))}for(let e of document.querySelectorAll(`.hoist`)){let t=+e.dataset.hoist;a3.bind(e,t),e.onclick=()=>lb(t,!e3[t]),e.onkeydown=t=>{(t.key===`Enter`||t.key===` `)&&(t.preventDefault(),t.stopPropagation(),e.click())}}var ub=tp(),db=[`shore`,`skyline`].includes(Tp.get(`view`)),fb={...ub.wind},pb=g(ub.gauges,()=>Fb());Z(`capsizeRow`).hidden=!N4,Z(`capsize`).checked=!!ub.capsize,Z(`capsize`).onchange=()=>Fb(),Op in fb&&(Z(`strength`).value=fb[Op]);var mb=(e,t)=>Array.from(e.options).some(e=>e.value===t);for(let[e,t]of[[`rate`,`rate`],[`weather`,`scenario`],[`clock`,`clockMode`],[`palette`,`palette`],[`graphics`,`graphics`]])mb(Z(t),ub[e])||delete ub[e];`auto`in ub&&(Z(`auto`).checked=ub.auto),ub.rate&&(Z(`rate`).value=K&&+ub.rate>5?`5`:ub.rate),ub.weather&&(Z(`scenario`).value=ub.weather),ub.palette&&(Z(`palette`).value=ub.palette),Z(`heelAlert`).checked=!!ub.heelAlert,Z(`heelAlert`).onchange=()=>Fb(),ub.lens===!0&&(Z(`lensDrops`).checked=!0),ub.graphics&&(Z(`graphics`).value=ub.graphics);var hb=!!ub.slow;function gb(e){E3=e,T3=mv[e],f4=T3.ratio,p4(),c_(T3.mirror),Dg.traverse(e=>{let t=e.userData.forest;t&&e.geometry.setDrawRange(0,T3.trees<1?t.half:t.all)}),O3.reset()}var _b=()=>Z(`graphics`).value===`auto`?hb?`low`:`balanced`:Z(`graphics`).value;function vb(){let e=Z(`graphics`).value===`auto`;Z(`frameNote`).textContent=(e?`Now `+mv[E3].label+(hb?`, lowered to keep sailing smooth`:``)+`. `:``)+(D3?`About `+Math.round(D3)+` ms a frame, `+Math.round(1e3/D3)+` a second.`:``)}Z(`graphics`).onchange=()=>{Z(`graphics`).value!==`auto`&&(hb=!1),gb(_b()),vb(),Fb()};var yb=Z(`haptics`);yb.parentElement.hidden=typeof navigator.vibrate!=`function`,yb.checked=!!ub.haptics,yb.onchange=()=>{c3=p(),Fb()},ub.cues&&(Z(`cues`).checked=!0);var bb=()=>document.body.classList.toggle(`cues`,Z(`cues`).checked);bb(),Z(`cues`).onchange=()=>{bb(),Fb()},ub.text&&(Z(`textSize`).value=ub.text);var xb=()=>document.body.style.setProperty(`--text`,Z(`textSize`).value);xb(),Z(`textSize`).onchange=()=>{xb(),Fb(),D8(!0)},Z(`lensDrops`).onchange=()=>Fb(),ub.alarm&&Op in ub.alarm&&(P3=ub.alarm[Op]);var Sb=p1(ub.units),Cb={...ub.alarm};_1(Sb);function wb(){let e=Y.depth(zp.draft)+` `+Y.depthUnit;Z(`alarmNote`).textContent=P3?`Draft `+e+` · Sounds with `+Y.depth(Math.max(0,P3*.3048-zp.draft))+` `+Y.depthUnit+` under the keel. Tap the depth readout to silence it.`:`Draft `+e+` · No warning before grounding.`}function Tb(){_1(Sb);let e=[[0,`Off`],...Y.alarms().map(([e,t])=>[Math.round(e/.3048*100)/100,t])];Z(`alarmDepth`).replaceChildren(...e.map(([e,t])=>new Option(t,e))),P3&&=e.slice(1).reduce((e,t)=>Tg(t[0]-P3)<Tg(e[0]-P3)?t:e)[0],Z(`alarmDepth`).value=P3,wb();for(let e of[`speedUnit`,`windUnit`])Z(e).textContent=Y.speedUnit;Z(`depthUnit`).textContent=Y.depthUnit,document.querySelector(`.readouts`).classList.toggle(`long`,Y.speedUnit.length>2),Z(`guideSlow`).textContent=Eb(),Z(`guideDepth`).textContent=Y.depthUnit===`ft`?`feet`:`metres`}var Eb=()=>Y.speed(1,Y.speedUnit===`kn`?0:1)+` `+Y.speedUnit;for(let[e,t]of[[`depth`,`unitDepth`],[`distance`,`unitDistance`],[`temperature`,`unitTemperature`],[`pressure`,`unitPressure`]]){for(let[n,r]of d1[e])Z(t).add(new Option(r,n));Z(t).value=Sb[e],Z(t).onchange=()=>{Sb[e]=Z(t).value,Tb(),Op in Cb&&(Cb[Op]=P3),s3.reset(),Fb(),A8()}}Tb(),Z(`alarmDepth`).onchange=()=>{P3=Cb[Op]=+Z(`alarmDepth`).value,s3.reset(),wb(),Fb()},Z(`chartSilence`).onclick=Z(`sounder`).onclick=()=>s3.acknowledge(),Z(`sounder`).onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),s3.acknowledge())},ub.glow&&(Z(`glow`).value=ub.glow);function Db(){let e=Z(`palette`).value,t=e===`night`||e===`auto`&&$3.day<.1;document.body.classList.contains(`night`)!==t&&document.body.classList.toggle(`night`,t);let n=Z(`glow`).value;Db.glow!==n&&(Db.glow=n,document.body.style.setProperty(`--glow`,n/100),Z(`glowRow`).firstElementChild.textContent=n+`%`)}for(let[e,t]of[[`palette`,`change`],[`glow`,`input`]])Z(e).addEventListener(t,()=>{Db(),Fb()});ub.clock&&(Z(`clockMode`).value=ub.clock,Z(`dateTime`).disabled=ub.clock===`now`),Array.from(Z(`scenario`).options).some(e=>e.value===Tp.get(`weather`))&&(Z(`scenario`).value=Tp.get(`weather`));var Ob={auto:Z(`auto`).checked,rate:Z(`rate`).value,weather:Z(`scenario`).value,clock:Z(`clockMode`).value,palette:Z(`palette`).value,glow:+Z(`glow`).value,graphics:Z(`graphics`).value},kb=!1,Ab=``,jb=0,Mb=0,Nb=!1,Pb=!1;function Fb(e=!1){if(I4)return;let t={auto:Z(`auto`).checked,rate:Z(`rate`).value,weather:Z(`scenario`).value,clock:U6||Z(`clockMode`).value,palette:Z(`palette`).value,glow:+Z(`glow`).value,graphics:Z(`graphics`).value},n={};Object.keys(d1).some(e=>Sb[e]!==d1[e][0][0])&&(n.units={...Sb});for(let e in t){let r=t[e]===Ob[e]?ub[e]:t[e];r!==void 0&&(n[e]=r)}Object.keys(Cb).length&&(n.alarm=Cb);let r=pb.choice();r&&(n.gauges=r),Z(`capsize`).checked&&(n.capsize=!0),j3&&(n.lesson=!0),V3.mode!==`sim`&&(n.traffic=V3.mode),Z(`cues`).checked&&(n.cues=!0),yb.checked&&(n.haptics=!0),hb&&(n.slow=!0),Object.keys(fb).length&&(n.wind=fb),Z(`heelAlert`).checked&&(n.heelAlert=!0),Z(`lensDrops`).checked&&(n.lens=!0),Z(`textSize`).value!==`1`&&(n.text=+Z(`textSize`).value);let i=op(n);if(db||Nb||e!==!0&&t6<5&&!F6.length&&!b6&&!Pb&&!X3)return;let a=fp(Op,Rp,{capsized:F4,circuit:P6,kite:J4?Y4:void 0,weather:rb(),reef:a3.level,jibArea:a3.jib,x:Q,z:$,a:g4,speed:_4,simTime:t6,epoch:e6,locationId:U4,trims:W4,waypoints:F6,track:I6,totals:l3.totals,fix:b6,leg:B6,raised:e3,motor:R3,mooring:X3,strength:+Z(`strength`).value,direction:+Z(`direction`).value,throttle:I3[z3][0]});i&&a||kb||Rb(`Could not save progress · Check browser storage`),kb=!i||!a}function Ib(e){if(e){if(!qp[e.locationId]||!tm(e.x,e.z)||nm(e.x,e.z)||_m(e.x,e.z)===null)pp(Op,Rp);else{J4&&Z4(e.kite),U4=e.locationId,K||(P6=e.circuit),Z(`direction`).value=e.direction??qp[U4][4],Z(`strength`).value=fb[Op]??e.strength??kp.wind,{x:Q,z:$,a:g4,speed:_4,simTime:t6,epoch:e6,track:I6,fix:b6}=e,l3=E0(e.totals),F6=e.waypoints.filter(([e,t])=>tm(e,t)&&!nm(e,t)),B6=F6.length===e.waypoints.length?e.leg:null,H6(Q,$,t6,!0);for(let t=0;t<3;t++)W4[t]=m4(e.trims[t],4,B3[t]),e3[t]=e.raised[t],t3[t]=+e3[t];if(a3.restore(e),n3=a3.level,r3=a3.jib,e.mooring){let t=e.mooring;(t.dock?r0(p3,Q,$,g4,Bp)?.alongside:tm(t.x,t.z)&&!nm(t.x,t.z)&&Math.hypot(t.x-Q,t.z-$)<=t.radius+.01)&&(X3=t)}cb(e.motor,I3.reduce((t,[n],r)=>Tg(n-e.throttle)<Tg(I3[t][0]-e.throttle)?r:t,L3)),E4=h4(+Z(`direction`).value-g4+180)-180;for(let e=0;e<H3;e++)G4[e]=-Math.sign(E4)*W4[e]*t3[e];O4=_m(Q,$),x4=nb(),g3?.step(Q,$,0,!0),b6&&(Z(`marked`).textContent=`Marked `+eh(b6.brg)+` T on chart`),Z6(Z(`scenario`).value),$6(),V3.update(t6,N6.fleet),N4&&e.capsized&&!X3?(Yb(e.capsized),v4=85*F4):Ab=`Resumed your last sail`}}}var Lb=0;function Rb(e){Ab=e,jb=0}function zb(e){let t=!Z(`status`).classList.contains(`alert`)&&(D4===``||Ab.startsWith(`Resumed`));if(!t&&Ab.startsWith(`Resumed`)&&(Ab=``),Ab&&(jb||t)){jb||(jb=e+4e3,Lb=0);let n=e<jb||Lb<12;n&&t?(Z(`status`).textContent=Ab,Lb++):n||(Ab=``,jb=0)}e-Mb>4e3&&(Mb=e,Fb())}addEventListener(`pagehide`,Fb),addEventListener(`pageshow`,()=>Nb=!1),document.addEventListener(`visibilitychange`,()=>{document.hidden&&Fb()}),B4.addEventListener(`close`,Fb);var Bb=Tp.get(`traffic`)??ub.traffic;[`hub`,`public`].includes(Bb)&&(Z(`traffic`).value=Bb,Q6(Z(`traffic`).value)),h2(Dy,11.6*zp.size,15.6*zp.size),sb(),gb(_b()),!I4&&!db&&Ib(hp(Op,Rp)),(Lp||g3)&&Tp.get(`view`)===`shore`&&N8(),A4&&Vb();function Vb(){B4.open&&B4.close(),g6||eb(!0),v6=$m(Math.atan2(ah[0]-Q,$-ah[1])/Eg),y6=1.3}Z(`skylineView`).hidden=Z(`skylineSight`).hidden=!k4,Z(`skylineView`).onclick=Z(`skylineSight`).onclick=Vb;var Hb=e=>+!!z4[e];function Ub(){let e=L(Q,$,g4,_4);return Math.round(e.angle)+`° off · `+e.knots.toFixed(1)+` kn`}function Wb(){if(I4){let e=L(Q,$,g4,_4);return{title:`Tie up`,dock:!0,ok:!L4&&e.ready,hint:L4||Ub()}}let e=r0(p3,Q,$,g4,Bp),t=Tg(_4)<=1;if(X3)return{title:X3.dock?`Cast off`:`Weigh anchor`,hint:X3.dock?`Secured alongside`:(D4===`Anchor dragging`?`Dragging · `:``)+X3.rode+` m of rode`,ok:!0};if(e)return{title:`Tie up`,dock:!0,ok:t&&e.alongside&&y4>=Z3,hint:y4<Z3?`Hard contact · Wait for boat to settle`:t?e.alongside?`Ready alongside`:`Align alongside the pier`:`Slow to `+Eb()};let n=t&&O4!==null&&O4>zp.draft&&b3(Q,$);return{title:`Drop anchor`,ok:n,hint:t?n?i0(Q,$,O4,Bp).rode+` m of rode`:`Find deeper water clear of docks`:`Slow to `+Eb()+` to anchor`}}function Gb(e){if(e){if(!w3)return;let e=f3&&X3?.dock&&bh(f3,Q,$);if(!e)return;m3=e}else m3=null;for(let e of`adws`)h3[e]=0;document.body.classList.toggle(`ashore`,!!m3),g6?eb(!1):p4()}function Kb(){let e=Wb();!e.ok||m3||F4||(I4&&(L4=`Secured · `+L(Q,$,g4,_4).score+`/100 · `+Ub()),X3?X3=null:(Zb(`off`),X3=e.dock?{dock:!0}:i0(Q,$,O4,Bp),cb(!1),_4=w4=V4=0,H4=null),D4=``,Ab=``,Fb(!0),B4.open&&D8(!0))}Z(`secure`).onclick=Z(`quickSecure`).onclick=Kb,Z(`quickAshore`).onclick=()=>Gb(!m3);function qb(e){if(_4=w4=V4=0,X3.dock){D4=`Secured alongside`;return}let t=a0(X3,{x:Q,z:$,a:g4},e,T4,Q3.local.direction,Bp),n=_m(t.x,t.z),r=!tm(t.x,t.z)||n===null||n<zp.draft||em(t.x,t.z)<(Bp?4:10)||R0(g3?.lines||v3,y3,Q,$,t.x,t.z);r||(Q=t.x,$=t.z,g4=t.a,O4=n,X3=t.anchor),D4=r?`Swing obstructed · Weigh anchor`:t.dragging?`Anchor dragging`:`At anchor · `+X3.rode+` m rode`}function Jb(e,t){let n=c3(g4,E4,!X3&&!R3&&e3[0]&&T4>0,_4,e,D4.startsWith(`Aground`));if(n===`tack`&&Rb(`Tack complete`),n&&t)try{navigator.vibrate(n===`tack`?45:150)}catch{}}function Yb(e){Zb(`off`),F4=e,_4=w4=V4=P4=0,cb(!1),Z(`rightBoat`).hidden=!1,Z(`moveBoat`).disabled=!0,D4=`Capsized`,Ab=``}Z(`rightBoat`).onclick=()=>{F4=v4=i3=0,D4=``,Z(`rightBoat`).hidden=!0,Z(`moveBoat`).disabled=!1,Z(`auto`).checked=!1;for(let e=0;e<H3;e++)W4[e]=B3[e],G4[e]=-Math.sign(E4)*W4[e]*t3[e];nx(),Fb(!0),Rb(`Upright · Sheets eased · Trim in to sail`)};function Xb(){return{capsize:N4&&Z(`capsize`).checked,auto:Z(`auto`).checked,rate:+Z(`rate`).value,live:Z(`scenario`).value===`live`,direction:+Z(`direction`).value,strength:+Z(`strength`).value,heelAlert:Z(`heelAlert`).checked,haptics:yb.checked&&!yb.parentElement.hidden&&!document.hidden}}function Zb(e){j4=Z(`pilot`).value=e,Z(`pilotRow`).hidden=e!==`heading`,M4=``,Z(`course`).classList.toggle(`piloting`,e!==`off`)}Z(`pilot`).onchange=()=>{Z(`pilot`).value===`heading`&&(Z(`pilotHeading`).value=h4(Math.round(g4))),Zb(Z(`pilot`).value)},Z(`pilotHeading`).onchange=()=>{Z(`pilotHeading`).value=h4(Math.round(Z(`pilotHeading`).valueAsNumber||0))};function Qb(e,t){if(m3&&=xh(m3,{ahead:h3.w-h3.s,turn:h3.d-h3.a},e,Bh),y4+=e,F4){v4+=(85*F4-v4)*e*3,t6+=e,(!t.live||Q3.observed)&&Q3.advance(e,Q,$,t.direction,t.strength),Q3.local=q3(e,Q,$,Q3.wind,Q3.direction,Y3),Y3=!1,T4=Q3.local.wind,E4=h4(Q3.local.direction-g4+180)-180;return}let n={kite:J4?Y4:null,rudder:H4?H4.value:Hb(`d`)-Hb(`a`),manual:q4.map(([e,t])=>Hb(t)-Hb(e)),auto:t.auto,rate:t.rate,reef:a3.level,jibArea:a3.jib,raised:e3,engine:R3,throttle:I3[z3][0],crew:x3[S3][0]},r={boat:{drive:zp.drive,draft:zp.draft,limit:zp.limit,motor:zp.motor,small:Bp,maxTrim:B3,balance:!!a3.max,cat:zp.cat},wind:T4,direction:Q3.direction,inland:K,feetWarning:P3||Up,gap:em,sound:_m,inBounds:tm,docks:v3,open:!!f3};if(j4!==`off`){let e=v(j4,{x:Q,z:$,a:g4,turn:w4,speed:_4,heading:+Z(`pilotHeading`).value,mark:F6[0],manual:H4||z4.a||z4.d,blocked:X3||m3||D4.startsWith(`Aground`),wind:T4,direction:Q3.local?.direction??Q3.direction,motor:R3,close:zp.cat?.close});if(e.mode===`off`)Zb(`off`);else{n.rudder=e.rudder;let t=j4===`route`?`WP `+F6[0][2]+` · `:``;M4=`Pilot · `+(e.warning||t+h4(Math.round(e.target))+`° T`)}}let i=J0({kite:X4,x:Q,z:$,a:g4,speed:_4,heel:v4,turn:w4,rudder:V4,depth:O4,trims:W4,angles:G4,loose:K4,power:Q4,ideal:$4,hoist:t3,reef:n3,jibArea:r3,notice:D4,relative:E4},n,r,e);t6+=e*i.rate,(!t.live||Q3.observed)&&Q3.advance(e*i.rate,Q,$,t.direction,t.strength),Q3.local=q3(e*i.rate,Q,$,Q3.wind,Q3.direction,Y3),Y3=!1,T4=r.wind=Q3.local.wind,r.direction=Q3.local.direction,g3&&(g3.step(Q,$,e*i.rate),r.bridge=g3.lines);let a=Tg(_4);if(i=Y0(i,n,r,e),X4=i.kite,n.auto&&!i.auto&&(t.auto=!1),X3)qb(e*i.rate),l3.jump();else{I4&&!L4&&/^(Dock|Aground)/.test(i.notice)&&(L4=`Contact · 0/100 · `+Ub()),i.notice.startsWith(`Dock`)&&a>1&&(Z3=y4+4);let t=P6&&Nf(P6,Q,$,i.x,i.z,e*i.rate);Q=i.x,$=i.z,g4=i.a,_4=i.speed,w4=i.turn,V4=i.rudder,O4=i.depth,D4=i.notice,j4!==`off`&&/^(Aground|Dock|Hard contact|Bridge|Chart limit)/.test(D4)&&Zb(`off`),!P3&&D4.startsWith(`Shoal water`)&&(D4=``),y4<Z3&&(D4=`Hard contact · Dock`),l3.step(e*i.rate,Q,$,_4,T4,q6()),t&&Fb(!0)}c6&&!c6.done&&C(c6,{x:Q,z:$,speed:_4,wind:T4,direction:r.direction},e*i.rate,m8),N6.step(Q,$,t6,e*i.rate,Q3),n3=i.reef,r3=i.jibArea,v4=i.heel,E4=i.relative,Jb(i.power[0],t.haptics),P4=y(P4,v4,e,t.capsize&&!X3&&!R3&&!d3.active&&_4>0),b(P4)&&(Yb(Math.sign(P4)),Fb(!0)),!a3.max||!t.heelAlert||X3||R3||!e3[0]||a3.level>=a3.max||Tg(v4)<17?i3=0:Tg(v4)>20?i3+=e:i3<3&&(i3=0);for(let e=0;e<3;e++)W4[e]=i.trims[e],G4[e]=i.angles[e],K4[e]=i.loose[e],Q4[e]=i.power[e],$4[e]=i.ideal[e],t3[e]=i.hoist[e]}function $b(){c6&&(l6.visible=!c6.done,l6.position.set(c6.x,.16+.12*q(y4*2.4),c6.z),l6.rotation.z=.12*q(y4*1.7)),$6(),g3&&_3(g3.height,Bp);let e=l_(y4,Q,$,g4*Eg,Q3.local.waveFrom,Q3.local.waves,Q3.local.waveLength,t0(Q3.local.waveLength,11.6*zp.size)),t=G0(E4,T4,_4),n=zp.drive.map((e,n)=>[t.angle,W4[n]-$4[n],Q4[n],t.speed]),r=b4===4&&!m3&&!g6,i=R_(Q3,$3,y4,Q,$,q6(),r);for(let e of e8)e.color.setScalar(i);let a=d2($3.day,Q3.visibility);f3&&Uh(a),D2(V3.update(t6,N6.fleet),Q,$,y4,a,Og.position),J4?.(y4,X4,t),o3.frame({wx:Q3,t:y4,speed:_4,loose:X4?[...K4,X4.loose]:K4,x:Q,z:$,a:g4,wind:T4,heel:v4,wave:e,hoist:t3,trims:W4,motor:R3,throttle:I3[z3][0],paused:B4.open});let o=k3.matches?.2:1;e.roll*=o,e.pitch*=o;let s=g4*Eg,c=b4===3?-x4:s-x4,l=v4*Eg+e.roll;if(Dy.position.set(Q,e.y+(zp.cat?Dv*Tg(q(v4*Eg)):0),$),Dy.rotation.set(e.pitch,-s,l,`YXZ`),C_(Q,$),Oy(y4,G4.map(e=>e*Eg),K4,V4,s,t3,n,n3,r3),m3&&(X3?.dock?D4=Ch(f3,zh.buildings,m3)||`Ashore in Bayfield`:Gb(!1)),Dy.visible=!r&&!g6,R4&&(R4.room.visible=r),r)R4.view(Dy,Og,x4,S4),R4.paint(performance.now(),s6?null:Z(`mini`),[[`HEADING`,eh(g4)],[`SPEED`,Y.speed(Tg(_4))+` `+Y.speedUnit],[`DEPTH`,O4===null?`—`:Y.depth(O4)+` `+Y.depthUnit]]);else if(m3)Og.position.set(m3.x,m3.y+_h,m3.z),Og.rotation.set(g6?y6*Eg:-m3.pitch,-(g6?v6:m3.a)*Eg,0,`YXZ`);else if(g6)Og.position.set(Q,(Bp?1.38:3.35)+Dy.position.y,$),Og.rotation.set(y6*Eg,-v6*Eg,0,`YXZ`);else if(b4===1)Og.position.copy(Dy.localToWorld(new U(...zp.eye))),Og.quaternion.copy(Dy.quaternion),Og.rotateY(x4),Og.rotateX(S4);else{Og.position.set(Q-q(c)*C4*Cg(S4),C4*q(S4)+.13*zp.size*q(y4*.8)*o,$+Cg(c)*C4*Cg(S4));let e=b4>=2||Rp===`sunfish`?0:1.35*zp.size;Og.lookAt(Q-e*Cg(c),b4>=2?zp.size:zp.focus,$-e*q(c)),b4===3&&Og.rotateX(Math.min(.138,S4*.55))}if(Dy.userData.lit=g2(Dy,a,X3?.dock?`alongside`:X3?`anchor`:R3&&I3[z3][0]?`power`:`sail`,g4,Og.position),Dy.userData.ports&&Dy.userData.glow!==a){Dy.userData.glow=a;for(let e of Dy.userData.ports)e.emissive.setHex(a?0xffb766:0)}u_(y4,Q,$,s,_4,Z(`reduced`).checked||T3.few,J3),J3=!1,k_(y4),d4.render(Dg,Og),A8(),b0(s6?null:N6.course?N6.flag():F6[0],Og,!!N6.course)}var e8=new Set;Dy.traverse(e=>{e.material?.isMeshBasicMaterial&&e.material.map&&e8.add(e.material)});var t8=0;function n8(e){let t=(e-t8)/1e3,n=Math.min(.32,t)*C3;t8=e,!B4.open&&t>0&&t<1&&(D3=D3?D3+(t*1e3-D3)*.05:t*1e3,Z(`graphics`).value===`auto`&&hv[E3]&&O3.add(t)&&(gb(hv[E3]),E3===`low`&&(hb=!0,Fb()),Rb(`Graphics lowered to keep sailing smooth · Change in Settings`)));let r=j8();if(!B4.open||r){let e=Xb();for(n<=0&&!Q3.local&&Qb(0,e);n>0;){let t=Math.min(n,.032);Qb(t,e),n-=t}e.auto||(Z(`auto`).checked=!1),r?($6(),V3.update(t6,N6.fleet),o8(),M8(),tb(),D8(!0)):$b()}zb(e),requestAnimationFrame(n8)}function r8(e,t){Z(e).innerHTML=`<i data-lucide="`+t+`"></i>`,a2({icons:{VolumeX:t2,Volume2:e2,Camera:Hy,Settings:Qy,Pause:Yy,Maximize2:Jy,Sailboat:Zy,Gauge:qy,Wind:r2,Waves:n2,X:i2,Radar:Xy,ChevronDown:Uy,Binoculars:Vy,Thermometer:$y,Droplets:Gy,Clock:Wy,Fan:Ky}})}for(let[e,t]of Object.entries({sound:`volume-x`,motor:`fan`,camera:`camera`,settings:`settings`,pause:`pause`,expand:`maximize-2`}))r8(e,t);Oc.onLoad=()=>{Z(`loading`)?.remove(),t8=performance.now(),requestAnimationFrame(n8)};function i8(){if(!F6.length)return`Tap open water to add a waypoint`;let[e,t]=F6[0],n=Math.hypot(Q-e,$-t)/1852,r=eh(Math.atan2(e-Q,$-t)/Eg+$3.gridAngle),i=V6?V6.vmg:_4,a=i>.25?G6(q6()+n/i*36e5):`—`;return`WP `+F6[0][2]+` · `+r+` T · `+Y.range(n*1852)+` · ETA `+a+(V6?`
`+a8():``)}function a8(){let e=Tg(V6.xte),t=V6.xte>0?` Stbd`:` Port`;return(e<(K?1:5)?`On track`:`XTE `+Y.distance(e)+t)+` · VMG `+Y.speed(V6.vmg)+` `+Y.speedUnit}function o8(){let[e,t]=I6.at(-1);Math.hypot(e-Q,t-$)>15&&(I6.push([Q,$]),I6.length>6e3&&I6.shift()),!F4&&!N6.course&&F6.length&&Math.hypot(F6[0][0]-Q,F6[0][1]-$)<(K?12:40)&&(B6=F6.shift().slice(0,2),O6>=0&&y8(O6-1));let n=H6(Q,$,t6),r=X3?.dock?null:N3({x:Q,z:$,velocity:n},V3.items,V3.mode);V3.threat=r&&{...r,text:h0(r,K?Y.distance:Y.range)},!F6.length&&j4===`route`&&Zb(`off`),F6.length?(B6||=[Q,$],V6=iv(B6,F6[0],[Q,$],n)):B6=V6=null,Z(`navLeg`).hidden=!!s6||!N6.course&&!P6&&!F6.length,Z(`navLeg`).textContent=N6.course?N6.label:P6?E8():i8()}Z(`underway`).onclick=()=>{R6=!R6,Z(`underway`).textContent=R6?`Pause sailing`:`Sail with chart open`,Z(`underway`).setAttribute(`aria-pressed`,R6),F8(),M8(),D8(!0)},Z(`undo`).onclick=()=>{z6=0,y8(-1),F6.pop(),o8(),D8(!0)},Z(`skip`).onclick=()=>{z6=0,y8(-1),F6.shift(),B6=null,o8(),D8(!0)},Z(`clearTrack`).onclick=()=>{I6=[[Q,$]],D8(!0)},Z(`clearFix`).onclick=()=>{b6=null,Z(`marked`).textContent=``,D8(!0)},Z(`resetRoute`).onclick=()=>{z6=0,y8(-1),F6=[],o8(),D8(!0)},Z(`center`).onclick=()=>{x6=Math.max(2,x6),S6=C6=0,D8(!0)};var s8=Z(`chart`);function c8(e,t,n){x6=n;let r=!K&&n===1;S6=e-(s6?K?0:850:r?m4(Q,-15e3,17e3):Q),C6=t-(s6?K?0:20550:r?m4($,8900,31800):$),D8(!0)}Z(`nextMark`).onclick=()=>{let e=N6.course?N6.flag():F6[0];e&&l8(e[0],e[1],0)};function l8(e,t,n){B4.open&&B4.close();let r=Math.atan2(e-Q,$-t);g6?(v6=$m(r/Eg),y6=Math.atan2(n,Math.hypot(e-Q,t-$))/Eg):(x4=(b4===3?0:g4*Eg)-r,S4=b4===1?.02:b4===3?.7:.21)}function u8(e){if(F4&&e||(e&&(y8(-1),M6&&v8(null),Z(`routeBook`).hidden=!0),T6=e,E6=null,D6=-1,Z(`moveControls`).hidden=!e,Z(`restartTools`).hidden=Z(`underway`).parentElement.hidden=e,Z(`shoreView`).hidden=e||!Lp&&!g3,Z(`skylineView`).hidden=e||Op!==`harriet`,Z(`moveBoat`).hidden=Z(`routeTools`).hidden=e,Z(`routeStatus`).hidden=Z(`leg`).hidden=e,!e))return;f8(!1),R6&&Z(`underway`).click();let t=Z(`moveTarget`);t.replaceChildren(new Option(`Tap any open water`,`tap`)),F6.forEach((e,n)=>t.add(new Option(`Waypoint `+e[2],n))),Z(`jump`).disabled=!0,Z(`moveInfo`).textContent=`Tap water or choose a waypoint. Your boat stays put until you confirm.`}Z(`moveBoat`).onclick=()=>{u8(!0),D8(!0)},Z(`cancelMove`).onclick=()=>{u8(!1),D8(!0)};function d8(e,t=-1){let[n,r]=e,i=_m(n,r),a=tm(n,r)&&!nm(n,r)&&em(n,r)>y3&&b3(n,r)&&i!==null&&i>=zp.draft+.1;E6=a?e:null,D6=t,Z(`jump`).disabled=!a;let o=th(n,r).map(e=>Math.abs(e).toFixed(5));Z(`moveInfo`).textContent=a?o[0]+`° N · `+o[1]+`° W · `+Y.depth(i)+` `+Y.depthUnit+(t>=0?` · Advance past this waypoint`:` · Keep route`):`Choose deeper open water, clear of shore and docks.`,D8(!0)}Z(`moveTarget`).onchange=()=>{let e=Z(`moveTarget`).value;if(e===`tap`){u8(!0),D8(!0);return}let t=F6[Number(e)];t&&(c8(t[0],t[1],K?2:4),d8(t,Number(e)))},Z(`jump`).onclick=()=>{!F4&&E6&&(c3=p(),Zb(`off`),m6(null),X3=null,J3=Y3=!0,Z3=0,P6&&Nf(P6,Q,$,E6[0],E6[1],-1),Q=E6[0],$=E6[1],g3?.step(Q,$,0,!0),D6>=0&&F6.splice(0,D6+1),B6=null,H6(Q,$,t6,!0),l3.jump(),I6=[[Q,$]],O4=_m(Q,$),D4=``,w4=V4=_4=0,nx(),u8(!1),Fb(!0),S6=C6=x6=0,B4.close())};function f8(e){Z(`aimTools`).hidden=Z(`aim`).hidden=!e,Z(`plot`).setAttribute(`aria-pressed`,String(e)),Z(`plot`).textContent=e?`Done`:`Add waypoints`}Z(`plot`).onclick=()=>f8(Z(`aim`).hidden),Z(`sailRoute`).onclick=()=>B4.close();function p8(e){z6=performance.now()+2500,Z(`leg`).textContent=e}var m8=(e,t)=>tm(e,t)&&!nm(e,t)&&em(e,t)>=(Bp?4:10)&&b3(e,t);function h8(e){ap(e)?(j6=e,Z(`routeNotice`).textContent=``,g8()):Z(`routeNotice`).textContent=`Could not save changes. Check browser storage and try again.`}function g8(){let e=!Z(`routeBook`).hidden;Z(`openRoutes`).setAttribute(`aria-expanded`,e),Z(`saveRoute`).disabled=!F6.length,e&&(Z(`routeBookName`).textContent=`Saved routes · `+kp.name,Z(`routeList`).replaceChildren(...(j6[Op]||[]).map((e,t)=>{let n=document.createElement(`li`),r=document.createElement(`span`),i=document.createElement(`small`),a=document.createElement(`div`);r.textContent=e.name,i.textContent=e.points.length+(e.points.length===1?` mark`:` marks`),r.append(i);for(let[n,r]of[[`Load`,()=>v8(e)],[`Rename`,()=>{let n=uv(prompt(`Rename this route`,e.name));if(!n||n===e.name)return;let r=fv(j6,Op,t,n);r===j6?p8(`Another route here already has that name.`):h8(r)}],[`Delete`,()=>{confirm(`Delete the saved route "`+e.name+`"?`)&&h8(pv(j6,Op,t))}]]){let t=document.createElement(`button`);t.textContent=n,t.setAttribute(`aria-label`,n+` `+e.name),t.onclick=r,a.append(t)}return n.append(r,a),n})))}function _8(e){Z(`routeNotice`).textContent=``,Z(`routeBook`).hidden=!e,e&&(y8(-1),f8(!1)),g8()}Z(`openRoutes`).onclick=()=>_8(Z(`routeBook`).hidden),Z(`closeRoutes`).onclick=()=>_8(!1),Z(`saveRoute`).onclick=()=>{if(!F6.length)return;let e=uv(prompt(`Name this route`,kp.name+` route `+((j6[Op]||[]).length+1)));if(!e||(j6[Op]||[]).some(t=>t.name.toLowerCase()===e.toLowerCase())&&!confirm(`Replace the saved route "`+e+`"?`))return;let t=dv(j6,Op,e,F6);t===j6?Z(`routeNotice`).textContent=`This lake has 30 saved routes. Replace one by name or delete one first.`:h8(t)};function v8(e){if(M6=e,Z(`routeOffer`).hidden=!e,Z(`routeBook`).hidden=!!e||Z(`routeBook`).hidden,Z(`routeTools`).hidden=!!e||T6,e){let t=e.points.filter(([e,t])=>m8(e,t)).length;Z(`offerName`).textContent=e.name,Z(`offerUse`).disabled=t!==e.points.length,Z(`offerInfo`).textContent=e.points.length+(e.points.length===1?` mark`:` marks`)+(t===e.points.length?F6.length?` · This replaces your `+F6.length+(F6.length===1?` waypoint.`:` waypoints.`):` · Shown dashed on the chart.`:` · Some marks are no longer in open water, so this route cannot be used.`),x6=0,S6=C6=0}g8(),D8(!0)}Z(`offerCancel`).onclick=()=>{v8(null),_8(!0)},Z(`offerUse`).onclick=()=>{F6=M6.points.map(([e,t],n)=>[e,t,n+1]),B6=null,z6=0,v8(null),o8(),Fb(!0),D8(!0)};function y8(e){O6=e>=0&&e<F6.length?e:-1,k6=!1,A6=null;let t=O6>=0;Z(`markTools`).hidden=!t,T6||(Z(`routeTools`).hidden=t),t&&(f8(!1),z6=0),b8()}function b8(){if(O6<0)return;let[e,t,n]=F6[O6];Z(`markName`).textContent=`Waypoint `+n+(O6?``:` · Next`);for(let e of[`markMove`,`markDelete`,`markDone`])Z(e).hidden=k6;Z(`markConfirm`).hidden=Z(`markCancel`).hidden=!k6,Z(`markConfirm`).disabled=!A6?.[2];let r=([e,t])=>{let[n,r]=th(e,t);return n.toFixed(5)+`° N · `+(-r).toFixed(5)+`° W`};Z(`markInfo`).textContent=k6?A6?A6[2]?r(A6)+` · Move here to confirm.`:`Choose open water clear of shore and docks.`:`Tap the new position. The mark stays put until you confirm.`:r([e,t])+` · Move it, delete it or tap elsewhere to close.`}Z(`markMove`).onclick=()=>{k6=!0,A6=null,b8(),D8(!0)},Z(`markCancel`).onclick=()=>{y8(O6),D8(!0)},Z(`markDone`).onclick=()=>{y8(-1),D8(!0)},Z(`markConfirm`).onclick=()=>{A6?.[2]&&(F6=cv(F6,O6,A6),O6||(B6=null),y8(O6),o8(),Fb(!0),D8(!0))},Z(`markDelete`).onclick=()=>{O6||(B6=null),F6=sv(F6,O6),y8(-1),o8(),Fb(!0),D8(!0)};function x8(e,t){if(!m8(e,t)){p8(`Choose open water clear of shore and docks.`);return}let n=F6.at(-1);n&&Math.hypot(n[0]-e,n[1]-t)<1?p8(`Already marked. Choose a different spot.`):!n&&Math.hypot(Q-e,$-t)<(K?12:40)?p8(`Already at this spot. Choose a point farther from the boat.`):(z6=0,F6.length>=500?p8(`Route full · 500 waypoints`):(F6.push([e,t,(n?.[2]||0)+1]),o8(),D8(!0)))}Z(`drop`).onclick=()=>x8(L6.cx,L6.cz);function S8(e){return Math.min(e.width/s8.width,e.height/s8.height)}function C8(e,t){let n=s8.getBoundingClientRect(),r=S8(n),i=(e-n.left-n.width/2)/r,a=(t-n.top-n.height/2)/r;if(Math.abs(i)>s8.width/2||Math.abs(a)>s8.height/2)return null;let{sc:o,cx:s,cz:c}=L6;return[s+i/o,c+a/o]}var w8=x0(s8,{tap(e,t){let n=C8(e,t);if(!n)return;let[r,i]=n;if(s6){s6.pin=n,Z(`submitFix`).disabled=!1,Z(`fixResult`).textContent=`Tap again to adjust your estimate.`,D8(!0);return}if(N6.course){N6.tap(r,i);return}if(T6){Z(`moveTarget`).value=`tap`,d8([r,i]);return}if(M6)return;if(k6){A6=[r,i,m8(r,i)],b8(),D8(!0);return}let a=ov(F6,r,i,(innerWidth<700?36:24)/L6.sc);a>=0||O6>=0?(y8(a),D8(!0)):x8(r,i)},pan(e,t){let{sc:n,cx:r,cz:i}=L6,a=n*S8(s8.getBoundingClientRect());S6+=m4(r+e/a,Jp[0],Jp[2])-r,C6+=m4(i+t/a,Jp[1],Jp[3])-i,z6=0,D8(!0)},zoom(e,t,n){let r=C8(t,n);r&&(z6=0,O8(e,r))}});function T8(e){e?(Zb(`off`),s6={zoomLevel:x6,panX:S6,panZ:C6,pin:null},x6=S6=C6=0,c4(!1),Z(`submitFix`).disabled=!0,Z(`fixResult`).textContent=`Tap the chart where you think you are.`,B4.close()):({zoomLevel:x6,panX:S6,panZ:C6}=s6,s6=null),document.body.classList.toggle(`visualFix`,e),Z(`visualTools`).hidden=!e,Z(`fixPractice`).textContent=e?`End visual fix practice`:`Practice a visual fix`,s8.setAttribute(`aria-label`,e?`Tap to estimate your position`:`Tap open water to add waypoints`),Z(`navLeg`).hidden=e||!F6.length,Z(`nextMark`).hidden=!0,e||(D8(),D8(!0))}Z(`fixPractice`).onclick=()=>T8(!s6),Z(`exitFix`).onclick=()=>T8(!1),Z(`submitFix`).onclick=()=>{let[e,t]=s6.pin;Z(`fixResult`).textContent=`Position error · `+Y.distance(Math.hypot(Q-e,$-t))+` · Tap to try again.`},Z(`circuit`).hidden=!!K||!!I4;for(let e of jf){let t=document.createElement(`li`);t.textContent=e.name,Z(`gateList`).append(t)}Z(`circuit`).ontoggle=()=>{Z(`circuit`).open&&D8(!0)},Z(`circuitToggle`).onclick=()=>{P6=P6?null:Mf(),Fb(!0),D8(!0)};function E8(){let{next:e,metres:t,seconds:n,jumps:r}=P6,i=jf[e],a=r?` · `+r+` jump`+(r===1?``:`s`):``;return i?e+1+` · `+i.name+` · `+eh(Math.atan2(i.x-Q,$-i.z)/Eg+$3.gridAngle)+` T · `+Y.range(Math.hypot(i.x-Q,i.z-$))+a:`Finished · `+e+`/`+jf.length+` gates · `+k0(n)+` · `+Y.range(t)+a}function D8(e=!1){if(s6&&!e)return;if(e&&c6&&(Z(`buoyReport`).textContent=h6()+` · Orange track`),e&&(Z(`courseMode`).disabled=!!I4||!!c6||!!s6||!!P6,Z(`circuitToggle`).disabled=!!s6||!!N6.course,N6.report()),e&&!K&&(Z(`circuitToggle`).textContent=P6?`End circuit and clear progress`:`Show circuit`,Z(`circuitProgress`).textContent=P6?E8():``,Z(`circuit`).open))for(let[e,t]of[...Z(`gateList`).children].entries())t.classList.toggle(`passed`,!!P6&&e<P6.next);let t=D1(e,{drill:s6,buoy:c6,circuit:P6,course:N6.course,x:Q,z:$,a:g4,walker:m3,lift:g3,zoomLevel:x6,panX:S6,panZ:C6,maxZoom:w6,moving:T6,movePoint:E6,port:f3,waypoints:F6,plotWarningUntil:z6,legSummary:i8,speed:_4,sky:$3,traffic:V3,fix:b6,berth:Wb,mooring:X3,track:I6,offered:M6,shifting:k6,shiftTo:A6,picked:O6});e&&(L6=t)}for(let[e,[t]]of qp.entries())Z(`start`).add(new Option(t,e));Z(`go`).onclick=()=>{(!F6.length||confirm(`Restart at the selected location and clear your route?`))&&ob()&&(U4=+Z(`start`).value,Z(`direction`).value=qp[U4][4],Z(`direction`).oninput(),pp(Op,Rp),sb(),B4.close())},Z(`start`).value=U4;function O8(e,t){let n=m4(x6+e,0,w6);if(!n)x6=S6=C6=0,D8(!0);else if(t){if(n===x6)return;let{cx:e,cz:r}=L6,i=2**(x6-n);c8(m4(t[0]-(t[0]-e)*i,Jp[0],Jp[2]),m4(t[1]-(t[1]-r)*i,Jp[1],Jp[3]),n)}else x6||T6?c8(L6.cx,L6.cz,n):(x6=n,S6=C6=0,D8(!0))}Z(`plus`).onclick=()=>O8(1),Z(`minus`).onclick=()=>O8(-1);var k8=q4.map(([e,t])=>({tighten:document.querySelector(`[data-key=`+e+`]`),ease:document.querySelector(`[data-key=`+t+`]`),bar:document.querySelector(`[data-key=`+e+`]`).parentElement.querySelector(`.power`),hoist:document.querySelector(`[data-key=`+e+`]`).parentElement.querySelector(`.hoist`)}));function A8(){let e=Wb();Z(`quickSecure`).hidden=!!F4||!e.ok||!!m3,Z(`quickAshore`).hidden=!(w3&&(m3||f3&&X3?.dock&&bh(f3,Q,$))),Z(`quickAshore`).textContent=m3?`Back aboard`:`Go ashore`,Z(`quickSecure`).textContent=e.title,Z(`motor`).disabled=!!X3||!!F4||!!I4,I4&&(Z(`dockText`).textContent=L4||`City Dock · `+Math.round(L(Q,$,g4,_4).distance)+` m · `+Ub()),Z(`speed`).textContent=Y.speed(Tg(_4)),Z(`speedLabel`).textContent=_4<=-.05?`Astern`:`Speed`,Z(`wind`).textContent=Y.speed(T4);for(let e=0;e<H3;e++){let t=!e3[e];Z([`trim`,`jib`,`stay`][e]).textContent=t?`Down`:Math.round(W4[e])+`°`;let n=k8[e],r=Math.round(Q4[e]*25)/25,i=t||T4===0||Z(`auto`).checked||Tg(E4)<34||Tg(W4[e]-$4[e])<4?0:Math.sign(W4[e]-$4[e]);n.level!==r&&(n.level=r,n.bar.style.setProperty(`--power`,r),n.bar.classList.toggle(`weak`,r<.6)),n.down!==t&&(n.down=t,n.bar.parentElement.classList.toggle(`doused`,t),n.hoist.setAttribute(`aria-pressed`,!t)),n.want!==i&&(n.want=i,n.tighten.classList.toggle(`want`,i>0),n.ease.classList.toggle(`want`,i<0))}Z(`heel`).textContent=Math.round(Tg(v4))+`°`,o8(),M8(),$_({a:g4,relative:E4,wind:T4,angles:G4,small:Bp,rudder:V4,walker:m3}),rx(),D8(),tb(),Q8(),W8(),J8()}function j8(){return B4.open&&!Z(`atlas`).hidden&&R6}function M8(){Z(`depth`).textContent=O4===null?`—`:Y.depth(O4);let e=s3.update(performance.now()/1e3,O4,P3*.3048),t=Z(`sounder`);t.dataset.watch!==e&&(t.dataset.watch=e,t.classList.toggle(`shallow`,e===`alarm`||e===`silenced`),pb.display(),t.classList.toggle(`alarm`,e===`alarm`),t.classList.toggle(`unknown`,e===`unknown`),Z(`depthLabel`).textContent=e===`unknown`?`No sounding`:e===`clear`?`Depth`:`Shallow`,t.setAttribute(`aria-label`,e===`alarm`?`Shallow water alarm. Press to silence.`:`Depth`)),e===`alarm`&&o3.enabled&&(!B4.open||j8())&&performance.now()-F3>1300&&(F3=performance.now(),o3.pips());let n=/^(Bridge|Hull flying high|Shoal|Close to shore|Dock|Chart limit|Hard contact|Anchor dragging|Swing obstructed|Aground)/.test(D4),r=V3.threat&&!n,i=e===`alarm`||e===`silenced`,a=O4===null?`Shallow water`:`Shoal water · `+Y.depth(O4-zp.draft)+` `+Y.depthUnit+` under keel`,o=D4.startsWith(`Shoal water`),s=Tg(P4)>1?`Ease sheets · Capsize risk`:i3>=3?`High heel · Take reef `+(a3.level+1):``,c=r?`Close approach · `+V3.threat.text:o?a+(e===`alarm`?` · Tap depth to silence`:``):n?D4:s||g3?.status(Q,$)||M4||(c6?h6():D4),l=Z(`chartAlert`),u=[n&&!o||r?c:s,i?a:e===`unknown`?`No sounding`:``].filter(Boolean).join(` · `);l.hidden=!j8()||!u,l.hidden||(Z(`chartWarning`).textContent!==u&&(Z(`chartWarning`).textContent=u),Z(`chartSilence`).hidden=e!==`alarm`),Z(`status`).textContent!==c&&(Z(`status`).textContent=c),Z(`status`).classList.toggle(`danger`,!!r),Z(`status`).classList.toggle(`alert`,!!(n||r||s||e===`alarm`))}function N8(){b4=3,document.body.classList.remove(`cockpit`);let e=([e,t])=>Math.hypot(e-Q,t-$),t=g3?[0,0]:k4&&e(Lp.bandshell)<365?Lp.bandshell:Lp.buildings.filter(e=>e[3]*e[4]>100).reduce((t,n)=>e(n)<e(t)?n:t);x4=-Math.atan2(t[0]-Q,$-t[1]),C4=k4?277:219,S4=k4?.81:.72,p4()}Z(`shoreView`).hidden=!Lp&&!g3,g3&&(Z(`shoreView`).textContent=`Bridge view`),Z(`shoreView`).onclick=()=>{B4.close(),N8()};function P8(){(Lp||g3)&&b4===2?N8():(b4=b4>=2?0:b4+1,document.body.classList.toggle(`cockpit`,b4===1),p4(),x4=[nb(),0,.02][b4],C4=b4===2?53*zp.size:zp.zoom,S4=[Rp===`sunfish`?.32:.256,Bp?-.29:-.19,1.07][b4])}function F8(){o3.volumeUpdate(B4.open,j8(),R3,I3[z3][0])}Z(`sound`).onclick=()=>{o3.toggle(),F8(),r8(`sound`,o3.enabled?`volume-2`:`volume-x`),Z(`sound`).title=o3.enabled?`Mute sound`:`Enable sound`};function I8(e){if(B4.open)B4.close();else{nx(),c4(!1);for(let t of[`break`,`prefs`,`atlas`,`guide`,`journal`,`polarView`,`sailPlan`])Z(t).hidden=t!==e;e===`prefs`&&(Z(`pilot`).disabled=!!X3||!!m3||!!F4||!!s6||D4.startsWith(`Aground`),Z(`pilot`).querySelector(`[value=route]`).disabled=!F6.length,Z(`fixPractice`).disabled=!!N6.course||!!I4||!!c6||!!P6,Z(`dropBuoy`).disabled=!!s6||!!I4||!!N6.course||!!F4,Z(`below`).textContent=b4===4?`Back on deck`:`Go below · Chart table`,vb(),W3=!1,Z(`water`).value=Op,Z(`vessel`).value=Rp,G3()),e===`atlas`&&(f8(!1),z6=0,u8(!1),R6=!1,Z(`chartAlert`).hidden=!0,Z(`underway`).textContent=`Sail with chart open`,Z(`underway`).setAttribute(`aria-pressed`,`false`),D8(!0)),B4.showModal(),B4.scrollTop=0,F8()}}B4.onclose=()=>{y8(-1),M6&&v8(null),w8(),F8(),document.activeElement.blur()},Z(`pause`).onclick=()=>I8(`break`),Z(`camera`).onclick=P8;var L8=[...Z(`prefs`).querySelectorAll(`[role=tab]`)];function R8(e){for(let t of L8){let n=t===e;t.setAttribute(`aria-selected`,n),t.tabIndex=n?0:-1,Z(t.getAttribute(`aria-controls`)).hidden=!n}}for(let[e,t]of L8.entries())t.onclick=()=>R8(t),t.onkeydown=t=>{let n=L8.length,r={ArrowLeft:(e+n-1)%n,ArrowRight:(e+1)%n,Home:0,End:n-1}[t.key];r!==void 0&&(t.preventDefault(),t.stopPropagation(),R8(L8[r]),L8[r].focus())};R8(Z(`tabBoat`)),Z(`settings`).onclick=()=>I8(`prefs`),Z(`howTo`).onclick=()=>{B4.close(),I8(`guide`)},Z(`guideDone`).onclick=()=>B4.close();var z8={drive:zp.drive,draft:zp.draft,limit:zp.limit,motor:zp.motor,small:Bp,maxTrim:B3,balance:!!a3.max,cat:zp.cat},B8=ev(z8),V8=null,H8=0;function U8(){return R3||X3||!Y4.up&&!e3.some((e,t)=>e&&t<H3)||T4<.5?null:Q0(z8,T4,Tg(E4),e3,x3[S3][0],a3.level,a3.jib,Y4.up?Y4:null)}function W8(){performance.now()-H8>300&&(H8=performance.now(),V8=U8());let e=V8===null||_4<-.05?``:` / `+Y.speed(V8);Z(`speedTarget`).textContent!==e&&(Z(`speedTarget`).textContent=e)}function G8(){let e=Z(`polar`).getContext(`2d`),t=B8(T4,e3,x3[S3][0],a3.level,a3.jib,Y4.up?Y4:null),n=U8(),r=Math.max(1,Math.ceil(Math.max(t.top,Tg(_4))*+Y.speed(1,4))),i=270/r*Y.speed(1,4),a=(e,t)=>[40+q(e*Eg)*t*i,320-Cg(e*Eg)*t*i];e.clearRect(0,0,480,640),e.lineWidth=1.5,e.font=`500 20px Inter Variable`,e.textBaseline=`middle`;for(let t=1;t<=r;t++)e.beginPath(),e.arc(40,320,t*270/r,-wg/2,wg/2),e.strokeStyle=t===r?`#ffffff66`:`#ffffff26`,e.stroke(),(t===r||r<=6||t%2==0)&&(e.fillStyle=`#b9cdd9`,e.textAlign=`left`,e.fillText(t,46+t*270/r,332));for(let t=0;t<=180;t+=30){let[n,i]=a(t,r/+Y.speed(1,4));Z_(e,[[40,320],[n,i]],`#ffffff26`,1.5),e.fillStyle=`#b9cdd9`,e.textAlign=t===0||t===180?`center`:`left`,e.fillText(t+`°`,40+q(t*Eg)*292+(t%180?2:22),320-Cg(t*Eg)*292)}e.fillStyle=`#dafaf7`,e.textAlign=`left`,e.fillText(Y.speedUnit,316,356),e.beginPath(),e.moveTo(40,320),e.arc(40,320,270,-wg/2,-wg/2+31*Eg),e.closePath(),e.fillStyle=`#ff89741f`,e.fill(),Z_(e,t.points.map(e=>a(e.angle,e.speed)),`#83eeed`,4);let o=(t,n,r,i)=>{let[o,s]=a(t.angle,t.speed);e.beginPath(),e.arc(o,s,8,0,wg*2),e.fillStyle=n,e.fill(),e.strokeStyle=`#061a29`,e.lineWidth=2,e.stroke(),e.fillStyle=n,e.textAlign=o>230?`right`:`left`,e.fillText(r,o+(o>230?-14:14),s+(i?-18:18))};t.upwind&&o(t.upwind,`#9fe3c9`,`Best upwind `+t.upwind.angle+`°`),t.downwind&&o(t.downwind,`#9fe3c9`,`Best downwind `+t.downwind.angle+`°`,!0);let[s,c]=a(Tg(E4),Tg(_4));Z_(e,[[40,320],a(Tg(E4),r/+Y.speed(1,4))],`#ffb15c88`,2),e.beginPath(),e.arc(s,c,9,0,wg*2),e.fillStyle=`#ff8e3a`,e.fill(),e.strokeStyle=`white`,e.lineWidth=2.5,e.stroke(),Z(`polarName`).textContent=U3(zp)+a3.summary()+(Y4.up?` · Spinnaker`:``)+` · `+Y.speed(T4,0)+` `+Y.speedUnit+` wind`;let l=Y.speed(Tg(_4))+` `+Y.speedUnit;Z(`polarNow`).textContent=R3?`Under power: no sailing target. Making `+l+`.`:n===null?`No sail set, so no target.`:`Wind `+Math.round(Tg(E4))+`° off the bow · Target `+Y.speed(n)+` `+Y.speedUnit+` · Making `+l+(n>.3?` (`+Math.round(100*Tg(_4)/n)+`%)`:``),Z(`polarBest`).textContent=t.upwind?`Best upwind `+t.upwind.angle+`° · `+Y.speed(t.upwind.vmg)+` `+Y.speedUnit+` made good to windward. Best downwind `+t.downwind.angle+`° · `+Y.speed(-t.downwind.vmg)+` `+Y.speedUnit+` made good.`:`Nothing to sail with: no wind or no sail.`}Z(`log`).onclick=()=>{B4.open&&B4.close(),I8(`polarView`),G8()},Z(`log`).onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),Z(`log`).click())},Z(`polarDone`).onclick=()=>B4.close();var K8=0,q8=!1;function J8(){let e=performance.now(),t=Math.min(.1,(e-K8)/1e3),n=Z(`lens`);K8=e;let r=A3.step(t,Z(`lensDrops`).checked&&b4!==3&&b4!==4?Q3.wet:0,Z(`reduced`).checked||T3.few);if(!r.length&&!q8)return;let i=Math.ceil(innerWidth/2),a=Math.ceil(innerHeight/2);(n.width!==i||n.height!==a)&&(n.width=i,n.height=a);let o=n.getContext(`2d`),s=Math.max(i,a);o.clearRect(0,0,i,a);for(let e of r){let t=e.x*i,n=e.y*a,r=e.r*s,c=nv(e),l=o.createRadialGradient(t,n-r*.25,r*.1,t,n,r);l.addColorStop(0,`rgba(255,255,255,`+.22*c+`)`),l.addColorStop(.75,`rgba(200,225,240,`+.1*c+`)`),l.addColorStop(1,`rgba(10,30,45,`+.42*c+`)`),o.fillStyle=l,o.beginPath(),o.ellipse(t,n,r*.9,r*1.1,0,0,wg*2),o.fill(),o.fillStyle=`rgba(255,255,255,`+.5*c+`)`,o.beginPath(),o.arc(t-r*.3,n-r*.42,r*.16,0,wg*2),o.fill()}q8=r.length>0}function Y8(e){S3=(e+x3.length)%x3.length,Z(`crewAt`).textContent=x3[S3][1],Z(`crew`).setAttribute(`aria-label`,`Crew `+x3[S3][1].toLowerCase()+`. Press to move them.`),Qv(x3[S3][0]),H8=-1/0}if(zp.cat){Z(`crewControl`).hidden=!1;for(let e of document.querySelectorAll(`.catOnly`))e.hidden=!1;Z(`crew`).onclick=()=>Y8(S3+1),Y8(1)}j3=!!ub.lesson,Z(`lessonOffer`).hidden=j3||db||!!I4,document.body.classList.toggle(`offering`,!Z(`lessonOffer`).hidden);var X8=()=>({heading:g4,wind:E4,speed:Tg(_4),power:Q4[0],sail:e3[0],motor:R3,moored:!!X3,breeze:T4});function Z8(){d3.leave(),document.body.classList.remove(`lessoning`),Z(`lesson`).hidden=!0}function Q8(){if(!d3.active)return;let e=performance.now(),t=d3.update(X8(),Math.min(.25,(e-M3)/1e3));if(M3=e,t.finished){Z(`lessonStep`).textContent=`LESSON COMPLETE`,Z(`lessonTitle`).textContent=`Well sailed`,Z(`lessonText`).textContent=`You have steered, found the no-go zone, trimmed for power, tacked and gybed. That is most of sailing. The How to sail guide (?) has the rest.`,Z(`lessonHint`).textContent=``,Z(`lessonBar`).firstElementChild.style.width=`100%`,Z(`lessonSkip`).hidden=!0,Z(`lessonLeave`).textContent=`Done`,Z(`lesson`).dataset.step=`done`;return}let n=Z(`lesson`);n.dataset.step!==t.id&&(n.dataset.step=t.id,Z(`lessonStep`).textContent=`STEP `+t.number+` OF `+t.of,Z(`lessonTitle`).textContent=t.title,Z(`lessonText`).textContent=t.text+(t.keys&&matchMedia(`(pointer: fine)`).matches?` `+t.keys:``)),Z(`lessonHint`).textContent!==t.blocked&&(Z(`lessonHint`).textContent=t.blocked),Z(`lessonBar`).firstElementChild.style.width=Math.round(t.progress*100)+`%`}Z(`lessonStart`).onclick=Z(`lessonGuide`).onclick=function(){j3=!0,Z(`lessonOffer`).hidden=!0,document.body.classList.remove(`offering`),B4.open&&B4.close(),Z(`auto`).checked=!1,d3.start(X8()),M3=performance.now(),document.body.classList.add(`lessoning`),Z(`lesson`).hidden=!1,Z(`lessonSkip`).hidden=!1,Z(`lessonLeave`).textContent=`Leave lesson`,Fb(),Q8()},Z(`lessonLater`).onclick=()=>{j3=!0,Z(`lessonOffer`).hidden=!0,document.body.classList.remove(`offering`),Fb()},Z(`lessonSkip`).onclick=()=>{d3.skip(X8()),Q8()},Z(`lessonLeave`).onclick=Z8;function $8(e){return k0(e.seconds)+` · `+Y.distance(e.metres)+` · avg `+Y.speed(e.knots)+` `+Y.speedUnit+` · top `+Y.speed(e.topSpeed)+` `+Y.speedUnit+` · `+e.weather+`, wind `+Y.speed(e.wind,0)+` `+Y.speedUnit+`, peak `+Y.speed(e.topWind,0)}function ex(){Z(`journalName`).textContent=kp.name+` · `+zp.name;let e=l3.totals;Z(`journalSail`).textContent=e.seconds?$8(D0(e,{weather:Z(`scenario`).selectedOptions[0]?.textContent||``})):`Not under way yet.`,Z(`journalClose`).disabled=!l3.worth,Z(`journalList`).replaceChildren(...u3.map((e,t)=>{let n=document.createElement(`li`),r=document.createElement(`div`),i=document.createElement(`b`),a=document.createElement(`span`),o=document.createElement(`button`);return i.textContent=e.lake+` · `+e.boat+(e.started?` · `+new Date(e.started).toLocaleDateString(void 0,{month:`short`,day:`numeric`,year:`numeric`,timeZone:`UTC`}):``),a.textContent=$8(e),o.textContent=`Delete`,o.setAttribute(`aria-label`,`Delete the entry for `+i.textContent),o.onclick=()=>{confirm(`Delete this log entry?`)&&ib(u3.filter((e,n)=>n!==t))&&ex()},r.append(i,a),n.append(r,o),n}))}Z(`openLog`).onclick=()=>{B4.close(),I8(`journal`),ex()},Z(`journalClose`).onclick=()=>{ob()&&(Fb(!0),ex())},Z(`journalDone`).onclick=()=>B4.close();var tx=document.querySelector(`header`);if(tx.onclick=()=>{R8(Z(`tabBoat`)),I8(`prefs`),Z(`prefsBoat`).scrollTop=0},tx.onkeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),tx.click())},K)for(let e of Array.from(Z(`rate`).options))+e.value>5&&e.remove();Z(`map`).onclick=()=>I8(`atlas`),Z(`close`).onclick=Z(`resume`).onclick=()=>B4.close(),B4.onclick=e=>{e.target===B4&&!B4.matches(`:hover`)&&B4.close()};for(let e of document.querySelectorAll(`.reset`))e.onclick=()=>{I4?location.reload():ob()&&(pp(Op,Rp),sb(),A8(),B4.close())};for(let e of document.querySelectorAll(`#strength,#direction`))e.oninput=t=>{t&&(Pb=!0,e.id===`strength`&&(fb[Op]=+e.value)),e.previousElementSibling.textContent=e.value+(e.id===`strength`?` kn`:`°`),e.id===`strength`&&(Z(`beaufort`).value=Y6(+e.value))},e.oninput();var{resetInput:nx,updateSteering:rx,dragging:ix}=L1({get view(){return b4},set view(e){b4=e},get zoom(){return C4},set zoom(e){C4=e},get elev(){return S4},set elev(e){S4=e},get yaw(){return x4},set yaw(e){x4=e},get rudder(){return V4},get sightYaw(){return v6},set sightYaw(e){v6=e},get sightAlt(){return y6},set sightAlt(e){y6=e},get sight(){return g6},get magnification(){return _6},get crewPlace(){return S3},get order(){return z3},manualHelm(){j4!==`off`&&Zb(`off`)},get helm(){return H4},set helm(e){e&&this.manualHelm(),H4=e},get walker(){return m3}},{keys:z4,panel:B4,sailKeys:q4,sailsCount:H3,trims:W4,maxTrim:B3,vessel:zp,small:Bp,raised:e3,cam:Og,wheel:ky,show:I8,binoculars:eb,toggleRadar:c4,changeCamera:P8,recenter:m(()=>!B4.open&&!document.hidden&&(g6?`sight`:b4===1&&!m3?`cockpit`:null),({pan:e,tilt:t})=>{g6?(v6=$m(v6+e),y6=m4(y6+t,-65,89)):(x4-=e*Eg,S4=m4(S4+t*Eg,-.89,1.48))},()=>{g6?(v6=m3?m3.a:g4,y6=0):(x4=0,S4=Bp?-.29:-.19)}),secure:Kb,plan:a3,moveCrew:Y8,setMotor:cb,setSail:lb,feet:h3,setAshore:Gb});