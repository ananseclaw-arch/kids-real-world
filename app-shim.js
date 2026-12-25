/* Kids Real World - app shell (job 1224-1927).
   The shared files (race3d.js + assets/, copied by tools/build.sh) expect a few things from the page they run in. This file provides them.
   Storage: ONE key, "krw_v1". Cache names start with "krw-". The other apps on the same address use other names, and this app never reads theirs. */
"use strict";
window.RW_NAME="Kids Real World";
const AR_KEY="krw_v1";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
function arNew(){return{v:1,name:"",xp:0,race:{},trophies:[],gpUp:{}};}
function arLoad(){try{const p=JSON.parse(localStorage.getItem(AR_KEY));if(p&&typeof p==="object"&&!Array.isArray(p))return Object.assign(arNew(),p);}catch(e){}return arNew();}
let P=arLoad();
function save(){try{localStorage.setItem(AR_KEY,JSON.stringify(P));}catch(e){}}
const app=$("app");
let arT=0;
function toast(msg){let t=$("arToast");if(!t){t=document.createElement("div");t.id="arToast";t.setAttribute("role","status");document.body.appendChild(t);}t.textContent=msg;t.classList.add("show");clearTimeout(arT);arT=setTimeout(()=>t.classList.remove("show"),3200);}
/* parts of the other host pages that this app does not have */
function sfx(){}function say(){}function sayAndThen(text,cb){if(typeof cb==="function")setTimeout(cb,0);}
function startEngine(){}function stopEngine(){}function syncProgress(){}function markTodayPlanDone(){}function awardTrophy(){}
function clearTimers(){}function closeOverlay(){}function showAnanseCorner(){}function ananseSVG(){return"";}
function defocus(){document.body.classList.remove("learningworld");}
function kdWebgl(){try{const c=document.createElement("canvas");return!!(c.getContext("webgl2")||c.getContext("webgl"));}catch(e){return false;}}
function loadThree(){return new Promise((res,rej)=>{if(window.THREE)return res();const s=document.createElement("script");s.src="vendor/three.r128.min.js";
  const to=setTimeout(()=>rej(new Error("timeout")),20000);s.onload=()=>{clearTimeout(to);res();};s.onerror=()=>{clearTimeout(to);s.remove();rej(new Error("load"));};document.head.appendChild(s);});}
/* there is no menu: every way out of the city leads to this page, with one button back in */
function arStop(text){defocus();app.innerHTML='<div class="ar-stop"><h1>Kids Real World</h1><p>'+esc(text)+'</p><button id="arGo">Try again</button></div>';$("arGo").onclick=()=>location.reload();}
function renderHome(){arStop("The city could not open. Check the connection and try again.");}
function arOpen(){
  if(!kdWebgl())return arStop("This device cannot show 3D graphics in this browser.");
  for(const f of["renderCircuits","renderRace","renderProfiles","renderRace2D","startRace2D"])window[f]=renderHome;   // the menus in the shared file are not part of this app
  arSound();gpRealWorld();}
/* phones allow sound only after a touch: the first one switches it on */
function arSound(){const ev=["pointerdown","touchend","click","keydown"],f=()=>{const c=GPA.ctx;if(c&&c.state!=="running"&&c.resume)c.resume().catch(()=>{});if(c&&c.state==="running")ev.forEach(t=>document.removeEventListener(t,f,true));};ev.forEach(t=>document.addEventListener(t,f,true));}
