import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Bus, Route, SOSAlert, Language } from '../../types';
import { Layers, MapPin, AlertTriangle, Navigation, ShieldAlert } from 'lucide-react';

interface LiveBusMapProps {
  buses: Bus[];
  routes: Route[];
  selectedBusId?: string;
  onSelectBus?: (bus: Bus) => void;
  activeSOSAlerts?: SOSAlert[];
  lang: Language;
}

export const LiveBusMap: React.FC<LiveBusMapProps> = ({
  buses,
  routes,
  selectedBusId,
  onSelectBus,
  activeSOSAlerts = [],
  lang,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const polylineGroupRef = useRef<L.LayerGroup | null>(null);
  const sosGroupRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Center over Coimbatore / Small City Transit coordinates
    const map = L.map(mapContainerRef.current, {
      center: [11.0168, 76.9558],
      zoom: 13,
      zoomControl: false,
    });

    // Dark styled OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors & SmartTransit AI',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    polylineGroupRef.current = L.layerGroup().addTo(map);
    sosGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Render Routes & Bus Stops
  useEffect(() => {
    if (!mapRef.current || !polylineGroupRef.current) return;
    polylineGroupRef.current.clearLayers();

    const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

    routes.forEach((route, idx) => {
      const color = colors[idx % colors.length];

      // Draw Polyline for Route Path
      const line = L.polyline(route.path, {
        color: color,
        weight: 5,
        opacity: 0.8,
        dashArray: '8, 8',
      }).addTo(polylineGroupRef.current!);

      line.bindTooltip(`<b>Route ${route.routeNumber}</b>: ${lang === 'ta' ? route.nameTa : route.name}`, {
        sticky: true,
      });

      // Draw Bus Stop Markers
      route.stops.forEach((stop) => {
        const stopHtml = `
          <div class="w-6 h-6 rounded-full bg-slate-900 border-2 border-indigo-400 flex items-center justify-center text-[10px] font-bold text-indigo-300 shadow-md">
            S
          </div>
        `;
        const stopIcon = L.divIcon({
          html: stopHtml,
          className: 'custom-stop-icon',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const stopMarker = L.marker([stop.lat, stop.lng], { icon: stopIcon }).addTo(polylineGroupRef.current!);

        stopMarker.bindPopup(`
          <div class="p-2 font-sans text-slate-900">
            <div class="font-bold text-sm text-indigo-700">${lang === 'ta' ? stop.nameTa : stop.name}</div>
            <div class="text-xs text-slate-600 mt-1">Route ${route.routeNumber} Stop</div>
            ${stop.isCrowded ? '<span class="inline-block px-1.5 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-bold rounded mt-1">High Passenger Crowd</span>' : '<span class="inline-block px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded mt-1">Normal Crowd</span>'}
          </div>
        `);
      });
    });
  }, [routes, lang]);

  // Render & Animate Moving Buses
  useEffect(() => {
    if (!mapRef.current) return;

    buses.forEach((bus) => {
      const occupancyColor =
        bus.occupancyPercent >= 80 ? '#f43f5e' : bus.occupancyPercent >= 50 ? '#f59e0b' : '#10b981';

      const isSelected = selectedBusId === bus.id;

      const busDivHtml = `
        <div class="relative flex flex-col items-center justify-center group cursor-pointer">
          <div class="w-10 h-10 rounded-full flex items-center justify-center shadow-xl border-2 transition-transform duration-300 ${
            isSelected ? 'scale-125 border-cyan-400 bg-indigo-900 shadow-cyan-500/50' : 'border-white bg-slate-900'
          }" style="box-shadow: 0 4px 14px ${occupancyColor}80;">
            <svg class="w-5 h-5 text-white transform transition-transform" style="transform: rotate(${bus.heading}deg);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h8m-8 4h8m-4 4v4m-4-4h8a2 2 0 002-2V7a2 2 0 00-2-2H8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
          </div>
          <div class="mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold text-white shadow" style="background-color: ${occupancyColor};">
            ${bus.busNumber.split('-').pop()} (${bus.occupancyPercent}%)
          </div>
        </div>
      `;

      const busIcon = L.divIcon({
        html: busDivHtml,
        className: 'custom-bus-icon',
        iconSize: [40, 50],
        iconAnchor: [20, 25],
      });

      if (markersRef.current[bus.id]) {
        // Smooth position transition
        markersRef.current[bus.id].setLatLng([bus.currentLat, bus.currentLng]);
        markersRef.current[bus.id].setIcon(busIcon);
      } else {
        const marker = L.marker([bus.currentLat, bus.currentLng], { icon: busIcon }).addTo(mapRef.current);

        marker.on('click', () => {
          if (onSelectBus) onSelectBus(bus);
        });

        markersRef.current[bus.id] = marker;
      }
    });
  }, [buses, selectedBusId, onSelectBus]);

  // Render SOS Emergency Beacons
  useEffect(() => {
    if (!mapRef.current || !sosGroupRef.current) return;
    sosGroupRef.current.clearLayers();

    activeSOSAlerts.forEach((sos) => {
      if (sos.status === 'resolved') return;

      const sosHtml = `
        <div class="relative flex items-center justify-center">
          <span class="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-rose-500 opacity-75"></span>
          <div class="relative w-8 h-8 rounded-full bg-rose-600 border-2 border-yellow-300 text-white flex items-center justify-center font-bold text-xs shadow-lg">
            !
          </div>
        </div>
      `;

      const sosIcon = L.divIcon({
        html: sosHtml,
        className: 'sos-beacon-icon',
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      });

      const sosMarker = L.marker([sos.lat, sos.lng], { icon: sosIcon }).addTo(sosGroupRef.current!);

      sosMarker.bindPopup(`
        <div class="p-2 text-slate-900 font-sans">
          <div class="font-extrabold text-rose-600 text-sm flex items-center space-x-1">
            <span>🚨 EMERGENCY SOS</span>
          </div>
          <p class="text-xs font-semibold mt-1">Passenger: ${sos.passengerName}</p>
          <p class="text-[11px] text-slate-600">Bus: ${sos.busNumber}</p>
          <p class="text-[10px] text-slate-500 mt-1">${sos.address || 'Live Location'}</p>
        </div>
      `);
    });
  }, [activeSOSAlerts]);

  return (
    <div className="relative w-full h-[520px] sm:h-[620px] lg:h-[700px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Map Overlay Controls & Legend */}
      <div className="absolute top-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs shadow-xl max-w-xs">
        <div className="font-bold text-slate-200 flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
          <span className="flex items-center space-x-1.5">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <span>Smart City Live Transit Map</span>
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        <div className="space-y-1.5 text-slate-300">
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Low Crowd (&lt;50%)</span>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Moderate Crowd (50-80%)</span>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Heavy Crowd (&gt;80%)</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
