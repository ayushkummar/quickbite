import bcrypt from "bcryptjs";

const adminPassword = bcrypt.hashSync("admin123", 10);
const customerPassword = bcrypt.hashSync("customer123", 10);

export const users = [
  {
    id: "u-admin",
    name: "QuickBite Admin",
    email: "admin@quickbite.com",
    password: adminPassword,
    role: "admin",
    authProvider: "password",
    createdAt: "2026-03-17T09:00:00.000Z",
    addresses: [
      {
        id: "addr-admin-1",
        label: "HQ",
        line1: "12 Admin Block",
        area: "MG Road",
        city: "Bengaluru",
        country: "India",
        postalCode: "560001",
        latitude: 12.9759,
        longitude: 77.6046,
        instructions: "Near metro exit A",
      },
    ],
  },
  {
    id: "u-customer",
    name: "Aarav Sharma",
    email: "customer@quickbite.com",
    password: customerPassword,
    role: "customer",
    authProvider: "password",
    createdAt: "2026-03-17T09:30:00.000Z",
    addresses: [
      {
        id: "addr-customer-1",
        label: "Home",
        line1: "221 Residency Heights",
        area: "Indiranagar",
        city: "Bengaluru",
        country: "India",
        postalCode: "560038",
        latitude: 12.9719,
        longitude: 77.6412,
        instructions: "Ring bell twice",
      },
    ],
  },
];

export const restaurants = [];

export const menuItems = [];

export const orders = [];
