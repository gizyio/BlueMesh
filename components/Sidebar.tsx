
import React from 'react';
import { Bluetooth, MessageSquare, Video, FileText, Settings, Radio } from 'lucide-react';
import { AppSection, Device } from '../types';

interface SidebarProps {
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  connectedDevice: Device | null;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection, connectedDevice }) => {
  const navItems = [
    { id: AppSection.DISCOVERY, icon: Radio, label: 'Axtarış' },
    { id: AppSection.CHAT, icon: MessageSquare, label: 'Mesajlar', disabled: !connectedDevice },
    { id: AppSection.CALL, icon: Video, label: 'Zəng', disabled: !connectedDevice },
    { id: AppSection.FILES, icon: FileText, label: 'Fayllar' },
    { id: AppSection.SETTINGS, icon: Settings, label: 'Tənzimləmələr' },
  ];

  return (
    <aside className="w-20 md:w-64 border-r border-slate-800 flex flex-col glass transition-all">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Bluetooth className="text-white" size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight hidden md:block">BlueMesh</h1>
      </div>

      <nav className="flex-1 mt-4 px-3 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => !item.disabled && setActiveSection(item.id)}
            disabled={item.disabled}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
              activeSection === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                : item.disabled 
                ? 'text-slate-600 cursor-not-allowed opacity-50'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={22} />
            <span className="font-medium hidden md:block">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 md:p-6 border-t border-slate-800">
        <div className="bg-slate-900 rounded-2xl p-4 hidden md:block border border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-semibold">Cihazın Görünürlüyü</p>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Mənim Cihazım</span>
            <div className="w-8 h-4 bg-green-500 rounded-full flex items-center px-1">
              <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
