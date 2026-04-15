import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./providers/AuthProvider.jsx";
import { AppShell } from "./components/AppShell.jsx";
import { AdminPage } from "./pages/AdminPage.jsx";
import { AddressesPage } from "./pages/AddressesPage.jsx";
import { CartPage } from "./pages/CartPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { OrdersPage } from "./pages/OrdersPage.jsx";
import { RestaurantMenuPage } from "./pages/RestaurantMenuPage.jsx";
import { RestaurantsPage } from "./pages/RestaurantsPage.jsx";

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="screen-center">Loading QuickBite...</div>;
  }

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate replace to="/restaurants" />;
  }

  return children;
}

function DefaultRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="screen-center">Loading QuickBite...</div>;
  }

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  return <Navigate replace to={user.role === "admin" ? "/admin" : "/restaurants"} />;
}

function App() {
  return (
    <Routes>
      <Route element={<DefaultRoute />} path="/" />
      <Route element={<LoginPage />} path="/login" />
      <Route
        element={
          <ProtectedRoute>
            <AppShell>
              <RestaurantsPage />
            </AppShell>
          </ProtectedRoute>
        }
        path="/restaurants"
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell>
              <RestaurantMenuPage />
            </AppShell>
          </ProtectedRoute>
        }
        path="/restaurants/:restaurantId"
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell>
              <AddressesPage />
            </AppShell>
          </ProtectedRoute>
        }
        path="/addresses"
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell>
              <CartPage />
            </AppShell>
          </ProtectedRoute>
        }
        path="/cart"
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell>
              <OrdersPage />
            </AppShell>
          </ProtectedRoute>
        }
        path="/orders"
      />
      <Route
        element={
          <ProtectedRoute adminOnly>
            <AppShell>
              <AdminPage />
            </AppShell>
          </ProtectedRoute>
        }
        path="/admin"
      />
    </Routes>
  );
}

export default App;
