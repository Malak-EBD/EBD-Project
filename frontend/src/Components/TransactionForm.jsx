import { useState } from "react";
import { api } from "../API";

const empty = { amount: "", category: "", description: "", date: "" };

export default function TransactionForm({ onAdded }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/api/transactions", "POST", {
        amount: Number(form.amount),
        category: form.category,
        description: form.description,
        date: form.date || undefined, // empty = today
      });
      setForm(empty);
      onAdded();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>Amount (EGP)
        <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={handleChange} required />
      </label>
      <label>Category
        <input name="category" value={form.category} onChange={handleChange} placeholder="food, transport..." />
      </label>
      <label>Description
        <input name="description" value={form.description} onChange={handleChange} />
      </label>
      <label>Date (optional)
        <input name="date" type="date" value={form.date} onChange={handleChange} />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Add transaction</button>
    </form>
  );
}