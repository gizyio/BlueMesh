
import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Smile, MoreVertical, Video, Camera, RotateCcw, Check, CheckCheck, ChevronLeft, MessageCircle, Users } from 'lucide-react';
import { Message, Peer, Group } from '../types';

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (text: string, type?: 'text' | 'image' | 'voice' | 'file' | 'video', fileUrl?: string) => void;
  peer: Peer | null;
  group: Group | null;
  onStartCall: () => void;
  onBack?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, peer, group, onStartCall, onBack }) => {
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState<'voice' | 'video' | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timer = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const startMediaRecording = async (type: 'voice' | 'video') => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: type === 'video' 
      });
      setIsRecording(type);
      setRecordingTime(0);
      
      const mimeType = type === 'video' ? 'video/webm;codecs=vp8' : 'audio/webm;codecs=opus';
      mediaRecorder.current = new MediaRecorder(stream, { mimeType });
      chunks.current = [];
      
      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: type === 'video' ? 'video/webm' : 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          onSendMessage(type === 'video' ? 'Video mesaj' : 'Səsli mesaj', type, reader.result as string);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.current.start();
      timer.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
    } catch (e) {
      alert("Kamera/Mikrofon icazəsi tələb olunur.");
      setIsRecording(null);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      mediaRecorder.current.stop();
    }
    setIsRecording(null);
    clearInterval(timer.current);
  };

  const renderStatus = (status?: string) => {
    if (status === 'sent') return <Check size={14} className="text-slate-500" />;
    if (status === 'delivered') return <CheckCheck size={14} className="text-slate-500" />;
    if (status === 'read') return <CheckCheck size={14} className="text-blue-400" />;
    return <Check size={14} className="text-slate-700 opacity-20" />;
  };

  const title = group ? `Mesh Qrup: ${group.name}` : (peer ? peer.name : 'Söhbət');
  const avatar = group ? group.avatar : (peer ? (peer.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${peer.id}`) : '');
  const subtitle = group ? `Mesh Network • ${group.members.length} Üzv` : (peer ? (peer.status === 'online' ? 'Radio Onlayn' : 'Şəbəkədən kənar') : '');

  return (
    <div className="flex flex-col h-full bg-[#111318] relative">
      <div className="h-20 px-4 flex items-center justify-between border-b border-white/5 bg-[#111318]/95 backdrop-blur-xl z-20 shadow-xl">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-2 text-slate-500 hover:text-white transition-colors"><ChevronLeft size={24} /></button>
          )}
          <div className="relative">
            <img src={avatar} className="w-12 h-12 rounded-2xl bg-slate-800 border border-white/10 shadow-lg" alt="" />
            {!group && peer && (
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#111318] ${peer.status === 'online' ? 'bg-green-500 shadow-lg shadow-green-500/20' : 'bg-slate-500'}`}></div>
            )}
            {group && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center border-2 border-[#111318] shadow-lg shadow-blue-600/20">
                <Users size={8} className="text-white" />
              </div>
            )}
          </div>
          <div>
            <h3 className="font-black text-sm text-white tracking-tight">{title}</h3>
            <p className="text-[9px] uppercase font-black tracking-[0.15em] text-blue-500 mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          {!group && peer && (
            <button onClick={onStartCall} className="p-3 text-blue-400 hover:bg-blue-400/10 rounded-2xl transition-all border border-blue-400/10 active:scale-90"><Video size={20} /></button>
          )}
          <button className="p-3 text-slate-500 hover:text-white transition-all"><MoreVertical size={20} /></button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar pt-8">
        {messages.map((msg, index) => {
          const isMe = msg.senderId === 'me';
          const prevMsg = messages[index - 1];
          const isSameSender = prevMsg?.senderId === msg.senderId;

          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${isSameSender ? 'mt-1' : 'mt-6'}`}>
              <div className={`relative group max-w-[85%] p-4 rounded-[26px] shadow-sm ${isMe ? 'bg-blue-600 text-white shadow-blue-600/10 rounded-tr-none' : 'bg-[#1e1f24] text-slate-200 border border-white/5 rounded-tl-none'}`}>
                
                {group && !isMe && !isSameSender && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-4 bg-blue-500 rounded-full"></div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">{msg.senderName || 'Dost'}</p>
                  </div>
                )}

                {msg.type === 'video' ? (
                  <video src={msg.fileUrl} controls className="max-w-full rounded-2xl mb-1 border border-white/10" />
                ) : msg.type === 'voice' ? (
                  <div className="flex items-center gap-3">
                    <audio src={msg.fileUrl} controls className="max-w-[180px] h-10 filter invert hue-rotate-180 brightness-200" />
                  </div>
                ) : (
                  <p className="text-[13px] font-medium leading-relaxed mb-1">{msg.text}</p>
                )}
                
                <div className="flex items-center justify-end gap-1.5 mt-1.5">
                  <span className="text-[8px] font-black uppercase tracking-tighter opacity-40">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {isMe && (
                    <div className="scale-75 origin-right">
                      {renderStatus(msg.status)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-slate-900 rounded-[30px] flex items-center justify-center text-slate-800 mb-6 border border-slate-800/50">
               <MessageCircle size={40} />
            </div>
            <p className="font-black uppercase tracking-[0.3em] text-[10px] text-slate-700">Mesh Söhbət Başladı</p>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="absolute bottom-24 left-4 right-4 bg-red-600 p-6 rounded-[35px] flex items-center justify-between shadow-2xl z-50 border border-white/10 animate-in slide-in-from-bottom-6 duration-300">
           <div className="flex items-center gap-4">
             <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
             <div>
               <span className="text-white font-black text-[10px] uppercase tracking-[0.25em] block">{isRecording} QEYD EDİLİR</span>
               <span className="text-white/60 font-mono text-xs">{Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}</span>
             </div>
           </div>
           <button onClick={stopRecording} className="bg-white text-red-600 px-8 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">BİTİR</button>
        </div>
      )}

      <div className="p-4 bg-[#111318] border-t border-white/5 flex items-center gap-3 safe-area-bottom pb-6">
        <div className="flex-1 bg-slate-900/50 border border-white/5 rounded-[26px] flex items-center px-5 focus-within:border-blue-500/50 focus-within:bg-slate-900 transition-all shadow-inner">
          <button className="text-slate-500 hover:text-white transition-all transform hover:scale-110 active:scale-90"><Smile size={20} /></button>
          <input 
            value={inputValue} 
            onChange={e => setInputValue(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="Mesaj yazın..." 
            className="flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder-slate-700 font-bold ml-3" 
          />
          <button onClick={() => startMediaRecording('video')} className="text-slate-500 hover:text-blue-400 transition-all transform hover:scale-110 ml-3"><Camera size={20} /></button>
        </div>
        <button 
          onClick={inputValue.trim() ? handleSend : () => startMediaRecording('voice')}
          className={`w-14 h-14 rounded-[22px] flex items-center justify-center text-white shadow-2xl active:scale-90 transition-all border border-white/10 ${inputValue.trim() ? 'bg-blue-600 shadow-blue-600/30' : 'bg-[#1e1f24]'}`}
        >
          {inputValue.trim() ? <Send size={22} className="ml-1" /> : <Mic size={22} />}
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
