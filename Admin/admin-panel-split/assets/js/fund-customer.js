// Fund Customer page — sample data and browser-only demonstration behavior.
const sampleAccounts = [
  {customerId:"CUS-001284",name:"Jordan Davis",type:"Checking",number:"•••• 4829",balance:2485000},
  {customerId:"CUS-001284",name:"Jordan Davis",type:"Savings",number:"•••• 7740",balance:850000},
  {customerId:"CUS-001271",name:"Amara Okafor",type:"Checking",number:"•••• 1092",balance:1320000},
  {customerId:"CUS-001271",name:"Amara Okafor",type:"Savings",number:"•••• 5618",balance:420000},
  {customerId:"CUS-001198",name:"Daniel Cole",type:"Checking",number:"•••• 3321",balance:975000}
];

let selectedAccount = null;
let pendingFunding = null;
const fundingRecords = [];
const formatCurrency = value => "$ " + Number(value).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});

function toggleSidebar(){
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("overlay").classList.toggle("show");
}
function showToast(message){
  const el=document.getElementById("toast");
  el.textContent=message;
  el.classList.add("show");
  clearTimeout(window.fundToastTimer);
  window.fundToastTimer=setTimeout(()=>el.classList.remove("show"),2800);
}
function renderSuggestions(){
  const query=document.getElementById("customerSearch").value.trim().toLowerCase();
  const box=document.getElementById("customerSuggestions");
  selectedAccount=null;
  document.getElementById("selectedCustomerText").textContent="Search and select the customer account to credit.";
  if(!query){box.classList.remove("show");box.innerHTML="";return;}
  const matches=sampleAccounts.filter(a=>
    [a.name,a.customerId,a.type,a.number].join(" ").toLowerCase().includes(query)
  );
  if(!matches.length){
    box.innerHTML='<div class="empty" style="padding:16px">No matching sample customer accounts.</div>';
  }else{
    box.innerHTML=matches.map((a,i)=>`
      <button class="suggestion" type="button" data-account-index="${sampleAccounts.indexOf(a)}">
        <span><strong>${a.name}</strong><small>${a.customerId} · ${a.type} account</small></span>
        <span style="text-align:right"><strong>${a.number}</strong><small>Available: ${formatCurrency(a.balance)}</small></span>
      </button>`).join("");
  }
  box.classList.add("show");
}
function selectAccount(index){
  selectedAccount=sampleAccounts[index];
  document.getElementById("customerSearch").value=`${selectedAccount.name} · ${selectedAccount.type} ${selectedAccount.number}`;
  document.getElementById("selectedCustomerText").textContent=`${selectedAccount.customerId} · ${selectedAccount.type} account selected`;
  document.getElementById("customerSuggestions").classList.remove("show");
}
function submitFunding(event){
  event.preventDefault();
  const amount=Number(document.getElementById("fundAmount").value);
  if(!selectedAccount){showToast("Please search for and select a customer account.");return;}
  if(!Number.isFinite(amount)||amount<=0){showToast("Enter a valid amount greater than zero.");return;}
  if(!Number.isSafeInteger(Math.round(amount*100))){showToast("Enter a valid funding amount.");return;}
  const note=document.getElementById("fundNote").value.trim()||"Manual account funding";
  pendingFunding={account:selectedAccount,amount:Math.round(amount*100)/100,note};
  document.getElementById("confirmMessage").textContent=
    `You are about to add ${formatCurrency(pendingFunding.amount)} to ${selectedAccount.name}'s ${selectedAccount.type} account ${selectedAccount.number}. Note: ${note}. This is a local demonstration only.`;
  document.getElementById("confirmModal").classList.add("show");
}
function closeConfirm(){
  document.getElementById("confirmModal").classList.remove("show");
  pendingFunding=null;
}
function confirmFunding(){
  if(!pendingFunding)return;
  const {account,amount,note}=pendingFunding;
  account.balance+=amount;
  const record={
    customer:account.name,customerId:account.customerId,
    accountType:account.type,accountNumber:account.number,
    amount,note,reference:"FND-"+String(Date.now()).slice(-8),
    date:new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(new Date())
  };
  fundingRecords.unshift(record);
  closeConfirm();
  renderFundingHistory();
  document.getElementById("fundForm").reset();
  selectedAccount=null;
  document.getElementById("selectedCustomerText").textContent="Search and select the customer account to credit.";
  showToast("Demo funding recorded in this browser session.");
}
function renderFundingHistory(){
  const total=fundingRecords.reduce((sum,r)=>sum+r.amount,0);
  document.getElementById("fundTotal").textContent=formatCurrency(total);
  document.getElementById("fundCount").textContent=fundingRecords.length;
  const history=document.getElementById("fundHistory");
  if(!fundingRecords.length){
    history.innerHTML='<div class="empty" style="padding:20px 5px">No funding activity yet.</div>';
    return;
  }
  history.innerHTML=fundingRecords.slice(0,6).map(r=>`
    <div class="fund-history-row">
      <div><strong>${r.customer}</strong><small>${r.accountType} ${r.accountNumber} · ${r.reference}</small><small>${r.note} · ${r.date}</small></div>
      <strong style="color:#27775f;white-space:nowrap">+${formatCurrency(r.amount)}</strong>
    </div>`).join("");
}
document.addEventListener("DOMContentLoaded",()=>{
  document.getElementById("todayDate").textContent=
    new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
  document.getElementById("customerSearch").addEventListener("input",renderSuggestions);
  document.getElementById("customerSuggestions").addEventListener("click",event=>{
    const option=event.target.closest("[data-account-index]");
    if(option)selectAccount(Number(option.dataset.accountIndex));
  });
  document.addEventListener("click",event=>{
    if(!event.target.closest("#customerSearch")&&!event.target.closest("#customerSuggestions")){
      document.getElementById("customerSuggestions").classList.remove("show");
    }
  });
  document.getElementById("fundForm").addEventListener("submit",submitFunding);
  document.getElementById("cancelFunding").addEventListener("click",closeConfirm);
  document.getElementById("confirmFunding").addEventListener("click",confirmFunding);
  document.getElementById("confirmModal").addEventListener("click",event=>{
    if(event.target.id==="confirmModal")closeConfirm();
  });
});
