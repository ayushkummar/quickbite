import bcrypt from "bcryptjs";
import { signToken } from "../config/token.js";
import { users } from "../data/store.js";
import { sanitizeUser } from "../utils/serializers.js";

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

const createTokenResponse = (res, user, message) => {
  const token = signToken({ id: user.id, role: user.role });
  setAuthCookie(res, token);

  return res.status(200).json({
    message,
    token,
    user: sanitizeUser(user),
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role = "customer" } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    const existingUser = users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      password: await bcrypt.hash(password, 10),
      role: role === "admin" ? "admin" : "customer",
      authProvider: "password",
      createdAt: new Date().toISOString(),
      addresses: [],
    };

    users.push(newUser);

    const token = signToken({ id: newUser.id, role: newUser.role });
    setAuthCookie(res, token);

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to register right now." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return createTokenResponse(res, user, "Login successful.");
  } catch (error) {
    return res.status(500).json({ message: "Unable to log in right now." });
  }
};

export const googleLogin = (req, res) => {
  const { email, name, picture } = req.body;

  if (!email || !name) {
    return res.status(400).json({ message: "Google profile data is required." });
  }

  let user = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    user = {
      id: `u-google-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      password: "",
      role: "customer",
      authProvider: "google",
      avatar: picture || "",
      createdAt: new Date().toISOString(),
      addresses: [],
    };

    users.push(user);
  } else {
    user.authProvider = "google";
    if (picture) {
      user.avatar = picture;
    }
  }

  return createTokenResponse(res, user, "Signed in with Google.");
};

export const updateAddress = (req, res) => {
  const { addressId, ...address } = req.body;
  const user = users.find((entry) => entry.id === req.user.id);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  if (
    !address.label ||
    !address.line1 ||
    !address.city ||
    !address.country ||
    address.latitude === undefined ||
    address.longitude === undefined
  ) {
    return res.status(400).json({
      message: "Address label, line1, city, country, latitude, and longitude are required.",
    });
  }

  const normalizedAddress = {
    id: addressId || `addr-${Date.now()}`,
    label: address.label,
    line1: address.line1,
    area: address.area || "",
    city: address.city,
    country: address.country,
    postalCode: address.postalCode || "",
    latitude: Number(address.latitude),
    longitude: Number(address.longitude),
    instructions: address.instructions || "",
  };

  const existingIndex = user.addresses.findIndex((entry) => entry.id === normalizedAddress.id);

  if (existingIndex >= 0) {
    user.addresses[existingIndex] = normalizedAddress;
  } else {
    user.addresses.unshift(normalizedAddress);
  }

  return res.status(200).json({
    message: "Address saved successfully.",
    user: sanitizeUser(user),
    addresses: user.addresses,
  });
};

export const logout = (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return res.status(200).json({ message: "Signed out successfully." });
};

export const getSession = (req, res) => {
  return res.status(200).json({ user: req.user });
};
