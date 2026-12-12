import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin, Navigation, ExternalLink } from "lucide-react";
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

export function LiveDeliveryMap({
  customerLat,
  customerLng,
  customerAddress,
  variant = "customer",
  className = "h-[400px]",
}: LiveDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [token, setToken] = useState<string>(
    (import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN as string | undefined) ?? ""
  );
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(
    null
  );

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

  useEffect(() => {
    if (!token || !containerRef.current) return;
    mapboxgl.accessToken = token;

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
          `<strong>🍳 ${KITCHEN_LOCATION.name}</strong><br/>${KITCHEN_LOCATION.address}`
        )
      )
      .addTo(map);

    // Delivery marker (#22C55E)
    new mapboxgl.Marker({ color: "#22C55E" })
      .setLngLat([destLng, destLat])
      .setPopup(
        new mapboxgl.Popup().setHTML(
          `<strong>📍 Delivery</strong><br/>${customerAddress}`
        )
      )
      .addTo(map);

    // Driver GPS marker (#3B82F6)
    if (driverPos) {
      new mapboxgl.Marker({ color: "#3B82F6" })
        .setLngLat([driverPos.lng, driverPos.lat])
        .setPopup(new mapboxgl.Popup().setHTML("<strong>🚚 Rider</strong>"))
        .addTo(map);
    }

    const bounds = new mapboxgl.LngLatBounds()
      .extend([KITCHEN_LOCATION.lng, KITCHEN_LOCATION.lat])
      .extend([destLng, destLat]);
    if (driverPos) bounds.extend([driverPos.lng, driverPos.lat]);
    map.fitBounds(bounds, { padding: 60, maxZoom: 15 });

    map.on("load", async () => {
      try {
        const res = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${KITCHEN_LOCATION.lng},${KITCHEN_LOCATION.lat};${destLng},${destLat}?geometries=geojson&access_token=${token}`
        );
        const json = await res.json();
        const route = json.routes?.[0]?.geometry;
        if (route && map.getSource("route") === undefined) {
          map.addSource("route", {
            type: "geojson",
            data: { type: "Feature", properties: {}, geometry: route },
          });
          map.addLayer({
            id: "route",
            type: "line",
            source: "route",
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "#F97316", "line-width": 4 },
          });
        }
      } catch {
        // Ignore routing fallback errors
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [token, variant, destLat, destLng, customerAddress, driverPos]);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${KITCHEN_LOCATION.lat},${KITCHEN_LOCATION.lng}&destination=${destLat},${destLat ? destLng : KITCHEN_LOCATION.lng}`;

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
    <div
      ref={containerRef}
      className={`w-full rounded-2xl overflow-hidden border border-border ${className}`}
    />
  );
}
