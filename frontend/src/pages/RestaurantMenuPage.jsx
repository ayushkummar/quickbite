import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapCard } from "../components/MapCard.jsx";
import { SectionHeader } from "../components/SectionHeader.jsx";
import { api } from "../data/api.js";
import { useCart } from "../providers/CartProvider.jsx";

export function RestaurantMenuPage() {
  const { restaurantId } = useParams();
  const { addItem } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [menu, setMenu] = useState([]);
  const [cartMessage, setCartMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const liveLocationId = restaurantId.replace("tripadvisor-", "");

  useEffect(() => {
    let isMounted = true;

    Promise.resolve()
      .then(() => {
        if (isMounted) {
          setLoading(true);
          setError("");
          setRestaurant(null);
          setPhotos([]);
          setReviews([]);
          setMenu([]);
          setCartMessage("");
        }

        return api.getTripadvisorRestaurant(liveLocationId);
      })
      .then((data) => {
        if (isMounted) {
          setRestaurant(data.restaurant);
          setPhotos(data.photos || []);
          setReviews(data.reviews || []);
          setMenu(data.menu || []);
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message);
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
  }, [liveLocationId]);

  const handleAddToCart = (item) => {
    addItem(item, {
      id: restaurant.id,
      name: restaurant.name,
      location: restaurant.location,
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      source: restaurant.source,
    });
    setCartMessage(`${item.name} added to cart.`);
  };

  if (loading) {
    return <div className="card">Loading restaurant details...</div>;
  }

  if (error) {
    return <div className="card error-text">{error}</div>;
  }

  if (!restaurant) {
    return <div className="card">Restaurant details are unavailable right now.</div>;
  }

  return (
    <div className="page-stack">
      <SectionHeader
        action={
          <Link className="ghost-button" to="/restaurants">
            Back to restaurants
          </Link>
        }
        description={`${restaurant.cuisine} - ${restaurant.location}`}
        eyebrow="Menu"
        title={restaurant.name}
      />

      <section className="card live-detail-hero">
        <img alt={restaurant.name} className="live-hero-image" src={restaurant.coverImage} />
        <div className="live-detail-copy">
          <div className="card-row card-row-wrap">
            <span className="rating-pill">{restaurant.rating || "New"} stars</span>
            <span className="meta-tag">
              {restaurant.reviewCount ? `${restaurant.reviewCount} reviews` : "No review count"}
            </span>
            {restaurant.priceLevel ? <span className="meta-tag">{restaurant.priceLevel}</span> : null}
          </div>
          <p className="live-address">{restaurant.location}</p>
          <div className="meta-row">
            <span>{restaurant.cuisine}</span>
            {restaurant.ranking ? <span>{restaurant.ranking}</span> : null}
            {restaurant.phone ? <span>{restaurant.phone}</span> : null}
          </div>
          <div className="live-actions">
            {restaurant.webUrl ? (
              <a className="primary-button" href={restaurant.webUrl} rel="noreferrer" target="_blank">
                View on TripAdvisor
              </a>
            ) : null}
            {restaurant.website ? (
              <a className="ghost-button" href={restaurant.website} rel="noreferrer" target="_blank">
                Visit website
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid live-overview-grid">
        <section className="card">
          <div className="card-body">
            <h3>Quick facts</h3>
            <div className="order-meta-grid">
              <div className="mini-card">
                <span>Address</span>
                <strong>{restaurant.location}</strong>
              </div>
              <div className="mini-card">
                <span>Type</span>
                <strong>{restaurant.cuisine}</strong>
              </div>
              <div className="mini-card">
                <span>Reviews</span>
                <strong>{restaurant.reviewCount ? `${restaurant.reviewCount}+` : "Fresh listing"}</strong>
              </div>
              <div className="mini-card">
                <span>Phone</span>
                <strong>{restaurant.phone || "Not listed"}</strong>
              </div>
              <div className="mini-card">
                <span>Coordinates</span>
                <strong>
                  {restaurant.latitude && restaurant.longitude
                    ? `${restaurant.latitude.toFixed(4)}, ${restaurant.longitude.toFixed(4)}`
                    : "Not available"}
                </strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-body">
            <h3>Menu</h3>
            {cartMessage ? <p className="status-text">{cartMessage}</p> : null}
            {menu.length ? (
              <div className="menu-grid">
                {menu.map((item) => (
                  <div className="menu-item" key={item.id}>
                    <img src={item.image} alt={item.name} className="menu-item-image" />
                    <div className="menu-item-details">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                      <div className="menu-item-footer">
                        <span className="price">Rs. {item.price}</span>
                        <span className="category">{item.category}</span>
                      </div>
                      <button
                        className="primary-button"
                        onClick={() => handleAddToCart(item)}
                        type="button"
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No menu information available.</p>
            )}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-body">
          <div className="card-row">
            <h3>Photos</h3>
            <span className="meta-tag">{photos.length ? `${photos.length} images` : "No photos"}</span>
          </div>
          {photos.length ? (
            <div className="live-photo-grid">
              {photos.map((photo) => (
                <figure className="live-photo-card" key={photo.id}>
                  <img alt={photo.caption || restaurant.name} src={photo.imageUrl} />
                  <figcaption>{photo.caption || restaurant.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p>No photos yet.</p>
          )}
        </div>
      </section>

      <section className="grid live-overview-grid">
        <div className="card">
          <div className="card-body">
            <h3>Location</h3>
            <p>{restaurant.location}</p>
            <div className="meta-row">
              {restaurant.ranking ? <span>{restaurant.ranking}</span> : null}
              {restaurant.priceLevel ? <span>{restaurant.priceLevel}</span> : null}
              {restaurant.eta ? <span>{restaurant.eta}</span> : null}
            </div>
          </div>
        </div>
        {restaurant.latitude && restaurant.longitude ? (
          <MapCard
            title={`${restaurant.name} map`}
            latitude={restaurant.latitude}
            longitude={restaurant.longitude}
          />
        ) : (
          <div className="card">
            <div className="card-body">
              <h3>Map</h3>
              <p>This listing does not include precise coordinates yet.</p>
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-body">
          <div className="card-row">
            <h3>Recent reviews</h3>
            {restaurant.webUrl ? (
              <a href={restaurant.webUrl} rel="noreferrer" target="_blank">
                More reviews
              </a>
            ) : null}
          </div>
          {reviews.length ? (
            <div className="live-review-list">
              {reviews.slice(0, 4).map((review) => (
                <article className="review-card" key={review.id}>
                  <div className="card-row card-row-wrap">
                    <strong>{review.title || "Guest review"}</strong>
                    <span className="rating-pill">{review.rating || "?"} / 5</span>
                  </div>
                  <p>{review.text || "No review text available."}</p>
                  <div className="meta-row">
                    <span>{review.user || review.author}</span>
                    {review.travelDate ? <span>{review.travelDate}</span> : null}
                    {review.publishedDate ? <span>{review.publishedDate}</span> : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>No reviews yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
