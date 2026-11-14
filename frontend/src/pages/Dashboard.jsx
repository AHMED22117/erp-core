import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const currency = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/reports/summary/")
      .then(({ data }) => {
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) setError("Dashboard data could not be loaded. Please try again.");
      });
    return () => { active = false; };
  }, []);

  if (error) return <div className="notice error-notice" role="alert">{error}</div>;
  if (!summary) return <div className="loading-state"><span className="spinner" /> Loading dashboard…</div>;

  const cards = [
    { label: "Active employees", value: summary.employees_total, icon: "♙", tone: "blue", link: "/employees" },
    { label: "Customers", value: summary.customers_total, icon: "◎", tone: "violet", link: "/customers" },
    { label: "Products", value: summary.products_total, icon: "◇", tone: "amber", link: "/products" },
    { label: "Inventory value", value: currency.format(Number(summary.inventory_value)), icon: "$", tone: "green", link: "/products" },
  ];

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">OVERVIEW</p><h1>Good to see you</h1><p className="muted">Here’s what’s happening across your business today.</p></div>
        <span className="date-chip">{new Date().toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric" })}</span>
      </div>
      <section className="stat-grid" aria-label="Business summary">
        {cards.map((card) => (
          <Link className="stat-card" to={card.link} key={card.label}>
            <div className="stat-top"><span>{card.label}</span><span className={`stat-icon ${card.tone}`}>{card.icon}</span></div>
            <strong>{card.value}</strong>
            <span className="stat-foot">View details <span aria-hidden="true">→</span></span>
          </Link>
        ))}
      </section>
      <section className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading"><div><h2>Low stock</h2><p>Products at or below reorder level</p></div><Link to="/products" className="text-link">View inventory →</Link></div>
          {summary.low_stock.length === 0 ? (
            <div className="empty-state"><span className="empty-icon">✓</span><strong>Stock levels look good</strong><span>No products need reordering right now.</span></div>
          ) : (
            <div className="table-scroll"><table><thead><tr><th>Product</th><th>SKU</th><th>Available</th><th>Reorder at</th><th>Status</th></tr></thead><tbody>
              {summary.low_stock.map((product) => <tr key={product.id}><td className="cell-strong">{product.name}</td><td>{product.sku}</td><td>{product.quantity}</td><td>{product.reorder_level}</td><td><span className="badge badge-warning">Reorder</span></td></tr>)}
            </tbody></table></div>
          )}
        </div>
        <div className="panel department-panel">
          <div className="panel-heading"><div><h2>Team by department</h2><p>Current employee distribution</p></div></div>
          {summary.employees_by_department.length === 0 ? (
            <div className="empty-state compact"><span>No departments to show yet.</span><Link to="/departments" className="text-link">Add a department →</Link></div>
          ) : (
            <ul className="department-list">
              {summary.employees_by_department.map((department) => <li key={department.name}><span className="department-avatar">{department.name.slice(0, 1).toUpperCase()}</span><span className="department-name">{department.name}</span><span className="department-count">{department.count}</span></li>)}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
