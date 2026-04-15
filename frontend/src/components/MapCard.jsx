import { buildMapEmbedUrl, buildTrackingMapUrl } from "../utils/maps.js";

export function MapCard({ title, latitude, longitude, origin, destination, driver }) {
  const src =
    latitude !== undefined && longitude !== undefined
      ? buildMapEmbedUrl(latitude, longitude)
      : buildTrackingMapUrl(origin, destination, driver);

  return (
    <div className="map-card">
      {title ? <h4>{title}</h4> : null}
      <iframe
        className="map-frame"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={src}
        title={title || "Map preview"}
      />
    </div>
  );
}
