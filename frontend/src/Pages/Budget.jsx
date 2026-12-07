import { useState, useEffect } from "react";
import { api } from "../API";
import NotificationBanner from "../Components/NotificationBanner";
import BudgetForm from "../Components/BudgetForm";
import TransactionForm from "../Components/TransactionForm";
import TransactionList from "../Components/TransactionList";

const currentMonth = () => new Date().toISOString().slice(0, 7); // "2026-12"

export default function Budget() {
  const [month, setMonth] = useState(currentMonth());
  const [budget, setBudget] = useState(null);
  const [spent, setSpent] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const summary = await api(`/api/budgets/${month}`);
      const txs = await api(`/api/transactions?month=${month}`);
      const notes = await api("/api/notifications?unread=true");
      setBudget(summary.budget);
      setSpent(summary.spent);
      setTransactions(txs);
      setNotifications(notes);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [month]);

  const percent = budget ? Math.round((spent / budget.amount) * 100) : 0;
  let barClass = "bar-fill";
  if (budget && percent >= 100) barClass += " danger";
  else if (budget && percent >= budget.alertThreshold * 100) barClass += " warn";

  return (
    <div>
      <h2>My Budget</h2>
      <NotificationBanner notifications={notifications} onChange={loadData} />
      {error && <p className="error">{error}</p>}

      <label>Month
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </label>

      <div className="card">
        <h3>Monthly limit</h3>
        {budget ? (
          <>
            <p>{spent.toFixed(2)} / {budget.amount} {budget.currency} ({percent}%)</p>
            <div className="bar">
              <div className={barClass} style={{ width: `${Math.min(percent, 100)}%` }} />
            </div>
          </>
        ) : (
          <p>No budget set for this month.</p>
        )}
        <BudgetForm month={month} budget={budget} onSaved={loadData} />
      </div>

      <div className="card">
        <h3>Add a transaction</h3>
        <TransactionForm onAdded={loadData} />
      </div>

      <div className="card">
        <h3>Transactions</h3>
        <TransactionList transactions={transactions} onDeleted={loadData} />
      </div>
    </div>
  );
}