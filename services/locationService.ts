import { Location } from '../types';
import { loadGoogleMapsScript } from '../utils/googleMaps';

const MAX_RETRIES = 20; // It can be hard to find a spot on land

export async function findRandomLocation(): Promise<Location> {
  await loadGoogleMapsScript();
  const streetViewService = new window.google.maps.StreetViewService();

  for (let i = 0; i < MAX_RETRIES; i++) {
    // Generate random coordinates with a uniform spherical distribution
    // to avoid bias towards the poles.
    const lng = Math.random() * 360 - 180;
    const lat = Math.asin(2 * Math.random() - 1) * (180 / Math.PI);
    
    const randomLatLng = { lat, lng };

    try {
      const panoramaData = await new Promise<google.maps.StreetViewPanoramaData | null>((resolve) => {
        streetViewService.getPanorama({
          location: randomLatLng,
          radius: 100000, // 100km radius, should be enough to find something
          source: window.google.maps.StreetViewSource.OUTDOOR,
        }, (data, status) => {
          if (status === window.google.maps.StreetViewStatus.OK && data?.location?.latLng) {
            resolve(data);
          } else {
            // For ZERO_RESULTS or other errors, resolve null to try again
            resolve(null);
          }
        });
      });

      if (panoramaData) {
        const location = panoramaData.location!.latLng!;
        return {
          id: Date.now(), // Unique ID for the round
          lat: location.lat(),
          lng: location.lng(),
        };
      }
    } catch (error) {
        console.warn(`Error during panorama search on attempt ${i + 1}:`, error);
    }
  }

  throw new Error(`Could not find a random Street View location after ${MAX_RETRIES} attempts.`);
}