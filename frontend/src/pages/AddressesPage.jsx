import { useMemo, useState } from "react";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { MapCard } from "../components/MapCard.jsx";
import { useAuth } from "../providers/AuthProvider.jsx";

const initialAddress = {
  label: "Home",
  line1: "",
  area: "",
  city: "Bengaluru",
  country: "India",
  postalCode: "",
  latitude: "",
  longitude: "",
  instructions: "",
};

export function AddressesPage() {
  const { user, saveAddress } = useAuth();
  const [form, setForm] = useState(initialAddress);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const addresses = user?.addresses || [];
  const preview = useMemo(
    () =>
      form.latitude && form.longitude
        ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
        : null,
    [form.latitude, form.longitude],
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      await saveAddress(form);
      setMessage("Address saved. You can now use it at checkout.");
      setForm(initialAddress);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="Delivery"
        title="Saved addresses"
        description="Add delivery locations with map coordinates so checkout and order tracking know exactly where to send the courier."
      />

      <div className="split-layout">
        <section className="card">
          <h3>Add address with map</h3>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Label
              <input
                value={form.label}
                onChange={(event) => setForm({ ...form, label: event.target.value })}
                required
              />
            </label>
            <label className="full-span">
              Address line
              <input
                value={form.line1}
                onChange={(event) => setForm({ ...form, line1: event.target.value })}
                required
              />
            </label>
            <label>
              Area
              <input
                value={form.area}
                onChange={(event) => setForm({ ...form, area: event.target.value })}
              />
            </label>
            <label>
              Postal code
              <input
                value={form.postalCode}
                onChange={(event) => setForm({ ...form, postalCode: event.target.value })}
              />
            </label>
            <label>
              Latitude
              <input
                type="number"
                step="0.000001"
                value={form.latitude}
                onChange={(event) => setForm({ ...form, latitude: event.target.value })}
                required
              />
            </label>
            <label>
              Longitude
              <input
                type="number"
                step="0.000001"
                value={form.longitude}
                onChange={(event) => setForm({ ...form, longitude: event.target.value })}
                required
              />
            </label>
            <label>
              City
              <input
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
                required
              />
            </label>
            <label>
              Country
              <input
                value={form.country}
                onChange={(event) => setForm({ ...form, country: event.target.value })}
                required
              />
            </label>
            <label className="full-span">
              Instructions
              <input
                value={form.instructions}
                onChange={(event) => setForm({ ...form, instructions: event.target.value })}
                placeholder="Apartment, landmark, or call instructions"
              />
            </label>
            {message ? <p className="status-text full-span">{message}</p> : null}
            <button className="primary-button full-span" disabled={busy} type="submit">
              {busy ? "Saving..." : "Save address"}
            </button>
          </form>
        </section>

        <section className="card">
          <h3>Map preview</h3>
          {preview ? (
            <MapCard
              latitude={preview.latitude}
              longitude={preview.longitude}
              title="Selected delivery point"
            />
          ) : (
            <p>Add coordinates to preview the delivery point on the map.</p>
          )}
        </section>
      </div>

      <section className="card">
        <h3>Your saved locations</h3>
        <div className="list-stack compact-list">
          {addresses.length === 0 ? <p>No addresses saved yet.</p> : null}
          {addresses.map((address) => (
            <div className="address-row" key={address.id}>
              <div>
                <strong>{address.label}</strong>
                <p>
                  {address.line1}, {address.area ? `${address.area}, ` : ""}
                  {address.city}, {address.country}
                </p>
              </div>
              <span className="pill">
                {address.latitude}, {address.longitude}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
