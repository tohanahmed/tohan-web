const title = document.getElementById("page-title");
const names = {overview:"Overview",spotify:"Spotify Activity",gaming:"Gaming Presence",builder:"Activity Builder"};
function go(tab){
  title.textContent = names[tab] || "Overview";
  document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.tab===tab));
  const target = document.getElementById(tab);
  if(target && tab!=="overview") target.scrollIntoView({behavior:"smooth",block:"center"});
  else window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
document.getElementById("preview-btn").addEventListener("click",()=>{
  const name=document.getElementById("activity-name").value.trim()||"My Custom Activity";
  const details=document.getElementById("activity-details").value.trim()||"Activity details";
  document.getElementById("preview-result").textContent=`Preview: ${name} — ${details}`;
});
document.getElementById("connect").addEventListener("click",()=>{
  alert("Discord OAuth2 will be enabled after adding your Discord Developer Portal credentials to Railway variables.");
});
fetch("/api/health").then(r=>r.json()).then(d=>console.log("Connected:",d.name)).catch(()=>{});
