import { menuItems, restaurants } from "../data/store.js";

export const sanitizeUser = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

export const formatRestaurant = (restaurant) => ({
  ...restaurant,
  menuCount: menuItems.filter((item) => item.restaurantId === restaurant.id).length,
});

export const formatOrder = (order) => {
  const restaurant = restaurants.find((entry) => entry.id === order.restaurantId);

  return {
    ...order,
    restaurantName: restaurant?.name ?? order.restaurantSnapshot?.name ?? "Unknown Restaurant",
    restaurantLocation: restaurant?.location ?? order.restaurantSnapshot?.location ?? "Unknown",
    restaurantCoordinates: restaurant
      ? {
          latitude: restaurant.latitude,
          longitude: restaurant.longitude,
        }
      : order.restaurantSnapshot
        ? {
            latitude: order.restaurantSnapshot.latitude,
            longitude: order.restaurantSnapshot.longitude,
          }
        : null,
    items: order.items.map((item) => {
      const menuItem = menuItems.find((entry) => entry.id === item.menuItemId);

      return {
        ...item,
        name: menuItem?.name ?? item.name ?? "Unknown Item",
      };
    }),
  };
};
