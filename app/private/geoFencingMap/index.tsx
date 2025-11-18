import React, { useState, useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';
import { Circle, XStack, YStack } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IGeoFencingAttendanceType } from 'types & schemas/attendance.types';
import {
  getCurrentLocation,
  startLocationTracking,
  stopLocationTracking,
  useUserLocation,
} from 'hooks/useUserLocation';
import { useLocationCheck } from 'hooks/useLocationCheck';
import { find } from 'lodash';
import useGetTaUser from 'hooks/useGetTAUser';
import { useTranslation } from 'react-i18next';
import { LocationRefreshIconSvg } from 'assets/icons';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const GeoFencingMap: React.FC = () => {

  const { top, bottom } = useSafeAreaInsets();
  const { taUser } = useGetTaUser();
  const webViewRef = useRef<WebView>(null);

  const [mapReady, setMapReady] = useState(false);

  const { data: attendanceData, isLoading } = useQuery({
    queryKey: [
      'geoLocationAttendance/geofencingAttendanceAccess',
      taUser?.taEmployeeId,
    ],
    queryFn: async () =>
      axios.get(
        `/v1/geoLocationAttendance/geofencingAttendanceAccess?taEmployeeId=${taUser?.taEmployeeId}`,
        {
          headers: {
            disable_auto_translation: 'true',
          },
        }
      ),
    select: (res: AxiosApiResponse<IGeoFencingAttendanceType>) =>
      res?.data?.result,
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
  });

  const { userLocation, refetch: refetchLocation } = useUserLocation(
    Boolean(!!attendanceData?.timeIn && !!attendanceData?.timeOut)
  );

  const handleStartTracking = async () => {
    await startLocationTracking();
  };

  const handleStopTracking = () => {
    stopLocationTracking();
  };

  useEffect(() => {
    if (attendanceData?.timeIn && attendanceData?.timeOut) {
      handleStopTracking();
    } else {
      handleStartTracking();
    }
  }, [attendanceData]);

  const { isInside: isUserInside, locationId } = useLocationCheck(
    userLocation,
    attendanceData?.gfLocations ?? []
  );
  const [t] = useTranslation();

  const generateMapHTML = () => {
    const locations = attendanceData?.gfLocations || [];

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="initial-scale=1, maximum-scale=1, user-scalable=no" />
          <title>ArcGIS Map</title>
          <style>
            html, body, #viewDiv {
              padding: 0;
              margin: 0;
              height: 100%;
              width: 100%;
            }
          </style>
          <link rel="stylesheet" href="https://js.arcgis.com/4.22/esri/themes/light/main.css" />
          <script src="https://js.arcgis.com/4.22/"></script>
        </head>
        <body>
          <div id="viewDiv"></div>
          <script>
          window.onload = function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({ ready: true }));
          };
            let view, graphicsLayer, userLocationGraphic;
            require([
              "esri/Map",
              "esri/views/MapView",
              "esri/Graphic",
              "esri/layers/GraphicsLayer",
              "esri/geometry/Point",
              "esri/geometry/Circle",
              "esri/geometry/Polygon"
            ], function(Map, MapView, Graphic, GraphicsLayer, Point, Circle, Polygon) {
              const map = new Map({
                basemap: "streets-navigation-vector"
              });
  
              view = new MapView({
                container: "viewDiv",
                map: map,
                zoom: 12
              });
  
              graphicsLayer = new GraphicsLayer();
              map.add(graphicsLayer);
  
              const locations = ${JSON.stringify(locations)};
              locations.forEach((location) => {
                const trimmedWkt = location.locationWKT.trim();
                const geometryType = trimmedWkt.split("(")[0].trim().toUpperCase();
  
                if (geometryType === "POLYGON") {
                  const polygon = new Graphic({
                    geometry: wktToGeometryPolygon(trimmedWkt),
                    symbol: {
                      type: "simple-fill",
                      color: [50, 100, 200, 0.5],
                      outline: {
                        color: "blue",
                        width: 1
                      }
                    }
                  });
                  graphicsLayer.add(polygon);
                } else if (geometryType === "POINT") {
                  const circleGraphic = new Graphic({
                    geometry: wktToGeometryPoint(trimmedWkt),
                    symbol: {
                      type: "simple-fill",
                      color: [50, 100, 200, 0.5],
                      outline: {
                        color: "blue",
                        width: 1
                      }
                    }
                  });
                  graphicsLayer.add(circleGraphic);
                }
              });
  
              function wktToGeometryPolygon(wkt) {
                const match = wkt.match(/POLYGON\\s*\\(\\((.*?)\\)\\)/i);
                if (!match) {
                  console.error("Invalid WKT format");
                  return null;
                }
  
                const coordinates = match[1]
                  .split(",")
                  .map((pair) => pair.trim().split(/\\s+/).map(parseFloat));
  
                if (coordinates?.length > 0) {
                  return new Polygon({
                    rings: coordinates,
                    spatialReference: { wkid: 102100 }
                  });
                }
  
                return null;
              }
  
              function wktToGeometryPoint(wkt) {
                const coordinatesMatch = wkt.match(/\\(([^)]+)\\)/);
                if (!coordinatesMatch) {
                  console.error("Invalid WKT format");
                  return null;
                }
  
                const coordinates = coordinatesMatch[1]
                  .split(",")
                  .map((coord) => coord.trim().split(" ").map(Number));
  
                if (coordinates?.length > 0) {
                  const newCoordinates = coordinates[0];
                  const point = new Point({
                    longitude: newCoordinates[0],
                    latitude: newCoordinates[1],
                    spatialReference: { wkid: 102100 }
                  });
                  return new Circle({
                    center: point,
                    radius: 500,
                    radiusUnit: "meters",
                    geodesic: true
                  });
                }
  
                return null;
              }
  
              userLocationGraphic = new Graphic({
                symbol: {
                  type: "simple-marker",
                  color: "red",
                  size: 10
                }
              });
              graphicsLayer.add(userLocationGraphic);
  
              window.updateUserLocation = function(lat, lon) {
                const point = new Point({
                  latitude: lat,
                  longitude: lon
                });
                userLocationGraphic.geometry = point;
  
                view.goTo({
                  center: [lon, lat],
                  zoom: 15
                });
                window.ReactNativeWebView.postMessage(JSON.stringify({ locationUpdated: true }));
              };
            });
          </script>
        </body>
      </html>
    `;
  };

  useEffect(() => {
    if (userLocation && webViewRef.current) {
      const script = `updateUserLocation(${userLocation.latitude}, ${userLocation.longitude});`;
      webViewRef.current.injectJavaScript(script);
    }
  }, [userLocation, mapReady]);

  return (
    <YStack f={1} pt={top} pb={bottom + 10} bg='white'>
      <PrimaryHeader hasBackBtn title={t('home.geofencingTA')} />
      <YStack flexGrow={1} px='$16' mt='$8' pb='$20'>
        <XStack
          py='$14'
          px='$16'
          bg={isUserInside ? '#E8FFE7' : '#FFF1F1'}
          br='$3'
          mb='$16'
        >
          <Typography size='$14' col={isUserInside ? '#007E1C' : '#F41212'}>
            {isUserInside && locationId
              ? `${t('home.youAreInsideOffice')} ${
                  find(attendanceData?.gfLocations, { locationId })?.locNameEn
                }`
              : t('home.youCanMarkAttendance')}
          </Typography>
        </XStack>
        {isLoading ? (
          <XStack f={1} ai='center' jc='center'>
            <DefaultSpinner />
          </XStack>
        ) : (
          <XStack f={1} pos='relative'>
            {!mapReady ? <CustomSkeleton height='100%' /> : null}
            <WebView
              ref={webViewRef}
              source={{ html: generateMapHTML() }}
              style={{ flex: 1, borderRadius: 12 }}
              onMessage={event => {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.ready) {
                  setMapReady(true);
                } else {
                  console.log('User location updated:', data.locationUpdated);
                }
              }}
            />
            <Circle
              zi='$5'
              size='$56'
              pos='absolute'
              r='$24'
              b='$24'
              bg='white'
              ai='center'
              jc='center'
              onPress={async () => {
                const location = await getCurrentLocation();
                refetchLocation();
                if (userLocation && webViewRef.current) {
                  const script = `updateUserLocation(${location?.latitude}, ${location?.longitude});`;
                  webViewRef.current.injectJavaScript(script);
                }
              }}
            >
              <LocationRefreshIconSvg />
            </Circle>
          </XStack>
        )}
      </YStack>
    </YStack>
  );
};

export default GeoFencingMap;
