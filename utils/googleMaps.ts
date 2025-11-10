// Add minimal type declarations for Google Maps API to resolve namespace errors.
declare global {
  namespace google {
    namespace maps {
      enum StreetViewStatus {
        OK = 'OK',
        ZERO_RESULTS = 'ZERO_RESULTS',
      }
      enum StreetViewSource {
        DEFAULT = 'default',
        OUTDOOR = 'outdoor',
      }
       enum StreetViewPreference {
        NEAREST = 'nearest',
        BEST = 'best',
      }
      interface LatLng {
        lat(): number;
        lng(): number;
      }
      interface StreetViewLocationRequest {
        location?: { lat: number; lng: number };
        radius?: number;
        source?: StreetViewSource;
        preference?: StreetViewPreference;
      }
      interface StreetViewPanoramaData {
        location?: {
          latLng: LatLng;
        };
      }
      class StreetViewService {
        getPanorama(
          request: google.maps.StreetViewLocationRequest,
          callback: (
            data: google.maps.StreetViewPanoramaData | null,
            status: google.maps.StreetViewStatus
          ) => void
        ): void;
      }
      interface StreetViewPanoramaOptions {
        position: any;
        pov: { heading: number; pitch: number };
        addressControl: boolean;
        linksControl: boolean;
        panControl: boolean;
        enableCloseButton: boolean;
        fullscreenControl: boolean;
        zoomControl: boolean;
        showRoadLabels: boolean;
        clickToGo: boolean;
      }
      class StreetViewPanorama {
        constructor(container: HTMLElement, opts?: StreetViewPanoramaOptions);
      }
    }
  }
  interface Window {
    google: typeof google;
  }
}

export const GOOGLE_MAPS_API_KEY = "AIzaSyCNabzuUu4f9UsjRHcw7QUuae4xgV9pgHA";

let mapsApiPromise: Promise<void> | null = null;

export const loadGoogleMapsScript = (): Promise<void> => {
  if (typeof window.google !== 'undefined' && window.google.maps) {
    return Promise.resolve();
  }

  if (mapsApiPromise) {
    return mapsApiPromise;
  }
  
  mapsApiPromise = new Promise((resolve, reject) => {
    if (!GOOGLE_MAPS_API_KEY) {
      return reject(new Error("API Key de Google Maps no encontrada."));
    }
    
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      resolve();
    };
    script.onerror = () => {
      mapsApiPromise = null; // Allow retry
      reject(new Error('No se pudo cargar el script de Google Maps.'));
    };
    
    document.head.appendChild(script);
  });
  
  return mapsApiPromise;
};
