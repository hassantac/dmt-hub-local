import { useState, useEffect } from 'react';
import * as turf from '@turf/turf';
import { wktToGeoJSON } from '@terraformer/wkt';

interface UserLocation {
  latitude: number;
  longitude: number;
}

interface GfLocation {
  locationId: number;
  locationWKT: string;
  wkId: string;
}

export function useLocationCheck(
  userLocation: UserLocation | null,
  locations: GfLocation[]
): { isInside: boolean; locationId: number | null } {
  const [isInside, setIsInside] = useState<boolean>(false);
  const [locationId, setLocationId] = useState<number | null>(null);

  useEffect(() => {
    if (!userLocation || !locations || locations.length === 0) {
      setIsInside(false);
      return;
    }

    const userPoint = turf.point([
      userLocation.longitude,
      userLocation.latitude,
    ]);

    let inside = false;
    let locId: number | null = null;

    for (const location of locations) {
      try {
        const geometry = wktToGeoJSON(location.locationWKT);

        if (geometry?.type === 'Polygon') {
          // Convert geometry from EPSG:102100 to EPSG:4326
          const converted = turf.toWgs84(geometry);
          const polygon = turf.polygon(converted.coordinates as number[][][]);
          if (turf.booleanPointInPolygon(userPoint, polygon)) {
            inside = true;
            locId = location.locationId;
            break;
          }
        } else if (geometry.type === 'Point') {
          const point = turf.point(geometry.coordinates as number[]);
          const distance = turf.distance(userPoint, point, {
            units: 'meters',
          });

          if (distance <= 500) {
            inside = true;
            locId = location.locationId;
            break;
          }
        }
      } catch (error) {
        console.error('Error processing location:', error);
      }
    }

    setIsInside(inside);
    setLocationId(locId);
  }, [userLocation, locations]);

  return { isInside, locationId };
}
