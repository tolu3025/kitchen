import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin, Navigation, ExternalLink, Info, X } from "lucide-react";
import { KITCHEN_LOCATION } from "@/types";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

interface LiveDeliveryMapProps {
  orderId: string;
  customerLat?: number | null;
  customerLng?: number | null;
  customerAddress: string;
  variant?: "customer" | "driver";
  className?: string;
}

const ROUTE_SOURCE_ID = "delivery-route-source";
const ROUTE_LAYER_ID = "delivery-route-layer";

export function LiveDeliveryMap({
  customerLat,
  customerLng,
  customerAddress,
  variant = "customer",
  className = "h-[400px]",
}: LiveDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const driverMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const mapLoadedRef = useRef(false);

  const [token, setToken] = useState<string>(
    (import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN as string | undefined) ?? ""
  );
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [legendOpen, setLegendOpen] = useState(true);

  const destLat = customerLat ?? KITCHEN_LOCATION.lat + 0.006;
  const destLng = customerLng ?? KITCHEN_LOCATION.lng + 0.008;

  useEffect(() => {
    if (token || !isSupabaseConfigured || !supabase) return;
    supabase.functions
      .invoke("get-mapbox-token")
      .then(({ data }) => {
        if (data?.token) setToken(data.token as string);
      })
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    if (variant !== "driver" || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setDriverPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [variant]);

  const drawRoute = async (
    map: mapboxgl.Map,
    accessToken: string,
    currentDriver: { lat: number; lng: number } | null
  ) => {
    const waypoints: [number, number][] = currentDriver
      ? [
          [currentDriver.lng, currentDriver.lat],
          [KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat],
          [destLng, destLat],
        ]
      : [
          [KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat],
          [destLng, destLat],
        ];

    const fetchLeg = async (
      from: [number, number],
      to: [number, number]
    ): Promise<{ coords: number[][]; isRoad: boolean }> => {
      try {
        const res = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${from[0]},${from[1]};${to[0]},${to[1]}?geometries=geojson&overview=full&access_token=${accessToken}`
        );
        if (res.ok) {
          const json = await res.json();
          const roadCoords = json.routes?.[0]?.geometry?.coordinates as
            | number[][]
            | undefined;
          if (roadCoords && roadCoords.length > 0) {
            // Anchor exact start & end marker coordinates so the line touches each pin
            return {
              coords: [from, ...roadCoords, to],
              isRoad: true,
            };
          }
        }
      } catch {
        // Fallback to direct line between markers
      }
      return { coords: [from, to], isRoad: false };
    };

    const allCoords: number[][] = [];
    let anyRoad = false;

    for (let i = 0; i < waypoints.length - 1; i++) {
      const leg = await fetchLeg(waypoints[i], waypoints[i + 1]);
      if (leg.isRoad) anyRoad = true;
      if (i > 0 && allCoords.length > 0) {
        allCoords.push(...leg.coords.slice(1));
      } else {
        allCoords.push(...leg.coords);
      }
    }

    const geometry: { type: "LineString"; coordinates: number[][] } = {
      type: "LineString",
      coordinates: allCoords.length >= 2 ? allCoords : waypoints,
    };
    const isFallback = !anyRoad;

    if (!mapRef.current || !mapLoadedRef.current) return;

    const feature = {
      type: "Feature" as const,
      properties: {},
      geometry,
    };

    const existingSource = map.getSource(ROUTE_SOURCE_ID) as
      | mapboxgl.GeoJSONSource
      | undefined;

    if (existingSource) {
      existingSource.setData(feature);
    } else {
      map.addSource(ROUTE_SOURCE_ID, {
        type: "geojson",
        data: feature,
      });
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#F97316",
          "line-width": 4.5,
          "line-opacity": 0.92,
          ...(isFallback ? { "line-dasharray": [2, 1.5] } : {}),
        },
      });
    }
  };

  // Initialize Mapbox map once per token/variant/destination
  useEffect(() => {
    if (!token || !containerRef.current) return;
    mapboxgl.accessToken = token;
    mapLoadedRef.current = false;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style:
        variant === "driver"
          ? "mapbox://styles/mapbox/dark-v11"
          : "mapbox://styles/mapbox/streets-v12",
      center: [KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat],
      zoom: 13,
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Kitchen marker (#F97316)
    new mapboxgl.Marker({ color: "#F97316" })
      .setLngLat([KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat])
      .setPopup(
        new mapboxgl.Popup().setHTML(
          `<strong>🍳 ${KITCHEN_LOCATION.name} (Pickup)</strong><br/>${KITCHEN_LOCATION.address}`
        )
      )
      .addTo(map);

    // Delivery marker (#22C55E)
    new mapboxgl.Marker({ color: "#22C55E" })
      .setLngLat([destLng, destLat])
      .setPopup(
        new mapboxgl.Popup().setHTML(
          `<strong>📍 Customer Delivery</strong><br/>${customerAddress}`
        )
      )
      .addTo(map);

    const bounds = new mapboxgl.LngLatBounds()
      .extend([KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat])
      .extend([destLng, destLat]);
    map.fitBounds(bounds, { padding: 60, maxZoom: 15 });

    map.on("load", () => {
      mapLoadedRef.current = true;
      void drawRoute(map, token, driverPos);
    });

    return () => {
      mapLoadedRef.current = false;
      driverMarkerRef.current?.remove();
      driverMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, variant, destLat, destLng, customerAddress]);

  // Update Driver GPS marker & route smoothly without destroying map
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !driverPos) return;

    if (!driverMarkerRef.current) {
      driverMarkerRef.current = new mapboxgl.Marker({ color: "#3B82F6" })
        .setLngLat([driverPos.lng, driverPos.lat])
        .setPopup(
          new mapboxgl.Popup().setHTML("<strong>🚚 Driver (Your Location)</strong>")
        )
        .addTo(map);
    } else {
      driverMarkerRef.current.setLngLat([driverPos.lng, driverPos.lat]);
    }

    const bounds = new mapboxgl.LngLatBounds()
      .extend([KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat])
      .extend([destLng, destLat])
      .extend([driverPos.lng, driverPos.lat]);
    map.fitBounds(bounds, { padding: 60, maxZoom: 15 });

    if (mapLoadedRef.current && token) {
      void drawRoute(map, token, driverPos);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driverPos]);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${KITCHEN_LOCATION.lat},${KITCHEN_LOCATION.lng}&destination=${destLat},${destLng}`;

  if (!token) {
    return (
      <div
        className={`relative w-full rounded-2xl border border-border overflow-hidden flex flex-col justify-between p-6 ${
          variant === "driver"
            ? "bg-zinc-900 text-zinc-100"
            : "bg-secondary/60 text-foreground"
        } ${className}`}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            <Navigation className="w-3.5 h-3.5" />
            Live Route Preview
          </span>
          <span className="text-[11px] opacity-70">Mapbox ready</span>
        </div>

        <div className="relative z-10 my-auto space-y-4 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 h-3 w-3 rounded-full bg-[#F97316] shrink-0 ring-4 ring-[#F97316]/25" />
            <div>
              <p className="text-xs font-bold">🍳 {KITCHEN_LOCATION.name}</p>
              <p className="text-xs opacity-75">{KITCHEN_LOCATION.address}</p>
              <p className="text-[10px] font-mono opacity-60">
                {KITCHEN_LOCATION.lat.toFixed(4)}, {KITCHEN_LOCATION.lng.toFixed(4)}
              </p>
            </div>
          </div>

          <div className="ml-1.5 h-8 border-l-2 border-dashed border-primary/50" />

          <div className="flex items-start gap-3">
            <span className="mt-1 h-3 w-3 rounded-full bg-[#22C55E] shrink-0 ring-4 ring-[#22C55E]/25" />
            <div>
              <p className="text-xs font-bold">📍 Customer Drop-off</p>
              <p className="text-xs opacity-75">{customerAddress}</p>
              <p className="text-[10px] font-mono opacity-60">
                {destLat.toFixed(4)}, {destLng.toFixed(4)}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t border-current/10">
          <span className="text-[11px] opacity-70 inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            Add VITE_MAPBOX_PUBLIC_TOKEN for interactive map
          </span>
          <Button size="sm" variant="outline" asChild className="text-foreground">
            <a href={googleMapsUrl} target="_blank" rel="noreferrer">
              Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full rounded-2xl overflow-hidden border border-border ${className}`}>
      <div ref={containerRef} className="w-full h-full" />

      {/* Marker Meaning Note / Legend Overlay */}
      <div className="absolute left-3 top-3 z-10">
        {legendOpen ? (
          <div className="rounded-xl border border-border/80 bg-card/95 backdrop-blur-md p-3 shadow-lg text-foreground max-w-[220px] space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold">
                <Info className="w-3.5 h-3.5 text-primary" />
                Map Markers
              </span>
              <button
                type="button"
                onClick={() => setLegendOpen(false)}
                className="text-muted-foreground hover:text-foreground p-0.5 rounded"
                aria-label="Hide marker legend"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F97316] shrink-0 ring-2 ring-[#F97316]/30" />
                <span>
                  <strong>Orange:</strong> Kitchen Pickup
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E] shrink-0 ring-2 ring-[#22C55E]/30" />
                <span>
                  <strong>Green:</strong> Customer Delivery
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6] shrink-0 ring-2 ring-[#3B82F6]/30" />
                <span>
                  <strong>Blue:</strong> Driver (Your GPS)
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1 border-t border-border/60">
                <span className="h-0.5 w-4 bg-[#F97316] shrink-0 rounded" />
                <span className="text-muted-foreground">Delivery route line</span>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLegendOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card/95 backdrop-blur-md px-2.5 py-1.5 text-[11px] font-semibold text-foreground shadow-md hover:border-primary/60 transition-colors"
            title="Show map marker meanings"
          >
            <Info className="w-3.5 h-3.5 text-primary" />
            Markers
          </button>
        )}
      </div>
    </div>
  );
}
