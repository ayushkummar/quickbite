import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { api } from "../data/api.js";

const defaultCoordinates = {
  latitude: 28.6139,
  longitude: 77.209,
};

const defaultSearch = {
  query: "restaurants",
  location: "New Delhi",
  latitude: defaultCoordinates.latitude,
  longitude: defaultCoordinates.longitude,
};

export function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resultMeta, setResultMeta] = useState(null);
  const [search, setSearch] = useState(defaultSearch);
  const [activeSearch, setActiveSearch] = useState(defaultSearch);
  const [locationState, setLocationState] = useState({
    mode: "initial", // initial, checking, granted, denied, fallback
    message: "Click 'Find restaurants near me' to see local options, or search in Delhi.",
  });

  useEffect(() => {
    // Initial load with Delhi restaurants
    setActiveSearch(defaultSearch);
  }, []);

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setError("");

    api
      .getRestaurants(activeSearch)
      .then((data) => {
        if (isMounted) {
          setRestaurants(data.restaurants);
          setResultMeta(data.meta || null);
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message);
          setRestaurants([]);
          setResultMeta(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeSearch]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setActiveSearch({
      ...search,
      latitude: search.location === "Near you" ? search.latitude : undefined,
      longitude: search.location === "Near you" ? search.longitude : undefined,
    });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationState({
        mode: "fallback",
        message: "Location access is not available in this browser. Showing restaurants in New Delhi.",
      });
      setSearch((current) => ({
        ...current,
        location: "New Delhi",
        latitude: defaultCoordinates.latitude,
        longitude: defaultCoordinates.longitude,
      }));
      setActiveSearch((current) => ({
        ...current,
        location: "New Delhi",
        latitude: defaultCoordinates.latitude,
        longitude: defaultCoordinates.longitude,
      }));
      return;
    }

    setLocationState({
      mode: "checking",
      message: "Requesting location permission...",
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextSearch = {
          query: search.query || "restaurants",
          location: "Near you",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setLocationState({
          mode: "granted",
          message: "Found your location! Showing restaurants near you.",
        });
        setSearch(nextSearch);
        setActiveSearch(nextSearch);
      },
      (geoError) => {
        const message =
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission denied. Showing restaurants in New Delhi instead."
            : "Could not get your location. Showing restaurants in New Delhi instead.";
        setLocationState({
          mode: "denied",
          message,
        });
        setSearch((current) => ({
          ...current,
          location: "New Delhi",
          latitude: defaultCoordinates.latitude,
          longitude: defaultCoordinates.longitude,
        }));
        setActiveSearch((current) => ({
          ...current,
          location: "New Delhi",
          latitude: defaultCoordinates.latitude,
          longitude: defaultCoordinates.longitude,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  return (
    <div className="page-stack">
      <SectionHeader
        description="Search live TripAdvisor restaurant data by craving or area. Results, photos, and reviews come from the connected API."
        eyebrow="Restaurants"
        title="Discover what to eat next"
      />

      <section className="card discovery-shell">
        <div className="discovery-copy">
          <span className="eyebrow">TripAdvisor Live</span>
          <h2>Find restaurants near you</h2>
          <p>
            Discover restaurants with live data from TripAdvisor. Click "Find restaurants near me" to see local options,
            or search for specific cuisines in any location.
          </p>
          <div className={`notice ${locationState.mode === "granted" ? "status-banner" : ""}`}>
            {locationState.message}
          </div>
          <div className="live-stats">
            <div className="mini-card">
              <span>Current search</span>
              <strong>{activeSearch.query}</strong>
            </div>
            <div className="mini-card">
              <span>Showing for</span>
              <strong>{activeSearch.location}</strong>
            </div>
            <div className="mini-card">
              <span>Results loaded</span>
              <strong>{loading ? "..." : restaurants.length}</strong>
            </div>
          </div>
        </div>

        <form className="discovery-form" onSubmit={handleSubmit}>
          <label>
            What are you craving?
            <input
              name="query"
              onChange={(event) => setSearch((current) => ({ ...current, query: event.target.value }))}
              placeholder="pizza, biryani, cafe, brunch"
              value={search.query}
            />
          </label>
          <label>
            Location source
            <input
              name="location"
              readOnly
              value={search.location}
            />
          </label>
          <div className="discovery-actions">
            <button className="primary-button" type="submit">
              Search restaurants
            </button>
            <button
              className="ghost-button"
              onClick={handleUseCurrentLocation}
              type="button"
              disabled={locationState.mode === "checking"}
            >
              {locationState.mode === "checking" ? "Getting location..." : "Find restaurants near me"}
            </button>
          </div>
        </form>
      </section>

      {locationState.mode === "checking" ? (
        <div className="card">Getting your location and finding nearby restaurants...</div>
      ) : null}

      {resultMeta?.fallback ? (
        <div className="notice">
          {resultMeta.message || "Showing default Delhi restaurants because live data is unavailable."}
        </div>
      ) : resultMeta ? (
        <div className="notice">
          Showing {restaurants.length} restaurants from {resultMeta.source === "tripadvisor" ? "TripAdvisor" : "QuickBite"}.
        </div>
      ) : null}

      {error ? <div className="card error-text">{error}</div> : null}

      {loading ? (
        <div className="card">Loading live TripAdvisor restaurants...</div>
      ) : restaurants.length === 0 ? (
        <div className="card">
          No live restaurants matched this search yet. Try a broader dish name, or switch between
          your location and New Delhi.
        </div>
      ) : (
        <div className="grid cards-grid live-restaurant-grid">
          {restaurants.map((restaurant) => (
            <article className="restaurant-card live-restaurant-card" key={restaurant.id}>
              <img alt={restaurant.name} src={restaurant.coverImage} />
              <div className="card-body">
                <div className="card-row">
                  <h3>{restaurant.name}</h3>
                  <span className="pill live-pill">
                    {restaurant.source === "fallback" ? "QuickBite Local" : "TripAdvisor"}
                  </span>
                  {restaurant.source === "fallback" ? <span className="meta-tag">Detailed fallback</span> : null}
                </div>
                <div className="card-row card-row-wrap">
                  <span className="rating-pill">{restaurant.rating || "New"} stars</span>
                  <span className="meta-tag">
                    {restaurant.reviewCount ? `${restaurant.reviewCount} reviews` : "Fresh result"}
                  </span>
                  {restaurant.priceLevel ? (
                    <span className="meta-tag">{restaurant.priceLevel}</span>
                  ) : null}
                </div>
                <p>{restaurant.description}</p>
                <div className="meta-row">
                  <span>{restaurant.cuisine}</span>
                  <span>{restaurant.location}</span>
                  {restaurant.distance ? <span>{restaurant.distance.toFixed(1)} km away</span> : null}
                  {restaurant.ranking ? <span>{restaurant.ranking}</span> : null}
                </div>
                <Link
                  className="primary-button"
                  to={`/restaurants/tripadvisor-${restaurant.id}`}
                >
                  Open restaurant details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
