import React, { useEffect, useRef, useState } from 'react';
import { LoadingIcon } from './icons';
import { loadGoogleMapsScript } from '../utils/googleMaps';

interface StreetViewProps {
  lat: number;
  lng: number;
}

const StreetView: React.FC<StreetViewProps> = ({ lat, lng }) => {
  const streetViewRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    const initStreetView = async () => {
        try {
            await loadGoogleMapsScript();
            if (!streetViewRef.current) return;

            const location = { lat, lng };
            const streetViewService = new window.google.maps.StreetViewService();

            const findPanorama = (options: google.maps.StreetViewLocationRequest): Promise<google.maps.StreetViewPanoramaData> => {
                return new Promise((resolve, reject) => {
                    streetViewService.getPanorama(options, (data: google.maps.StreetViewPanoramaData | null, status: google.maps.StreetViewStatus) => {
                        if (status === window.google.maps.StreetViewStatus.OK && data) {
                            resolve(data);
                        } else {
                            reject(status);
                        }
                    });
                });
            };

            let panoramaData: google.maps.StreetViewPanoramaData | null = null;

            try {
                // First, try to find an outdoor panorama to avoid being inside buildings.
                panoramaData = await findPanorama({
                    location,
                    radius: 1000,
                    source: window.google.maps.StreetViewSource.OUTDOOR,
                });
            } catch (outdoorStatus) {
                console.warn(`Outdoor panorama not found near ${JSON.stringify(location)} (${outdoorStatus}), trying default source.`);
                // If outdoor fails, fall back to the default source to ensure a location is found.
                try {
                    panoramaData = await findPanorama({
                        location,
                        radius: 1000,
                        source: window.google.maps.StreetViewSource.DEFAULT,
                    });
                } catch (defaultStatus) {
                     console.error(`Could not find any Street View panorama near ${JSON.stringify(location)}: ${defaultStatus}`);
                }
            }


            if (panoramaData && streetViewRef.current) {
                new window.google.maps.StreetViewPanorama(
                    streetViewRef.current,
                    {
                        position: panoramaData.location?.latLng,
                        pov: { heading: 270, pitch: 0 },
                        addressControl: false,
                        linksControl: true,
                        panControl: false,
                        enableCloseButton: false,
                        fullscreenControl: false,
                        zoomControl: false,
                        showRoadLabels: false,
                        clickToGo: true,
                    }
                );
            } else {
                setError('No se pudo encontrar una imagen de Street View para esta ubicación. Por favor, inicia una nueva ronda.');
            }

        } catch (err) {
            console.error(err);
            setError('Error al cargar Street View. Por favor, comprueba tu conexión a internet.');
        } finally {
            setIsLoading(false);
        }
    };
    
    initStreetView();
  }, [lat, lng]);

  return (
    <div className="w-full h-full relative bg-black text-white flex items-center justify-center">
      {isLoading && <LoadingIcon />}
      {error && <p className="text-red-400 text-center p-4">{error}</p>}
      <div ref={streetViewRef} className="w-full h-full" style={{ display: isLoading || error ? 'none' : 'block' }}></div>
    </div>
  );
};

export default StreetView;