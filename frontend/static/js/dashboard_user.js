function openTopupModal() {
  new bootstrap.Modal(document.getElementById("topupModal")).show();
}

function openTransactionModal() {
  new bootstrap.Modal(document.getElementById("transactionModal")).show();
}

function showToast(message, isSuccess = true) {
  const toastEl = document.getElementById("liveToast");
  const toastMsg = document.getElementById("toast-message");

  toastMsg.textContent = message;

  toastEl.classList.remove("text-bg-success", "text-bg-danger");
  toastEl.classList.add(isSuccess ? "text-bg-success" : "text-bg-danger");

  new bootstrap.Toast(toastEl, { delay: 3000 }).show();
}

/* -----------------------------
   FIX 1: amount selalu Number()
-------------------------------- */
async function submitTopup(e) {
  e.preventDefault();

  const amount = Number(e.target.amount.value);

  const res = await fetch("/topup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount })
  });

  const data = await res.json();

  bootstrap.Modal.getInstance(document.getElementById("topupModal")).hide();

  if (res.ok && data.ok) {
    updateBalance(data.balance);
    showToast(`✅ ${data.message}`, true);
  } else {
    showToast(`❌ ${data.error}`, false);
  }
}

/* -----------------------------
   FIX 2: jumlah transaksi → Number()
   FIX 3: table update tidak pakai innerHTML +=
-------------------------------- */
async function submitTransaction(e) {
  e.preventDefault();

  const form = e.target;
  const type = form.type.value;
  const amount = Number(form.amount.value);

  const res = await fetch("/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, amount })
  });

  const data = await res.json();

  bootstrap.Modal.getInstance(
    document.getElementById("transactionModal")
  ).hide();

  if (res.ok && data.ok) {
    if (typeof data.balance !== "undefined") {
      updateBalance(data.balance);
    }

    if (Array.isArray(data.transactions)) {
      updateTransactionTable(data.transactions);
    }

    showToast(`✅ ${data.message || "Transaction successful!"}`, true);
  } else {
    showToast(`❌ ${data.error || "Failed to create transaction."}`, false);
  }
}

/* -----------------------------
   fungsi pembaruan saldo
-------------------------------- */
function updateBalance(balance) {
  document.getElementById("balance-text").textContent =
    `Rp ${Number(balance).toLocaleString("id-ID")}`;
}

/* -----------------------------
   pembaruan tabel
-------------------------------- */
function updateTransactionTable(transactions) {
  const tbody = document.getElementById("transaction-table-body");
  tbody.innerHTML = ""; // clear

  transactions.forEach(t => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${t.id}</td>
      <td>${capitalize(t.type)}</td>
      <td>Rp ${Number(t.amount).toLocaleString("id-ID")}</td>
      <td>${t.created_at || "—"}</td>
    `;

    tbody.appendChild(tr);
  });
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

async function submitAddNotification(event) {
    event.preventDefault();

    const user_id = document.getElementById("notif_user_id").value;
    const message = document.getElementById("notif_message").value;

    try {
        const res = await fetch("/send-notification", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id, message })
        });

        const data = await res.json();

        if (!res.ok) {
            alert("Failed: " + data.error);
            return;
        }

        alert("Notification sent!");
        document.getElementById("addNotificationForm").reset();
        bootstrap.Modal.getInstance(document.getElementById("addNotificationModal")).hide();

    } catch (err) {
        alert("Error: " + err.message);
    }
}

/* -----------------------------
   Request report
-------------------------------- */
function requestReport(user_id) {
  fetch("/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: user_id,
      transaction_id: 999
    })
  })
    .then(r => r.json())
    .then(d => {
        if (d.error) {
            showToast("❌ " + d.error, false);
        } else {
            showToast("✅ Report created successfully!", true);
        }
    })
    .catch(() => showToast("❌ Failed to create report.", false));
}