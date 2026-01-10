
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Bluetooth, 
  Signal, 
  Battery, 
  Search, 
  MessageCircle, 
  Files, 
  User as UserIcon,
  Globe,
  BluetoothOff,
  Map as MapIcon,
  Users
} from 'lucide-react';
import { AppSection, Device, Message, Peer as PeerType, LocalProfile, Group } from './types';
import Discovery from './components/Discovery';
import ChatWindow from './components/ChatWindow';
import VideoCall from './components/VideoCall';
import FileHub from './components/FileHub';
import MeshMap from './components/MeshMap';
import GroupManager from './components/GroupManager';

declare const Peer: any;

const STORAGE_KEY = 'bluemesh_profile_v7';
const GROUPS_STORAGE_KEY = 'bluemesh_groups_v7';
const BT_TOGGLE_KEY = 'bluemesh_bt_active';

const App: React.FC = () => {
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.DISCOVERY);
  const [discoveredDevices, setDiscoveredDevices] = useState<Device[]>([]);
  const [connectedPeer, setConnectedPeer] = useState<PeerType | null>(null);
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  const [isAppBluetoothActive, setIsAppBluetoothActive] = useState<boolean>(() => {
    const saved = localStorage.getItem(BT_TOGGLE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [incomingCall, setIncomingCall] = useState<any>(null);
  const peerInstance = useRef<any>(null);
  const connections = useRef<{ [key: string]: any }>({});
  const locationWatchId = useRef<number | null>(null);

  // Bildiriş icazəsi istə
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Mesaj gələndə bildiriş göstər
  const showNotification = (title: string, body: string, icon?: string) => {
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      new Notification(title, { body, icon });
    }
  };

  // Oxundu bildirişi göndər (Read Receipts)
  useEffect(() => {
    if (activeSection === AppSection.CHAT && (connectedPeer || activeGroup)) {
      const unreadMessages = messages.filter(m => 
        m.senderId !== 'me' && 
        m.status !== 'read' &&
        (activeGroup ? m.groupId === activeGroup.id : (!m.groupId && m.senderId === connectedPeer?.id))
      );

      unreadMessages.forEach(msg => {
        const conn = connections.current[msg.senderId];
        if (conn) {
          conn.send({ type: 'receipt', msgId: msg.id, status: 'read' });
        }
      });

      if (unreadMessages.length > 0) {
        setMessages(prev => prev.map(m => 
          unreadMessages.find(um => um.id === m.id) ? { ...m, status: 'read' } : m
        ));
      }
    }
  }, [activeSection, connectedPeer, activeGroup, messages.length]);

  // Load groups from storage
  useEffect(() => {
    const savedGroups = localStorage.getItem(GROUPS_STORAGE_KEY);
    if (savedGroups) setGroups(JSON.parse(savedGroups));
  }, []);

  // Save groups to storage
  useEffect(() => {
    localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
  }, [groups]);

  // Geolocation handling
  useEffect(() => {
    if ("geolocation" in navigator && profile && isAppBluetoothActive) {
      locationWatchId.current = navigator.geolocation.watchPosition(
        (pos) => {
          setProfile(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              location: { lat: pos.coords.latitude, lng: pos.coords.longitude }
            };
          });
        },
        (err) => console.warn("GPS Xətası:", err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
    return () => {
      if (locationWatchId.current !== null) {
        navigator.geolocation.clearWatch(locationWatchId.current);
      }
    };
  }, [profile?.id, isAppBluetoothActive]);

  useEffect(() => {
    localStorage.setItem(BT_TOGGLE_KEY, String(isAppBluetoothActive));
    if (!isAppBluetoothActive) {
      if (peerInstance.current) {
        peerInstance.current.destroy();
        peerInstance.current = null;
      }
      setConnectedPeer(null);
      setErrorStatus("Bluetooth söndürüldü. Şəbəkə bağlantısı kəsildi.");
    } else if (profile) {
      initPeerJS(profile);
    }
  }, [isAppBluetoothActive, profile?.id]);

  const initPeerJS = (userProfile: LocalProfile) => {
    if (peerInstance.current || !isAppBluetoothActive) return;
    try {
      const peer = new Peer(userProfile.id);
      peerInstance.current = peer;

      peer.on('open', () => {
        setErrorStatus(null);
        broadcastLocation(); 
      });

      peer.on('connection', (conn: any) => {
        if (!isAppBluetoothActive) {
          conn.close();
          return;
        }
        setupConnection(conn);
      });

      peer.on('call', (call: any) => {
        if (!isAppBluetoothActive) {
          call.close();
          return;
        }
        setIncomingCall(call);
        setActiveSection(AppSection.CALL);
      });

      peer.on('error', (err: any) => {
        if (err.type === 'peer-unavailable') {
          setErrorStatus('Cihaz tapılmadı. Dostunuzun Bluetooth-u qapalı ola bilər.');
        } else {
          setErrorStatus('Sistem Xətası: ' + err.type);
        }
        setIsSearching(false);
      });
    } catch (e) {
      console.error("PeerJS radio init failed", e);
    }
  };

  const broadcastLocation = () => {
    if (!profile?.location || !isAppBluetoothActive) return;
    Object.values(connections.current).forEach((conn: any) => {
      conn.send({ type: 'location_update', location: profile.location });
    });
  };

  useEffect(() => {
    const interval = setInterval(broadcastLocation, 10000);
    return () => clearInterval(interval);
  }, [profile?.location, isAppBluetoothActive]);

  const setupConnection = (conn: any) => {
    conn.on('open', () => {
      connections.current[conn.peer] = conn;
      setConnectedPeer({
        id: conn.peer,
        name: conn.metadata?.name || 'Mesh Cihazı',
        avatar: conn.metadata?.avatar || '',
        status: 'online',
        location: conn.metadata?.location
      });
      setActiveSection(AppSection.CHAT);
      setIsSearching(false);
      setErrorStatus(null);
      
      if (profile?.location) {
        conn.send({ type: 'location_update', location: profile.location });
      }

      // Sync existing groups with the new connection
      groups.forEach(group => {
        if (group.members.includes(conn.peer)) {
          conn.send({ type: 'group_sync', group });
        }
      });
    });

    conn.on('data', (data: any) => {
      if (data.type === 'message') {
        const receivedMsg = { ...data.message, status: 'delivered' as const };
        setMessages(prev => [...prev, receivedMsg]);
        
        // Bildiriş göstər
        const senderName = data.message.senderName || 'Naməlum';
        const groupContext = data.message.groupId ? ` [Qrup: ${groups.find(g => g.id === data.message.groupId)?.name || 'Mesh'}]` : '';
        showNotification(senderName + groupContext, data.message.text);

        conn.send({ type: 'receipt', msgId: data.message.id, status: 'delivered' });
        
        // Əgər həmin an söhbətdəyiksə dərhal 'read' göndər
        const isCurrentPeer = connectedPeer?.id === conn.peer && !data.message.groupId;
        const isCurrentGroup = activeGroup?.id === data.message.groupId;
        if (activeSection === AppSection.CHAT && (isCurrentPeer || isCurrentGroup)) {
          conn.send({ type: 'receipt', msgId: data.message.id, status: 'read' });
        }
      } else if (data.type === 'receipt') {
        setMessages(prev => prev.map(m => m.id === data.msgId ? { ...m, status: data.status } : m));
      } else if (data.type === 'location_update') {
        setDiscoveredDevices(prev => {
          const exists = prev.find(d => d.id === conn.peer);
          if (exists) {
            return prev.map(d => d.id === conn.peer ? { ...d, location: data.location, lastSeen: Date.now() } : d);
          }
          return [...prev, {
            id: conn.peer,
            name: conn.metadata?.name || 'Dost',
            avatar: conn.metadata?.avatar,
            location: data.location,
            status: 'online',
            type: 'phone',
            signal: 100,
            lastSeen: Date.now()
          }];
        });
        if (connectedPeer?.id === conn.peer) {
          setConnectedPeer(prev => prev ? { ...prev, location: data.location } : null);
        }
      } else if (data.type === 'group_sync' || data.type === 'group_create') {
        setGroups(prev => {
          if (prev.find(g => g.id === data.group.id)) return prev;
          return [...prev, data.group];
        });
        showNotification("Yeni Mesh Qrup", `${data.group.name} qrupuna əlavə edildiniz.`);
      }
    });

    conn.on('close', () => {
      delete connections.current[conn.peer];
      setConnectedPeer(prev => prev?.id === conn.peer ? { ...prev, status: 'offline' } : prev);
    });
  };

  const handleConnect = (id: string) => {
    if (!isAppBluetoothActive) {
      setErrorStatus('Bluetooth qapalıdır!');
      return;
    }
    if (!id || id === profile?.id) return;
    setIsSearching(true);
    setErrorStatus(null);
    if (!peerInstance.current) initPeerJS(profile!);
    const conn = peerInstance.current.connect(id.trim().toLowerCase(), {
      metadata: { name: profile?.name, avatar: profile?.avatar, location: profile?.location }
    });
    setupConnection(conn);
    setTimeout(() => { if (isSearching) setIsSearching(false); }, 10000);
  };

  const sendMessage = useCallback((text: string, type: any = 'text', fileUrl?: string) => {
    if (!profile || !isAppBluetoothActive) return;

    const msgId = Math.random().toString(36).substr(2, 9);
    const newMsg: Message = { 
      id: msgId, 
      senderId: 'me', 
      senderName: profile.name,
      text, 
      timestamp: Date.now(), 
      type, 
      fileUrl, 
      status: 'sent',
      groupId: activeGroup?.id 
    };

    setMessages(prev => [...prev, newMsg]);

    if (activeGroup) {
      activeGroup.members.forEach(memberId => {
        if (memberId !== profile.id && connections.current[memberId]) {
          connections.current[memberId].send({ 
            type: 'message', 
            message: { ...newMsg, senderId: profile.id } 
          });
        }
      });
    } else if (connectedPeer) {
      (connections.current[connectedPeer.id] as any)?.send({ 
        type: 'message', 
        message: { ...newMsg, senderId: profile.id } 
      });
    }
  }, [profile, connectedPeer, activeGroup, isAppBluetoothActive]);

  const createGroup = (name: string, members: string[]) => {
    if (!profile) return;
    const newGroup: Group = {
      id: 'grp-' + Math.random().toString(36).substr(2, 5),
      name,
      members: [profile.id, ...members],
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${name}`,
      createdBy: profile.id
    };
    setGroups(prev => [...prev, newGroup]);
    
    members.forEach(memberId => {
      if (connections.current[memberId]) {
        connections.current[memberId].send({ type: 'group_create', group: newGroup });
      }
    });
    
    setActiveGroup(newGroup);
    setActiveSection(AppSection.CHAT);
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setProfile(JSON.parse(saved));
    return () => clearInterval(timer);
  }, []);

  if (!profile) {
    return (
      <div className="h-screen w-full bg-[#111318] flex items-center justify-center p-6 text-[#e2e2e6]">
        <div className="w-full max-w-md bg-[#1e1f24] rounded-[40px] p-10 border border-slate-800 shadow-2xl">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl mx-auto flex items-center justify-center text-white mb-8 shadow-xl shadow-blue-600/20"><Bluetooth size={40} /></div>
          <h1 className="text-3xl font-black text-center mb-4 tracking-tight">BlueMesh</h1>
          <p className="text-center text-slate-500 text-sm mb-10 leading-relaxed italic">İnternetsiz yazışma və xəritə üçün Radio ID yaradın.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            const name = (e.currentTarget.elements.namedItem('name') as HTMLInputElement).value;
            if (name) {
              const p = { id: 'bm-' + Math.random().toString(36).substr(2, 5), name, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}` };
              setProfile(p);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
            }
          }}>
            <input name="name" type="text" required placeholder="Ləqəbiniz" className="w-full bg-[#111318] border border-slate-800 rounded-2xl px-6 py-5 text-white mb-6 outline-none focus:border-blue-500 font-medium" />
            <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold text-lg active:scale-95 transition-all">Sistemə Gir</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-full bg-[#111318] overflow-hidden text-[#e2e2e6]">
      <div className="h-12 px-6 flex items-center justify-between text-[11px] font-bold text-slate-500 shrink-0 uppercase tracking-widest">
        <div>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        <div className="flex items-center gap-3">
          {isAppBluetoothActive ? <Bluetooth size={14} className="text-blue-500 animate-pulse" /> : <BluetoothOff size={14} className="text-red-500" />}
          <Signal size={14} /><Battery size={14} className="rotate-90" />
        </div>
      </div>

      <main className="flex-1 relative overflow-hidden flex flex-col">
        {activeSection === AppSection.DISCOVERY && (
          <Discovery onConnect={(dev) => handleConnect(dev.id)} isSearching={isSearching} realDevices={discoveredDevices} onConnectId={handleConnect} myId={profile.id} isBluetoothEnabled={isAppBluetoothActive} isHardwareBluetoothAvailable={true} toggleBluetooth={() => setIsAppBluetoothActive(!isAppBluetoothActive)} errorStatus={errorStatus} />
        )}
        {activeSection === AppSection.CHAT && (connectedPeer || activeGroup) && (
          <ChatWindow 
            messages={messages.filter(m => 
              activeGroup 
                ? m.groupId === activeGroup.id 
                : (!m.groupId && (m.senderId === connectedPeer?.id || m.senderId === 'me'))
            )} 
            onSendMessage={sendMessage} 
            peer={connectedPeer} 
            group={activeGroup}
            onStartCall={() => setActiveSection(AppSection.CALL)} 
            onBack={() => { setConnectedPeer(null); setActiveGroup(null); setActiveSection(AppSection.GROUPS); }}
          />
        )}
        {activeSection === AppSection.GROUPS && (
          <GroupManager 
            groups={groups} 
            peers={discoveredDevices.filter(d => d.status === 'online' || connections.current[d.id])} 
            onCreateGroup={createGroup} 
            onSelectGroup={(g) => { setActiveGroup(g); setConnectedPeer(null); setActiveSection(AppSection.CHAT); }}
            onSelectPeer={(p) => { 
                const peerData = { id: p.id, name: p.name, avatar: p.avatar || '', status: 'online' as any };
                setConnectedPeer(peerData); 
                setActiveGroup(null); 
                setActiveSection(AppSection.CHAT); 
            }}
          />
        )}
        {activeSection === AppSection.CALL && (
          <VideoCall peer={connectedPeer || { id: incomingCall?.peer, name: 'Naməlum', avatar: '', status: 'online' }} peerInstance={peerInstance.current} incomingCall={incomingCall} onEnd={() => { setActiveSection(AppSection.CHAT); setIncomingCall(null); }} />
        )}
        {activeSection === AppSection.FILES && connectedPeer && (
          <FileHub connectedPeer={connectedPeer} onSendFile={(url, name, type) => sendMessage(`Fayl: ${name}`, type as any, url)} />
        )}
        {activeSection === AppSection.MAP && (
          <MeshMap profile={profile} devices={discoveredDevices} onConnect={handleConnect} />
        )}
        {activeSection === AppSection.SETTINGS && (
          <div className="p-8 max-w-lg mx-auto w-full">
            <div className="bg-[#1e1f24] rounded-[40px] p-8 border border-slate-800 shadow-xl">
               <div className="flex items-center gap-6 mb-10">
                  <img src={profile.avatar} className="w-16 h-16 rounded-2xl border-2 border-blue-500 shadow-lg" alt="" />
                  <div>
                    <h2 className="text-2xl font-black">{profile.name}</h2>
                    <p className="text-[10px] text-blue-500 font-black uppercase mt-1 tracking-widest bg-blue-500/10 px-2 py-1 rounded inline-block">ID: {profile.id}</p>
                  </div>
               </div>
               <div className="p-6 bg-[#111318] rounded-3xl border border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-bold">P2P Mesh Radiosu</span>
                  <button onClick={() => setIsAppBluetoothActive(!isAppBluetoothActive)} className={`w-14 h-8 rounded-full relative transition-all ${isAppBluetoothActive ? 'bg-blue-600 shadow-lg shadow-blue-600/30' : 'bg-slate-700'}`}>
                    <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${isAppBluetoothActive ? 'right-1' : 'left-1'}`}></div>
                  </button>
               </div>
               <button onClick={() => {localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(GROUPS_STORAGE_KEY); window.location.reload();}} className="w-full mt-8 py-5 bg-red-500/10 text-red-500 rounded-2xl font-black uppercase text-xs tracking-[0.2em] border border-red-500/10 active:scale-95 transition-all">Çıxış Et</button>
            </div>
          </div>
        )}
      </main>

      <nav className="h-20 bg-[#1e1f24] border-t border-slate-800 flex items-center justify-around px-4 safe-area-bottom">
        {[
          { id: AppSection.DISCOVERY, icon: Search, label: 'Axtar' },
          { id: AppSection.MAP, icon: MapIcon, label: 'Xəritə' },
          { id: AppSection.GROUPS, icon: Users, label: 'Söhbət' },
          { id: AppSection.FILES, icon: Files, label: 'Fayl' },
          { id: AppSection.SETTINGS, icon: UserIcon, label: 'Profil' },
        ].map((item) => (
          <button key={item.id} onClick={() => setActiveSection(item.id)} className="flex flex-col items-center gap-1 group">
            <div className={`p-3 rounded-xl transition-all ${activeSection === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-500 group-hover:text-slate-300'}`}><item.icon size={20} /></div>
            <span className={`text-[8px] font-black uppercase tracking-widest ${activeSection === item.id ? 'text-white' : 'text-slate-600'}`}>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
