// Customer creation and directory — shared localStorage data for this prototype.
const CUSTOMER_STORAGE_KEY = "adminPanelCustomersV1";

function readCustomers(){
  try{
    const value=JSON.parse(localStorage.getItem(CUSTOMER_STORAGE_KEY)||"[]");
    if(!Array.isArray(value))return [];
    // Backfill account IDs for customer records created before this field was added.
    let highest=value.reduce((max,customer)=>{
      const match=String(customer.accountId||"").match(/^ACCT-(\d+)$/);
      return match?Math.max(max,Number(match[1])):max;
    },0);
    let changed=false;
    value.forEach(customer=>{
      if(!customer.accountId){
        highest+=1;
        customer.accountId="ACCT-"+String(highest).padStart(8,"0");
        if(typeof customer.accountBalance!=="number")customer.accountBalance=0;
        changed=true;
      }
    });
    if(changed)localStorage.setItem(CUSTOMER_STORAGE_KEY,JSON.stringify(value));
    return value;
  }catch(error){return [];}
}
function saveCustomers(customers){localStorage.setItem(CUSTOMER_STORAGE_KEY,JSON.stringify(customers));}
function nextCustomerId(customers=readCustomers()){
  const highest=customers.reduce((max,customer)=>{
    const match=String(customer.id||"").match(/^CUS-(\d+)$/);
    return match?Math.max(max,Number(match[1])):max;
  },0);
  return "CUS-"+String(highest+1).padStart(6,"0");
}
function nextAccountId(customers=readCustomers()){
  const highest=customers.reduce((max,customer)=>{
    const match=String(customer.accountId||"").match(/^ACCT-(\d+)$/);
    return match?Math.max(max,Number(match[1])):max;
  },0);
  return "ACCT-"+String(highest+1).padStart(8,"0");
}
function toggleSidebar(){
  document.getElementById("sidebar")?.classList.toggle("open");
  document.getElementById("overlay")?.classList.toggle("show");
}
function showToast(message){
  const el=document.getElementById("toast");if(!el)return;
  el.textContent=message;el.classList.add("show");
  clearTimeout(window.customerToastTimer);
  window.customerToastTimer=setTimeout(()=>el.classList.remove("show"),2800);
}
function updateDate(){
  const el=document.getElementById("todayDate");
  if(el)el.textContent=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
}
function updateIdPreviews(){
  const customers=readCustomers();
  const customerId=document.getElementById("nextCustomerId");
  const accountId=document.getElementById("nextAccountId");
  if(customerId)customerId.textContent=nextCustomerId(customers);
  if(accountId)accountId.textContent=nextAccountId(customers);
}
function showSuccess(customer){
  const toast=document.getElementById("successToast");if(!toast)return;
  document.getElementById("successMessage").textContent=`${customer.firstName} ${customer.lastName} · ${customer.id} · ${customer.accountId} has been added to your customer list.`;
  toast.classList.add("show");
  clearTimeout(window.successToastTimer);
  window.successToastTimer=setTimeout(()=>toast.classList.remove("show"),5500);
}
function initCreateCustomer(){
  const form=document.getElementById("createCustomerForm");if(!form)return;
  updateIdPreviews();
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const customers=readCustomers();
    const firstName=document.getElementById("firstName").value.trim();
    const lastName=document.getElementById("lastName").value.trim();
    const email=document.getElementById("email").value.trim().toLowerCase();
    const phone=document.getElementById("phone").value.trim();
    const identityType=document.getElementById("identityType").value;
    const identityNumber=document.getElementById("identityNumber").value.trim();
    if(customers.some(c=>String(c.email||"").toLowerCase()===email)){
      showToast("A customer with this email address already exists.");return;
    }
    if(customers.some(c=>String(c.phone||"").replace(/\s/g,"")===phone.replace(/\s/g,""))){
      showToast("A customer with this phone number already exists.");return;
    }
    if(identityNumber){
      const normalized=identityNumber.toLowerCase().replace(/\s/g,"");
      if(customers.some(c=>String(c.identityNumber||"").toLowerCase().replace(/\s/g,"")===normalized)){
        showToast("This identity document number is already assigned to another customer.");return;
      }
      if(!identityType){showToast("Please select the identity document type, or clear the document number.");return;}
    }
    const customer={
      id:nextCustomerId(customers),
      accountId:nextAccountId(customers),
      firstName,lastName,
      name:`${firstName} ${lastName}`,
      email,phone,
      dateOfBirth:document.getElementById("dateOfBirth").value,
      accountType:document.getElementById("accountType").value,
      accountBalance:0,
      identityType:identityNumber?identityType:"",
      identityNumber:identityNumber||"",
      address:document.getElementById("address").value.trim(),
      status:"Active",
      createdAt:new Date().toISOString(),
      source:"admin-created"
    };
    customers.push(customer);
    saveCustomers(customers);
    form.reset();
    updateIdPreviews();
    showSuccess(customer);
  });
}
function initials(name){
  return String(name||"").trim().split(/\s+/).slice(0,2).map(part=>part[0]||"").join("").toUpperCase();
}
function renderCustomerDirectory(){
  const tbody=document.getElementById("customerRows");if(!tbody)return;
  const all=readCustomers();
  const query=document.getElementById("customerSearch").value.trim().toLowerCase();
  const filtered=all.filter(c=>[c.name,c.id,c.accountId,c.email,c.phone,c.identityType,c.identityNumber].join(" ").toLowerCase().includes(query));
  document.getElementById("totalCustomers").textContent=all.length;
  document.getElementById("newCustomers").textContent=all.filter(c=>c.source==="admin-created").length;
  document.getElementById("activeCustomers").textContent=all.filter(c=>c.status==="Active").length;
  document.getElementById("customerCountBadge").textContent=`${filtered.length} customers`;
  document.getElementById("customerTableSummary").textContent=`Showing ${filtered.length} of ${all.length} customers`;
  if(!filtered.length){
    tbody.innerHTML=`<tr><td colspan="8"><div class="empty-state"><strong>${all.length?"No matching customers":"No customers have been created yet"}</strong>${all.length?"Try another search term.":"Use the Create customer button to add your first customer."}</div></td></tr>`;
    return;
  }
  tbody.innerHTML=filtered.slice().reverse().map(c=>{
    const identity=c.identityNumber?`${c.identityType||"ID"} · ••••${String(c.identityNumber).slice(-4)}`:"Not provided";
    return `<tr>
      <td><div class="customer-cell"><span class="customer-avatar">${initials(c.name)}</span><div><strong>${escapeHtml(c.name)}</strong><span class="sub">${escapeHtml(c.accountType||"Customer profile")}</span></div></div></td>
      <td><strong>${escapeHtml(c.id)}</strong></td>
      <td><strong>${escapeHtml(c.accountId||"—")}</strong></td>
      <td>${escapeHtml(c.email)}</td>
      <td>${escapeHtml(c.phone)}</td>
      <td>${escapeHtml(identity)}</td>
      <td>${c.createdAt?new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(c.createdAt)):"—"}</td>
      <td><span class="status completed">${escapeHtml(c.status||"Active")}</span></td>
    </tr>`;
  }).join("");
}
function escapeHtml(value){
  return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
document.addEventListener("DOMContentLoaded",()=>{
  updateDate();
  initCreateCustomer();
  if(document.getElementById("customerRows")){
    document.getElementById("customerSearch").addEventListener("input",renderCustomerDirectory);
    document.getElementById("refreshCustomers").addEventListener("click",()=>{renderCustomerDirectory();showToast("Customer list refreshed.");});
    renderCustomerDirectory();
  }
});
