import { Link, useNavigate, useLocation } from "react-router-dom";
import { getToken, clearToken } from "../API";

export default function Navbar() {
  const navigate = useNavigate();
  useLocation(); // re-render on every page change so the links update after login/logout
  const loggedIn = !!getToken();

  const logout = () => {
    clearToken();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">BudgetBuddy</Link>
      <div className="links">
        {loggedIn ? (
          <>
            <Link to="/budget">My Budget</Link>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}