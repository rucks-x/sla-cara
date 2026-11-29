let photos={},cur=null,sel=new Set(),dirty=false,shown=[];
const mk=(t,a,p)=>{const e=document.createElement(t);Object.assign(e,a);if(p)p.appendChild(e);return e};
const say=(t,bad)=>{$("msg").textContent=t;$("msg").style.color=bad?"var(--er)":"var(--tx)"};
const btn=(p,t,f,c,i,tt)=>{const b=mk("button",{className:"sm "+(c||"")},p);b.insertAdjacentHTML("afterbegin",ic(i));if(t)b.append(t);if(tt)b.title=tt;b.onclick=f;return b};
const IC={plus:`<path d="M12 5v14M5 12h14"/>`,back:`<path d="M19 12H5M12 19l-7-7 7-7"/>`,trash:`<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>`,file:`<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h8"/>`,edit:`<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>`,share:`<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>`,save:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>`,camera:`<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>`,image:`<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>`,moon:`<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>`,sun:`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,check:`<path d="M20 6L9 17l-5-5"/>`,restore:`<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>`,x:`<path d="M18 6L6 18M6 6l12 12"/>`,tag:`<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>`};
const ic=n=>IC[n]?`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`:"";
const lab=(b,t)=>{b.lastChild.nodeValue=t};
const PRE0="SÉRGIO BASTIAN",defPre=()=>{try{return localStorage.getItem("pre")||PRE0}catch(e){return PRE0}};
const DB=new Promise((ok,no)=>{const q=indexedDB.open("relatorios",1);q.onupgradeneeded=()=>q.result.createObjectStore("r",{keyPath:"id"});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const tx=async(m,f)=>{const d=await DB;return new Promise((ok,no)=>{const t=d.transaction("r",m),r=f(t.objectStore("r"));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error)})};
const all=()=>tx("readonly",s=>s.getAll()),put=o=>tx("readwrite",s=>s.put(o)),del=id=>tx("readwrite",s=>s.delete(id));
function addRow(box,max,cfg,v){if(box.children.length>=max)return;const r=mk("div",{className:"row"},box);const h=mk("div",{className:"rh"},r);mk("small",{textContent:cfg.t+" "+box.children.length},h);btn(h,"Excluir",()=>{if(box.children.length>1)r.remove();else r.querySelectorAll("input").forEach(i=>i.value="");[...box.children].forEach((e,k)=>e.querySelector("small").textContent=cfg.t+" "+(k+1));dirty=true;sum()},"l","trash","Excluir "+cfg.t.toLowerCase());cfg.f.forEach(f=>{mk("label",{textContent:f[1]},r);const i=mk("input",{type:f[2]||"text",inputMode:f[3]||"",placeholder:f[4]||"",value:v?v[f[0]]||"":""},r);i.dataset.k=f[0];i.oninput=sum})}
const vals=box=>[...box.children].map(r=>{const o={};r.querySelectorAll("input").forEach(i=>o[i.dataset.k]=i.value);return o});
const SV={t:"Item",f:[["d","Descrição do serviço"],["q","Qtd","text","decimal","1"],["u","Valor unitário (R$)","text","decimal"]]},MTR={t:"Material",f:[["m","Material"],["x","Detalhe / quantidade"],["v","Valor (R$)","text","decimal"]]};
const tot=d=>d.sv.reduce((a,o)=>a+N(o.q||1)*N(o.u),0)+d.mt.reduce((a,o)=>a+N(o.v),0);
function sum(){const s=vals($("sv")).reduce((a,o)=>a+N(o.q||1)*N(o.u),0),m=vals($("mt")).reduce((a,o)=>a+N(o.v),0);$("tsv").textContent="Subtotal: "+R(s);$("tmt").textContent="Subtotal: "+R(m);$("tot").textContent="Valor total: "+R(s+m)}
$("asv").onclick=()=>addRow($("sv"),8,SV);$("amt").onclick=()=>addRow($("mt"),4,MTR);
const ph=n=>{const p=photos[n];$("p"+n).hidden=$("x"+n).hidden=!p;if(p)$("p"+n).src=p.url;$("f"+n).value=$("k"+n).value=""};
async function shrink(f){const b=await createImageBitmap(f),s=Math.min(1,1200/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);c.getContext("2d").drawImage(b,0,0,c.width,c.height);return{url:c.toDataURL("image/jpeg",.8),w:c.width,h:c.height}}
["1","2"].forEach(n=>{const hf=async e=>{const f=e.target.files[0];if(!f)return;try{photos[n]=await shrink(f);ph(n);dirty=true}catch(x){say("Não consegui ler essa foto.",1)}};$("f"+n).onchange=hf;$("k"+n).onchange=hf;$("kb"+n).onclick=()=>$("k"+n).click();$("gb"+n).onclick=()=>$("f"+n).click();$("x"+n).onclick=()=>{delete photos[n];ph(n);dirty=true}});
document.querySelectorAll("[data-i]").forEach(e=>e.insertAdjacentHTML("afterbegin",ic(e.dataset.i)));
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches};
const thIcon=()=>{$("th").innerHTML=ic(isDark()?"sun":"moon");$("th").title=isDark()?"Modo claro":"Modo escuro"};
try{const s=localStorage.getItem("tema");if(s)document.documentElement.dataset.theme=s}catch(e){}
$("th").onclick=()=>{const n=isDark()?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("tema",n)}catch(e){}thIcon()};thIcon();
const DAY=864e5,TT={0:"Relatório",2:"Relatórios salvos",3:"Lixeira"};
let scr=0,org=0,bt=0;
const live=rs=>rs.filter(r=>!r.del),dead=rs=>rs.filter(r=>r.del),left=r=>Math.max(0,Math.ceil(30-(Date.now()-r.del)/DAY));
const two=(b,t,f)=>{b.onclick=()=>{if(!b.dataset.c){b.dataset.c=1;lab(b,"Confirmar?");b.classList.add("dg");setTimeout(()=>{delete b.dataset.c;lab(b,t);b.classList.remove("dg")},3000)}else f()}};
let tg=[],ftag="";
const BASE=[{id:"enviado",n:"Enviado",c:"#2e9e5b"},{id:"naoenviado",n:"Não enviado",c:"#7a869a"},{id:"pronto",n:"Pronto",c:"#2f80d1"},{id:"pendente",n:"Pendente",c:"#d9822b"}],EX={enviado:"naoenviado",naoenviado:"enviado",pronto:"pendente",pendente:"pronto"},PAL=["#8e44ad","#16a085","#c0392b","#d4ac0d","#e84393","#34495e"];
const custom=()=>{try{return JSON.parse(localStorage.getItem("tags"))||[]}catch(e){return[]}};
const saveC=a=>{try{localStorage.setItem("tags",JSON.stringify(a))}catch(e){}};
const allTags=()=>BASE.concat(custom()),tagOf=id=>allTags().find(t=>t.id===id);
function chip(box,t,on,f){const e=mk(f?"button":"span",{className:"chip"+(on?"":" off")},box);e.style.setProperty("--c",t.c);e.append(t.n);if(f)e.onclick=f;return e}
const chips=(box,ids)=>{box.innerHTML="";ids.map(tagOf).filter(Boolean).forEach(t=>chip(box,t,true))};
function pick(box,ids,ch){box.innerHTML="";allTags().forEach(t=>chip(box,t,ids.includes(t.id),()=>{const i=ids.indexOf(t.id);if(i>=0)ids.splice(i,1);else{ids.push(t.id);const x=ids.indexOf(EX[t.id]);if(x>=0)ids.splice(x,1)}ch();pick(box,ids,ch)}))}
function custList(){const b=$("tcu");b.innerHTML="";custom().forEach(t=>{const r=mk("div",{className:"ac"},b);chip(r,t,true);two(btn(r,"Excluir",null,"l","trash"),"Excluir",()=>{saveC(custom().filter(x=>x.id!==t.id));const i=tg.indexOf(t.id);if(i>=0)tg.splice(i,1);if(ftag===t.id)ftag="";custList();pick($("tgp"),tg,()=>dirty=true)})})}
$("tnb").onclick=()=>{$("tnw").hidden=!$("tnw").hidden;custList()};
$("tad").onclick=()=>{const n=$("tnm").value.trim();if(!n)return;if(allTags().some(t=>t.n.toLowerCase()===n.toLowerCase()))return say("Essa etiqueta já existe.",1);const a=custom();a.push({id:"c"+Date.now(),n,c:PAL[a.length%PAL.length]});saveC(a);$("tnm").value="";custList();pick($("tgp"),tg,()=>dirty=true)};
function ftChips(){const b=$("ft");b.innerHTML="";allTags().forEach(t=>chip(b,t,ftag===t.id,()=>{ftag=ftag===t.id?"":t.id;list()}))}
const mode=()=>{$("ban").hidden=$("dx").hidden=!cur;$("edn").textContent=cur?cur.fn:"";lab($("sb"),cur?"Salvar alterações":"Salvar")};
function fill(r){["cli","dat","nsv","mes","ord","eqp","obs"].forEach(i=>$(i).value=r[i]||"");$("pre").value=r.pre!==undefined?r.pre:(r.id?PRE0:defPre());$("sv").innerHTML="";$("mt").innerHTML="";(r.sv.length?r.sv:[null]).forEach(o=>addRow($("sv"),8,SV,o));(r.mt.length?r.mt:[null]).forEach(o=>addRow($("mt"),4,MTR,o));photos={...r.ph};ph("1");ph("2");sum();tg=[...(r.tg||[])];pick($("tgp"),tg,()=>dirty=true);dirty=false}
const reset=()=>{cur=null;fill({sv:[],mt:[],ph:{}});mode()};
const bar=()=>{const n=sel.size;$("fb").hidden=!n||scr!==2;$("fbf").hidden=scr!==1;$("fc").textContent=n+(n>1?" selecionados":" selecionado")};
const form=()=>{const g=i=>$(i).value.trim();return{cli:g("cli"),dat:g("dat"),nsv:g("nsv"),mes:g("mes"),ord:g("ord"),eqp:g("eqp"),pre:g("pre"),tg:[...tg],obs:g("obs"),sv:vals($("sv")).filter(o=>o.d.trim()),mt:vals($("mt")).filter(o=>o.m.trim()||o.v),ph:{...photos}}};
const dmy=v=>{const p=v.split("-");return p[2]+"/"+p[1]+"/"+p[0]};
const fname=d=>{const p=d.dat.split("-");return(d.cli+" - "+p[2]+"-"+p[1]+" "+d.nsv).replace(/[\\\/:*?"<>|]+/g,"-").toUpperCase()+".xlsx"};
async function xl(d){
const bin=atob(B64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
const wb=new ExcelJS.Workbook();await wb.xlsx.load(u.buffer);const ws=wb.worksheets[0],F='"R$" #,##0.00';
const S=(a,v,f)=>{const c=ws.getCell(a);c.value=typeof v==="string"?v.toUpperCase():v;if(f)c.numFmt=F};
S("G3",d.mes||null);S("A4","Nome do Cliente: "+d.cli);S("E4","Data do Serviço: "+dmy(d.dat));
if(d.ord)S("E5","Nº da Ordem: "+d.ord);if(d.eqp)S("A6","EQUIPAMENTO: "+d.eqp);S("A7","N° DO SERVIÇO: "+d.nsv);{const pr=d.pre===undefined?PRE0:d.pre;if(pr)S("A5","Prestador de Serviço: "+pr)}
if(d.obs){S("E6","Observação: "+d.obs);const c=ws.getCell("E6");c.alignment={...c.alignment,wrapText:true,vertical:"top"}}
let s=0,m=0;
d.sv.forEach((o,k)=>{const r=11+k,q=N(o.q||1),un=N(o.u),t=q*un;s+=t;S("B"+r,o.d.trim());S("E"+r,q);if(o.u!=="")S("F"+r,un,1);ws.getCell("G"+r).value={formula:"E"+r+"*F"+r,result:t};ws.getCell("G"+r).numFmt=F});
d.mt.forEach((o,k)=>{const r=23+k;m+=N(o.v);S("A"+r,o.m.trim());if(o.x.trim())S("D"+r,o.x.trim());if(o.v!=="")S("G"+r,N(o.v),1)});
ws.getCell("G19").value={formula:"SUM(G11:G18)",result:s};ws.getCell("G27").value={formula:"SUM(G23:G26)",result:m};ws.getCell("G41").value={formula:"G19+G27",result:s+m};
["G19","G27","G41"].forEach(a=>ws.getCell(a).numFmt=F);
ws.eachRow(r=>r.eachCell(c=>{if(c.type===ExcelJS.ValueType.String)c.value=c.value.toUpperCase()}));
[["1","A30",0,330],["2","D30",3,455]].forEach(([n,a,c,mw])=>{const p=d.ph[n];if(!p)return;ws.getCell(a).value=null;const k=Math.min(mw/p.w,185/p.h),id=wb.addImage({base64:p.url,extension:"jpeg"});ws.addImage(id,{tl:{col:c,row:29},ext:{width:Math.round(p.w*k),height:Math.round(p.h*k)}})});
return{fn:fname(d),buf:new Uint8Array(await wb.xlsx.writeBuffer())}}
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
async function saveF(f){if(window.Android)return Android.saveFile(f.fn,b64(f.buf));const dl=window.claude&&await claude.use("downloads");if(dl)return dl.save({filename:f.fn,data:f.buf});const a=mk("a",{href:URL.createObjectURL(new Blob([f.buf],{type:MT})),download:f.fn},document.body);a.click();a.remove()}
async function shareF(fs){if(window.Android)return Android.shareFiles(JSON.stringify(fs.map(f=>({name:f.fn,b64:b64(f.buf)}))));const files=fs.map(f=>new File([f.buf],f.fn,{type:MT}));if(navigator.canShare&&navigator.canShare({files})){try{return await navigator.share({files})}catch(x){if(x.name==="AbortError")return;if(x.name==="NotAllowedError")throw Error("Toque em Compartilhar de novo")}}throw Error("Compartilhar não funciona nesta tela. Use Salvar e envie pelo WhatsApp.")}
async function out(k,rs){try{say("Preparando...");const fs=[];for(const r of rs)fs.push(await xl(r));if(k==="save"){for(const f of fs)await saveF(f);say((window.Android?"Salvo em Downloads/Relatório: ":"Baixado: ")+fs.map(f=>f.fn).join(", "))}else{await shareF(fs);say("")}}catch(x){say("Erro: "+(x.message||x),1)}}

function go(n,o){if(n===1)org=o||0;scr=n;for(let i=0;i<4;i++)$("v"+i).hidden=i!==n;$("bk").hidden=!n;$("ttl").textContent=n===1?(cur?"Editando relatório":"Novo relatório"):TT[n];say("");if(n===0)home();if(n===2)list();if(n===3)trash();bar();scrollTo(0,0)}
function back(){if(scr===0)return false;if(scr===1&&dirty&&Date.now()-bt>4000){bt=Date.now();say("Há alterações não salvas. Toque em Voltar de novo para descartar.",1);return true}const t=scr===1?org:0;if(scr===1)reset();go(t);return true}
window.goBack=back;$("bk").onclick=back;
const edit=(r,o)=>{cur=r;fill(r);mode();go(1,o)};
const nova=o=>{reset();go(1,o)};
async function purge(){for(const r of await all()){if(r.del&&Date.now()-r.del>30*DAY){await del(r.id);continue}const f=fname(r);if(r.fn!==f){r.fn=f;await put(r)}}}
async function home(){const rs=await all(),L=live(rs).sort((a,b)=>b.ts-a.ts),m=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,7),M=L.filter(r=>r.dat.slice(0,7)===m);
$("c1").textContent=L.length;$("c2").textContent=dead(rs).length;$("mv").textContent=R(M.reduce((a,r)=>a+r.total,0));$("mn").textContent=M.length+(M.length===1?" relatório":" relatórios")+" com data neste mês";$("re").hidden=L.length>0;$("tc").innerHTML="";allTags().forEach(t=>{const n=L.filter(r=>(r.tg||[]).includes(t.id)).length;if(n||BASE.includes(t))chip($("tc"),t,true,()=>{ftag=t.id;go(2)}).append(" ("+n+")")});$("rc").innerHTML="";
L.slice(0,3).forEach(r=>{const c=mk("div",{className:"it"},$("rc"));mk("div",{className:"nm",textContent:r.fn},c);chips(mk("div",{className:"chips"},c),r.tg||[]);const a=mk("div",{className:"ac"},c);mk("span",{className:"pr",textContent:R(r.total)},a);btn(a,"Compartilhar",()=>out("share",[r]),"","share");btn(a,"Editar",()=>edit(r,0),"l","edit")})}
const match=r=>{const q=$("q").value.trim().toLowerCase();return(!q||r.fn.toLowerCase().includes(q)||r.cli.toLowerCase().includes(q))&&(!$("d1").value||r.dat>=$("d1").value)&&(!$("d2").value||r.dat<=$("d2").value)&&(!ftag||(r.tg||[]).includes(ftag))};
async function list(){ftChips();const L=live(await all()).sort((a,b)=>b.ts-a.ts);shown=L.filter(match);sel=new Set(shown.filter(r=>sel.has(r.id)).map(r=>r.id));$("em").hidden=shown.length>0;$("em").textContent=L.length?"Nenhum resultado para o filtro.":"Nenhum relatório salvo ainda.";$("all").checked=shown.length>0&&sel.size===shown.length;$("ls").innerHTML="";
shown.forEach(r=>{const c=mk("div",{className:"it"},$("ls")),t=mk("div",{className:"top"},c),ck=mk("input",{type:"checkbox",checked:sel.has(r.id)},t);ck.onchange=()=>{ck.checked?sel.add(r.id):sel.delete(r.id);$("all").checked=sel.size===shown.length;bar()};mk("div",{className:"nm",textContent:r.fn},t);
const a=mk("div",{className:"ac"},c);mk("span",{className:"pr",textContent:R(r.total)},a);
btn(a,"Compartilhar",()=>out("share",[r]),"","share");btn(a,"Editar",()=>edit(r,2),"l","edit");btn(a,"Salvar",()=>out("save",[r]),"l","save");
btn(a,"Excluir",async()=>{r.del=Date.now();await put(r);sel.delete(r.id);say("Movido para a lixeira: "+r.fn);list()},"l","trash");const tw=mk("div",{className:"ac"},c),ds=mk("div",{className:"chips"},tw),pk=mk("div",{className:"chips",hidden:true},c);r.tg=r.tg||[];chips(ds,r.tg);btn(tw,"Etiquetas",()=>{pk.hidden=!pk.hidden;if(!pk.hidden)pick(pk,r.tg,async()=>{await put(r);chips(ds,r.tg)})},"l","tag")});bar()}
async function trash(){await purge();const D=dead(await all()).sort((a,b)=>b.del-a.del);$("te").hidden=D.length>0;$("et").hidden=!D.length;$("tl").innerHTML="";
D.forEach(r=>{const c=mk("div",{className:"it"},$("tl"));mk("div",{className:"nm",textContent:r.fn},c);mk("div",{className:"s",textContent:"Apagado de vez em "+left(r)+" dia(s)"},c);const a=mk("div",{className:"ac"},c);mk("span",{className:"pr",textContent:R(r.total)},a);
btn(a,"Restaurar",async()=>{delete r.del;await put(r);say("Restaurado: "+r.fn);trash()},"","restore");two(btn(a,"Excluir de vez",null,"l","trash"),"Excluir de vez",async()=>{await del(r.id);trash()})})}
two($("et"),"Esvaziar lixeira",async()=>{for(const r of dead(await all()))await del(r.id);trash()});
["q","d1","d2"].forEach(i=>$(i).oninput=list);$("fl").onclick=()=>{["q","d1","d2"].forEach(i=>$(i).value="");ftag="";list()};
$("all").onchange=()=>{sel=new Set($("all").checked?shown.map(r=>r.id):[]);list()};
$("fs").onclick=async()=>out("share",(await all()).filter(r=>sel.has(r.id)).sort((a,b)=>b.ts-a.ts));
async function persist(){document.querySelectorAll(".bad").forEach(e=>e.classList.remove("bad"));const d=form(),bad=[];
["cli","dat","nsv"].forEach(i=>{if(!$(i).value.trim())bad.push($(i))});if(!d.sv.length){const e=$("sv").querySelector("input");if(e)bad.push(e)}
if(bad.length){bad.forEach(e=>e.classList.add("bad"));bad[0].scrollIntoView({block:"center"});say("Preencha os campos obrigatórios: cliente, data, serviço e n° do serviço.",1);return null}
try{d.id=cur?cur.id:Date.now()+"-"+Math.random().toString(36).slice(2,6);d.ts=Date.now();d.total=tot(d);d.fn=fname(d);await put(d);try{if(d.pre)localStorage.setItem("pre",d.pre)}catch(e){}cur=d;dirty=false;mode();$("ttl").textContent="Editando relatório";return d}catch(x){say("Erro ao guardar: "+(x.message||x),1);return null}}
$("sb").onclick=async()=>{const d=await persist();if(d)say("Salvo: "+d.fn)};
$("ss").onclick=async()=>{const d=await persist();if(!d)return;const t=org;reset();go(t);say("Salvo: "+d.fn)};
two($("dx"),"Excluir relatório",async()=>{if(!cur)return;cur.del=Date.now();await put(cur);const f=cur.fn,t=org;reset();go(t);say("Movido para a lixeira: "+f)});
$("shf").onclick=async()=>{const d=await persist();if(d)out("share",[d])};$("nw").onclick=()=>nova(0);$("nw2").onclick=()=>nova(2);$("gl").onclick=()=>{ftag="";go(2)};$("gt").onclick=()=>go(3);
$("v1").addEventListener("input",e=>{if(e.target.id!=="tnm")dirty=true});
reset();go(0);purge().then(()=>scr===0&&home()).catch(x=>say("Armazenamento indisponível: "+x,1));
