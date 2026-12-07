import { api } from "../API";

export default function NotificationBanner({ notifications, onChange }) {
  const dismiss = async (id) => {
    try {
      await api(`/api/notifications/${id}/read`, "PUT");
      onChange();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      {notifications.map((n) => (
        <div key={n._id} className={`alert ${n.type === "BUDGET_EXCEEDED" ? "alert-danger" : "alert-warn"}`}>
          <span>{n.message}</span>
          <button onClick={() => dismiss(n._id)}>Dismiss</button>
        </div>
      ))}
    </div>
  );
}