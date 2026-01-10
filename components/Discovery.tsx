
import React, { useState } from 'react';
import { Bluetooth, Globe, Search as SearchIcon, ShieldCheck, BluetoothOff, AlertCircle } from 'lucide-react';
import { Device } from '../types';

interface DiscoveryProps {
  onConnect: (device: Device) => void;
  isSearching: boolean;
  realDevices: Device[];
  onConnectId: (id: string) => void;
  myId: string;
  isBluetoothEnabled: boolean;
  isHardwareBluetoothAvailable: boolean | null;
  toggleBluetooth: () => void;
  errorStatus: string | null;
}

const Discovery: React.FC<DiscoveryProps> = ({ 
  onConnectId, 
  myId, 
  isBluetoothEnabled,
  toggleBluetooth,
  isSearching,
  errorStatus
}) => {
  const [globalId, setGlobalId] = useState('');

  return (
    <div className="h-full flex flex-col bg-[#111318] overflow-hidden">
      <div className="px-6 pt-6">
        <div className={`p-6 rounded-[32px] border transition-all duration-500 ${isBluetoothEnabled ? 'bg-blue-600/10 border-blue-500/30' : 'bg-red-500/5 border-red-500/20'}`}>
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isBluetoothEnabled ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/40' : 'bg-slate-800 text-slate-600'}`}>
                  {isBluetoothEnabled ? <Bluetooth size={28} /> : <BluetoothOff size={28} />}
                </div>
                <div>
                  <h3 className="font-black text-lg tracking-tight">{isBluetoothEnabled ? 'Mesh Radio Aktiv' : 'Radio Qapalıdır'}</h3>
                  <p className={`text-[10px] uppercase font-black tracking-widest ${isBluetoothEnabled ? 'text-blue-500' : 'text-red-500'}`}>
                    {isBluetoothEnabled ? 'Bağlantı qəbul edilir' : 'Cihaz tapılmadı'}
                  </p>
                </div>
             </div>
             <button 
               onClick={toggleBluetooth}
               className={`w-14 h-8 rounded-full transition-all relative ${isBluetoothEnabled ? 'bg-blue-600' : 'bg-slate-700'}`}
             >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-all ${isBluetoothEnabled ? 'right-1' : 'left-1'}`}></div>
             </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {errorStatus && (
          <div className="mb-8 p-5 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="text-red-500 shrink-0" size={24} />
            <p className="text-xs font-bold text-red-400 leading-relaxed">{errorStatus}</p>
          </div>
        )}

        <div className="bg-[#1e1f24] rounded-[40px] p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5">
             <Globe size={120} />
           </div>
           
           <h3 className="font-black text-sm uppercase tracking-[0.2em] mb-6 flex items-center gap-3 text-slate-400">
             <SearchIcon size={18} /> Mesh Axtarışı
           </h3>
           
           <p className="text-sm text-slate-500 mb-8 leading-relaxed italic">
             Dostunuzun tətbiqdə gördüyü <b>Mesh ID</b>-ni (məs: bm-1234) aşağıya daxil edin.
           </p>

           <div className="space-y-4">
              <input 
                type="text" 
                value={globalId} 
                onChange={(e) => setGlobalId(e.target.value.toLowerCase())} 
                placeholder="Dostunuzun ID-si" 
                className="w-full bg-[#111318] border border-slate-800 rounded-2xl px-6 py-5 text-white font-mono text-center text-lg outline-none focus:border-blue-500 transition-all placeholder-slate-800" 
              />
              
              <button 
                onClick={() => onConnectId(globalId)} 
                disabled={!globalId || !isBluetoothEnabled || isSearching}
                className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm disabled:opacity-20 active:scale-95 transition-all shadow-xl shadow-blue-600/20"
              >
                {isSearching ? 'Bağlantı qurulur...' : 'Cihazı Tap'}
              </button>
           </div>

           {!isBluetoothEnabled && (
              <div className="mt-6 flex items-center justify-center gap-2 text-red-500 animate-pulse">
                <BluetoothOff size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Bluetooth-u açmağınız tələb olunur</span>
              </div>
           )}
        </div>

        <div className="mt-10 p-6 bg-blue-500/5 border border-blue-500/10 rounded-[32px] flex gap-5 items-start">
           <ShieldCheck size={24} className="text-blue-500 shrink-0 mt-1" />
           <div>
             <h4 className="text-xs font-black uppercase text-blue-400 mb-1 tracking-widest">Təhlükəsizlik</h4>
             <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-widest font-bold">
               Sizin ID: <span className="text-white">{myId}</span>. <br/>
               Bütün yazışmalar ucdan-uca şifrələnir və serverdə saxlanılmır.
             </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Discovery;
