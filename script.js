// ---------------- TAB SWITCH ----------------
function openTab(tabId) {
  // Hide all tabs
  document.querySelectorAll(".tab-content").forEach(tab => {
    tab.style.display = "none";
  });

  // Show selected tab
  document.getElementById(tabId).style.display = "block";

  // Save active tab
  localStorage.setItem("activeTab", tabId);
}

// Restore last opened tab after refresh
window.addEventListener("load", () => {
  let activeTab = localStorage.getItem("activeTab") || "tab1";
  openTab(activeTab);

  loadRates();
  renderTransactionTable();
  initializeTab4Rates();
});

// ---------------- TAB 1: RATES ----------------
function saveRates() {
  let petrol = document.getElementById("petrolRateTab1").value || 0;
  let diesel = document.getElementById("dieselRateTab1").value || 0;

  localStorage.setItem("petrolRate", petrol);
  localStorage.setItem("dieselRate", diesel);

  document.getElementById("showPetrolRate").textContent = petrol;
  document.getElementById("showDieselRate").textContent = diesel;

  alert("✅ Rates saved successfully!");
}

function loadRates() {
  let petrol = localStorage.getItem("petrolRate") || 0;
  let diesel = localStorage.getItem("dieselRate") || 0;

  document.getElementById("petrolRateTab1").value = petrol;
  document.getElementById("dieselRateTab1").value = diesel;

  document.getElementById("showPetrolRate").textContent = petrol;
  document.getElementById("showDieselRate").textContent = diesel;

  document.getElementById("petrolRateTab4").textContent = petrol;
  document.getElementById("dieselRateTab4").textContent = diesel;
}

// ---------------- TAB 4: QUICK CALC ----------------
function initializeTab4Rates() {
  let petrol = localStorage.getItem("petrolRate") || 0;
  let diesel = localStorage.getItem("dieselRate") || 0;

  document.getElementById("petrolRateTab4").textContent = petrol;
  document.getElementById("dieselRateTab4").textContent = diesel;

  // reset inputs and amounts
  document.getElementById("dieselLtr").value = "";
  document.getElementById("petrolLtr").value = "";
  document.getElementById("dieselAmount").textContent = "0";
  document.getElementById("petrolAmount").textContent = "0";
  document.getElementById("totalAmount").textContent = "0";
}

function calculateAmountTab4() {
  let petrolRate = parseFloat(localStorage.getItem("petrolRate")) || 0;
  let dieselRate = parseFloat(localStorage.getItem("dieselRate")) || 0;

  let petrolLtr = parseFloat(document.getElementById("petrolLtr").value) || 0;
  let dieselLtr = parseFloat(document.getElementById("dieselLtr").value) || 0;

  let petrolAmt = petrolLtr * petrolRate;
  let dieselAmt = dieselLtr * dieselRate;
  let total = petrolAmt + dieselAmt;

  document.getElementById("petrolAmount").textContent = petrolAmt.toFixed(2);
  document.getElementById("dieselAmount").textContent = dieselAmt.toFixed(2);
  document.getElementById("totalAmount").textContent = total.toFixed(2);
}

// ---------------- TAB 2: MACHINE SALE ----------------
let machineCount = { Petrol: 0, Diesel: 0 };
let machines = JSON.parse(localStorage.getItem("machines") || "[]");

// Render machines on page load
window.addEventListener("load", () => {
  renderMachines();
});

function addMachine() {
  let fuelType = document.getElementById("fuelSelect").value;
  machineCount[fuelType]++;

  let machine = {
    fuel: fuelType,
    name: String.fromCharCode(64 + machineCount[fuelType]),
    old: 0,
    new: 0
  };

  machines.push(machine);
  localStorage.setItem("machines", JSON.stringify(machines));
  renderMachines();
}

function renderMachines() {
  let container = document.getElementById("machinesContainer");
  container.innerHTML = "";

  machines.forEach((m, i) => {
    let div = document.createElement("div");
    div.className = "machine-box";
    div.setAttribute("data-index", i);

    div.innerHTML = `
      <h4>${m.fuel} ${m.name}</h4>
      <input type="number" placeholder="Old Reading" class="oldReading" value="${m.old}" oninput="updateMachine(${i}, 'old', this.value)">
      <input type="number" placeholder="New Reading" class="newReading" value="${m.new}" oninput="updateMachine(${i}, 'new', this.value)">
      <button onclick="removeMachine(${i})" id="rm-machine">❌ Delete</button>
    `;
    container.appendChild(div);
  });
}

function updateMachine(index, field, value) {
  machines[index][field] = parseFloat(value) || 0;
  localStorage.setItem("machines", JSON.stringify(machines));
}

function removeMachine(index) {
  machines.splice(index, 1);
  localStorage.setItem("machines", JSON.stringify(machines));
  renderMachines();
}

function calculateSales() {
  let petrolRate = parseFloat(localStorage.getItem("petrolRate")) || 0;
  let dieselRate = parseFloat(localStorage.getItem("dieselRate")) || 0;

  if (machines.length === 0) {
    alert("⚠️ No machine added!");
    return;
  }

  let totalAmount = 0;
  let output = "";

  machines.forEach((m) => {
    let sale = m.new - m.old;
    if (sale > 0) {
      let rate = m.fuel === "Petrol" ? petrolRate : dieselRate;
      let amt = sale * rate;
      totalAmount += amt;
      output += `${m.fuel} ${m.name}: ${sale} L => Rs ${amt.toFixed(2)}<br>`;
    }
  });

  if (output === "") {
    alert("⚠️ Please enter valid readings!");
    return;
  }

  output += `<strong>Total Amount: Rs ${totalAmount.toFixed(2)}</strong>`;
  document.getElementById("machineTotals").innerHTML = output;
}

// ---------------- TAB 3: SALE TRACKER ----------------
let transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
let editIndex = -1;

function toggleCustomerName() {
  document.getElementById("customerNameDiv").style.display =
    document.getElementById("paymentType").value === "Credit" ? "block" : "none";
}

function addTransactionTab3() {
  let petrolLiters = parseFloat(document.getElementById("petrolLitersTab3").value) || 0;
  let dieselLiters = parseFloat(document.getElementById("dieselLitersTab3").value) || 0;
  let paymentType = document.getElementById("paymentType").value;
  let customerName = document.getElementById("customerName").value.trim();

  let petrolRate = parseFloat(localStorage.getItem("petrolRate")) || 0;
  let dieselRate = parseFloat(localStorage.getItem("dieselRate")) || 0;

  let total = petrolLiters * petrolRate + dieselLiters * dieselRate;

  if (total <= 0) {
    alert("⚠️ Please enter liters!");
    return;
  }

  let transaction = { petrolLiters, dieselLiters, total, paymentType, customerName };

  if (editIndex >= 0) {
    transactions[editIndex] = transaction;
    editIndex = -1;
    document.getElementById("submitBtn").textContent = "Add Transaction";
  } else {
    transactions.push(transaction);
  }

  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactionTable();

  document.getElementById("petrolLitersTab3").value = "";
  document.getElementById("dieselLitersTab3").value = "";
  document.getElementById("customerName").value = "";
}

function renderTransactionTable() {
  let table = document.getElementById("transactionTable");
  table.innerHTML = "";

  let totalCash = 0, totalCredit = 0;

  transactions.forEach((t, index) => {
    let details = "";
    if (t.petrolLiters > 0) details += `Petrol: ${t.petrolLiters} L `;
    if (t.dieselLiters > 0) details += `Diesel: ${t.dieselLiters} L`;

    if (t.paymentType === "Cash") totalCash += t.total;
    else totalCredit += t.total;

    let row = `
      <tr>
        <td>${details}</td>
        <td>${t.paymentType} ${t.paymentType === "Credit" ? "(" + t.customerName + ")" : ""}</td>
        <td>Rs ${t.total.toFixed(2)}</td>
        <td>
          <button onclick="editTransaction(${index})" class = "action-btn">✏️ Edit</button>
          <button onclick="deleteTransaction(${index})" class = "action-btn">❌Delete</button>
        </td>
      </tr>`;
    table.innerHTML += row;
  });

  document.getElementById("totalCash").textContent = totalCash.toFixed(2);
  document.getElementById("totalCredit").textContent = totalCredit.toFixed(2);
}

function editTransaction(index) {
  let t = transactions[index];

  document.getElementById("petrolLitersTab3").value = t.petrolLiters;
  document.getElementById("dieselLitersTab3").value = t.dieselLiters;
  document.getElementById("paymentType").value = t.paymentType;

  toggleCustomerName();
  document.getElementById("customerName").value = t.customerName || "";

  editIndex = index;
  document.getElementById("submitBtn").textContent = "Update Transaction";
}

function deleteTransaction(i) {
  transactions.splice(i, 1);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactionTable();
}
