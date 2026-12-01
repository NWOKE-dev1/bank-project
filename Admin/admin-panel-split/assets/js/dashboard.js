
const transactions=[
{desc:"Account funding",customer:"Jordan Davis",ref:"NS-TRX-10482",date:"Dec 01, 2026",status:"Completed",amount:250000},
{desc:"Withdrawal",customer:"Jordan Davis",ref:"NS-WD-10471",date:"Nov 30, 2026",status:"Processing",amount:-75000},
{desc:"Account funding",customer:"Amara Okafor",ref:"NS-TRX-10465",date:"Nov 29, 2026",status:"Completed",amount:500000},
{desc:"External transfer",customer:"Daniel Cole",ref:"NS-TF-10451",date:"Nov 28, 2026",status:"Completed",amount:-42000},
{desc:"QuickDeposit check",customer:"Amara Okafor",ref:"NS-DP-10444",date:"Nov 27, 2026",status:"Pending",amount:185000}
];
const withdrawals=[{status:"Pending"},{status:"Pending"},{status:"Pending"},{status:"Processing"}];
const deposits=[{status:"Pending"},{status:"Review"},{status:"Approved"}];
const money=n=>"$ "+Math.abs(n).toLocaleString("en-US");
const statusClass=s=>({Completed:"completed",Approved:"approved",Pending:"pending",Processing:"processing",Scheduled:"scheduled",Review:"review",Rejected:"rejected",Failed:"failed"}[s]||"pending");
const badge=s=>`<span class="status ${statusClass(s)}">${s}</span>`;
function toggleSidebar(){document.getElementById("sidebar")?.classList.toggle("open");document.getElementById("overlay")?.classList.toggle("show")}
function toast(msg){const t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2800)}
function renderRecent(){
 const el=document.getElementById("recentRows");if(!el)return;
 el.innerHTML=transactions.map(t=>`<tr><td><strong>${t.desc}</strong><span class="sub">${t.ref}</span></td><td>${t.customer}</td><td>${t.date}</td><td>${badge(t.status)}</td><td class="amount ${t.amount<0?"negative":""}" style="text-align:right">${t.amount<0?"−":"+"}${money(t.amount)}</td></tr>`).join("");
}
function updatePending(){
 const n=withdrawals.filter(x=>x.status==="Pending").length+deposits.filter(x=>x.status==="Pending"||x.status==="Review").length;
 const total=document.getElementById("pendingTotal");if(total)total.textContent=n;
 const attention=document.getElementById("attentionBadge");if(attention)attention.textContent=`${n} pending`;
 const wc=document.getElementById("withdrawCount");if(wc)wc.textContent=withdrawals.filter(x=>x.status==="Pending").length;
 const dc=document.getElementById("depositCount");if(dc)dc.textContent=deposits.filter(x=>x.status==="Pending"||x.status==="Review").length;
}
document.addEventListener("DOMContentLoaded",()=>{
 const date=document.getElementById("todayDate");
 if(date)date.textContent=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
 renderRecent();updatePending();
});
