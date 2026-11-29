const STORAGE_KEY = "jm_finance_transactions_v1";

// Dados iniciais de exemplo para o portfólio já abrir preenchido na primeira visita
const defaultTransactions = [
  { id: 1, desc: "Salário Mensal", amount: 3500.00, type: "income", category: "Salário / Extra", date: "2026-11-05" },
  { id: 2, desc: "Supermercado", amount: 620.50, type: "expense", category: "Alimentação", date: "2026-11-10" },
  { id: 3, desc: "Aluguel e Condomínio", amount: 1200.00, type: "expense", category: "Moradia", date: "2026-11-12" },
  { id: 4, desc: "Combustível", amount: 240.00, type: "expense", category: "Transporte", date: "2026-11-18" },
  { id: 5, desc: "Aporte Tesouro Direto", amount: 500.00, type: "expense", category: "Investimentos", date: "2026-11-20" }
];

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultTransactions;
let expensesChart = null;

// Elementos do DOM
const form = document.getElementById("transaction-form");
const descInput = document.getElementById("tx-desc");
const amountInput = document.getElementById("tx-amount");
const typeInput = document.getElementById("tx-type");
const categoryInput = document.getElementById("tx-category");
const dateInput = document.getElementById("tx-date");
const filterType = document.getElementById("filter-type");

const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const totalBalanceEl = document.getElementById("total-balance");
const txListEl = document.getElementById("tx-list");
const emptyChartMsg = document.getElementById("empty-chart-msg");
const chartCanvas = document.getElementById("expenses-chart");

// Define a data de hoje por padrão no formulário
dateInput.valueAsDate = new Date();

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
  totalBalanceEl.className = `card-value ${balance >= 0 ? "text-green" : "text-red"}`;
}

function renderTable() {
  const filter = filterType.value;
  const filtered = transactions.filter((t) => (filter === "all" ? true : t.type === filter));

  txListEl.innerHTML = "";

  if (filtered.length === 0) {
    txListEl.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#94a3b8;">Nenhum lançamento encontrado.</td></tr>`;
    return;
  }

  // Ordena do mais recente para o mais antigo
  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  sorted.forEach((tx) => {
    const tr = document.createElement("tr");
    const isIncome = tx.type === "income";

    tr.innerHTML = `
      <td><strong>${tx.desc}</strong></td>
      <td><span class="cat-pill">${tx.category}</span></td>
      <td>${formatDate(tx.date)}</td>
      <td class="${isIncome ? "text-green" : "text-red"}">
        ${isIncome ? "+" : "-"} ${formatCurrency(tx.amount)}
      </td>
      <td>
        <button class="delete-btn" onclick="deleteTransaction(${tx.id})">Excluir</button>
      </td>
    `;
    txListEl.appendChild(tr);
  });
}

function renderChart() {
  const expenses = transactions.filter((t) => t.type === "expense");

  if (expenses.length === 0) {
    chartCanvas.style.display = "none";
    emptyChartMsg.style.display = "block";
    if (expensesChart) expensesChart.destroy();
    return;
  }

  chartCanvas.style.display = "block";
  emptyChartMsg.style.display = "none";

  // Agrupa valores por categoria
  const grouped = {};
  expenses.forEach((item) => {
    grouped[item.category] = (grouped[item.category] || 0) + item.amount;
  });

  const labels = Object.keys(grouped);
  const data = Object.values(grouped);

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
          backgroundColor: ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"],
          borderColor: "#111827",
          borderWidth: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          labels: { color: "#f8fafc", font: { family: "Inter", size: 12 } }
        }
      }
    }
  });
}

function refreshApp() {
  saveToStorage();
  updateSummary();
  renderTable();
  renderChart();
}

// Adicionar nova transação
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

// Remover lançamento
window.deleteTransaction = function (id) {
  transactions = transactions.filter((t) => t.id !== id);
  refreshApp();
};

filterType.addEventListener("change", renderTable);

// Exportar CSV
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

// Zerar dados
document.getElementById("clear-data-btn").addEventListener("click", () => {
  if (confirm("Deseja apagar todos os lançamentos salvos?")) {
    transactions = [];
    refreshApp();
  }
});

// Inicializar
refreshApp();