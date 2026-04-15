import { menuItems, orders, restaurants, users } from "../data/store.js";
import { formatOrder, formatRestaurant, sanitizeUser } from "../utils/serializers.js";

export const getDashboard = (_req, res) => {
  return res.status(200).json({
    metrics: {
      users: users.length,
      restaurants: restaurants.length,
      menuItems: menuItems.length,
      orders: orders.length,
      revenue: orders.reduce((sum, order) => sum + order.totalPrice, 0),
    },
    users: users.map(sanitizeUser),
    restaurants: restaurants.map(formatRestaurant),
    orders: orders.map(formatOrder),
  });
};
