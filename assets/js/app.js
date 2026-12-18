$("rawSearch").oninput=renderRaw;
$("importBtn").onclick=()=>$("fileInput").click();
$("fileInput").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{
 let parsed=parseImport(JSON.parse((await f.text()).replace(/^\uFEFF/,"")));
 rawRows=parsed.rows;domains=parsed.domains;importInfo=parsed.info;save();
 try{localStorage.setItem("domainops_import_v4",JSON.stringify({rows:rawRows,info:importInfo}));}catch(err){toast("Storage full: export before closing.");}
 fillFilters();$("tableSearch").value="";$("rawSearch").value="";$("clearFilters").click();renderRaw();showImportInfo();showPage(domains.length?"overview":"raw");toast("Loaded "+rawRows.length+" JSON rows");
 }catch(err){alert("Import failed: "+err.message);}finally{e.target.value="";}};
$("exportBtn").onclick=()=>{let blob=new Blob([JSON.stringify(domains.length?domains:rawRows,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="domain-management-data.json";a.click();URL.revokeObjectURL(a.href)};
["globalSearch","sourceFilter","providerFilter","priorityFilter","statusFilter","dateFrom","dateTo","tableSearch","tableSort"].forEach(id=>$(id).addEventListener("input",render));
$("clearFilters").onclick=()=>{["globalSearch","sourceFilter","providerFilter","priorityFilter","statusFilter","dateFrom","dateTo"].forEach(id=>$(id).value="");render()};
document.querySelectorAll(".nav button").forEach(b=>b.onclick=()=>showPage(b.dataset.page));document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>showPage(b.dataset.goto));
fillFilters();render();renderRaw();showImportInfo();
