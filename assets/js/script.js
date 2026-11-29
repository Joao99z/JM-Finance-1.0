const STORAGE_KEY = "jm_finance_transactions_v1";
const THEME_KEY = "jm_finance_theme_v1";

const defaultTransactions = [
  { id: 1, desc: "Salário Mensal", amount: 3500.00, type: "income", category: "Salário / Extra", date: "2026-11-05" },
  { id: 2, desc: "Supermercado", amount: 620.50, type: "expense", category: "Alimentação", date: "2026-11-10" },
  { id: 3, desc: "Aluguel e Condomínio", amount: 1200.00, type: "expense", category: "Moradia", date: "2026-11-12" },
  { id: 4, desc: "Combustível", amount: 240.00, type: "expense", category: "Transporte", date: "2026-11-18" },
  { id: 5, desc: "Aporte Tesouro Direto", amount: 500.00, type: "expense", category: "Investimentos", date: "2026-11-20" }
];

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultTransactions;
let expensesChart = null;
let lastIsMobile = window.innerWidth <= 768;

const form = document.getElementById("transaction-form");
const descInput = document.getElementById("tx-desc");
const amountInput = document.getElementById("tx-amount");
const typeInput = document.getElementById("tx-type");
const categoryInput = document.getElementById("tx-category");
const dateInput = document.getElementById("tx-date");
const filterType = document.getElementById("filter-type");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const navLinks = document.querySelectorAll(".nav-link");

const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const totalBalanceEl = document.getElementById("total-balance");
const txListEl = document.getElementById("tx-list");
const emptyChartMsg = document.getElementById("empty-chart-msg");
const chartCanvas = document.getElementById("expenses-chart");

const moonIcon = `<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
const sunIcon = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;

dateInput.valueAsDate = new Date();

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = isDark ? sunIcon : moonIcon;
  }
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  if (expensesChart) {
    renderChart(false);
  }
}

const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

function formatCurrency(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function updateSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = income - expense;

  totalIncomeEl.textContent = formatCurrency(income);
  totalExpenseEl.textContent = formatCurrency(expense);
  totalBalanceEl.textContent = formatCurrency(balance);
}

function renderTable() {
  const filter = filterType.value;
  const filtered = transactions.filter((t) => (filter === "all" ? true : t.type === filter));

  txListEl.innerHTML = "";

  if (filtered.length === 0) {
    txListEl.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-dim); padding: 1.5rem 0;">Nenhum lançamento encontrado.</td></tr>`;
    return;
  }

  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  sorted.forEach((tx) => {
    const tr = document.createElement("tr");
    const isIncome = tx.type === "income";

    tr.innerHTML = `
      <td><strong>${tx.desc}</strong></td>
      <td><span class="cat-pill">${tx.category}</span></td>
      <td>${formatDate(tx.date)}</td>
      <td class="${isIncome ? "text-income" : "text-expense"}">
        ${isIncome ? "+" : "-"} ${formatCurrency(tx.amount)}
      </td>
      <td>
        <button class="delete-btn" onclick="deleteTransaction(${tx.id})">Excluir</button>
      </td>
    `;
    txListEl.appendChild(tr);
  });
}

function renderChart(animate = true) {
  const expenses = transactions.filter((t) => t.type === "expense");

  if (expenses.length === 0) {
    chartCanvas.style.display = "none";
    emptyChartMsg.style.display = "block";
    if (expensesChart) {
      expensesChart.destroy();
      expensesChart = null;
    }
    return;
  }

  chartCanvas.style.display = "block";
  emptyChartMsg.style.display = "none";

  const grouped = {};
  expenses.forEach((item) => {
    grouped[item.category] = (grouped[item.category] || 0) + item.amount;
  });

  const labels = Object.keys(grouped);
  const data = Object.values(grouped);
  const isMobile = window.innerWidth <= 768;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  if (expensesChart) {
    expensesChart.destroy();
  }

  expensesChart = new Chart(chartCanvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: isDark
            ? ["#9fe870", "#34d399", "#fbbf24", "#fb7185", "#818cf8", "#38bdf8"]
            : ["#163300", "#0f766e", "#d97706", "#be123c", "#4338ca", "#0369a1"],
          borderColor: isDark ? "#171917" : "#ffffff",
          borderWidth: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: animate ? { duration: 400 } : false,
      plugins: {
        legend: {
          position: isMobile ? "bottom" : "right",
          labels: {
            color: isDark ? "#f2f3f2" : "#141413",
            font: { family: "Inter", size: 12 },
            padding: 14
          }
        }
      }
    }
  });
}

function refreshApp() {
  saveToStorage();
  updateSummary();
  renderTable();
  renderChart(true);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const newTx = {
    id: Date.now(),
    desc: descInput.value.trim(),
    amount: parseFloat(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  transactions.push(newTx);
  form.reset();
  dateInput.valueAsDate = new Date();
  refreshApp();
});

window.deleteTransaction = function (id) {
  transactions = transactions.filter((t) => t.id !== id);
  refreshApp();
};

filterType.addEventListener("change", renderTable);

window.addEventListener("resize", () => {
  const currentIsMobile = window.innerWidth <= 768;
  if (currentIsMobile !== lastIsMobile) {
    lastIsMobile = currentIsMobile;
    if (expensesChart) {
      renderChart(false);
    }
  }
});

document.getElementById("export-csv-btn").addEventListener("click", () => {
  const headers = ["Descricao;Categoria;Tipo;Data;Valor"];
  const rows = transactions.map(
    (t) => `${t.desc};${t.category};${t.type === "income" ? "Entrada" : "Saida"};${t.date};${t.amount.toFixed(2)}`
  );
  const csvContent = "\uFEFF" + [headers, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "jm-finance-relatorio.csv";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("clear-data-btn").addEventListener("click", () => {
  if (confirm("Deseja apagar todos os lançamentos salvos?")) {
    transactions = [];
    refreshApp();
  }
});

refreshApp();