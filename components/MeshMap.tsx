
import React, { useEffect, useRef } from 'react';
import { Map as MapIcon, Navigation, Target } from 'lucide-react';
import { Device, LocalProfile } from '../types';

declare const L: any;

interface MeshMapProps {
  profile: LocalProfile;
  devices: Device[];
  onConnect: (id: string) => void;
}

const MeshMap: React.FC<MeshMapProps> = ({ profile, devices, onConnect }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Default to a generic location or user location if available
    const initialLat = profile.location?.lat || 40.4093;
    const initialLng = profile.location?.lng || 49.8671;

    mapInstanceRef.current = L.map(mapContainerRef.current, {
      zoomControl: false,
    }).setView([initialLat, initialLng], 13);

    // Dark Matter tiles from CartoDB
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);

    L.control.zoom({ position: 'bottomright' }).addTo(mapInstanceRef.current);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear old markers that are no longer in devices
    Object.keys(markersRef.current).forEach(id => {
      if (id !== 'me' && !devices.find(d => d.id === id)) {
        markersRef.current[id].remove();
        delete markersRef.current[id];
      }
    });

    // Add/Update My Marker
    if (profile.location) {
      if (!markersRef.current['me']) {
        const myIcon = L.divIcon({
          className: 'mesh-marker',
          html: `<div class="relative"><div class="pulse-ring"></div><div class="marker-inner" style="border-color: #ef4444;"><img src="${profile.avatar}" /></div></div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });
        markersRef.current['me'] = L.marker([profile.location.lat, profile.location.lng], { icon: myIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<div class="text-slate-900 font-bold">Mən (${profile.name})</div>`);
      } else {
        markersRef.current['me'].setLatLng([profile.location.lat, profile.location.lng]);
      }
    }

    // Add/Update Device Markers
    devices.forEach(device => {
      if (device.location) {
        if (!markersRef.current[device.id]) {
          const deviceIcon = L.divIcon({
            className: 'mesh-marker',
            html: `<div class="relative"><div class="pulse-ring"></div><div class="marker-inner"><img src="${device.avatar}" /></div></div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 20],
          });
          
          const marker = L.marker([device.location.lat, device.location.lng], { icon: deviceIcon })
            .addTo(mapInstanceRef.current);
          
          const popupContent = document.createElement('div');
          popupContent.className = 'p-2 text-slate-900';
          popupContent.innerHTML = `
            <div class="font-black text-sm mb-2">${device.name}</div>
            <button class="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest w-full">Qoşul</button>
          `;
          popupContent.querySelector('button')?.addEventListener('click', () => onConnect(device.id));
          
          marker.bindPopup(popupContent);
          markersRef.current[device.id] = marker;
        } else {
          markersRef.current[device.id].setLatLng([device.location.lat, device.location.lng]);
        }
      }
    });
  }, [devices, profile.location]);

  const centerOnMe = () => {
    if (profile.location && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([profile.location.lat, profile.location.lng], 15);
    }
  };

  return (
    <div className="h-full w-full relative">
      <div ref={mapContainerRef} className="h-full w-full z-0" />
      
      {/* Overlay UI */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <div className="bg-[#1e1f24]/90 backdrop-blur-xl p-4 rounded-3xl border border-white/5 shadow-2xl pointer-events-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <MapIcon size={20} />
            </div>
            <div>
              <h3 className="font-black text-sm tracking-tight">Mesh Xəritəsi</h3>
              <p className="text-[9px] uppercase font-black text-slate-500 tracking-widest">{devices.filter(d => d.location).length} Cihaz Görünür</p>
            </div>
          </div>
        </div>
      </div>

      <button 
        onClick={centerOnMe}
        className="absolute bottom-24 right-6 z-10 w-12 h-12 bg-blue-600 text-white rounded-2xl shadow-xl flex items-center justify-center active:scale-95 transition-all"
      >
        <Target size={24} />
      </button>

      {/* Stats legend */}
      <div className="absolute top-6 right-6 z-10 pointer-events-none">
        <div className="bg-[#1e1f24]/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/5 flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500"></div> Mən
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div> Mesh Dostlar
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeshMap;
