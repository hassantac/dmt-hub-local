import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import * as SecureStore from 'expo-secure-store';

const LOCATION_QUERY_KEY = 'userLocation';

interface LocationData {
  latitude: number;
  longitude: number;
}

// Global variable to hold the subscription
let locationSubscription: Location.LocationSubscription | null = null;

export const requestLocationPermission =
  async (): Promise<Location.PermissionStatus> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status;
  };

export const startLocationTracking = async (): Promise<boolean> => {
  try {
    // Request permission if not already granted
    const permissionStatus = await requestLocationPermission();
    if (permissionStatus !== Location.PermissionStatus.GRANTED) {
      console.log('Location permission not granted');
      return false;
    }

    // If already tracking, don't start again
    if (locationSubscription) {
      console.log('Location tracking already active');
      return true;
    }

    // Start watching location
    locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5000,
        distanceInterval: 10,
      },
      async location => {
        const newLocation: LocationData = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };
        try {
          await SecureStore.setItemAsync(
            LOCATION_QUERY_KEY,
            JSON.stringify(newLocation)
          );
        } catch (e) {
          console.error('Error saving location:', e);
        }
      }
    );

    return true;
  } catch (error) {
    console.error('Error starting location tracking:', error);
    return false;
  }
};

export const stopLocationTracking = async (): Promise<void> => {
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }
};

export const getCurrentLocation = async (): Promise<LocationData | null> => {
  try {
    // First try to get current position
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const newLocation: LocationData = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };

    await SecureStore.setItemAsync(
      LOCATION_QUERY_KEY,
      JSON.stringify(newLocation)
    );

    return newLocation;
  } catch (e) {
    console.error('Error getting current location:', e);

    // If failed, try to get the last stored location
    try {
      const storedLocation = await SecureStore.getItemAsync(LOCATION_QUERY_KEY);
      return storedLocation ? JSON.parse(storedLocation) : null;
    } catch (e) {
      console.error('Error reading stored location:', e);
      return null;
    }
  }
};

// Hook for getting current location with React Query
export const useUserLocation = (disabled?: boolean) => {
  const {
    data: userLocation,
    status,
    refetch,
  } = useQuery<LocationData | null, Error>({
    queryKey: [LOCATION_QUERY_KEY],
    queryFn: getCurrentLocation,
    refetchInterval: 5000,
    staleTime: Infinity,
    enabled: !disabled,
  });

  return {
    userLocation: userLocation ?? null,
    status,
    refetch,
    isTracking: !!locationSubscription,
  };
};
