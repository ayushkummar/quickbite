export function buildMapEmbedUrl(latitude, longitude, zoom = 15) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const delta = Math.max(0.01, 18 / (zoom * 100));
  const left = lng - delta;
  const right = lng + delta;
  const top = lat + delta;
  const bottom = lat - delta;

  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function buildTrackingMapUrl(origin, destination, driver) {
  const coordinates = [origin, destination, driver].filter(Boolean);

  if (coordinates.length === 0) {
    return buildMapEmbedUrl(28.6139, 77.209);
  }

  const lats = coordinates.map((point) => Number(point.latitude));
  const lngs = coordinates.map((point) => Number(point.longitude));
  const left = Math.min(...lngs) - 0.01;
  const right = Math.max(...lngs) + 0.01;
  const top = Math.max(...lats) + 0.01;
  const bottom = Math.min(...lats) - 0.01;
  const marker = driver || destination || origin;

  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${marker.latitude}%2C${marker.longitude}`;
}
