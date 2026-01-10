
import React, { useState, useRef } from 'react';
import { Upload, File, Image as ImageIcon, Music, Video, Download, Clock, ShieldCheck, Share2 } from 'lucide-react';
import { Peer } from '../types';

interface FileHubProps {
  connectedPeer: Peer | null;
  onSendFile: (url: string, name: string, type: string) => void;
}

const FileHub: React.FC<FileHubProps> = ({ connectedPeer, onSendFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !connectedPeer) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onSendFile(dataUrl, file.name, file.type);
      setHistory(prev => [{
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        date: 'İndi',
        type: file.type.includes('image') ? 'image' : 'file'
      }, ...prev]);
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-6 h-full flex flex-col max-w-4xl mx-auto space-y-8 overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black mb-2 tracking-tight">Fayl Hub</h2>
          <p className="text-slate-500 text-sm">Həqiqi P2P (ucdan-uca) fayl mübadiləsi.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={!connectedPeer}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
        >
          <Upload size={20} /> Fayl Seç
        </button>
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      </div>

      {!connectedPeer && (
        <div className="p-8 bg-amber-500/10 border border-amber-500/20 rounded-[32px] text-center">
           <p className="text-amber-500 font-bold text-sm mb-1 uppercase tracking-widest">Bağlantı Yoxdur</p>
           <p className="text-slate-400 text-xs">Fayl göndərmək üçün əvvəlcə bir cihaza qoşulmalısınız.</p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Sənədlər', icon: File, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Şəkillər', icon: ImageIcon, color: 'text-green-400', bg: 'bg-green-400/10' },
          { label: 'Videolar', icon: Video, color: 'text-purple-400', bg: 'bg-purple-400/10' },
          { label: 'Səslər', icon: Music, color: 'text-pink-400', bg: 'bg-pink-400/10' },
        ].map((cat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 p-4 rounded-[24px] hover:border-slate-600 transition-all cursor-pointer group">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${cat.bg} ${cat.color}`}>
              <cat.icon size={24} />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest opacity-60">{cat.label}</p>
          </div>
        ))}
      </div>

      <div className="flex-1 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-600 flex items-center gap-2">
           <Clock size={14} /> Göndərilən Fayllar
        </h3>
        {history.length === 0 ? (
          <div className="py-20 text-center opacity-20 border-2 border-dashed border-slate-800 rounded-[32px]">
             <Share2 size={40} className="mx-auto mb-4" />
             <p className="text-sm font-bold">Hələ fayl göndərilməyib</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((f, i) => (
              <div key={i} className="p-4 bg-slate-900 border border-slate-800 rounded-[24px] flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-800 rounded-xl text-blue-400"><File size={20} /></div>
                  <div>
                    <h4 className="text-sm font-bold truncate max-w-[150px]">{f.name}</h4>
                    <p className="text-[10px] text-slate-500">{f.size} • {f.date}</p>
                  </div>
                </div>
                <button className="p-2 text-slate-600 hover:text-white"><Download size={18} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-5 bg-blue-500/5 border border-blue-500/10 rounded-[24px] flex gap-4 items-center">
         <ShieldCheck className="text-blue-500 shrink-0" />
         <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase tracking-widest">P2P Protokolu: Fayllar heç bir serverə getmir, birbaşa cihazlar arası ucdan-uca ötürülür.</p>
      </div>
    </div>
  );
};

export default FileHub;
