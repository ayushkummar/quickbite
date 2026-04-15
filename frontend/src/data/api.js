const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

function buildUrl(path, query) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }

  return url.origin === window.location.origin ? `${url.pathname}${url.search}` : url.toString();
}

async function request(path, options = {}) {
  const { query, ...fetchOptions } = options;

  const response = await fetch(buildUrl(path, query), {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(fetchOptions.headers || {}),
    },
    ...fetchOptions,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export const api = {
  getSession: () => request("/auth/me"),
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  googleLogin: (payload) =>
    request("/auth/google", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    request("/auth/logout", {
      method: "POST",
    }),
  saveAddress: (payload) =>
    request("/auth/address", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  getRestaurants: (params) =>
    request("/restaurants", {
      query: params,
    }),
  getTripadvisorRestaurant: (locationId) => request(`/restaurants/tripadvisor/${locationId}`),
  getOrders: () => request("/orders"),
  createOrder: (payload) =>
    request("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getAdminDashboard: () => request("/admin/dashboard"),
};
