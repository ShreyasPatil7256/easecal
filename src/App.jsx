import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AddEntry from "./pages/AddEntry.jsx";
import Entries from "./pages/Entries.jsx";
import Scanner from "./pages/Scanner.jsx";
import Diet from "./pages/Diet.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AppLayout from "./components/AppLayout.jsx";

const guard = (el) => (
  <ProtectedRoute>
    <AppLayout>{el}</AppLayout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={guard(<Dashboard />)} />
      <Route path="/add" element={guard(<AddEntry />)} />
      <Route path="/entries" element={guard(<Entries />)} />
      <Route path="/scanner" element={guard(<Scanner />)} />
      <Route path="/diet" element={guard(<Diet />)} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}