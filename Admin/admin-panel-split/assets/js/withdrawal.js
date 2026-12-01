// Withdrawals page — front-end demonstration data and interactions.
const withdrawalRequests = [
  {id:"WD-2094",customer:"Jordan Davis",initials:"JD",email:"jordan.davis@example.com",bank:"GTBank",account:"•••• 1092",accountName:"Jordan Davis",amount:75000,date:"Dec 01, 2026",time:"09:42 AM",status:"Pending",note:"Personal expenses"},
  {id:"WD-2091",customer:"Amara Okafor",initials:"AO",email:"amara.okafor@example.com",bank:"Access Bank",account:"•••• 7740",accountName:"Amara Okafor",amount:50000,date:"Nov 30, 2026",time:"03:18 PM",status:"Pending",note:"Monthly withdrawal"},
  {id:"WD-2088",customer:"Daniel Cole",initials:"DC",email:"daniel.cole@example.com",bank:"First Bank",account:"•••• 3321",accountName:"Daniel Cole",amount:50000,date:"Nov 29, 2026",time:"11:06 AM",status:"Pending",note:"Personal transfer"},
  {id:"WD-2082",customer:"Jordan Davis",initials:"JD",email:"jordan.davis@example.com",bank:"GTBank",account:"•••• 1092",accountName:"Jordan Davis",amount:30000,date:"Nov 27, 2026",time:"01:25 PM",status:"Processing",note:"Approved; payout processing"},
  {id:"WD-2075",customer:"Amara Okafor",initials:"AO",email:"amara.okafor@example.com",bank:"Access Bank",account:"•••• 7740",accountName:"Amara Okafor",amount:25000,date:"Nov 22, 2026",time:"10:14 AM",status:"Approved",note:"Verified and approved"},
  {id:"WD-2068",customer:"Daniel Cole",initials:"DC",email:"daniel.cole@example.com",bank:"First Bank",account:"•••• 3321",accountName:"Daniel Cole",amount:40000,date:"Nov 18, 2026",time:"04:31 PM",status:"Rejected",note:"Destination account details did not pass review"}
];

const formatMoney = value => "$ " + Math.abs(value).toLocaleString("en-US", {minimumFractionDigits:2, maximumFractionDigits:2});
const statusClass = status => ({Pending:"pending",Processing:"processing",Approved:"approved",Rejected:"rejected"}[status] || "pending");

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("overlay").classList.toggle("show");
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2700);
}
function updateSummary() {
  const pending = withdrawalRequests.filter(x => x.status === "Pending");
  const processing = withdrawalRequests.filter(x => x.status === "Processing");
  const approved = withdrawalRequests.filter(x => x.status === "Approved");
  document.getElementById("pendingValue").innerHTML = "$ " + pending.reduce((sum, x) => sum + x.amount, 0).toLocaleString("en-US") + '<span style="font-size:16px;color:#8fb7aa">.00</span>';
  document.getElementById("pendingCount").textContent = pending.length;
  document.getElementById("processingCount").textContent = processing.length;
  document.getElementById("approvedCount").textContent = approved.length;
  document.getElementById("pendingNavCount").textContent = pending.length;
  document.getElementById("queueBadge").textContent = `${pending.length} awaiting review`;
}
function renderWithdrawals() {
  const query = document.getElementById("withdrawalSearch").value.trim().toLowerCase();
  const status = document.getElementById("statusFilter").value;
  const rows = withdrawalRequests.filter(item => {
    const searchable = [item.id, item.customer, item.email, item.bank, item.account, item.accountName].join(" ").toLowerCase();
    return searchable.includes(query) && (status === "all" || item.status === status);
  });
  const tbody = document.getElementById("withdrawalRows");
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6"><div class="empty">No withdrawal requests match your search.</div></td></tr>';
  } else {
    tbody.innerHTML = rows.map(item => `
      <tr>
        <td><div class="customer-cell"><span class="mini-avatar">${item.initials}</span><div><strong>${item.customer}</strong><span class="sub">${item.id}</span></div></div></td>
        <td><strong>${item.bank}</strong><span class="sub">${item.accountName} · ${item.account}</span></td>
        <td>${item.date}<span class="sub">${item.time}</span></td>
        <td><span class="status ${statusClass(item.status)}">${item.status}</span></td>
        <td style="text-align:right"><strong>${formatMoney(item.amount)}</strong></td>
        <td style="text-align:right">
          <button class="action-link" data-view="${item.id}">Details</button>
          ${item.status === "Pending" ? `<button class="action-link" data-approve="${item.id}">Approve</button><button class="action-link" style="color:#b65350" data-reject="${item.id}">Reject</button>` : ""}
        </td>
      </tr>
    `).join("");
  }
  document.getElementById("tableSummary").textContent = `Showing ${rows.length} of ${withdrawalRequests.length} withdrawal requests`;
  updateSummary();
}
function showDetails(id) {
  const item = withdrawalRequests.find(x => x.id === id);
  if (!item) return;
  document.getElementById("modalTitle").textContent = "Withdrawal request";
  document.getElementById("modalDescription").textContent = `${item.id} · Submitted ${item.date} at ${item.time}`;
  document.getElementById("modalContent").innerHTML = `
    <div class="notice" style="margin-top:12px;line-height:2">
      <strong>Customer:</strong> ${item.customer}<br>
      <strong>Email:</strong> ${item.email}<br>
      <strong>Request amount:</strong> ${formatMoney(item.amount)}<br>
      <strong>Destination bank:</strong> ${item.bank}<br>
      <strong>Account name:</strong> ${item.accountName}<br>
      <strong>Account number:</strong> ${item.account}<br>
      <strong>Request status:</strong> ${item.status}<br>
      <strong>Customer note:</strong> ${item.note}
    </div>`;
  document.getElementById("detailsModal").classList.add("show");
}
function closeModal() {
  document.getElementById("detailsModal").classList.remove("show");
}
let pendingDecision = null;
function askDecision(id, decision) {
  const item = withdrawalRequests.find(x => x.id === id);
  if (!item || item.status !== "Pending") return;
  pendingDecision = {id, decision};
  const approve = decision === "approve";
  document.getElementById("confirmTitle").textContent = approve ? "Approve withdrawal" : "Reject withdrawal";
  document.getElementById("confirmText").textContent =
    `${approve ? "Approve" : "Reject"} the ${formatMoney(item.amount)} withdrawal request from ${item.customer} to ${item.bank} account ${item.account}? This only changes the local demonstration status.`;
  const confirmButton = document.getElementById("confirmAction");
  confirmButton.textContent = approve ? "Approve request" : "Reject request";
  confirmButton.className = approve ? "primary" : "danger";
  document.getElementById("confirmModal").classList.add("show");
}
function closeConfirm() {
  document.getElementById("confirmModal").classList.remove("show");
  pendingDecision = null;
}
function applyDecision() {
  if (!pendingDecision) return;
  const item = withdrawalRequests.find(x => x.id === pendingDecision.id);
  if (!item) return;
  item.status = pendingDecision.decision === "approve" ? "Processing" : "Rejected";
  const message = pendingDecision.decision === "approve"
    ? `Request ${item.id} approved and marked as processing in this demo.`
    : `Request ${item.id} rejected in this demo.`;
  closeConfirm();
  renderWithdrawals();
  showToast(message);
}
function exportWithdrawals() {
  const headers = ["Request ID","Customer","Email","Bank","Account name","Account number","Amount","Date","Time","Status","Note"];
  const lines = [headers, ...withdrawalRequests.map(x => [x.id,x.customer,x.email,x.bank,x.accountName,x.account,x.amount,x.date,x.time,x.status,x.note])]
    .map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(","));
  const blob = new Blob([lines.join("\n")], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "admin-withdrawal-requests.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Withdrawal requests exported to CSV.");
}
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("todayDate").textContent =
    new Intl.DateTimeFormat("en-GB", {weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
  document.getElementById("withdrawalSearch").addEventListener("input", renderWithdrawals);
  document.getElementById("statusFilter").addEventListener("change", renderWithdrawals);
  document.getElementById("resetFilters").addEventListener("click", () => {
    document.getElementById("withdrawalSearch").value = "";
    document.getElementById("statusFilter").value = "all";
    renderWithdrawals();
  });
  document.getElementById("exportBtn").addEventListener("click", exportWithdrawals);
  document.getElementById("withdrawalRows").addEventListener("click", event => {
    const view = event.target.closest("[data-view]");
    const approve = event.target.closest("[data-approve]");
    const reject = event.target.closest("[data-reject]");
    if (view) showDetails(view.dataset.view);
    if (approve) askDecision(approve.dataset.approve, "approve");
    if (reject) askDecision(reject.dataset.reject, "reject");
  });
  document.getElementById("confirmAction").addEventListener("click", applyDecision);
  document.getElementById("detailsModal").addEventListener("click", e => { if (e.target.id === "detailsModal") closeModal(); });
  document.getElementById("confirmModal").addEventListener("click", e => { if (e.target.id === "confirmModal") closeConfirm(); });
  renderWithdrawals();
});
