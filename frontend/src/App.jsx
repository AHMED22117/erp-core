import { useState } from "react";
import {
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import api, { clearSession } from "./api";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import ResourcePage from "./components/ResourcePage.jsx";

const resourcePages = {
  employees: {
    title: "Employees",
    endpoint: "employees",
    columns: [
      { key: "name", label: "Employee", render: (row) => `${row.first_name} ${row.last_name}` },
      { key: "email", label: "Email" },
      { key: "job_title", label: "Job title" },
      { key: "department_name", label: "Department" },
      { key: "salary", label: "Salary", render: (row) => money(row.salary) },
      { key: "is_active", label: "Status", render: (row) => (row.is_active ? "Active" : "Inactive") },
    ],
    fields: [
      { name: "first_name", label: "First name", required: true },
      { name: "last_name", label: "Last name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "job_title", label: "Job title" },
      {
        name: "department",
        label: "Department",
        type: "select",
        optionsEndpoint: "departments",
        optionLabel: "name",
      },
      { name: "salary", label: "Salary", type: "number", min: "0", step: "0.01", required: true, defaultValue: "0" },
      { name: "hire_date", label: "Hire date", type: "date", nullable: true },
      { name: "is_active", label: "Active employee", type: "checkbox", defaultValue: true },
    ],
  },
  departments: {
    title: "Departments",
    endpoint: "departments",
    columns: [{ key: "name", label: "Department" }],
    fields: [{ name: "name", label: "Department name", required: true }],
  },
  products: {
    title: "Inventory",
    endpoint: "products",
    columns: [
      { key: "name", label: "Product" },
      { key: "sku", label: "SKU" },
      { key: "quantity", label: "In stock" },
      { key: "reorder_level", label: "Reorder at" },
      { key: "unit_price", label: "Unit price", render: (row) => money(row.unit_price) },
    ],
    fields: [
      { name: "name", label: "Product name", required: true },
      { name: "sku", label: "SKU", required: true },
      { name: "quantity", label: "Quantity", type: "number", min: "0", step: "1", defaultValue: "0" },
      { name: "reorder_level", label: "Reorder level", type: "number", min: "0", step: "1", defaultValue: "10" },
      { name: "unit_price", label: "Unit price", type: "number", min: "0", step: "0.01", required: true },
    ],
  },
  customers: {
    title: "Customers",
    endpoint: "customers",
    columns: [
      { key: "name", label: "Customer" },
      { key: "company", label: "Company" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
    ],
    fields: [
      { name: "name", label: "Customer name", required: true },
      { name: "company", label: "Company" },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone" },
    ],
  },
};

function money(value) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(value || 0));
}

function RequireAuth() {
  return localStorage.getItem("access") ? <Outlet /> : <Navigate to="/login" replace />;
}

function AppLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const username = localStorage.getItem("username") || "Account";
  const role = localStorage.getItem("role") || "staff";
  const navItems = [
    { to: "/", label: "Overview", icon: "◫", end: true },
    { to: "/employees", label: "Employees", icon: "♙" },
    { to: "/departments", label: "Departments", icon: "▦" },
    { to: "/products", label: "Inventory", icon: "◇" },
    { to: "/customers", label: "Customers", icon: "◎" },
  ];

  function logout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">E</span>
          <span>Enterprise<span className="brand-light">Hub</span></span>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{username.slice(0, 1).toUpperCase()}</div>
            <div className="profile-copy">
              <strong>{username}</strong>
              <span>{role}</span>
            </div>
            <button className="icon-button logout-button" onClick={logout} title="Sign out" aria-label="Sign out">↗</button>
          </div>
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}
      <main className="main-panel">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle menu">☰</button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>ERP dashboard</strong></div>
          <div className="topbar-status"><span className="status-dot" /> All systems operational</div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}

function ResourceRoute({ resource }) {
  return <ResourcePage {...resourcePages[resource]} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<ResourceRoute resource="employees" />} />
          <Route path="departments" element={<ResourceRoute resource="departments" />} />
          <Route path="products" element={<ResourceRoute resource="products" />} />
          <Route path="customers" element={<ResourceRoute resource="customers" />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
