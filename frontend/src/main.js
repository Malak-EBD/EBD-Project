import './style.css'
// Dashboard protection
const token = sessionStorage.getItem('token');

if (!token) {
  window.location.replace('/login.html');
  throw new Error('Login required');
}

const authResponse = await fetch('/api/auth/protected', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

if (!authResponse.ok) {
  sessionStorage.removeItem('token');
  window.location.replace('/login.html');
  throw new Error('Authentication failed');
}

document.querySelector('#app').innerHTML = `
  <main class="dashboard">
    <header class="header">
    <section class="dashboard-summary">
  <h2>Dashboard Summary</h2>

  <div id="dashboard-stats">
    <p><strong>Total Income:</strong> <span id="total-income">0</span></p>
    <p><strong>Total Expenses:</strong> <span id="total-expenses">0</span></p>
    <p><strong>Balance:</strong> <span id="balance">0</span></p>
  </div>
</section>
    <section class="dashboard-summary">
  <h2>Dashboard Summary</h2>

  <div id="dashboard-stats">
    <p><strong>Total Income:</strong> <span id="total-income">0</span></p>
    <p><strong>Total Expenses:</strong> <span id="total-expenses">0</span></p>
    <p><strong>Balance:</strong> <span id="balance">0</span></p>
  </div>
</section>
  <div>
    <h1 id="project-name">MoneyWise</h1>
    <p>Take control of your finances.</p>
  </div>
  <div style="display: flex; gap: 0.5rem;">
        <button id="charts-button" type="button" onclick="window.location.href='/spending-charts.html'">Spending Charts</button>
        <button id="logout-button">Logout</button>
      </div>
</header>

    <section class="transaction-form">
      <h2>Add a Transaction</h2>

      <form id="transaction-form">
        <label for="type">Transaction Type</label>
        <select id="type" required>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <label for="amount">Amount</label>
        <input id="amount" type="number" min="0.01" step="0.01" placeholder="Enter amount" required />

        <label for="category">Category</label>
        <input id="category" type="text" placeholder="e.g. Food, Salary, Transport" required />

        <label for="location">Location</label>
        <input id="location" type="text" placeholder="e.g. Cairo" />

        <label for="date">Date</label>
        <input id="date" type="date" required />

        <label for="description">Description</label>
        <input id="description" type="text" placeholder="Optional description" />

        <button type="submit" id="submit-button">Add Transaction</button>
      </form>
    </section>

    <section class="transactions-section">
      <h2>Your Transactions</h2>
      <div id="transactions-list">
        Loading transactions...
      </div>
    </section>
  </main>
`

const API_URL = '/api/transactions'

const authHeaders = {
  Authorization: `Bearer ${token}`
}

// Set today's date as the default form date
document.querySelector('#date').value = new Date().toISOString().split('T')[0]

// Load and display transactions
async function loadTransactions() {
  const list = document.querySelector('#transactions-list')

  try {
    const response = await fetch(API_URL, {
      headers: authHeaders
    })
    if (!response.ok) {
      throw new Error('Could not load transactions')
    }

    const transactions = await response.json()
    const totalIncome = transactions
  .filter(t => t.type === 'income')
  .reduce((sum, t) => sum + Number(t.amount), 0);

const totalExpenses = transactions
  .filter(t => t.type === 'expense')
  .reduce((sum, t) => sum + Number(t.amount), 0);

const balance = totalIncome - totalExpenses;

document.querySelector('#total-income').textContent =
  totalIncome.toFixed(2);

document.querySelector('#total-expenses').textContent =
  totalExpenses.toFixed(2);

document.querySelector('#balance').textContent =
  balance.toFixed(2);
const totalIncome = transactions
  .filter(t => t.type === 'income')
  .reduce((sum, t) => sum + Number(t.amount), 0);

const totalExpenses = transactions
  .filter(t => t.type === 'expense')
  .reduce((sum, t) => sum + Number(t.amount), 0);

const balance = totalIncome - totalExpenses;

document.querySelector('#total-income').textContent =
  totalIncome.toFixed(2);

document.querySelector('#total-expenses').textContent =
  totalExpenses.toFixed(2);

document.querySelector('#balance').textContent =
  balance.toFixed(2);
    if (transactions.length === 0) {
      list.innerHTML = '<p>No transactions yet. Add your first transaction above!</p>'
      return
    }

    // Group transactions by date
    const groupedTransactions = {}

    transactions.forEach(transaction => {
      const date = new Date(transaction.date).toLocaleDateString()

      if (!groupedTransactions[date]) {
        groupedTransactions[date] = []
      }

      groupedTransactions[date].push(transaction)
    })

    // Display each date as a separate section
    list.innerHTML = Object.entries(groupedTransactions).map(([date, dailyTransactions]) => `
      <div class="daily-group">
        <h3 class="daily-heading">${date}</h3>

        ${dailyTransactions.map(transaction => `
          <div class="transaction-item">
            <div>
              <strong>${transaction.category}</strong>
              <p>${transaction.description || 'No description'} · ${transaction.location || 'No location'}</p>
              <small>${transaction.type}</small>
            </div>

            <div class="transaction-details">
              <strong class="${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}${transaction.amount}
              </strong>
              <div>
                <button class="edit-button" data-id="${transaction._id}">Edit</button>
                <button class="delete-button" data-id="${transaction._id}">Delete</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `).join('')

  } catch (error) {
    list.innerHTML = '<p>Could not load transactions. Check that the backend is running.</p>'
    console.error(error)
  }
}

// Add a transaction
document.querySelector('#transaction-form').addEventListener('submit', async (event) => {
  event.preventDefault()

  const amount = Number(document.querySelector('#amount').value)
  const category = document.querySelector('#category').value.trim()
  const date = document.querySelector('#date').value

  if (!Number.isFinite(amount) || amount <= 0) {
    alert('Please enter an amount greater than zero.')
    return
  }

  if (!category) {
    alert('Please enter a category.')
    return
  }

  if (!date) {
    alert('Please select a date.')
    return
  }

  const transaction = {
    type: document.querySelector('#type').value,
    amount,
    category,
    date,
    location: document.querySelector('#location').value,
    description: document.querySelector('#description').value,
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(transaction),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Could not add transaction')
    }

    document.querySelector('#transaction-form').reset()
    document.querySelector('#date').value = new Date().toISOString().split('T')[0]

    await loadTransactions()
    alert('Transaction added successfully!')
  } catch (error) {
    alert(error.message)
    console.error(error)
  }
})

const transactionsList = document.querySelector('#transactions-list')

// Handle Edit, Delete and Cancel buttons
transactionsList.addEventListener('click', async (event) => {
  const button = event.target
  const transactionId = button.dataset.id

  if (button.classList.contains('cancel-edit-button')) {
    await loadTransactions()
    return
  }

  if (!transactionId) return

  // DELETE a transaction
  if (button.classList.contains('delete-button')) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${transactionId}`, {
        method: 'DELETE',
        headers: authHeaders
      })

      if (!response.ok) throw new Error('Could not delete transaction')

      await loadTransactions()
      alert('Transaction deleted successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  // EDIT a transaction
  if (button.classList.contains('edit-button')) {
    try {
      const response = await fetch(API_URL, {
        headers: authHeaders
      })
      const transactions = await response.json()

      const transaction = transactions.find(item => item._id === transactionId)

      if (!transaction) throw new Error('Transaction not found')

      const card = button.closest('.transaction-item')

      card.innerHTML = `
        <form class="edit-transaction-form" data-id="${transaction._id}">
          <label>Type</label>
          <select name="type">
            <option value="expense" ${transaction.type === 'expense' ? 'selected' : ''}>Expense</option>
            <option value="income" ${transaction.type === 'income' ? 'selected' : ''}>Income</option>
          </select>

          <label>Amount</label>
          <input name="amount" type="number" min="0.01" step="0.01" value="${transaction.amount}" required>

          <label>Category</label>
          <input name="category" value="${transaction.category}" required>

          <label>Location</label>
          <input name="location" value="${transaction.location || ''}">

          <label>Date</label>
          <input name="date" type="date" value="${new Date(transaction.date).toISOString().split('T')[0]}" required>

          <label>Description</label>
          <input name="description" value="${transaction.description || ''}">

          <button type="submit">Save Changes</button>
          <button type="button" class="cancel-edit-button">Cancel</button>
        </form>
      `
    } catch (error) {
      alert(error.message)
    }
  }
})

// Save edited transaction
transactionsList.addEventListener('submit', async (event) => {
  if (!event.target.classList.contains('edit-transaction-form')) return

  event.preventDefault()

  const form = event.target
  const transactionId = form.dataset.id
  const formData = new FormData(form)

  const updatedTransaction = {
    type: formData.get('type'),
    amount: Number(formData.get('amount')),
    category: formData.get('category'),
    location: formData.get('location'),
    date: formData.get('date'),
    description: formData.get('description'),
  }

  try {
    const response = await fetch(`${API_URL}/${transactionId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(updatedTransaction),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Could not update transaction')
    }

    await loadTransactions()
    alert('Transaction updated successfully!')
  } catch (error) {
    alert(error.message)
  }
})

// Load transactions when the page opens
loadTransactions()
// Logout functionality
document.querySelector('#logout-button')
  .addEventListener('click', () => {
    sessionStorage.removeItem('token');
    window.location.replace('/login.html');
  });
