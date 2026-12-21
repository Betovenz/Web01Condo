import { useT } from '../i18n/language';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Heart, LocateFixed, MapPin, Navigation, RotateCcw, Scale, Train } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CondoListing } from '../types/condo';
import { formatBedrooms, formatPrice } from '../utils/format';

interface MapSplitViewProps {
  listings: CondoListing[];
  favorites: string[];
  compareIds?: string[];
  onToggleFavorite: (id: string) => void;
  onToggleCompare?: (listing: CondoListing) => void;
  onShare?: (listing: CondoListing) => void;
  onQuickChat?: (listing: CondoListing) => void;
  onSelect: (listing: CondoListing) => void;
}

const BANGKOK_ANCHORS = [
  { name: 'อโศก / สุขุมวิท', lat: 13.7367, lng: 100.5608 },
  { name: 'สยาม / ราชเทวี', lat: 13.7466, lng: 100.5347 },
  { name: 'ทองหล่อ / เอกมัย', lat: 13.7248, lng: 100.5835 },
  { name: 'สาทร / สีลม', lat: 13.7224, lng: 100.5292 },
  { name: 'พระราม 9', lat: 13.758, lng: 100.5653 },
  { name: 'อารีย์', lat: 13.7796, lng: 100.5447 },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function MapSplitView({
  listings,
  favorites,
  compareIds = [],
  onToggleFavorite,
  onToggleCompare,
  onShare,
  onQuickChat,
  onSelect,
}: MapSplitViewProps) {
  const t = useT();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const radiusLayerRef = useRef<L.LayerGroup | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(
    listings[0]?.id ?? null
  );
  const [centerPoint, setCenterPoint] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(3);
  const [gpsStatus, setGpsStatus] = useState<string>('');

  // Filter listings by radius if a centerPoint is set
  const visibleListings = useMemo(() => {
    if (!centerPoint) return listings;
    return listings.filter((item) => {
      const lat = item.lat ?? 13.745;
      const lng = item.lng ?? 100.55;
      return haversineKm(centerPoint.lat, centerPoint.lng, lat, lng) <= radiusKm;
    });
  }, [listings, centerPoint, radiusKm]);

  const activeListing =
    visibleListings.find((l) => l.id === (hoveredId ?? selectedPinId)) ??
    visibleListings[0];

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [13.746, 100.548],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const radiusGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      setCenterPoint({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
        label: `จุดที่เลือก (${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)})`,
      });
    });

    mapRef.current = map;
    radiusLayerRef.current = radiusGroup;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      radiusLayerRef.current = null;
    };
  }, []);

  // Update Radius Circle & Center Pin
  useEffect(() => {
    const map = mapRef.current;
    const group = radiusLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (!centerPoint) return;

    L.circle([centerPoint.lat, centerPoint.lng], {
      radius: radiusKm * 1000,
      color: 'var(--color-brand-700)',
      fillColor: 'var(--color-brand-400)',
      fillOpacity: 0.16,
      weight: 2,
    }).addTo(group);

    const centerIcon = L.divIcon({
      className: 'custom-center-pin',
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:#ef4444;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    L.marker([centerPoint.lat, centerPoint.lng], { icon: centerIcon })
      .bindTooltip(centerPoint.label, { direction: 'top', offset: [0, -10] })
      .addTo(group);

    map.flyTo([centerPoint.lat, centerPoint.lng], radiusKm <= 2 ? 14 : 13, {
      duration: 0.5,
    });
  }, [centerPoint, radiusKm]);

  // Update Condo Price Markers
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;

    group.clearLayers();

    visibleListings.forEach((item) => {
      const lat = item.lat ?? 13.745;
      const lng = item.lng ?? 100.55;
      const isActive = hoveredId === item.id || selectedPinId === item.id;
      const shortPrice =
        item.type === 'rent'
          ? `฿${(item.price / 1000).toFixed(1)}K`
          : `฿${(item.price / 1000000).toFixed(2)}M`;

      const bg = isActive
        ? 'var(--color-brand-700)'
        : item.type === 'sale'
          ? '#d97706'
          : '#059669';
      const scale = isActive ? 'transform:scale(1.12);z-index:500;' : '';

      const icon = L.divIcon({
        className: 'condo-price-pin',
        html: `<div style="background:${bg};color:#fff;padding:3px 8px;border-radius:9999px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);${scale}">${shortPrice}</div>`,
        iconSize: [64, 24],
        iconAnchor: [32, 12],
      });

      const marker = L.marker([lat, lng], {
        icon,
        zIndexOffset: isActive ? 1000 : 0,
      });

      marker.on('click', () => {
        setSelectedPinId(item.id);
      });
      marker.on('mouseover', () => setHoveredId(item.id));
      marker.on('mouseout', () => setHoveredId(null));

      marker.addTo(group);
    });
  }, [visibleListings, hoveredId, selectedPinId]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('เบราว์เซอร์ไม่รองรับ GPS');
      return;
    }
    setGpsStatus('กำลังค้นหาตำแหน่ง...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus('');
        setCenterPoint({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'ตำแหน่งปัจจุบันของคุณ',
        });
      },
      () => {
        setGpsStatus('ไม่สามารถเข้าถึง GPS — เลือกจุดบนแผนที่แทนได้');
        setTimeout(() => setGpsStatus(''), 3000);
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Compact Horizontal Condo List (below map on mobile, left on PC) */}
      <div className="order-2 min-w-0 lg:order-1 lg:col-span-6">
        {centerPoint && (
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs">
            <span className="font-bold text-brand-900">
              {t("พบ ")}{visibleListings.length}{t(" คอนโด ในรัศมี ")}{radiusKm}{t(" กม. รอบ")}{' '}
              {centerPoint.label}
            </span>
            <button
              type="button"
              onClick={() => {
                setCenterPoint(null);
                mapRef.current?.flyTo([13.746, 100.548], 12, { duration: 0.4 });
              }}
              className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              {t("ล้างรัศมี")}
            </button>
          </div>
        )}

        <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1 lg:max-h-[580px]">
          {visibleListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              {t("ไม่พบคอนโดในรัศมี ")}{radiusKm}{t(" กม. ลองขยายรัศมีหรือคลิกจุดใหม่บนแผนที่")}
            </div>
          ) : (
            visibleListings.map((item) => {
              const isSelected = hoveredId === item.id || selectedPinId === item.id;
              const isFav = favorites.includes(item.id);
              const isComp = compareIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  onClick={(event) => {
                    event.currentTarget.querySelector<HTMLElement>('h3 button')?.focus({ preventScroll: true });
                    onSelect(item);
                  }}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`flex gap-3 overflow-hidden rounded-2xl border bg-white p-2.5 shadow-xs transition hover:shadow-md cursor-pointer ${
                    isSelected
                      ? 'border-brand-500 ring-2 ring-brand-100'
                      : 'border-slate-200 hover:border-brand-300'
                  }`}
                >
                  {/* Compact Left Thumbnail */}
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-36">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute left-1.5 top-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white ${
                        item.type === 'sale' ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                    >
                      {item.type === 'sale' ? t("ขาย") : t("เช่า")}
                    </span>
                  </div>

                  {/* Right Compact Info */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="listing-price font-bold text-brand-700">
                          {formatPrice(item.price, item.type)}
                        </p>
                        <div className="flex shrink-0 items-center gap-1">
                          {onToggleCompare && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleCompare(item);
                              }}
                              title={t("เปรียบเทียบ")}
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs transition cursor-pointer ${
                                isComp
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-slate-100 text-slate-500 hover:bg-amber-100 hover:text-amber-700'
                              }`}
                            >
                              <Scale className="h-3 w-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(item.id);
                            }}
                            title={t("ถูกใจ")}
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs transition cursor-pointer ${
                              isFav
                                ? 'bg-rose-500 text-white'
                                : 'bg-slate-100 text-slate-500 hover:bg-rose-100 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <h3 className="listing-copy mt-0.5 font-bold text-slate-900">
                        <button type="button" className="text-left hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-brand-800" onClick={(event) => {
                          event.stopPropagation();
                          onSelect(item);
                        }}>{item.title}</button>
                      </h3>
                      <p className="listing-secondary mt-0.5 flex items-start gap-1 font-medium text-slate-600">
                        <Train className="h-3 w-3 shrink-0 text-brand-600" />
                        <span className="min-w-0">
                          {item.projectName} · {item.nearStation}
                        </span>
                      </p>
                    </div>

                    <div className="listing-secondary mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-1.5 text-slate-600">
                      <span>
                        {formatBedrooms(item.bedrooms)} · {item.bathrooms}{t(" น้ำ · ")}{item.areaSqm}{t(" ตร.ม. · ชั้น ")}{item.floor}
                      </span>
                      <div className="flex items-center gap-2">
                        {onShare && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onShare(item);
                            }}
                            className="font-semibold text-slate-500 hover:text-brand-700 cursor-pointer"
                          >
                            {t("แชร์")}
                          </button>
                        )}
                        {onQuickChat && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onQuickChat(item);
                            }}
                            className="rounded-md bg-brand-50 px-2 py-0.5 font-bold text-brand-700 hover:bg-brand-100 cursor-pointer"
                          >
                            {t("แชท")}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Real Interactive Leaflet Map (top on mobile, right on PC) */}
      <div className="order-1 min-w-0 lg:order-2 lg:col-span-6">
        <div className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Map Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Navigation className="h-4 w-4 text-brand-600" />
              <span>{t("คลิกบนแผนที่เพื่อปักหมุดค้นหารอบรัศมี")}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                aria-label={t("รัศมีค้นหา")}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value={1}>{t("รัศมี 1 กม.")}</option>
                <option value={2}>{t("รัศมี 2 กม.")}</option>
                <option value={3}>{t("รัศมี 3 กม.")}</option>
                <option value={5}>{t("รัศมี 5 กม.")}</option>
              </select>

              <button
                type="button"
                onClick={handleUseMyLocation}
                className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-brand-700 cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                {t("ตำแหน่งของฉัน")}
              </button>
            </div>
          </div>

          {/* Quick Zone Shortcuts on Map */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 bg-white px-3.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-[11px] font-bold text-slate-500">
              {t("ย้ายแผนที่ด่วน:")}
            </span>
            {BANGKOK_ANCHORS.map((loc) => (
              <button
                key={loc.name}
                type="button"
                onClick={() =>
                  setCenterPoint({ lat: loc.lat, lng: loc.lng, label: loc.name })
                }
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-brand-400 hover:bg-brand-50 cursor-pointer"
              >
                {loc.name}
              </button>
            ))}
            {gpsStatus && (
              <span className="ml-auto shrink-0 text-[11px] font-semibold text-amber-700">
                {gpsStatus}
              </span>
            )}
          </div>

          {/* Real Leaflet Map Container */}
          <div
            ref={mapContainerRef}
            className="z-10 h-[320px] w-full sm:h-[360px] lg:h-[400px]"
          />

          {/* Selected Pin Preview Strip */}
          {activeListing && (
            <div
              onClick={() => onSelect(activeListing)}
              className="flex items-center gap-3 border-t border-slate-200 bg-white p-3 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <img
                src={activeListing.images[0]}
                alt={activeListing.title}
                className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-16 sm:w-24"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                  <p className="listing-secondary min-w-0 font-semibold text-slate-600">
                    {activeListing.projectName} · {activeListing.nearStation}
                  </p>
                </div>
                <p className="listing-copy mt-0.5 font-bold text-slate-900">
                  {activeListing.title}
                </p>
                <p className="mt-0.5 text-sm font-bold text-brand-700">
                  {formatPrice(activeListing.price, activeListing.type)}
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                {t("ดูห้อง")}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
