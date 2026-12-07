import { useState, useEffect } from "react";
import { api } from "../API";

export default function BudgetForm({ month, budget, onSaved }) {
  const [amount, setAmount] = useState("");
  const [threshold, setThreshold] = useState(80);
  const [error, setError] = useState("");

  // fill the form with the existing budget of the selected month
  useEffect(() => {
    setAmount(budget ? budget.amount : "");
    setThreshold(budget ? Math.round(budget.alertThreshold * 100) : 80);
  }, [budget]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/api/budgets", "POST", {
        month,
        amount: Number(amount),
        alertThreshold: Number(threshold) / 100,
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>Monthly limit (EGP)
        <input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      </label>
      <label>Warn me at (% of the limit)
        <input type="number" min="0" max="100" value={threshold} onChange={(e) => setThreshold(e.target.value)} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">{budget ? "Update budget" : "Set budget"}</button>
    </form>
  );
}