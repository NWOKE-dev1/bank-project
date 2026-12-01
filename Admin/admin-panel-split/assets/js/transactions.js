// Transactions page — demo data and front-end interactions.
const transactionData = [
  {description:"Account funding",customer:"Jordan Davis",reference:"NS-TRX-10482",date:"Dec 01, 2026",status:"Completed",type:"Funding",amount:250000,account:"Checking •••• 4829",note:"Manual account funding"},
  {description:"Withdrawal",customer:"Jordan Davis",reference:"NS-WD-10471",date:"Nov 30, 2026",status:"Processing",type:"Withdrawal",amount:-75000,account:"GTBank •••• 1092",note:"Customer withdrawal request"},
  {description:"Account funding",customer:"Amara Okafor",reference:"NS-TRX-10465",date:"Nov 29, 2026",status:"Completed",type:"Funding",amount:500000,account:"Savings •••• 7740",note:"Account funding"},
  {description:"External transfer",customer:"Daniel Cole",reference:"NS-TF-10451",date:"Nov 28, 2026",status:"Completed",type:"Transfer",amount:-42000,account:"First Bank •••• 3321",note:"External bank transfer"},
  {description:"QuickDeposit check",customer:"Amara Okafor",reference:"NS-DP-10444",date:"Nov 27, 2026",status:"Pending",type:"Check deposit",amount:185000,account:"Savings •••• 7740",note:"Check submitted for review"},
  {description:"Buy AAPL",customer:"Jordan Davis",reference:"NS-INV-10420",date:"Nov 26, 2026",status:"Completed",type:"Trade",amount:-92500,account:"Investment account",note:"Purchase of 12 shares"},
  {description:"Internal transfer",customer:"Daniel Cole",reference:"NS-TF-10412",date:"Nov 25, 2026",status:"Completed",type:"Transfer",amount:-25000,account:"Savings •••• 3321",note:"Transfer between own accounts"},
  {description:"Withdrawal request",customer:"Amara Okafor",reference:"NS-WD-10398",date:"Nov 24, 2026",status:"Failed",type:"Withdrawal",amount:-50000,account:"Access Bank •••• 7740",note:"Withdrawal could not be completed"},
  {description:"Sell MSFT",customer:"Daniel Cole",reference:"NS-INV-10377",date:"Nov 22, 2026",status:"Flagged",type:"Trade",amount:143000,account:"Investment account",note:"Trade flagged for manual review"}
];

const money = amount => "$ " + Math.abs(amount).toLocaleString("en-US", {minimumFractionDigits:2, maximumFractionDigits:2});
const statusClass = status => ({
  Completed:"completed", Processing:"processing", Pending:"pending",
  Failed:"failed", Flagged:"flagged"
}[status] || "pending");

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("overlay").classList.toggle("show");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderTransactions() {
  const search = document.getElementById("transactionSearch").value.trim().toLowerCase();
  const status = document.getElementById("statusFilter").value;
  const type = document.getElementById("typeFilter").value;

  const filtered = transactionData.filter(item => {
    const matchesSearch = [item.description, item.customer, item.reference, item.account]
      .join(" ").toLowerCase().includes(search);
    const matchesStatus = status === "all" || item.status === status;
    const matchesType = type === "all" || item.type === type;
    return matchesSearch && matchesStatus && matchesType;
  });

  const tbody = document.getElementById("transactionRows");
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="7"><div class="empty">No transactions match your search.</div></td></tr>';
  } else {
    tbody.innerHTML = filtered.map(item => `
      <tr>
        <td><strong>${item.description}</strong><span class="sub">${item.type}</span></td>
        <td>${item.customer}</td>
        <td>${item.reference}</td>
        <td>${item.date}</td>
        <td><span class="status ${statusClass(item.status)}">${item.status}</span></td>
        <td class="amount ${item.amount < 0 ? "negative" : ""}" style="text-align:right">
          ${item.amount < 0 ? "−" : "+"}${money(item.amount)}
        </td>
        <td style="text-align:right"><button class="action-link" data-reference="${item.reference}">Details</button></td>
      </tr>
    `).join("");
  }

  document.getElementById("resultBadge").textContent = `${filtered.length} records`;
  document.getElementById("tableSummary").textContent = `Showing ${filtered.length} of ${transactionData.length} transactions`;

  document.getElementById("completedCount").textContent = transactionData.filter(x => x.status === "Completed").length;
  document.getElementById("processingCount").textContent = transactionData.filter(x => x.status === "Processing" || x.status === "Pending").length;
  document.getElementById("attentionCount").textContent = transactionData.filter(x => x.status === "Failed" || x.status === "Flagged").length;
}

function showDetails(reference) {
  const item = transactionData.find(x => x.reference === reference);
  if (!item) return;

  document.getElementById("modalTitle").textContent = item.description;
  document.getElementById("modalDescription").textContent = `Transaction reference: ${item.reference}`;
  document.getElementById("modalContent").innerHTML = `
    <div class="notice" style="margin-top:12px">
      <strong>Customer:</strong> ${item.customer}<br>
      <strong>Transaction type:</strong> ${item.type}<br>
      <strong>Account:</strong> ${item.account}<br>
      <strong>Date:</strong> ${item.date}<br>
      <strong>Status:</strong> ${item.status}<br>
      <strong>Amount:</strong> ${item.amount < 0 ? "−" : "+"}${money(item.amount)}<br>
      <strong>Note:</strong> ${item.note}
    </div>`;
  document.getElementById("detailsModal").classList.add("show");
}

function closeDetails() {
  document.getElementById("detailsModal").classList.remove("show");
}

function exportTransactions() {
  const rows = [...document.querySelectorAll("#transactionsTable tr")].map(row =>
    [...row.querySelectorAll("th, td")]
      .slice(0, 6)
      .map(cell => '"' + cell.innerText.replace(/"/g, '""').replace(/\s+/g, " ").trim() + '"')
      .join(",")
  );
  const csv = rows.join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "admin-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Transaction CSV exported.");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("todayDate").textContent =
    new Intl.DateTimeFormat("en-GB", {weekday:"long", day:"numeric", month:"long", year:"numeric"}).format(new Date());

  ["transactionSearch", "statusFilter", "typeFilter"].forEach(id => {
    document.getElementById(id).addEventListener(id === "transactionSearch" ? "input" : "change", renderTransactions);
  });

  document.getElementById("resetFilters").addEventListener("click", () => {
    document.getElementById("transactionSearch").value = "";
    document.getElementById("statusFilter").value = "all";
    document.getElementById("typeFilter").value = "all";
    renderTransactions();
  });

  document.getElementById("exportBtn").addEventListener("click", exportTransactions);

  document.getElementById("transactionRows").addEventListener("click", event => {
    const button = event.target.closest("[data-reference]");
    if (button) showDetails(button.dataset.reference);
  });

  document.getElementById("detailsModal").addEventListener("click", event => {
    if (event.target.id === "detailsModal") closeDetails();
  });

  renderTransactions();
});
