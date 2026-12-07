import { api } from "../API";

export default function TransactionList({ transactions, onDeleted }) {
  const remove = async (id) => {
    try {
      await api(`/api/transactions/${id}`, "DELETE");
      onDeleted();
    } catch (err) {
      alert(err.message);
    }
  };

  if (transactions.length === 0) return <p>No transactions in this month.</p>;

  return (
    <ul className="list">
      {transactions.map((t) => (
        <li key={t._id}>
          <span>
            {new Date(t.date).toLocaleDateString()} · {t.category}
            {t.description && ` – ${t.description}`}
          </span>
          <strong>{t.amount}</strong>
          <button onClick={() => remove(t._id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}