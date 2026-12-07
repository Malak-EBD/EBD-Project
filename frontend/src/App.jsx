import { Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx/index.js";
import Home from "./Pages/Home.jsx/index.js";
import Login from "./Pages/Login.jsx/index.js";
import Register from "./Pages/Register.jsx/index.js";
import Budget from "./Pages/Budget.jsx/index.js";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/budget" element={<ProtectedRoute><Budget /></ProtectedRoute>} />
        </Routes>
      </main>
    </>
  );
}