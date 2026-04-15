import express from "express";
import {
  discoverTripadvisorRestaurants,
  getTripadvisorRestaurant,
  listRestaurants,
} from "../controllers/restaurant.controller.js";

const router = express.Router();

router.get("/", listRestaurants);
router.get("/discover/tripadvisor", discoverTripadvisorRestaurants);
router.get("/tripadvisor/:locationId", getTripadvisorRestaurant);

export default router;
