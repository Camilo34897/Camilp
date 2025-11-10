/**
 * Calculates the distance between two points on Earth using the Haversine formula.
 * @param lat1 Latitude of the first point
 * @param lon1 Longitude of the first point
 * @param lat2 Latitude of the second point
 * @param lon2 Longitude of the second point
 * @returns The distance in kilometers
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Calculates the points awarded based on the distance of the guess.
 * Uses an exponential decay function for scoring.
 * @param distance The distance in kilometers from the actual location.
 * @returns The calculated score, rounded to the nearest integer.
 */
export function calculatePoints(distance: number): number {
  if (distance < 0) return 0;
  // Max score 5000. The score decreases exponentially with distance.
  // The divisor is smaller (500) to make the score drop off much faster,
  // so you only get significant points if you are very close.
  const points = 5000 * Math.exp(-distance / 500);
  return Math.round(points);
}