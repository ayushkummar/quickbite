import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider.jsx";
import { useCart } from "../providers/CartProvider.jsx";

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to={user?.role === "admin" ? "/admin" : "/restaurants"}>
          <span className="brand-mark">QB</span>
          <div>
            <strong>QuickBite</strong>
            <p>Food Delivery</p>
          </div>
        </Link>

        <nav className="nav-links">
          {user?.role === "admin" ? (
            <NavLink to="/admin">Admin Panel</NavLink>
          ) : (
            <>
              <NavLink to="/restaurants">Restaurants</NavLink>
              <NavLink to="/addresses">Addresses</NavLink>
              <NavLink to="/cart">Cart ({totalItems})</NavLink>
              <NavLink to="/orders">Orders</NavLink>
            </>
          )}
        </nav>

        <div className="user-actions">
          <div className="user-chip">
            <span>{user?.name}</span>
            <small>{user?.role}{user?.authProvider ? ` | ${user.authProvider}` : ""}</small>
          </div>
          <button className="ghost-button" onClick={handleLogout} type="button">
            Logout
          </button>
        </div>
      </header>

      <main className="page-wrap">{children}</main>
    </div>
  );
}
