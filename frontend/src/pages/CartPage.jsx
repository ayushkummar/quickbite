import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapCard } from "../components/MapCard.jsx";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { api } from "../data/api.js";
import { useAuth } from "../providers/AuthProvider.jsx";
import { useCart } from "../providers/CartProvider.jsx";

const paymentOptions = [
  {
    id: "razorpay",
    title: "Razorpay",
    description: "Cards, UPI, wallets, and netbanking.",
    currency: "INR",
  },
  {
    id: "stripe",
    title: "Stripe Card",
    description: "Card payment.",
    currency: "USD",
  },
  {
    id: "paypal",
    title: "PayPal",
    description: "PayPal checkout.",
    currency: "USD",
  },
  {
    id: "cod",
    title: "Cash on Delivery",
    description: "Pay at delivery.",
    currency: "INR",
  },
];

export function CartPage() {
  const { user } = useAuth();
  const { items, restaurant, totalPrice, updateQuantity, clearCart } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const addresses = user?.addresses ?? [];
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || "");
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const selectedAddress =
    addresses.find((address) => address.id === selectedAddressId) || addresses[0];
  const selectedPayment = paymentOptions.find((option) => option.id === paymentMethod);

  const placeOrder = async () => {
    if (!restaurant || items.length === 0) {
      return;
    }

    if (!selectedAddress) {
      setError("Please add a delivery address before placing the order.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await api.createOrder({
        restaurantId: restaurant.id,
        restaurantSnapshot: restaurant,
        paymentMethod,
        currency: selectedPayment?.currency,
        deliveryAddress: selectedAddress,
        items: items.map((item) => ({
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          category: item.category,
          image: item.image,
          quantity: item.quantity,
        })),
      });

      clearCart();
      navigate("/orders");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-stack">
      <SectionHeader
        description="Check your items, address, and payment."
        eyebrow="Cart"
        title="Review your order"
      />

      {items.length === 0 ? (
        <div className="card">
          <h3>Your cart is empty.</h3>
          <p>Add items from a restaurant menu to place your next order.</p>
        </div>
      ) : (
        <div className="split-layout">
          <section className="card">
            <h3>{restaurant?.name}</h3>
            <div className="list-stack">
              {items.map((item) => (
                <div className="line-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>Rs. {item.price} each</p>
                  </div>
                  <div className="qty-row">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} type="button">
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} type="button">
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="checkout-block">
              <h3>Delivery address</h3>
              {addresses.length === 0 ? (
                <p>Add an address from the Addresses page to continue checkout.</p>
              ) : (
                <div className="list-stack compact-list">
                  {addresses.map((address) => (
                    <label className="option-card" key={address.id}>
                      <input
                        checked={selectedAddress?.id === address.id}
                        name="address"
                        onChange={() => setSelectedAddressId(address.id)}
                        type="radio"
                      />
                      <div>
                        <strong>{address.label}</strong>
                        <p>
                          {address.line1}, {address.area ? `${address.area}, ` : ""}
                          {address.city}, {address.country}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {selectedAddress ? (
                <MapCard
                  latitude={selectedAddress.latitude}
                  longitude={selectedAddress.longitude}
                  title="Delivery map preview"
                />
              ) : null}
            </div>
          </section>

          <aside className="card summary-card">
            <h3>Payment method</h3>
            <div className="list-stack compact-list">
              {paymentOptions.map((option) => (
                <label className="option-card" key={option.id}>
                  <input
                    checked={paymentMethod === option.id}
                    name="payment-method"
                    onChange={() => setPaymentMethod(option.id)}
                    type="radio"
                  />
                  <div>
                    <strong>{option.title}</strong>
                    <p>{option.description}</p>
                  </div>
                </label>
              ))}
            </div>

            <h3>Order summary</h3>
            <div className="summary-row">
              <span>Items total</span>
              <strong>
                {selectedPayment?.currency === "USD" ? "$" : "Rs. "} {totalPrice}
              </strong>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <strong>Free</strong>
            </div>
            <div className="summary-row total-row">
              <span>Total via {selectedPayment?.title}</span>
              <strong>
                {selectedPayment?.currency === "USD" ? "$" : "Rs. "} {totalPrice}
              </strong>
            </div>
            {error ? <p className="error-text">{error}</p> : null}
            <button className="primary-button" disabled={busy} onClick={placeOrder} type="button">
              {busy ? "Placing order..." : `Pay with ${selectedPayment?.title}`}
            </button>
            <button className="ghost-button" onClick={clearCart} type="button">
              Clear cart
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
