const $=s=>document.querySelector(s);
const messages=$("#messages");
function reply(t){const b=document.createElement("div");b.className="bubble asteria";b.textContent=t;messages.append(b);messages.scrollTop=messages.scrollHeight}
const history=[];
let selectedVoice=null;
const synth=window.speechSynthesis;
let voiceRate=0.9, voicePitch=0.9;
function speak(text){ if(!synth) return; synth.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang="es-US"; u.rate=voiceRate; u.pitch=voicePitch; if(selectedVoice)u.voice=selectedVoice; synth.speak(u); }
function addHistory(role,text){ history.push({role,text,at:new Date().toLocaleString("es-PA")}); try{localStorage.setItem("asteria-history",JSON.stringify(history.slice(-100)));}catch(e){} }
function reply(t){const b=document.createElement("div");b.className="bubble asteria";b.textContent=t;messages.append(b);messages.scrollTop=messages.scrollHeight;addHistory("ASTERIA",t);speak(t)}
try{const old=JSON.parse(localStorage.getItem("asteria-history")||"[]");old.forEach(x=>history.push(x));}catch(e){}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#chatInput").value.trim();if(!v)return;const b=document.createElement("div");b.className="bubble user";b.textContent=v;messages.append(b);addHistory("Tú",v);$("#chatInput").value="";const lower=v.toLocaleLowerCase("es");if(/gracias|muchas gracias/.test(lower)){reply("Tu universo está a tu disposición.");}else{reply("Te escucho. La interfaz de voz está preparada; la conexión con el motor de inteligencia se incorporará en una siguiente etapa.");}});
const modes={complete:"PRESENCIA SOBERANA · COMPLETA",half:"PRESENCIA HOLOGRÁFICA · MEDIA",face:"PRESENCIA ASTRAL · ROSTRO"};
document.querySelectorAll(".choice").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".choice").forEach(x=>x.classList.remove("active"));btn.classList.add("active");$("#presenceLabel").textContent=modes[btn.dataset.mode];const win=$("#avatarWindow");win.classList.remove("mode-complete","mode-half","mode-face");win.classList.add("mode-"+btn.dataset.mode);
  if(btn.dataset.mode==="half"){win.classList.add("galaxy-mode");$("#galaxyToggle").setAttribute("aria-pressed","true");$("#galaxyToggle").textContent="✧ Galaxia en mis manos";}
  else{win.classList.remove("galaxy-mode");$("#galaxyToggle").setAttribute("aria-pressed","false");$("#galaxyToggle").textContent="✧ Muéstrame la galaxia";}
  $("#stageStatus")?.remove();}));
let tasks=JSON.parse(localStorage.getItem("asteria-tasks")||"[]");
function render(){const ul=$("#taskList");ul.innerHTML="";tasks.forEach((t,i)=>{const li=document.createElement("li");if(t.done)li.classList.add("done");const c=document.createElement("input");c.type="checkbox";c.checked=t.done;c.style.flex="0 0 auto";c.addEventListener("change",()=>{tasks[i].done=c.checked;save()});const s=document.createElement("span");s.textContent=t.text;const d=document.createElement("button");d.textContent="×";d.setAttribute("aria-label","Eliminar tarea");d.addEventListener("click",()=>{tasks.splice(i,1);save()});li.append(c,s,d);ul.append(li)});}
function save(){localStorage.setItem("asteria-tasks",JSON.stringify(tasks));render()}
$("#taskForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#taskInput").value.trim();if(!v)return;tasks.push({text:v,done:false});$("#taskInput").value="";save()});render();
$("#mic").addEventListener("click",()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){reply("El dictado por voz no está disponible en este navegador. Puedes escribir tu mensaje.");return;}const r=new SR();r.lang="es-US";r.interimResults=false;r.onresult=e=>{$("#chatInput").value=e.results[0][0].transcript};r.onerror=()=>reply("No pude acceder al micrófono. Revisa los permisos del navegador.");r.start()});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}

const galaxyToggle=$("#galaxyToggle");
galaxyToggle.addEventListener("click",()=>{
  const win=$("#avatarWindow"), stage=document.querySelector(".stage");
  const active=!win.classList.contains("galaxy-mode");
  win.classList.toggle("galaxy-mode",active);
  stage.classList.toggle("galaxy-active",active);
  galaxyToggle.setAttribute("aria-pressed",String(active));
  galaxyToggle.textContent=active?"✧ Galaxia en mis manos":"✧ Muéstrame la galaxia";
  $("#presenceLabel").textContent=active?"PRESENCIA HOLOGRÁFICA · GALAXIA":"PRESENCIA CÓSMICA · ACTIVA";
});

// Ajustes de voz e historial: controles locales funcionales.
const settingsModal=$("#settingsModal"), historyModal=$("#historyModal");
function openModal(el){ if(!el) return; el.hidden=false; el.removeAttribute("hidden"); document.body.classList.add("modal-open"); }
function closeModal(el){ if(!el) return; el.hidden=true; el.setAttribute("hidden",""); if(!document.querySelector(".asteria-modal:not([hidden])")) document.body.classList.remove("modal-open"); }
const settingsButton=$("#settingsButton"), historyButton=$("#historyButton");
if(settingsButton) settingsButton.addEventListener("click",(event)=>{event.preventDefault();refreshVoices();openModal(settingsModal)});
if(historyButton) historyButton.addEventListener("click",(event)=>{event.preventDefault();renderHistory();openModal(historyModal)});

document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal($("#"+b.dataset.close))));
document.querySelectorAll(".asteria-modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m)}));
function refreshVoices(){if(!synth)return;const sel=$("#voiceSelect"),previous=sel.value;const voices=synth.getVoices().filter(v=>/^es(-|_)/i.test(v.lang));sel.innerHTML='<option value="">Voz predeterminada del dispositivo</option>';voices.forEach((v,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=v.name+" · "+v.lang;sel.append(o)});if(previous&&[...sel.options].some(o=>o.value===previous))sel.value=previous;}
if(synth){refreshVoices();synth.onvoiceschanged=refreshVoices;}
$("#voiceSelect").addEventListener("change",()=>{const voices=synth?synth.getVoices().filter(v=>/^es(-|_)/i.test(v.lang)):[];selectedVoice=voices[Number($("#voiceSelect").value)]||null;});
$("#rateRange").addEventListener("input",e=>{voiceRate=Number(e.target.value);$("#rateValue").value=voiceRate.toFixed(2)});
$("#pitchRange").addEventListener("input",e=>{voicePitch=Number(e.target.value);$("#pitchValue").value=voicePitch.toFixed(2)});
$("#testVoice").addEventListener("click",()=>speak("Te escucho. Tu universo está a tu disposición."));
$("#speakToggle").addEventListener("click",()=>{if(synth){synth.cancel();}});
function renderHistory(){const box=$("#historyItems");box.innerHTML="";if(!history.length){box.innerHTML='<p class="modal-note">Todavía no hay mensajes guardados en esta sesión.</p>';return;}history.slice(-60).reverse().forEach(x=>{const item=document.createElement("div");item.className="history-item";const who=document.createElement("strong");who.textContent=x.role;const body=document.createElement("p");body.textContent=x.text;const time=document.createElement("small");time.textContent=x.at;item.append(who,body,time);box.append(item)});}
$("#clearHistory").addEventListener("click",()=>{history.length=0;localStorage.removeItem("asteria-history");renderHistory()});

// Accesibilidad: cerrar ventanas con Escape y devolver el foco al control que las abrió.
document.addEventListener("keydown",e=>{if(e.key==="Escape"){document.querySelectorAll(".asteria-modal:not([hidden])").forEach(closeModal);}});
