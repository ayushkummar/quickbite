const TRIPADVISOR_BASE_URL = "https://api.content.tripadvisor.com/api/v1";
const RAPIDAPI_BASE_URL = "https://travel-advisor.p.rapidapi.com";
const DEFAULT_LANG = "en";
const DEFAULT_CURRENCY = "INR";
const DEFAULT_RAPIDAPI_LANG = "en_US";
const DEFAULT_RAPIDAPI_LOCATION_ID = "297628";
const DEFAULT_DELHI_COORDINATES = {
  latitude: 28.6139,
  longitude: 77.209,
};

function getTripadvisorApiKey() {
  return process.env.TRIPADVISOR_API_KEY;
}

function isRapidApiKey(apiKey) {
  return typeof apiKey === "string" && apiKey.includes("msh");
}

function createTripadvisorError(message, status = 500) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function buildUrl(path, params = {}) {
  const url = new URL(`${TRIPADVISOR_BASE_URL}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url;
}

async function tripadvisorRequest(path, params = {}) {
  const apiKey = getTripadvisorApiKey();

  if (!apiKey) {
    throw createTripadvisorError(
      "TripAdvisor API key is missing. Add TRIPADVISOR_API_KEY to backend/.env to enable live restaurant discovery.",
      503,
    );
  }

  if (isRapidApiKey(apiKey)) {
    return rapidApiRequest(path, params, apiKey);
  }

  const url = buildUrl(path, {
    key: apiKey,
    language: process.env.TRIPADVISOR_API_LANGUAGE || DEFAULT_LANG,
    currency: process.env.TRIPADVISOR_API_CURRENCY || DEFAULT_CURRENCY,
    ...params,
  });

  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      ...(process.env.TRIPADVISOR_API_REFERER
        ? { referer: process.env.TRIPADVISOR_API_REFERER }
        : {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw createTripadvisorError(
      data.message || data.error?.message || "TripAdvisor request failed.",
      response.status,
    );
  }

  return data;
}

async function rapidApiRequest(path, params, apiKey) {
  const url = new URL(`${RAPIDAPI_BASE_URL}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      "X-RapidAPI-Key": apiKey,
      "X-RapidAPI-Host": process.env.TRIPADVISOR_RAPIDAPI_HOST || "travel-advisor.p.rapidapi.com",
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const rawMessage = data.message || data.error?.message || "TripAdvisor request failed.";
    const message =
      rawMessage === "You are not subscribed to this API."
        ? "Your RapidAPI key is valid, but the Travel Advisor API is not subscribed on that RapidAPI account yet."
        : rawMessage;

    throw createTripadvisorError(message, response.status);
  }

  return data;
}

function joinNames(list = [], key = "name") {
  return list
    .map((entry) => entry?.[key])
    .filter(Boolean)
    .join(", ");
}

function getPhotoUrl(photo) {
  return (
    photo?.images?.large?.url ||
    photo?.images?.original?.url ||
    photo?.images?.medium?.url ||
    photo?.images?.small?.url ||
    null
  );
}

function getAddress(location) {
  return (
    location?.address_obj?.address_string ||
    [location?.address_obj?.street1, location?.address_obj?.city, location?.address_obj?.country]
      .filter(Boolean)
      .join(", ") ||
    location?.location_string ||
    "Location unavailable"
  );
}

function createDescription(location) {
  const ranking = location?.ranking_data?.ranking_string || location?.ranking;
  const cuisine = joinNames(location?.cuisine);

  return [ranking, cuisine && `Known for ${cuisine.toLowerCase()}`]
    .filter(Boolean)
    .join(" | ") || "TripAdvisor restaurant discovery";
}

function normalizeRestaurant(location) {
  const primaryPhoto = getPhotoUrl(location?.photo || location?.photos?.[0]);
  const cuisine = joinNames(location?.cuisine) || "Restaurant";
  const latitude = Number(location?.latitude);
  const longitude = Number(location?.longitude);

  return {
    id: String(location?.location_id || location?.id || ""),
    source: "tripadvisor",
    name: location?.name || "Restaurant",
    description: createDescription(location),
    location: getAddress(location),
    rating: Number(location?.rating || 0),
    reviewCount: Number(location?.num_reviews || 0),
    cuisine,
    eta: location?.distance_string ? `${location.distance_string} away` : "TripAdvisor live data",
    coverImage:
      primaryPhoto ||
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    priceLevel: location?.price_level || "",
    ranking: location?.ranking_data?.ranking_string || location?.ranking || "",
    phone: location?.phone || "",
    website: location?.website || "",
    webUrl: location?.web_url || "",
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    ancestors: location?.ancestors || [],
    awards: location?.awards || [],
    subratings: location?.subratings || [],
  };
}

function normalizePhoto(photo, index) {
  return {
    id: String(photo?.id || `photo-${index}`),
    caption: photo?.caption || "",
    imageUrl: getPhotoUrl(photo),
    thumbnailUrl: photo?.images?.thumbnail?.url || photo?.images?.small?.url || getPhotoUrl(photo),
    uploadedDate: photo?.published_date || "",
  };
}

function normalizeReview(review, index) {
  return {
    id: String(review?.id || `review-${index}`),
    title: review?.title || "",
    text: review?.text || "",
    rating: Number(review?.rating || 0),
    publishedDate: review?.published_date || "",
    travelDate: review?.travel_date || "",
    user: review?.user?.username || review?.user?.name || "TripAdvisor guest",
    avatar: review?.user?.avatar?.thumbnail || review?.user?.avatar?.small || "",
    url: review?.url || "",
  };
}

function normalizeRapidApiSearchRestaurant(entry) {
  const location = entry?.result_object || entry;
  const photoUrl =
    location?.photo?.images?.large?.url ||
    location?.photo?.images?.medium?.url ||
    location?.photo?.images?.small?.url ||
    null;
  const cuisine =
    (Array.isArray(location?.cuisine)
      ? location.cuisine.map((item) => item?.name || item).filter(Boolean).join(", ")
      : location?.subcategory?.map((item) => item?.name).filter(Boolean).join(", ")) || "Restaurant";
  const ranking =
    location?.ranking_position && location?.ranking_denominator
      ? `Ranked #${location.ranking_position} of ${location.ranking_denominator}`
      : location?.ranking || "";

  return {
    id: String(location?.location_id || entry?.location_id || ""),
    source: "tripadvisor",
    name: location?.name || "Restaurant",
    description: ranking || location?.location_string || "TripAdvisor restaurant discovery",
    location:
      location?.address ||
      location?.location_string ||
      location?.address_obj?.address_string ||
      "Location unavailable",
    rating: Number(location?.rating || 0),
    reviewCount: Number(location?.num_reviews || 0),
    cuisine,
    eta: location?.distance_string ? `${location.distance_string} away` : "TripAdvisor live data",
    coverImage:
      photoUrl ||
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    priceLevel: location?.price || location?.price_level || "",
    ranking,
    phone: location?.phone || "",
    website: location?.website || "",
    webUrl: location?.web_url || location?.write_review || "",
    latitude: location?.latitude ? Number(location.latitude) : null,
    longitude: location?.longitude ? Number(location.longitude) : null,
    ancestors: location?.ancestors || [],
    awards: location?.awards || [],
    subratings: location?.subratings || [],
  };
}

function matchesQuery(restaurant, query) {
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

function normalizeRapidApiDetailRestaurant(location) {
  const cuisine = joinNames(location?.cuisine) || joinNames(location?.subcategory) || "Restaurant";
  const photoUrl =
    location?.photo?.images?.large?.url ||
    location?.photo?.images?.medium?.url ||
    location?.photo?.images?.small?.url ||
    null;

  return {
    id: String(location?.location_id || ""),
    source: "tripadvisor",
    name: location?.name || "Restaurant",
    description:
      location?.ranking || createDescription(location) || "TripAdvisor restaurant discovery",
    location:
      location?.address_obj?.address_string ||
      location?.location_string ||
      location?.address ||
      "Location unavailable",
    rating: Number(location?.rating || 0),
    reviewCount: Number(location?.num_reviews || 0),
    cuisine,
    eta: "TripAdvisor live data",
    coverImage:
      photoUrl ||
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    priceLevel: location?.price_level || location?.price || "",
    ranking: location?.ranking || location?.ranking_data?.ranking_string || "",
    phone: location?.phone || "",
    website: location?.website || "",
    webUrl: location?.web_url || "",
    latitude: location?.latitude ? Number(location.latitude) : null,
    longitude: location?.longitude ? Number(location.longitude) : null,
    ancestors: location?.ancestors || [],
    awards: location?.awards || [],
    subratings: location?.subratings || [],
  };
}

function normalizeRapidApiPhoto(photo, index) {
  return {
    id: String(photo?.id || `photo-${index}`),
    caption: photo?.caption || "",
    imageUrl:
      photo?.images?.large?.url ||
      photo?.images?.medium?.url ||
      photo?.images?.small?.url ||
      null,
    thumbnailUrl:
      photo?.images?.thumbnail?.url ||
      photo?.images?.small?.url ||
      photo?.images?.medium?.url ||
      null,
    uploadedDate: photo?.published_date || "",
  };
}

function normalizeRapidApiReview(review, index) {
  return {
    id: String(review?.review_id || review?.id || `review-${index}`),
    title: review?.title || "",
    text: review?.text || review?.summary || "",
    rating: Number(review?.rating || 0),
    publishedDate: review?.published_date || "",
    travelDate: review?.travel_date || "",
    user: review?.user?.username || review?.user?.name || review?.author || "TripAdvisor guest",
    avatar: review?.user?.avatar?.thumbnail || review?.user?.avatar?.small || "",
    url: review?.url || "",
  };
}

export async function searchTripadvisorRestaurants({
  query,
  location = "New Delhi",
  latitude,
  longitude,
}) {
  const apiKey = getTripadvisorApiKey();

  // ✅ RAPIDAPI FLOW
  if (isRapidApiKey(apiKey)) {
    const resolvedLatitude = Number(latitude) || DEFAULT_DELHI_COORDINATES.latitude;
    const resolvedLongitude = Number(longitude) || DEFAULT_DELHI_COORDINATES.longitude;

    // 🔥 Better endpoint
    const data = await tripadvisorRequest("/restaurants/list", {
      latitude: resolvedLatitude,
      longitude: resolvedLongitude,
      limit: 40,
      currency: process.env.TRIPADVISOR_API_CURRENCY || DEFAULT_CURRENCY,
      lang: process.env.TRIPADVISOR_RAPIDAPI_LANG || DEFAULT_RAPIDAPI_LANG,
    });

    // 🔥 CLEAN + FILTER + FORMAT
    return (data?.data || [])
      .filter((r) => r?.name && r?.location_id) // remove junk
      .map((r) => ({
        id: String(r.location_id),
        source: "tripadvisor",
        name: r.name,
        description:
          r.ranking || r.location_string || "TripAdvisor restaurant",
        location: r.location_string || "Unknown",
        rating: Number(r.rating || 0),
        reviewCount: Number(r.num_reviews || 0),
        cuisine:
          r.cuisine?.map((c) => c.name).join(", ") || "Restaurant",
        eta: r.distance_string
          ? `${r.distance_string} away`
          : "Live data",
        coverImage:
          r.photo?.images?.large?.url ||
          r.photo?.images?.medium?.url ||
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
        priceLevel: r.price_level || "",
        ranking: r.ranking || "",
        latitude: r.latitude ? Number(r.latitude) : null,
        longitude: r.longitude ? Number(r.longitude) : null,
      }))
      .filter((r) => matchesQuery(r, query)); // 🔍 apply search filter
  }

  // ✅ ORIGINAL TRIPADVISOR API (no change)
  const data = await tripadvisorRequest("/location/search", {
    searchQuery: query || "restaurants",
    category: "restaurants",
    address: location,
    latLong: latitude && longitude ? `${latitude},${longitude}` : undefined,
  });

  return (data?.data || [])
    .filter((entry) => (entry?.category?.name || "").toLowerCase() === "restaurant")
    .map((entry) => normalizeRestaurant(entry));
}

export async function getTripadvisorRestaurantDetails(locationId) {
  const apiKey = getTripadvisorApiKey();

  if (isRapidApiKey(apiKey)) {
    const [detailsResult, photosResult, reviewsResult] = await Promise.allSettled([
      tripadvisorRequest("/restaurants/get-details", {
        location_id: locationId,
        lang: process.env.TRIPADVISOR_RAPIDAPI_LANG || DEFAULT_RAPIDAPI_LANG,
        currency: process.env.TRIPADVISOR_API_CURRENCY || DEFAULT_CURRENCY,
      }),
      tripadvisorRequest("/photos/list", {
        location_id: locationId,
        limit: 12,
        lang: process.env.TRIPADVISOR_RAPIDAPI_LANG || DEFAULT_RAPIDAPI_LANG,
      }),
      tripadvisorRequest("/reviews/list", {
        location_id: locationId,
        limit: 10,
        lang: process.env.TRIPADVISOR_RAPIDAPI_LANG || DEFAULT_RAPIDAPI_LANG,
      }),
    ]);

    if (detailsResult.status !== "fulfilled") {
      throw detailsResult.reason;
    }

    const detailsData = detailsResult.value;
    const photosData = photosResult.status === "fulfilled" ? photosResult.value : {};
    const reviewsData = reviewsResult.status === "fulfilled" ? reviewsResult.value : {};

    return {
      restaurant: normalizeRapidApiDetailRestaurant(detailsData),
      photos: (photosData?.data || []).map(normalizeRapidApiPhoto).filter((photo) => photo.imageUrl),
      reviews: (reviewsData?.data || []).map(normalizeRapidApiReview),
      tripadvisor: {
        source: "Tripadvisor via RapidAPI",
        webUrl: detailsData?.web_url || "",
      },
    };
  }

  const [detailsResult, photosResult, reviewsResult] = await Promise.allSettled([
    tripadvisorRequest(`/location/${locationId}/details`),
    tripadvisorRequest(`/location/${locationId}/photos`),
    tripadvisorRequest(`/location/${locationId}/reviews`),
  ]);

  if (detailsResult.status !== "fulfilled") {
    throw detailsResult.reason;
  }

  const detailsData = detailsResult.value;
  const photosData = photosResult.status === "fulfilled" ? photosResult.value : {};
  const reviewsData = reviewsResult.status === "fulfilled" ? reviewsResult.value : {};

  const restaurant = normalizeRestaurant(detailsData);

  return {
    restaurant,
    photos: (photosData?.data || []).map(normalizePhoto).filter((photo) => photo.imageUrl),
    reviews: (reviewsData?.data || []).map(normalizeReview),
    tripadvisor: {
      source: "Tripadvisor Content API",
      webUrl: detailsData?.web_url || "",
    },
  };
}
