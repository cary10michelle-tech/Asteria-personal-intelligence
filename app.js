const $=s=>document.querySelector(s);
// Retira únicamente el glifo ✧ superpuesto dentro de la figura; no altera imágenes ni otros efectos.
function removeFloatingStar(){
  const stageAvatar=document.querySelector("#avatarWindow");
  if(!stageAvatar) return;
  stageAvatar.querySelectorAll("*").forEach(el=>{
    if(el.children.length===0 && el.textContent.trim()==="✧") el.remove();
  });
  stageAvatar.querySelectorAll(".sparkle,.sparkle-a,.sparkle-b,.sparkle-c").forEach(el=>el.remove());
}
removeFloatingStar();

const messages=$("#messages");
function reply(t){const b=document.createElement("div");b.className="bubble asteria";b.textContent=t;messages.append(b);messages.scrollTop=messages.scrollHeight}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#chatInput").value.trim();if(!v)return;const b=document.createElement("div");b.className="bubble user";b.textContent=v;messages.append(b);$("#chatInput").value="";const lower=v.toLocaleLowerCase("es");if(/gracias|muchas gracias/.test(lower)){reply("Tu universo está a tu disposición.");}else{reply("Te escucho. Esta interfaz todavía es una maqueta: el motor de inteligencia y la voz se conectarán en una siguiente etapa.");}});
const modes={complete:"PRESENCIA SOBERANA · COMPLETA",half:"PRESENCIA HOLOGRÁFICA · MEDIA",face:"PRESENCIA ASTRAL · ROSTRO"};
document.querySelectorAll(".choice").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".choice").forEach(x=>x.classList.remove("active"));btn.classList.add("active");$("#presenceLabel").textContent=modes[btn.dataset.mode];const win=$("#avatarWindow");win.classList.remove("mode-complete","mode-half","mode-face");win.classList.add("mode-"+btn.dataset.mode);
  if(btn.dataset.mode==="half"){win.classList.add("galaxy-mode");$("#galaxyToggle").setAttribute("aria-pressed","true");$("#galaxyToggle").textContent="✧ Galaxia en mis manos";}
  else{win.classList.remove("galaxy-mode");$("#galaxyToggle").setAttribute("aria-pressed","false");$("#galaxyToggle").textContent="✧ Muéstrame la galaxia";}
  $("#stageStatus")?.remove();}));
let tasks=JSON.parse(localStorage.getItem("asteria-tasks")||"[]");
function render(){const ul=$("#taskList");ul.innerHTML="";tasks.forEach((t,i)=>{const li=document.createElement("li");if(t.done)li.classList.add("done");const c=document.createElement("input");c.type="checkbox";c.checked=t.done;c.style.flex="0 0 auto";c.addEventListener("change",()=>{tasks[i].done=c.checked;save()});const s=document.createElement("span");s.textContent=t.text;const d=document.createElement("button");d.textContent="×";d.setAttribute("aria-label","Eliminar tarea");d.addEventListener("click",()=>{tasks.splice(i,1);save()});li.append(c,s,d);ul.append(li)});}
function save(){localStorage.setItem("asteria-tasks",JSON.stringify(tasks));render()}
$("#taskForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#taskInput").value.trim();if(!v)return;tasks.push({text:v,done:false});$("#taskInput").value="";save()});render();
$("#mic").addEventListener("click",()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){reply("El dictado por voz no está disponible en este navegador. Puedes escribir tu mensaje.");return;}const r=new SR();r.lang="es-PA";r.interimResults=false;r.onresult=e=>{$("#chatInput").value=e.results[0][0].transcript};r.onerror=()=>reply("No pude acceder al micrófono. Revisa los permisos del navegador.");r.start()});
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
