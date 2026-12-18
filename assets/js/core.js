const $=id=>document.getElementById(id), today=new Date(); today.setHours(0,0,0,0);
const iso=d=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")};
const addDays=(n)=>{let d=new Date(today);d.setDate(d.getDate()+n);return iso(d)};
let domains=[];try{domains=JSON.parse(localStorage.getItem("domainops_data_v4")||"[]");if(!Array.isArray(domains))domains=[];}catch(e){domains=[];}
let currentPage="overview";
const save=()=>{try{localStorage.setItem("domainops_data_v4",JSON.stringify(domains))}catch(e){alert("Browser storage unavailable or full. Export JSON before closing this page.")}};
const daysLeft=d=>d?Math.round((Date.parse(d+"T00:00:00Z")-Date.parse(iso(new Date())+"T00:00:00Z"))/86400000):NaN;
const effectiveStatus=d=>d.status==="Expired"||daysLeft(d.expiry)<0?"Expired":d.status;
const risk=d=>effectiveStatus(d)==="Expired"?"Critical":daysLeft(d.expiry)<=30?"High":daysLeft(d.expiry)<=60||d.status==="Pending"?"Medium":!d.expiry||d.status==="Unknown"?"Unknown":"Low";
const money=(n,c)=>n==null?"Unknown":(c?(/^[A-Z]{3}$/.test(c)?c+" ":""):"")+Number(n).toFixed(2)+(c?"":" (currency unknown)");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const badge=(v,cl="")=>`<span class="pill ${cl||String(v).toLowerCase().replaceAll(" ","")}">${esc(v)}</span>`;
function filtered(){let q=$("globalSearch").value.toLowerCase(),src=$("sourceFilter").value,prov=$("providerFilter").value,pri=$("priorityFilter").value,st=$("statusFilter").value,from=$("dateFrom").value,to=$("dateTo").value;return domains.filter(d=>(!q||(d.domain+" "+d.provider+" "+d.source).toLowerCase().includes(q))&&(!src||d.source===src)&&(!prov||d.provider===prov)&&(!pri||d.priority===pri)&&(!st||effectiveStatus(d)===st)&&(!from||d.expiry&&d.expiry>=from)&&(!to||d.expiry&&d.expiry<=to))}
function kpi(name,val,hint,cls="blue"){return `<div class="kpi"><div class="name">${name}</div><div class="value ${cls}">${val}</div><div class="hint">${hint}</div></div>`}
function setKpis(target,items){$(target).innerHTML=items.join("")}
