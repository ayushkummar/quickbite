import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { api } from "../data/api.js";

const pageSize = 12;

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
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [resultMeta, setResultMeta] = useState(null);
  const [search, setSearch] = useState(defaultSearch);
  const [activeSearch, setActiveSearch] = useState(defaultSearch);
  const loadMoreRef = useRef(null);
  const [locationState, setLocationState] = useState({
    mode: "initial", // initial, checking, granted, denied, fallback
    message: "Search Delhi or use your location.",
  });

  useEffect(() => {
    let isMounted = true;
    const isFirstPage = page === 1;

    Promise.resolve()
      .then(() => {
        if (isMounted) {
          setLoading(isFirstPage);
          setLoadingMore(!isFirstPage);
          setError("");
        }

        return api.getRestaurants({
          ...activeSearch,
          page,
          limit: pageSize,
        });
      })
      .then((data) => {
        if (isMounted) {
          setRestaurants((current) => {
            if (isFirstPage) {
              return data.restaurants;
            }

            const seen = new Set(current.map((restaurant) => restaurant.id));
            const nextRestaurants = data.restaurants.filter((restaurant) => !seen.has(restaurant.id));
            return [...current, ...nextRestaurants];
          });
          setResultMeta(data.meta || null);
          setHasMore(Boolean(data.meta?.hasMore));
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message);
          if (isFirstPage) {
            setRestaurants([]);
          }
          setResultMeta(null);
          setHasMore(false);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
          setLoadingMore(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeSearch, page]);

  useEffect(() => {
    const target = loadMoreRef.current;

    if (!target || loading || loadingMore || !hasMore) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPage((current) => current + 1);
        }
      },
      { rootMargin: "500px 0px" },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setPage(1);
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
        message: "Using New Delhi.",
      });
      setSearch((current) => ({
        ...current,
        location: "New Delhi",
        latitude: defaultCoordinates.latitude,
        longitude: defaultCoordinates.longitude,
      }));
      setPage(1);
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
      message: "Finding your location...",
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
          message: "Using your location.",
        });
        setSearch(nextSearch);
        setPage(1);
        setActiveSearch(nextSearch);
      },
      (geoError) => {
        const message =
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission denied. Using New Delhi."
            : "Could not get your location. Using New Delhi.";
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
        setPage(1);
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
        description="Search by food, cafe, or area."
        eyebrow="Restaurants"
        title="Restaurants near you"
      />

      <section className="card discovery-shell">
        <div className="discovery-copy">
          <span className="eyebrow">Food nearby</span>
          <h2>Find restaurants near you</h2>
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
              <span>Loaded</span>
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
              {locationState.mode === "checking" ? "Finding..." : "Use my location"}
            </button>
          </div>
        </form>
      </section>

      {locationState.mode === "checking" ? (
        <div className="card">Finding restaurants...</div>
      ) : null}

      {resultMeta?.fallback ? (
        <div className="notice">
          {resultMeta.message || "Showing nearby restaurants."}
        </div>
      ) : resultMeta ? (
        <div className="notice">
          Showing {restaurants.length} of {resultMeta.total || restaurants.length} restaurants.
        </div>
      ) : null}

      {error ? <div className="card error-text">{error}</div> : null}

      {loading ? (
        <div className="card">Loading restaurants...</div>
      ) : restaurants.length === 0 ? (
        <div className="card">No restaurants found. Try a broader search.</div>
      ) : (
        <>
          <div className="grid cards-grid live-restaurant-grid">
            {restaurants.map((restaurant) => (
              <article className="restaurant-card live-restaurant-card" key={restaurant.id}>
                <img alt={restaurant.name} src={restaurant.coverImage} />
                <div className="card-body">
                  <div className="card-row">
                    <h3>{restaurant.name}</h3>
                    <span className="rating-pill">{restaurant.rating || "New"} stars</span>
                  </div>
                  <div className="card-row card-row-wrap">
                    <span className="meta-tag">
                      {restaurant.reviewCount ? `${restaurant.reviewCount} reviews` : "New"}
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
                    View menu
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div ref={loadMoreRef} className="load-more-sentinel">
            {loadingMore ? "Loading more restaurants..." : hasMore ? "Scroll for more" : "End of results"}
          </div>
        </>
      )}
    </div>
  );
}
