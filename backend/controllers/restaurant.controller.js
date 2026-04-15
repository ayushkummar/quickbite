import { fallbackRestaurants } from "../data/fallbackRestaurants.js";
import { getMockDetails } from "../data/mockRestaurantDetails.js";
import {
  getTripadvisorRestaurantDetails,
  searchTripadvisorRestaurants,
} from "../services/tripadvisor.service.js";

// Haversine formula to calculate distance between two points
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function filterRestaurantsByLocation(restaurants, latitude, longitude, maxDistance = 50) {
  if (!latitude || !longitude) {
    return restaurants;
  }

  const sortedRestaurants = restaurants
    .map(restaurant => ({
      ...restaurant,
      distance: getDistance(latitude, longitude, restaurant.latitude, restaurant.longitude)
    }))
    .sort((a, b) => a.distance - b.distance);

  const nearbyRestaurants = sortedRestaurants.filter((restaurant) => restaurant.distance <= maxDistance);
  const fartherRestaurants = sortedRestaurants.filter((restaurant) => restaurant.distance > maxDistance);

  return [...nearbyRestaurants, ...fartherRestaurants];
}

function matchesRestaurantQuery(restaurant, query) {
  const normalizedQuery = (query || "").trim().toLowerCase();

  if (!normalizedQuery || normalizedQuery === "restaurants") {
    return true;
  }

  const haystack = [
    restaurant.name,
    restaurant.description,
    restaurant.location,
    restaurant.cuisine,
    restaurant.ranking,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

function getFallbackCandidates(req) {
  const nearbyFallback = filterRestaurantsByLocation(
    fallbackRestaurants,
    req.query.latitude,
    req.query.longitude,
  );

  return nearbyFallback.filter((restaurant) => matchesRestaurantQuery(restaurant, req.query.query));
}

function buildRestaurantList(restaurants, req, minimumResults = 12) {
  const fallbackCandidates = getFallbackCandidates(req);
  const mergedRestaurants = [...restaurants];
  const seenIds = new Set(restaurants.map((restaurant) => restaurant.id));

  for (const restaurant of fallbackCandidates) {
    if (mergedRestaurants.length >= minimumResults) {
      break;
    }

    if (!seenIds.has(restaurant.id)) {
      mergedRestaurants.push(restaurant);
      seenIds.add(restaurant.id);
    }
  }

  return mergedRestaurants;
}

function paginateRestaurants(restaurants, req) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 24);
  const start = (page - 1) * limit;
  const pagedRestaurants = restaurants.slice(start, start + limit);

  return {
    restaurants: pagedRestaurants,
    meta: {
      page,
      limit,
      total: restaurants.length,
      hasMore: start + pagedRestaurants.length < restaurants.length,
    },
  };
}

function enrichRestaurantDetails(restaurant, details = {}, sourceLabel = "TripAdvisor") {
  const mockDetails = getMockDetails(restaurant.id);
  const photos = (details.photos?.length ? details.photos : mockDetails.photos).map((photo, index) => ({
    ...photo,
    id: photo.id || `photo-${restaurant.id}-${index}`,
    imageUrl: photo.imageUrl || restaurant.coverImage,
    thumbnailUrl: photo.thumbnailUrl || photo.imageUrl || restaurant.coverImage,
    caption: photo.caption || restaurant.name,
  }));
  const reviews = (details.reviews?.length ? details.reviews : mockDetails.reviews).map((review, index) => ({
    ...review,
    id: review.id || `review-${restaurant.id}-${index}`,
    user: review.user || review.author || "QuickBite guest",
  }));
  const menu = (details.menu?.length ? details.menu : mockDetails.menu).map((item, index) => ({
    ...item,
    id: item.id || `menu-${restaurant.id}-${index}`,
    image: item.image || restaurant.coverImage,
  }));

  return {
    restaurant: {
      ...restaurant,
      latitude: restaurant.latitude ?? null,
      longitude: restaurant.longitude ?? null,
    },
    photos,
    reviews,
    menu,
    tripadvisor: {
      source: details.tripadvisor?.source || sourceLabel,
      webUrl: details.tripadvisor?.webUrl || restaurant.webUrl || "",
    },
  };
}

export const listRestaurants = async (req, res) => {
  try {
    const restaurants = await searchTripadvisorRestaurants({
      query: req.query.query,
      location: req.query.location,
      latitude: req.query.latitude,
      longitude: req.query.longitude,
    });

    if (!restaurants.length) {
      const filteredRestaurants = getFallbackCandidates(req);
      const paged = paginateRestaurants(filteredRestaurants, req);

      return res.status(200).json({
        restaurants: paged.restaurants,
        meta: {
          ...paged.meta,
          source: "fallback",
          fallback: true,
          query: req.query.query || "restaurants",
          location: req.query.location || "New Delhi",
          message: "Showing nearby restaurants.",
        },
      });
    }

    const paged = paginateRestaurants(buildRestaurantList(restaurants, req, 40), req);

    return res.status(200).json({
      restaurants: paged.restaurants,
      meta: {
        ...paged.meta,
        source: "tripadvisor",
        query: req.query.query || "restaurants",
        location: req.query.location || "New Delhi",
      },
    });
  } catch (error) {
    const filteredRestaurants = getFallbackCandidates(req);
    const paged = paginateRestaurants(filteredRestaurants, req);

    return res.status(200).json({
      restaurants: paged.restaurants,
      meta: {
        ...paged.meta,
        source: "fallback",
        fallback: true,
        query: req.query.query || "restaurants",
        location: req.query.location || "New Delhi",
        message: "Showing nearby restaurants.",
      },
    });
  }
};

export const discoverTripadvisorRestaurants = async (req, res) => {
  try {
    const restaurants = await searchTripadvisorRestaurants({
      query: req.query.query,
      location: req.query.location,
      latitude: req.query.latitude,
      longitude: req.query.longitude,
    });

    if (!restaurants.length) {
      const paged = paginateRestaurants(getFallbackCandidates(req), req);

      return res.status(200).json({
        restaurants: paged.restaurants,
        meta: {
          ...paged.meta,
          source: "fallback",
          fallback: true,
          query: req.query.query || "restaurants",
          location: req.query.location || "New Delhi",
          message: "Showing nearby restaurants.",
        },
      });
    }

    const paged = paginateRestaurants(buildRestaurantList(restaurants, req, 40), req);

    return res.status(200).json({
      restaurants: paged.restaurants,
      meta: {
        ...paged.meta,
        source: "tripadvisor",
        query: req.query.query || "restaurants",
        location: req.query.location || "New Delhi",
      },
    });
  } catch (error) {
    const paged = paginateRestaurants(getFallbackCandidates(req), req);

    return res.status(200).json({
      restaurants: paged.restaurants,
      meta: {
        ...paged.meta,
        source: "fallback",
        fallback: true,
        query: req.query.query || "restaurants",
        location: req.query.location || "New Delhi",
        message: "Showing nearby restaurants.",
      },
    });
  }
};

export const getTripadvisorRestaurant = async (req, res) => {
  const fallbackRestaurant = fallbackRestaurants.find((entry) => entry.id === req.params.locationId);

  if (fallbackRestaurant) {
    return res.status(200).json(enrichRestaurantDetails(fallbackRestaurant, {}, "QuickBite"));
  }

  try {
    const data = await getTripadvisorRestaurantDetails(req.params.locationId);

    return res.status(200).json(
      enrichRestaurantDetails(
        {
          ...data.restaurant,
          id: data.restaurant?.id || req.params.locationId,
        },
        data,
        data.tripadvisor?.source,
      ),
    );
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Unable to fetch restaurant details from TripAdvisor.",
    });
  }
};
