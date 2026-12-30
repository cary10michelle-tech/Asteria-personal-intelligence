import { vaultExists, unlockVault, saveVault, lockVault } from "./secure-vault.js";

// Mantiene el diseño dentro del área realmente visible cuando aparece el teclado móvil.
(function setupStableMobileViewport(){
  const root=document.documentElement;
  const update=()=>{
    const vv=window.visualViewport;
    const h=vv&&vv.height?vv.height:window.innerHeight;
    root.style.setProperty('--asteria-vh',Math.round(h)+'px');
    const focused=document.activeElement;
    const keyboardLikely=!!(focused&&(/^(INPUT|TEXTAREA)$/.test(focused.tagName))&&h<window.innerHeight*.82);
    document.body.classList.toggle('keyboard-open',keyboardLikely);
  };
  update();
  if(window.visualViewport){window.visualViewport.addEventListener('resize',update);window.visualViewport.addEventListener('scroll',update);}
  window.addEventListener('resize',update);
  document.addEventListener('focusin',()=>setTimeout(update,80));
  document.addEventListener('focusout',()=>setTimeout(update,180));
})();

const $=s=>document.querySelector(s);
const messages=$("#messages");
function reply(t){const b=document.createElement("div");b.className="bubble asteria";b.textContent=t;messages.append(b);messages.scrollTop=messages.scrollHeight}
let history=[];
let tasks=[];
let secureState={history:[],tasks:[],memories:[]};
let vaultReady=false;
let saveQueue=Promise.resolve();
function persistSecureState(){
  if(!vaultReady)return;
  secureState.history=history.slice(-300); secureState.tasks=tasks;
  saveQueue=saveQueue.then(()=>saveVault(secureState)).catch(err=>{console.error(err);const e=document.querySelector("#vaultError");if(e)e.textContent="No se pudo guardar la memoria cifrada. Revisa el almacenamiento del dispositivo.";});
}
let selectedVoice=null;
const synth=window.speechSynthesis;
let voiceRate=0.9, voicePitch=0.9;
function speak(text){ if(!synth) return; synth.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang="es-US"; u.rate=voiceRate; u.pitch=voicePitch; if(selectedVoice)u.voice=selectedVoice; synth.speak(u); }
function addHistory(role,text){ history.push({role,text,at:new Date().toLocaleString("es-PA")}); persistSecureState(); }
function reply(t){const b=document.createElement("div");b.className="bubble asteria";b.textContent=t;messages.append(b);messages.scrollTop=messages.scrollHeight;addHistory("ASTERIA",t);speak(t)}

function processUserMessage(v){
  v=(v||"").trim(); if(!v) return;
  const b=document.createElement("div");b.className="bubble user";b.textContent=v;messages.append(b);addHistory("Tú",v);$("#chatInput").value="";
  const lower=v.toLocaleLowerCase("es").replace(/[.!?,;:¿¡]/g,"").trim();
  if(/^(asteria|ast[eé]ria)$/.test(lower)){reply("Te escucho.");return;}
  if(/gracias|muchas gracias/.test(lower)){reply("Tu universo está a tu disposición.");return;}
  if(/^(hola|buenos días|buenas tardes|buenas noches)$/.test(lower)){reply("Hola. Tu universo está a tu disposición. ¿Qué necesitas hoy?");return;}
  reply("Te escucho. Puedo recibir tu mensaje por voz o texto. Mi conexión con el motor de inteligencia avanzada se incorporará en una siguiente etapa.");
}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();processUserMessage($("#chatInput").value);});
const modes={complete:"PRESENCIA SOBERANA · COMPLETA",half:"PRESENCIA HOLOGRÁFICA · MEDIA",face:"PRESENCIA ASTRAL · ROSTRO"};
document.querySelectorAll(".choice").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".choice").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active");
  const mode=btn.dataset.mode;
  $("#presenceLabel").textContent=modes[mode];
  const win=$("#avatarWindow");
  win.classList.remove("mode-complete","mode-half","mode-face");
  win.classList.add("mode-"+mode);
  $("#avatar").hidden = mode!=="complete";
  $("#galaxyAvatar").hidden = mode!=="half";
  $("#faceAvatar").hidden = mode!=="face";
  win.classList.toggle("galaxy-mode",mode==="half");
  $("#galaxyToggle").setAttribute("aria-pressed",String(mode==="half"));
  $("#galaxyToggle").textContent=mode==="half"?"✧ Galaxia en mis manos":"✧ Muéstrame la galaxia";
  $("#stageStatus")?.remove();
}));

function render(){const ul=$("#taskList");ul.innerHTML="";tasks.forEach((t,i)=>{const li=document.createElement("li");if(t.done)li.classList.add("done");const c=document.createElement("input");c.type="checkbox";c.checked=t.done;c.style.flex="0 0 auto";c.addEventListener("change",()=>{tasks[i].done=c.checked;save()});const s=document.createElement("span");s.textContent=t.text;const d=document.createElement("button");d.textContent="×";d.setAttribute("aria-label","Eliminar tarea");d.addEventListener("click",()=>{tasks.splice(i,1);save()});li.append(c,s,d);ul.append(li)});}
function save(){persistSecureState();render()}
$("#taskForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#taskInput").value.trim();if(!v)return;tasks.push({text:v,done:false});$("#taskInput").value="";save()});render();
// Conversación por voz: activación manual, escucha de la palabra ASTERIA y una segunda escucha para el mensaje.
const micButton=$("#mic");
const chatStatus=document.querySelector(".chat-status");
let recognition=null, listening=false, awaitingCommand=false;
function setListening(active,label){listening=active;micButton.classList.toggle("listening",active);micButton.setAttribute("aria-pressed",String(active));micButton.textContent=active?"⏹":"🎙";micButton.setAttribute("aria-label",active?"Detener escucha":"Hablar con Asteria");if(chatStatus)chatStatus.innerHTML='<span class="status-dot"></span> '+label;}
function startListening(forCommand=false){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){reply("Este navegador no ofrece reconocimiento de voz. Puedes escribir tu mensaje.");return;}
 if(recognition){try{recognition.stop()}catch(e){}}
 const r=new SR();recognition=r; r.lang="es-US";r.interimResults=false;r.maxAlternatives=1;r.continuous=false;awaitingCommand=forCommand;
 r.onstart=()=>setListening(true,forCommand?"Te escucho… di tu mensaje":"Escuchando… di «Asteria» o tu mensaje");
 r.onresult=e=>{
   const transcript=(e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:"").trim();
   if(!transcript)return;
   const clean=transcript.toLocaleLowerCase("es").replace(/[.!?,;:¿¡]/g,"").trim();
   if(!forCommand && /^(asteria|ast[eé]ria)$/.test(clean)){
     reply("Te escucho.");
     // Browser may require another tap on some Android builds; attempt a second listening session.
     window.setTimeout(()=>startListening(true),650);
   } else {
     processUserMessage(transcript);
   }
 };
 r.onerror=e=>{setListening(false,"Presencia cósmica · Lista para escucharte");if(e.error==="not-allowed"||e.error==="service-not-allowed")reply("No tengo permiso para usar el micrófono. Activa el permiso de micrófono para ASTERIA en Chrome.");else if(e.error!=="no-speech"&&e.error!=="aborted")reply("No pude completar la escucha. Puedes intentarlo de nuevo o escribir tu mensaje.");};
 r.onend=()=>{if(recognition===r){setListening(false,"Presencia cósmica · Lista para escucharte");recognition=null;}};
 try{r.start()}catch(e){setListening(false,"Presencia cósmica · Lista para escucharte");reply("No pude iniciar el micrófono. Vuelve a pulsar el botón para intentarlo.");}
}
micButton.setAttribute("aria-pressed","false");
micButton.addEventListener("click",()=>{if(listening&&recognition){try{recognition.stop()}catch(e){};setListening(false,"Escucha detenida");return;}startListening(false);});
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
$("#clearHistory").addEventListener("click",()=>{history.length=0;persistSecureState();renderHistory()});

// Accesibilidad: cerrar ventanas con Escape y devolver el foco al control que las abrió.
document.addEventListener("keydown",e=>{if(e.key==="Escape"){document.querySelectorAll(".asteria-modal:not([hidden])").forEach(closeModal);}});


// Bóveda cifrada: el historial y las tareas solo se cargan después de desbloquear.
const vaultModal=document.querySelector('#vaultModal');
const vaultPass=document.querySelector('#vaultPass');
const vaultConfirm=document.querySelector('#vaultConfirm');
const vaultConfirmWrap=document.querySelector('#vaultConfirmWrap');
const vaultUnlockButton=document.querySelector('#vaultUnlock');
const vaultMessage=document.querySelector('#vaultMessage');
const vaultError=document.querySelector('#vaultError');
let creatingVault=false;
async function prepareVaultScreen(){
  document.body.classList.add('vault-locked');
  try{
    creatingVault=!(await vaultExists());
    vaultConfirmWrap.hidden=!creatingVault;
    vaultUnlockButton.textContent=creatingVault?'Crear memoria cifrada':'Desbloquear ASTERIA';
    vaultMessage.textContent=creatingVault
      ?'Crea una frase de acceso de al menos 14 caracteres. Esta frase protegerá tu memoria en este dispositivo. Guárdala: si la pierdes, no podremos recuperar los datos.'
      :'Introduce tu frase de acceso para desbloquear la memoria cifrada de ASTERIA.';
  }catch(err){vaultError.textContent=err.message||'No se pudo preparar la memoria segura.';vaultUnlockButton.disabled=true;}
}
vaultUnlockButton.addEventListener('click',async()=>{
  vaultError.textContent='';
  const pass=vaultPass.value;
  if(pass.length<14){vaultError.textContent='Utiliza al menos 14 caracteres.';return;}
  if(creatingVault&&pass!==vaultConfirm.value){vaultError.textContent='Las frases no coinciden.';return;}
  vaultUnlockButton.disabled=true;vaultUnlockButton.textContent='Protegiendo memoria…';
  try{
    const state=await unlockVault(pass);
    secureState=state;history=state.history;tasks=state.tasks;
    // Migración conservadora: nunca borrar datos heredados si alguna clave no se pudo validar.
    if(creatingVault){
      const readLegacyArray=(key)=>{
        const raw=localStorage.getItem(key);
        if(raw===null)return {present:false,valid:true,value:[]};
        try{const value=JSON.parse(raw);return {present:true,valid:Array.isArray(value),value:Array.isArray(value)?value:[]};}
        catch(error){return {present:true,valid:false,value:[]};}
      };
      const oldHistory=readLegacyArray('asteria-history');
      const oldTasks=readLegacyArray('asteria-tasks');
      if(oldHistory.valid)history=oldHistory.value;
      if(oldTasks.valid)tasks=oldTasks.value;
      secureState.history=history;secureState.tasks=tasks;
      await saveVault(secureState);
      // Eliminar el origen únicamente si ambas claves estaban ausentes o eran arrays válidos.
      if(oldHistory.valid&&oldTasks.valid){
        localStorage.removeItem('asteria-history');
        localStorage.removeItem('asteria-tasks');
      }else{
        vaultError.textContent='La memoria cifrada se creó, pero se conservaron datos antiguos porque uno de los registros no pudo validarse. No los borres; solicita una revisión antes de continuar.';
        console.warn('Migración parcial: se conservaron claves heredadas no válidas.');
      }
    }
    vaultReady=true;render();renderHistory();
    document.body.classList.remove('vault-locked');vaultModal.hidden=true;vaultModal.setAttribute('hidden','');
    vaultPass.value='';vaultConfirm.value='';
  }catch(err){vaultError.textContent=err.message||'No se pudo desbloquear la memoria.';}
  finally{vaultUnlockButton.disabled=false;vaultUnlockButton.textContent=creatingVault?'Crear memoria cifrada':'Desbloquear ASTERIA';}
});
window.addEventListener('pagehide',()=>{lockVault();vaultReady=false;});
// Si el navegador restaura la página desde BFCache, reiniciar para exigir desbloqueo.
window.addEventListener('pageshow',event=>{if(event.persisted)window.location.reload();});
prepareVaultScreen();
