'use client';

import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import Link from 'next/link';
import { CATEGORY_META, STATUS_META, MAP_DEFAULT_CENTER } from '@/lib/constants';

export interface MapIssuePoint {
  id: string;
  title: string;
  category: string;
  status: string;
  address: string;
  locationLat: number;
  locationLng: number;
  upvotes: number;
}

const STATUS_PIN_COLORS: Record<string, { fill: string; stroke: string }> = {
  PENDING: { fill: '#94a3b8', stroke: '#475569' },
  VALIDATED: { fill: '#f59e0b', stroke: '#b45309' },
  IN_PROGRESS: { fill: '#0ea5e9', stroke: '#0369a1' },
  RESOLVED: { fill: '#10b981', stroke: '#047857' },
};

function FitBounds({ issues }: { issues: MapIssuePoint[] }) {
  const map = useMap();

  useEffect(() => {
    if (issues.length === 0) return;
    if (issues.length === 1) {
      map.setView([issues[0].locationLat, issues[0].locationLng], 14);
      return;
    }
    const bounds = L.latLngBounds(issues.map((i) => [i.locationLat, i.locationLng]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
  }, [map, issues]);

  return null;
}

export default function IssueMapCanvas({ issues }: { issues: MapIssuePoint[] }) {
  const center: [number, number] =
    issues.length > 0
      ? [issues[0].locationLat, issues[0].locationLng]
      : [MAP_DEFAULT_CENTER.lat, MAP_DEFAULT_CENTER.lng];

  return (
    <MapContainer
      center={center}
      zoom={issues.length > 0 ? 12 : MAP_DEFAULT_CENTER.zoom}
      style={{ width: '100%', height: '100%' }}
      zoomControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds issues={issues} />
      {issues.map((issue) => {
        const pin = STATUS_PIN_COLORS[issue.status] ?? STATUS_PIN_COLORS.PENDING;
        const cat = CATEGORY_META[issue.category as keyof typeof CATEGORY_META];
        const status = STATUS_META[issue.status as keyof typeof STATUS_META];
        return (
          <CircleMarker
            key={issue.id}
            center={[issue.locationLat, issue.locationLng]}
            radius={9}
            pathOptions={{
              color: pin.stroke,
              fillColor: pin.fill,
              fillOpacity: 0.9,
              weight: 2.5,
            }}
          >
            <Popup>
              <div className="min-w-[200px] space-y-1.5 text-slate-900">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {cat?.icon} {cat?.label} · {status?.label}
                </p>
                <p className="font-semibold text-sm leading-snug">{issue.title}</p>
                <p className="text-xs text-slate-600 line-clamp-2">{issue.address}</p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <span className="text-xs font-medium text-slate-700">
                    ▲ {issue.upvotes} vote{issue.upvotes === 1 ? '' : 's'}
                  </span>
                  <Link
                    href={`/issue/${issue.id}`}
                    className="text-xs font-semibold text-sky-600 hover:underline"
                  >
                    Open report →
                  </Link>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
