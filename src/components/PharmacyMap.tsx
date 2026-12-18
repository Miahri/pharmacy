import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color: string;
  best?: boolean;
  closed?: boolean;
}

function pinIcon(p: MapPoint, active: boolean) {
  const cls = ['map-pin', active && 'is-active', p.best && 'is-best', p.closed && 'is-closed', !p.label && 'is-dot'].filter(Boolean).join(' ');
  return L.divIcon({
    className: 'pin-wrap',
    html: `<div class="${cls}" style="--pin:${p.color}"><span class="dot"></span>${p.label}</div>`,
    iconSize: [0, 0],
  });
}

const userIcon = L.divIcon({ className: 'pin-wrap', html: '<div class="user-dot"></div>', iconSize: [0, 0] });

function FitBounds({ points, user, focus }: { points: MapPoint[]; user?: { lat: number; lng: number } | null; focus?: string | null }) {
  const map = useMap();
  const key = points.map((p) => p.id).join(',');
  useEffect(() => {
    const coords: [number, number][] = points.map((p) => [p.lat, p.lng]);
    if (user) coords.push([user.lat, user.lng]);
    if (coords.length === 1) map.setView(coords[0], 15);
    else if (coords.length) map.fitBounds(coords, { padding: [48, 48], maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  useEffect(() => {
    if (!focus) return;
    const p = points.find((x) => x.id === focus);
    if (p) map.panTo([p.lat, p.lng], { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  return null;
}

export function PharmacyMap({
  points,
  center,
  activeId,
  onSelect,
  user,
  panToActive,
  className,
}: {
  points: MapPoint[];
  center: { lat: number; lng: number; zoom?: number };
  activeId?: string | null;
  onSelect?: (id: string) => void;
  user?: { lat: number; lng: number } | null;
  panToActive?: boolean;
  className?: string;
}) {
  const icons = useMemo(() => new Map(points.map((p) => [p.id, pinIcon(p, p.id === activeId)])), [points, activeId]);
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={center.zoom ?? 12}
      scrollWheelZoom
      className={className}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={points} user={user} focus={panToActive ? activeId : null} />
      {user && <Marker position={[user.lat, user.lng]} icon={userIcon} interactive={false} />}
      {points.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={icons.get(p.id)!}
          zIndexOffset={p.id === activeId ? 1000 : p.best ? 500 : 0}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
        />
      ))}
    </MapContainer>
  );
}
