import { useEffect, useState } from "react";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { api } from "../data/api.js";

export function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAdminDashboard()
      .then(setDashboard)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="card">Loading admin dashboard...</div>;
  }

  return (
    <div className="page-stack">
      <SectionHeader
        description="Keep track of users, restaurants, orders, and overall activity."
        eyebrow="Admin"
        title="Operations overview"
      />

      <div className="stats-grid">
        <div className="stat-card">
          <span>Users</span>
          <strong>{dashboard.metrics.users}</strong>
        </div>
        <div className="stat-card">
          <span>Restaurants</span>
          <strong>{dashboard.metrics.restaurants}</strong>
        </div>
        <div className="stat-card">
          <span>Orders</span>
          <strong>{dashboard.metrics.orders}</strong>
        </div>
        <div className="stat-card">
          <span>Revenue</span>
          <strong>Rs. {dashboard.metrics.revenue}</strong>
        </div>
      </div>

      <div className="split-layout">
        <section className="card">
          <h3>Restaurants</h3>
          <div className="list-stack compact-list">
            {dashboard.restaurants.map((restaurant) => (
              <div className="summary-row" key={restaurant.id}>
                <span>{restaurant.name}</span>
                <strong>{restaurant.menuCount} items</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h3>Users</h3>
          <div className="list-stack compact-list">
            {dashboard.users.map((user) => (
              <div className="summary-row" key={user.id}>
                <span>{user.name}</span>
                <strong>{user.role}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card">
        <h3>Recent orders</h3>
        <div className="list-stack compact-list">
          {dashboard.orders.map((order) => (
            <div className="summary-row" key={order.id}>
              <span>
                {order.restaurantName} | {order.items.length} items
              </span>
              <strong>
                {order.status} | Rs. {order.totalPrice}
              </strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
