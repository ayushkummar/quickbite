import { menuItems, orders, restaurants } from "../data/store.js";
import { formatOrder } from "../utils/serializers.js";

const paymentLabels = {
  razorpay: "Razorpay UPI",
  stripe: "Stripe Card",
  paypal: "PayPal International",
  cod: "Cash on Delivery",
};

export const listOrders = (req, res) => {
  const visibleOrders =
    req.user.role === "admin"
      ? orders
      : orders.filter((order) => order.userId === req.user.id);

  return res.status(200).json({
    orders: visibleOrders
      .slice()
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
      .map(formatOrder),
  });
};

export const createOrder = (req, res) => {
  const {
    restaurantId,
    restaurantSnapshot,
    items,
    deliveryAddress,
    paymentMethod = "razorpay",
    currency,
  } = req.body;

  if (!restaurantId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "A restaurant and at least one item are required." });
  }

  let restaurant = restaurants.find((entry) => entry.id === restaurantId);

  if (!restaurant) {
    if (!restaurantSnapshot?.name) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    restaurant = {
      id: restaurantId,
      name: restaurantSnapshot.name,
      description: restaurantSnapshot.description || "",
      location: restaurantSnapshot.location || "Location unavailable",
      cuisine: restaurantSnapshot.cuisine || "Restaurant",
      latitude: Number(restaurantSnapshot.latitude) || 28.6139,
      longitude: Number(restaurantSnapshot.longitude) || 77.209,
      source: restaurantSnapshot.source || "snapshot",
    };
    restaurants.push(restaurant);
  }

  if (
    !deliveryAddress ||
    !deliveryAddress.line1 ||
    deliveryAddress.latitude === undefined ||
    deliveryAddress.longitude === undefined
  ) {
    return res.status(400).json({ message: "A valid delivery address is required." });
  }

  const normalizedItems = items.map((item, index) => {
    let menuItem = menuItems.find((entry) => entry.id === item.menuItemId);

    if (!menuItem && item.name && item.price !== undefined) {
      menuItem = {
        id: item.menuItemId,
        restaurantId,
        name: item.name,
        description: item.description || "",
        price: Number(item.price),
        category: item.category || "Menu",
        image: item.image || "",
      };
      menuItems.push(menuItem);
    }

    if (!menuItem || menuItem.restaurantId !== restaurantId || !Number.isFinite(Number(menuItem.price))) {
      return null;
    }

    const quantity = Number(item.quantity) || 1;

    return {
      id: `oi-${Date.now()}-${index}`,
      menuItemId: menuItem.id,
      quantity,
      price: menuItem.price,
    };
  });

  if (normalizedItems.some((item) => item === null)) {
    return res.status(400).json({ message: "Cart contains an invalid menu item." });
  }

  const totalPrice = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const selectedCurrency = currency || (paymentMethod === "stripe" || paymentMethod === "paypal" ? "USD" : "INR");
  const estimatedMinutes = 28;

  const order = {
    id: `o-${Date.now()}`,
    userId: req.user.id,
    restaurantId,
    status: "Placed",
    totalPrice,
    currency: selectedCurrency,
    paymentMethod,
    paymentLabel: paymentLabels[paymentMethod] || "Online Payment",
    paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
    paymentReference: `${paymentMethod}_demo_${Date.now()}`,
    createdAt: new Date().toISOString(),
    deliveryAddress: {
      label: deliveryAddress.label || "Address",
      line1: deliveryAddress.line1,
      area: deliveryAddress.area || "",
      city: deliveryAddress.city || "",
      country: deliveryAddress.country || "",
      postalCode: deliveryAddress.postalCode || "",
      latitude: Number(deliveryAddress.latitude),
      longitude: Number(deliveryAddress.longitude),
      instructions: deliveryAddress.instructions || "",
    },
    tracking: {
      courierName: "Neha",
      courierPhone: "+91 99887 77665",
      driverLatitude: Number(((restaurant.latitude + Number(deliveryAddress.latitude)) / 2).toFixed(6)),
      driverLongitude: Number(((restaurant.longitude + Number(deliveryAddress.longitude)) / 2).toFixed(6)),
      estimatedMinutes,
      checkpoints: ["Order placed", "Kitchen preparing", "Picked up", "Near your address", "Delivered"],
      currentCheckpoint: 0,
    },
    items: normalizedItems,
  };

  orders.push(order);

  return res.status(201).json({
    message: "Order placed successfully.",
    order: formatOrder(order),
  });
};
