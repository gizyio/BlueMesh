
import React, { useState } from 'react';
import { Plus, Users, User, ArrowRight, X, ShieldCheck, Globe } from 'lucide-react';
import { Group, Device } from '../types';

interface GroupManagerProps {
  groups: Group[];
  peers: Device[];
  onCreateGroup: (name: string, members: string[]) => void;
  onSelectGroup: (group: Group) => void;
  onSelectPeer: (peer: Device) => void;
}

const GroupManager: React.FC<GroupManagerProps> = ({ groups, peers, onCreateGroup, onSelectGroup, onSelectPeer }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedPeers, setSelectedPeers] = useState<string[]>([]);

  const handleTogglePeer = (id: string) => {
    setSelectedPeers(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleCreate = () => {
    if (newGroupName.trim() && selectedPeers.length > 0) {
      onCreateGroup(newGroupName, selectedPeers);
      setIsCreating(false);
      setNewGroupName('');
      setSelectedPeers([]);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#111318] p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Mesh Söhbətlər</h2>
          <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1 bg-blue-500/10 px-2 py-1 rounded inline-block">P2P Mesh Network</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-600/20 active:scale-90 transition-all border border-blue-400/20"
        >
          <Plus size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pb-20">
        {/* Groups Section */}
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 mb-4 flex items-center gap-2">
            <Users size={14} /> Mesh Qrupları ({groups.length})
          </h3>
          {groups.length === 0 ? (
            <div className="p-10 bg-[#1e1f24] rounded-[40px] border border-dashed border-slate-800 text-center group">
              <div className="w-16 h-16 bg-slate-800 rounded-3xl mx-auto flex items-center justify-center text-slate-600 mb-4 group-hover:text-blue-500 transition-colors">
                <Globe size={32} />
              </div>
              <p className="text-xs font-bold text-slate-500">Hələ mesh qrup yoxdur.</p>
              <button onClick={() => setIsCreating(true)} className="mt-4 text-[10px] text-blue-500 font-black uppercase tracking-widest hover:underline">İlk qrupu yarat</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {groups.map(group => (
                <button 
                  key={group.id} 
                  onClick={() => onSelectGroup(group)}
                  className="w-full p-5 bg-[#1e1f24] border border-slate-800 rounded-[28px] flex items-center justify-between group hover:border-blue-500/50 hover:bg-blue-500/5 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <img src={group.avatar} className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 shadow-lg" alt="" />
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center border-2 border-[#1e1f24]">
                        <Users size={8} className="text-white" />
                      </div>
                    </div>
                    <div className="text-left">
                      <h4 className="font-black text-sm text-white group-hover:text-blue-400 transition-colors">{group.name}</h4>
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-0.5">Mesh Group • {group.members.length} Üzv</p>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center text-slate-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <ArrowRight size={18} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Individual Peers Section */}
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 mb-4 flex items-center gap-2">
            <User size={14} /> Şəxsi Söhbətlər ({peers.length})
          </h3>
          {peers.length === 0 ? (
             <div className="p-8 bg-[#1e1f24] rounded-[32px] border border-dashed border-slate-800 text-center opacity-40">
                <p className="text-xs font-bold italic">Yaxınlıqda onlayn cihaz yoxdur</p>
             </div>
          ) : (
            <div className="space-y-3">
              {peers.map(peer => (
                <button 
                  key={peer.id} 
                  onClick={() => onSelectPeer(peer)}
                  className="w-full p-4 bg-[#1e1f24] border border-slate-800 rounded-2xl flex items-center justify-between group hover:border-blue-500/50 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <img src={peer.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${peer.id}`} className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700" alt="" />
                    <div className="text-left">
                      <h4 className="font-bold text-sm">{peer.name}</h4>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Mesh Onlayn</p>
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-slate-700 group-hover:text-blue-500 transition-colors" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-[#111318]/95 backdrop-blur-xl flex items-end sm:items-center justify-center p-6">
          <div className="w-full max-w-lg bg-[#1e1f24] rounded-[40px] border border-white/5 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div>
                <h3 className="text-xl font-black">Mesh Group Yarat</h3>
                <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mt-1">Ucdan-uca şifrəli qrup</p>
              </div>
              <button onClick={() => setIsCreating(false)} className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all"><X size={20} /></button>
            </div>
            <div className="p-8 space-y-8">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 block">Qrup Başlığı</label>
                <input 
                  type="text" 
                  value={newGroupName} 
                  onChange={e => setNewGroupName(e.target.value)}
                  placeholder="Məsələn: Mesh Komandası" 
                  className="w-full bg-[#111318] border border-slate-800 rounded-2xl px-6 py-5 text-white font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all" 
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Üzvlər Əlavə Et ({selectedPeers.length})</label>
                  {peers.length > 0 && (
                    <button onClick={() => setSelectedPeers(peers.map(p => p.id))} className="text-[9px] text-blue-500 font-black uppercase tracking-widest">Hamısını Seç</button>
                  )}
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-2 custom-scrollbar">
                  {peers.map(peer => (
                    <button 
                      key={peer.id}
                      onClick={() => handleTogglePeer(peer.id)}
                      className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${selectedPeers.includes(peer.id) ? 'bg-blue-600/10 border-blue-500' : 'bg-[#111318] border-slate-800 opacity-60'}`}
                    >
                      <div className="flex items-center gap-4">
                        <img src={peer.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${peer.id}`} className="w-10 h-10 rounded-xl" alt="" />
                        <span className="font-black text-sm text-white">{peer.name}</span>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedPeers.includes(peer.id) ? 'bg-blue-600 border-blue-600' : 'border-slate-700'}`}>
                        {selectedPeers.includes(peer.id) && <Plus size={14} className="text-white rotate-45" />}
                      </div>
                    </button>
                  ))}
                  {peers.length === 0 && (
                    <div className="p-8 bg-[#111318] rounded-3xl border border-slate-800 text-center">
                      <p className="text-xs text-slate-600 font-bold uppercase tracking-widest leading-relaxed">Qrup yaratmaq üçün əvvəlcə dostlarınızın ID-si ilə onlara qoşulun.</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-5 bg-blue-500/5 rounded-3xl border border-blue-500/10 flex gap-4">
                <ShieldCheck size={20} className="text-blue-500 shrink-0" />
                <p className="text-[9px] font-black uppercase text-slate-500 leading-normal tracking-widest">Mesh qruplar tamamilə mərkəzsizdir. Mesajlar yalnız qrup üzvləri onlayn olduqda onlara çatdırılır.</p>
              </div>

              <button 
                onClick={handleCreate}
                disabled={!newGroupName.trim() || selectedPeers.length === 0}
                className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-xs disabled:opacity-20 active:scale-95 transition-all shadow-2xl shadow-blue-600/30 border border-blue-400/20"
              >
                Mesh Qrupu Aktiv Et
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupManager;
