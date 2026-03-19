// ===========================
//  MyBank Pro — App Logic
// ===========================

let balance = Number(localStorage.getItem("balance")) || 0;
let history = JSON.parse(localStorage.getItem("history")) || [];

// ── Persist to localStorage ──────────────────────────────
function save() {
  localStorage.setItem("balance", balance);
  localStorage.setItem("history", JSON.stringify(history));
}

// ── Show status message ──────────────────────────────────
function showMsg(text, color = "white") {
  const msg = document.getElementById("msg");
  msg.innerText = text;
  msg.style.color = color;
}

// ── Read & clear amount input ────────────────────────────
function getAmount() {
  return Number(document.getElementById("amount").value);
}

function clearInput() {
  document.getElementById("amount").value = "";
}

// ── Timestamp helper ─────────────────────────────────────
function getTime() {
  return new Date().toLocaleString();
}

// ── Render UI ────────────────────────────────────────────
function updateUI() {
  document.getElementById("balance").innerText = "₹" + balance.toLocaleString("en-IN");

  const filter     = document.getElementById("filter").value;
  const historyDiv = document.getElementById("history");
  historyDiv.innerHTML = "";

  history
    .slice()
    .reverse()
    .forEach(item => {
      if (filter === "all" || item.type === filter) {
        const div = document.createElement("div");

        const typeSpan = document.createElement("span");
        typeSpan.className = `tx-type ${item.type}`;
        typeSpan.innerText = item.type.toUpperCase();

        const amtSpan = document.createElement("span");
        amtSpan.className = "tx-amt";
        amtSpan.innerText = `₹${Number(item.amount).toLocaleString("en-IN")}`;

        const timeSpan = document.createElement("span");
        timeSpan.className = "tx-time";
        timeSpan.innerText = item.time;

        div.appendChild(typeSpan);
        div.appendChild(amtSpan);
        div.appendChild(timeSpan);
        historyDiv.appendChild(div);
      }
    });

  save();
}

// ── Deposit ──────────────────────────────────────────────
function deposit() {
  const amt = getAmount();

  if (amt <= 0) {
    showMsg("Enter a valid amount", "orange");
    return;
  }

  balance += amt;
  history.push({ type: "deposit", amount: amt, time: getTime() });

  showMsg("Deposit successful ✓", "#22c55e");
  clearInput();
  updateUI();
}

// ── Withdraw ─────────────────────────────────────────────
function withdraw() {
  const amt = getAmount();

  if (amt <= 0) {
    showMsg("Enter a valid amount", "orange");
    return;
  }

  if (amt > balance) {
    showMsg("Insufficient balance", "#ef4444");
    return;
  }

  balance -= amt;
  history.push({ type: "withdraw", amount: amt, time: getTime() });

  showMsg("Withdrawal successful ✓", "#22c55e");
  clearInput();
  updateUI();
}

// ── Reset account ─────────────────────────────────────────
function resetAccount() {
  if (confirm("Reset account? All history will be deleted.")) {
    balance = 0;
    history = [];
    showMsg("Account reset", "#94a3b8");
    updateUI();
  }
}

// ── Download CSV ──────────────────────────────────────────
function downloadCSV() {
  if (history.length === 0) {
    showMsg("No transactions to export", "orange");
    return;
  }

  let csv = "Type,Amount (₹),Time\n";
  history.forEach(h => {
    csv += `${h.type},${h.amount},${h.time}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");

  a.href     = url;
  a.download = "mybank_transactions.csv";
  a.click();

  URL.revokeObjectURL(url);
}

// ── Init ──────────────────────────────────────────────────
updateUI();
