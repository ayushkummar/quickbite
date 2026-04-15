import { useEffect, useState } from "react";
import { MapCard } from "../components/MapCard.jsx";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { api } from "../data/api.js";

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getOrders()
      .then((data) => setOrders(data.orders))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-stack">
      <SectionHeader
        description="View past orders, payment details, delivery addresses, and courier progress."
        eyebrow="Orders"
        title="Track your order history"
      />

      {loading ? <div className="card">Loading orders...</div> : null}

      {!loading && orders.length === 0 ? (
        <div className="card">No orders yet.</div>
      ) : (
        <div className="list-stack">
          {orders.map((order) => (
            <article className="card" key={order.id}>
              <div className="card-row">
                <div>
                  <h3>{order.restaurantName}</h3>
                  <p>{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <span className="pill">{order.status}</span>
              </div>

              <div className="order-meta-grid">
                <div className="mini-card">
                  <span>Payment</span>
                  <strong>{order.paymentLabel}</strong>
                  <p>
                    {order.paymentStatus} | {order.currency}
                  </p>
                </div>
                <div className="mini-card">
                  <span>Delivery to</span>
                  <strong>{order.deliveryAddress?.label || "Address"}</strong>
                  <p>
                    {order.deliveryAddress?.line1}, {order.deliveryAddress?.city}
                  </p>
                </div>
                <div className="mini-card">
                  <span>Courier</span>
                  <strong>{order.tracking?.courierName || "Assigned soon"}</strong>
                  <p>{order.tracking?.estimatedMinutes || 0} min ETA</p>
                </div>
              </div>

              <div className="list-stack compact-list">
                {order.items.map((item) => (
                  <div className="summary-row" key={item.id}>
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <strong>
                      {order.currency === "USD" ? "$" : "Rs. "} {item.price * item.quantity}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-row total-row">
                <span>Total</span>
                <strong>
                  {order.currency === "USD" ? "$" : "Rs. "} {order.totalPrice}
                </strong>
              </div>

              {order.tracking ? (
                <div className="tracking-layout">
                  <div className="tracking-steps">
                    {order.tracking.checkpoints.map((step, index) => (
                      <div className="tracking-step" key={step}>
                        <span
                          className={
                            index <= order.tracking.currentCheckpoint
                              ? "step-dot active-dot"
                              : "step-dot"
                          }
                        />
                        <div>
                          <strong>{step}</strong>
                          <p>{index === order.tracking.currentCheckpoint ? "Current status" : "Route update"}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <MapCard
                    destination={order.deliveryAddress}
                    driver={{
                      latitude: order.tracking.driverLatitude,
                      longitude: order.tracking.driverLongitude,
                    }}
                    origin={order.restaurantCoordinates}
                    title="Order tracking map"
                  />
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
