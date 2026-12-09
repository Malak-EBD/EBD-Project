import './style.css';

const DEFAULT_CATEGORIES = [
  'groceries',
  'entertainment',
  'transportation',
  'bills',
  'health',
  'shopping',
  'other',
];

// Protect page using the exact same sessionStorage token as main.js
const token = sessionStorage.getItem('token');
if (!token) {
  window.location.replace('/login.html');
  throw new Error('Login required');
}

const authHeaders = {
  Authorization: `Bearer ${token}`,
};

let selectedMonth = new Date().toISOString().slice(0, 7); // e.g. "2026-12"

document.querySelector('#app').innerHTML = `
  <main class="dashboard">
    <header class="header">
      <div>
        <h1 id="project-name">MoneyWise</h1>
        <p>Spending Charts & Category Goals</p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="back-dashboard-btn" type="button">Transactions</button>
        <button id="logout-button" type="button">Logout</button>
      </div>
    </header>

    <section class="transaction-form">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <h2>Monthly Overview</h2>
        <label>
          <strong>Month:</strong>
          <input id="month-picker" type="month" value="${selectedMonth}" />
        </label>
      </div>
      <div id="overview-box" style="margin-top: 1rem;">Loading spending data...</div>
    </section>

    <section class="transactions-section">
      <h2>Spending by Category</h2>
      <div id="category-charts-box">Loading categories...</div>
    </section>

    <section class="transaction-form">
      <h2>Set Monthly Budget & Category Goals</h2>
      <form id="goals-form">
        <label for="total-budget-input">Overall Monthly Budget (EGP)</label>
        <input id="total-budget-input" type="number" min="1" step="any" placeholder="e.g. 5000" />

        <h3 style="margin-top: 1rem;">Per-Category Spending Goals (Optional)</h3>
        <div id="category-goals-inputs" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; margin: 0.75rem 0 1rem;"></div>

        <button type="submit">Save Budget & Goals</button>
        <p id="goals-message" style="margin-top: 0.75rem; font-weight: bold;"></p>
      </form>
    </section>
  </main>
`;

document.querySelector('#back-dashboard-btn').addEventListener('click', () => {
  window.location.href = '/index.html';
});

document.querySelector('#logout-button').addEventListener('click', () => {
  sessionStorage.removeItem('token');
  window.location.replace('/login.html');
});

document.querySelector('#month-picker').addEventListener('change', (e) => {
  if (e.target.value) {
    selectedMonth = e.target.value;
    loadSpendingCharts();
  }
});

async function loadSpendingCharts() {
  const overviewBox = document.querySelector('#overview-box');
  const chartsBox = document.querySelector('#category-charts-box');
  const goalsContainer = document.querySelector('#category-goals-inputs');

  try {
    const res = await fetch(`/api/spending-charts?month=${selectedMonth}`, {
      headers: authHeaders,
    });

    if (res.status === 401) {
      sessionStorage.removeItem('token');
      window.location.replace('/login.html');
      return;
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to load spending charts');

    const currency = data.currency || 'EGP';
    const overallPercent =
      data.totalBudget > 0 ? Math.round((data.totalSpent / data.totalBudget) * 100) : 0;

    // 1. Render Monthly Overview
    overviewBox.innerHTML = `
      <p style="font-size: 1.1rem;">
        <strong>Total Spent (${data.month}):</strong> ${data.totalSpent.toFixed(2)} ${currency}
        ${
          data.totalBudget
            ? ` / ${data.totalBudget.toFixed(2)} ${currency} (${overallPercent}%)`
            : ' <em>(No monthly budget limit set)</em>'
        }
      </p>
      ${
        data.totalBudget > 0
          ? `<div style="background: #e0e0e0; border-radius: 6px; height: 14px; overflow: hidden; margin-top: 0.5rem;">
               <div style="width: ${Math.min(overallPercent, 100)}\%; height: 100\%; background:${
                 overallPercent >= 100 ? '#d9534f' : overallPercent >= 80 ? '#f0ad4e' : '#1b6b50'
               };"></div>
             </div>`
          : ''
      }
    `;

    // 2. Render Category Bars & Month-over-Month Comparisons
    if (!data.categories || data.categories.length === 0) {
      chartsBox.innerHTML = `<p>No expenses or category goals recorded for ${data.month}.</p>`;
    } else {
      chartsBox.innerHTML = data.categories
        .map((cat) => {
          const barWidth =
            cat.goalLimit > 0
              ? Math.min(Math.round((cat.total / cat.goalLimit) * 100), 100)
              : cat.percentage;
          const isOverGoal = cat.goalLimit !== null && cat.total > cat.goalLimit;

          let trendHtml = `<small style="color: #666;">• No change compared to ${data.prevMonth}</small>`;
          if (cat.trend === 'up') {
            trendHtml = `<small style="color: #d9534f; font-weight: bold;">▲ Increased by +${cat.change.toFixed(2)} ${currency} compared to ${data.prevMonth}</small>`;
          } else if (cat.trend === 'down') {
            trendHtml = `<small style="color: #2e7d32; font-weight: bold;">▼ Decreased by ${Math.abs(cat.change).toFixed(2)} ${currency} compared to ${data.prevMonth}</small>`;
          }

          return `
            <div class="transaction-item" style="flex-direction: column; align-items: stretch; gap: 0.4rem;">
              <div style="display: flex; justify-content: space-between; flex-wrap: wrap;">
                <strong style="text-transform: capitalize;">${cat.category}</strong>
                <span>
                  ${cat.total.toFixed(2)} ${currency} (${cat.percentage}% of total)
                  ${cat.goalLimit !== null ? ` • <strong>Goal:</strong> ${cat.goalLimit}${currency}` : ''}
                </span>
              </div>
              <div style="background: #e0e0e0; border-radius: 6px; height: 12px; overflow: hidden;">
                <div style="width: ${barWidth}%; height: 100%; background: ${isOverGoal ? '#d9534f' : '#1b6b50'};"></div>
              </div>
              ${trendHtml}
            </div>
          `;
        })
        .join('');
    }

    // 3. Populate Budget & Category Goals Form
    document.querySelector('#total-budget-input').value = data.totalBudget ?? '';
    const goalMap = Object.fromEntries(
      (data.categories || [])
        .filter((c) => c.goalLimit !== null)
        .map((c) => [c.category.toLowerCase(), c.goalLimit])
    );

    goalsContainer.innerHTML = DEFAULT_CATEGORIES.map(
      (cat) => `
        <label style="display: flex; justify-content: space-between; align-items: center; text-transform: capitalize;">
          <span>${cat}:</span>
          <input
            type="number"
            min="0"
            step="any"
            data-category="${cat}"
            class="category-goal-input"
            placeholder="Limit"
            style="width: 110px;"
            value="${goalMap[cat] !== undefined ? goalMap[cat] : ''}"
          />
        </label>
      `
    ).join('');
  } catch (err) {
    overviewBox.innerHTML = `<p style="color: red;">${err.message}</p>`;
  }
}

document.querySelector('#goals-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.querySelector('#goals-message');
  msg.textContent = '';

  const totalBudgetVal = document.querySelector('#total-budget-input').value;
  const goalInputs = document.querySelectorAll('.category-goal-input');

  const categoryGoals = [];
  goalInputs.forEach((input) => {
    if (input.value !== '' && Number(input.value) >= 0) {
      categoryGoals.push({
        category: input.dataset.category,
        limit: Number(input.value),
      });
    }
  });

  try {
    const res = await fetch('/api/spending-charts/goals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({
        month: selectedMonth,
        totalBudget: totalBudgetVal !== '' ? Number(totalBudgetVal) : undefined,
        categoryGoals,
      }),
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to save goals');

    msg.style.color = 'green';
    msg.textContent = 'Budget and spending goals saved!';
    await loadSpendingCharts();
  } catch (err) {
    msg.style.color = 'red';
    msg.textContent = err.message;
  }
});

loadSpendingCharts();