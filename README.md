<p align="center">
  <img src="assets/img/logo.png" alt="JM Finance 1.0 Logo" width="200" />
</p>

# 💰 JM Finance 1.0 — Dashboard de Controle Financeiro

Aplicação web interativa para controle de fluxo de caixa pessoal, categorização de despesas, visualização gráfica em tempo real e exportação de relatórios em CSV.

## 🎯 Funcionalidades

- **Resumo Financeiro Dinâmico:** Cálculo automático de entradas, saídas e saldo líquido.
- **Persistência Local (`localStorage`):** Todos os lançamentos permanecem salvos no navegador mesmo após recarregar ou fechar a página.
- **Visualização Gráfica:** Gráfico de rosca interativo (Chart.js) agrupando despesas por categoria automaticamente.
- **Filtros & Exportação CSV:** Filtragem rápida por tipo de movimentação e geração local de planilhas `.csv` compatíveis com Excel.

## 🛠️ Tecnologias Utilizadas

- **HTML5 & CSS3** (CSS Grid, Flexbox e Design Responsivo)
- **JavaScript (ES6+)** (`Array.reduce`, `localStorage`, manipulação do DOM e API `Blob`)
- **Chart.js** (Renderização de gráficos dinâmicos)

## 📂 Estrutura do Projeto

```text
JM-Finance-1.0/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── img/
    │   └── logo.png
    └── js/
        └── script.js