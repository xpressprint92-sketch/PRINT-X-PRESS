/// <reference types="google.maps" />
import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Navigation,
  Clock,
  LocateFixed,
  Search,
  ExternalLink,
  AlertCircle,
  Loader2,
  Crosshair,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';

// Accurate coordinates for Kazipur Gali / Bhikhana Pahari, Patna, Bihar
const DEFAULT_STORE_COORDS = { lat: 25.6130, lng: 85.1631 };

const PATNA_PRESET_ORIGINS = [
  { id: 'patna-jn', label: 'Patna Junction', coords: { lat: 25.6033, lng: 85.1377 } },
  { id: 'gandhi-maidan', label: 'Gandhi Maidan', coords: { lat: 25.6194, lng: 85.1436 } },
  { id: 'rajendra-nagar', label: 'Rajendra Nagar', coords: { lat: 25.6019, lng: 85.1642 } },
  { id: 'kankerbagh', label: 'Kankerbagh', coords: { lat: 25.5988, lng: 85.1618 } },
  { id: 'boring-road', label: 'Boring Road', coords: { lat: 25.6152, lng: 85.1157 } },
];

type NavTravelMode = 'DRIVING' | 'TWO_WHEELER' | 'WALKING';

function isQuotaError(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message || err || '');
  return /OverQuota|QuotaExceeded|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|429/i.test(msg);
}

interface RouteOverlayProps {
  origin: { lat: number; lng: number; label: string } | null;
  destination: { lat: number; lng: number };
  travelMode: NavTravelMode;
  recenterNonce: number;
  onRouteSummary: (summary: {
    distanceText: string;
    durationText: string;
    originLabel: string;
  } | null) => void;
  onRouteError: (msg: string | null) => void;
  onLoadingChange: (loading: boolean) => void;
}

const PatnaDirectionsLayer: React.FC<RouteOverlayProps> = ({
  origin,
  destination,
  travelMode,
  recenterNonce,
  onRouteSummary,
  onRouteError,
  onLoadingChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const inFlightRef = useRef<boolean>(false);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const summaryCbRef = useRef(onRouteSummary);
  summaryCbRef.current = onRouteSummary;
  const errCbRef = useRef(onRouteError);
  errCbRef.current = onRouteError;
  const loadingCbRef = useRef(onLoadingChange);
  loadingCbRef.current = onLoadingChange;

  const routeKey = origin
    ? `${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}->${destination.lat.toFixed(5)},${destination.lng.toFixed(5)}|${travelMode}|${origin.label}`
    : '';

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!map || recenterNonce === 0) return;
    map.panTo(destination);
    map.setZoom(16);
  }, [map, recenterNonce, destination]);

  useEffect(() => {
    if (!map || !routesLib || !routeKey || !origin) return;
    if (inFlightRef.current || lastFetchedKeyRef.current === routeKey) return;

    let cancelled = false;
    inFlightRef.current = true;
    lastFetchedKeyRef.current = routeKey;
    loadingCbRef.current(true);
    errCbRef.current(null);

    const clearLines = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };

    (async () => {
      try {
        const { routes } = await routesLib.Route.computeRoutes({
          origin: { lat: origin.lat, lng: origin.lng },
          destination: { lat: destination.lat, lng: destination.lng },
          travelMode: travelMode as google.maps.TravelMode,
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
        });

        if (cancelled) return;
        clearLines();

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          summaryCbRef.current(null);
          errCbRef.current('No route returned for this starting point.');
          return;
        }

        const createdLines = primaryRoute.createPolylines({
          polylineOptions: {
            strokeColor: '#4388E8',
            strokeOpacity: 0.94,
            strokeWeight: 5,
          },
        });
        createdLines.forEach((poly) => {
          poly.setMap(map);
        });
        polylinesRef.current = createdLines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        const meters = primaryRoute.distanceMeters || 0;
        const ms = primaryRoute.durationMillis || 0;
        const kmStr = meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`;
        const mins = Math.max(1, Math.round(ms / 60000));
        const modeLabel =
          travelMode === 'WALKING' ? 'walk' : travelMode === 'TWO_WHEELER' ? 'bike' : 'drive';

        summaryCbRef.current({
          distanceText: kmStr,
          durationText: `${mins} min ${modeLabel}`,
          originLabel: origin.label,
        });
      } catch (err) {
        if (cancelled) return;
        clearLines();
        summaryCbRef.current(null);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          errCbRef.current(
            'Temporary Google Maps quota limit reached. Click Open Directions to navigate in Google Maps.'
          );
        } else {
          errCbRef.current(
            (err as { message?: string })?.message || 'Unable to compute route right now.'
          );
        }
      } finally {
        inFlightRef.current = false;
        if (!cancelled) {
          loadingCbRef.current(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, routeKey, origin, destination, travelMode]);

  return null;
};

interface OriginAutocompleteProps {
  biasCenter: { lat: number; lng: number };
  onSelectOrigin: (coords: { lat: number; lng: number; label: string }) => void;
}

const PatnaOriginSearchInput: React.FC<OriginAutocompleteProps> = ({
  biasCenter,
  onSelectOrigin,
}) => {
  const placesLib = useMapsLibrary('places');
  const [searchValue, setSearchValue] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [searching, setSearching] = useState(false);

  const handleInputChange = async (val: string) => {
    setSearchValue(val);
    if (!placesLib || val.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    setSearching(true);
    try {
      const { suggestions: next } =
        await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: val.trim(),
          includedRegionCodes: ['in'],
          locationBias: {
            center: biasCenter,
            radius: 25000,
          },
        });
      setSuggestions((next || []).slice(0, 5));
    } catch (err) {
      setSuggestions([]);
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    } finally {
      setSearching(false);
    }
  };

  const handlePickSuggestion = async (suggestion: google.maps.places.AutocompleteSuggestion) => {
    const pred = suggestion.placePrediction;
    if (!pred) return;
    try {
      const place = pred.toPlace();
      await place.fetchFields({
        fields: ['location', 'displayName', 'formattedAddress'],
      });
      if (place.location) {
        const label = place.displayName || pred.text?.text || 'Selected Origin';
        setSearchValue(label);
        setSuggestions([]);
        onSelectOrigin({
          lat: place.location.lat(),
          lng: place.location.lng(),
          label,
        });
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    }
  };

  return (
    <div className="relative flex-1 min-w-[220px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4388E8]" />
      <input
        type="text"
        value={searchValue}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder="Enter your starting landmark in Patna..."
        className="w-full bg-white border border-[#C4CCD8] rounded-xl pl-9 pr-8 py-2 text-xs text-[#101D38] placeholder:text-[#243C63]/55 focus:outline-none focus:border-[#4388E8]"
      />
      {searching && (
        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 animate-spin text-[#4388E8]" />
      )}
      {suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#C4CCD8] rounded-xl overflow-hidden shadow-xl z-30">
          {suggestions.map((s, idx) => {
            const label = s.placePrediction?.text?.text || 'Patna Location';
            return (
              <button
                key={s.placePrediction?.placeId || idx}
                type="button"
                onClick={() => handlePickSuggestion(s)}
                className="w-full text-left px-3 py-2 text-xs text-[#101D38] hover:bg-[#F3F6FA] border-b border-[#C4CCD8]/50 last:border-b-0 flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// One-time store locator geocoding refinement via Places API (New) searchByText
const StoreLocationResolver: React.FC<{
  onResolved: (coords: { lat: number; lng: number }) => void;
}> = ({ onResolved }) => {
  const placesLib = useMapsLibrary('places');
  const resolvedRef = useRef(false);
  const cbRef = useRef(onResolved);
  cbRef.current = onResolved;

  useEffect(() => {
    if (!placesLib || resolvedRef.current) return;
    resolvedRef.current = true;

    (async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: 'Shankar Press Kazipur Naya Tola Patna Bihar 800004',
          fields: ['location'],
          locationBias: {
            center: DEFAULT_STORE_COORDS,
            radius: 3000,
          },
        });
        const loc = places?.[0]?.location;
        if (loc) {
          const lat = loc.lat();
          const lng = loc.lng();
          if (lat > 25.57 && lat < 25.64 && lng > 85.13 && lng < 85.19) {
            cbRef.current({ lat, lng });
          }
        }
      } catch {
        // Keep DEFAULT_STORE_COORDS cleanly on failure
      }
    })();
  }, [placesLib]);

  return null;
};

interface PatnaInteractiveMapProps {
  lang: 'en' | 'hi';
  onOriginCoordsChange?: (coords: { latitude: number; longitude: number } | null) => void;
}

export const PatnaInteractiveMap: React.FC<PatnaInteractiveMapProps> = ({
  lang,
  onOriginCoordsChange,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [storeCoords, setStoreCoords] = useState(DEFAULT_STORE_COORDS);
  const [infoOpen, setInfoOpen] = useState(true);
  const [travelMode, setTravelMode] = useState<NavTravelMode>('DRIVING');
  const [recenterNonce, setRecenterNonce] = useState(0);

  const [selectedOrigin, setSelectedOrigin] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>({
    ...PATNA_PRESET_ORIGINS[0].coords,
    label: PATNA_PRESET_ORIGINS[0].label,
  });
  const [routeSummary, setRouteSummary] = useState<{
    distanceText: string;
    durationText: string;
    originLabel: string;
  } | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const googleDirectionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    'Near Shankar Press, Kazipur Naya Tola, Patna, Bihar 800004'
  )}${
    selectedOrigin
      ? `&origin=${selectedOrigin.lat},${selectedOrigin.lng}`
      : ''
  }&travelmode=${travelMode === 'WALKING' ? 'walking' : travelMode === 'TWO_WHEELER' ? 'two-wheeler' : 'driving'}`;

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setRouteError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Your Current Location',
        };
        setSelectedOrigin(coords);
        onOriginCoordsChange?.({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        setRouteError('Unable to read GPS location. Select a Patna landmark instead.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  if (!apiKey) {
    return (
      <div className="h-[360px] rounded-2xl bg-[#F3F6FA] border border-[#C4CCD8] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <MapPin className="w-8 h-8 text-[#4388E8]" />
        <p className="text-sm font-semibold text-[#101D38]">
          Google Maps Interactive View Requires API Key
        </p>
        <a
          href={BUSINESS_INFO.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl bg-[#101D38] hover:bg-[#243C63] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Open PRINT X PRESS on Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker', 'places', 'routes']}
      language={lang === 'hi' ? 'hi' : 'en'}
      region="IN"
    >
      <StoreLocationResolver onResolved={setStoreCoords} />
      <div className="rounded-2xl bg-white border border-[#C4CCD8] overflow-hidden shadow-sm space-y-0">
        {/* Route Origin & Mode Controls */}
        <div className="p-3 sm:p-4 border-b border-[#C4CCD8] space-y-3 bg-[#F3F6FA]">
          <div className="flex flex-wrap items-center gap-2">
            <PatnaOriginSearchInput
              biasCenter={storeCoords}
              onSelectOrigin={(coords) => {
                setSelectedOrigin(coords);
                onOriginCoordsChange?.({ latitude: coords.lat, longitude: coords.lng });
              }}
            />
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="px-3 py-2 rounded-xl bg-white hover:bg-[#F3F6FA] border border-[#C4CCD8] text-xs font-semibold text-[#101D38] flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? 'My GPS' : 'मेरा GPS'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInfoOpen(true);
                setRecenterNonce((n) => n + 1);
              }}
              className="px-3 py-2 rounded-xl bg-white hover:bg-[#F3F6FA] border border-[#C4CCD8] text-xs font-semibold text-[#4388E8] flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              title="Center map on Near Shankar Press, Kazipur Naya Tola"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Store Pin' : 'दुकान पिन'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PATNA_PRESET_ORIGINS.map((p) => {
              const active = selectedOrigin?.label === p.label;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedOrigin({ ...p.coords, label: p.label })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#101D38] text-white'
                      : 'bg-white text-[#243C63] hover:text-[#101D38] border border-[#C4CCD8]'
                  }`}
                >
                  From {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#C4CCD8]/70">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'DRIVING', label: 'Car / Auto' },
                  { id: 'TWO_WHEELER', label: 'Bike' },
                  { id: 'WALKING', label: 'Walk' },
                ] as { id: NavTravelMode; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setTravelMode(mode.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    travelMode === mode.id
                      ? 'bg-[#4388E8]/12 text-[#101D38] border border-[#4388E8]/40'
                      : 'text-[#243C63] hover:text-[#101D38] border border-transparent'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {routeLoading && (
                <span className="text-[11px] text-[#4388E8] flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Calculating route...
                </span>
              )}

              {!routeLoading && routeSummary && (
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 tabular-nums">
                  <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{routeSummary.distanceText}</span>
                  <span className="text-[#C4CCD8]">·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {routeSummary.durationText}
                  </span>
                </div>
              )}

              <a
                href={googleDirectionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#4388E8] hover:bg-[#243C63] text-white text-[11px] font-bold whitespace-nowrap transition-colors"
              >
                <span>Open Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {routeError && (
            <div className="text-xs text-[#243C63] flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
              <span>{routeError}</span>
            </div>
          )}
        </div>

        {/* Explicit Height Map Viewport */}
        <div className="relative w-full h-[380px] sm:h-[430px]">
          <GoogleMap
            defaultCenter={storeCoords}
            defaultZoom={15}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="greedy"
            className="w-full h-full"
          >
            <AdvancedMarker
              position={storeCoords}
              onClick={() => setInfoOpen((v) => !v)}
              title="PRINT X PRESS, Near Shankar Press, Kazipur Naya Tola, Patna"
            >
              <Pin
                background="#101D38"
                borderColor="#C4CCD8"
                glyphColor="#FFFFFF"
              />
            </AdvancedMarker>

            {/* Selected Origin Marker */}
            {selectedOrigin && (
              <AdvancedMarker
                position={{ lat: selectedOrigin.lat, lng: selectedOrigin.lng }}
                title={selectedOrigin.label}
              >
                <Pin
                  background="#4388E8"
                  borderColor="#FFFFFF"
                  glyphColor="#FFFFFF"
                />
              </AdvancedMarker>
            )}

            {infoOpen && (
              <InfoWindow
                position={storeCoords}
                onCloseClick={() => setInfoOpen(false)}
              >
                <div className="p-1.5 text-[#101D38] max-w-[240px] space-y-1">
                  <div className="font-black text-xs text-[#101D38]">
                    PRINT X PRESS (Patna)
                  </div>
                  <p className="text-[11px] text-[#243C63] leading-snug">
                    Near Shankar Press, Kazipur Naya Tola, Patna 800004 · Open 9 AM – 9 PM Daily
                  </p>
                  <a
                    href={googleDirectionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4388E8] hover:underline"
                  >
                    <span>Turn-by-Turn Navigation →</span>
                  </a>
                </div>
              </InfoWindow>
            )}

            <PatnaDirectionsLayer
              origin={selectedOrigin}
              destination={storeCoords}
              travelMode={travelMode}
              recenterNonce={recenterNonce}
              onRouteSummary={setRouteSummary}
              onRouteError={setRouteError}
              onLoadingChange={setRouteLoading}
            />
          </GoogleMap>
        </div>
      </div>
    </APIProvider>
  );
};
