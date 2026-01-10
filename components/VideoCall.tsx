
import React, { useEffect, useRef, useState } from 'react';
import { PhoneOff, Mic, MicOff, Video as VideoIcon, VideoOff, Volume2, Grid, User, AlertTriangle, PhoneCall } from 'lucide-react';
import { Peer } from '../types';

interface VideoCallProps {
  peer: Peer;
  peerInstance: any;
  incomingCall?: any;
  onEnd: () => void;
}

const VideoCall: React.FC<VideoCallProps> = ({ peer, peerInstance, incomingCall, onEnd }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'ringing' | 'connected' | 'error'>('idle');
  const [activeCall, setActiveCall] = useState<any>(null);

  const [micActive, setMicActive] = useState(true);
  const [videoActive, setVideoActive] = useState(true);

  useEffect(() => {
    const setupLocalMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setLocalStream(stream);
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        return stream;
      } catch (e) {
        setCallStatus('error');
        return null;
      }
    };

    if (incomingCall) {
      setCallStatus('ringing');
      setActiveCall(incomingCall);
    } else {
      startCall();
    }

    async function startCall() {
      const stream = await setupLocalMedia();
      if (stream && peerInstance) {
        setCallStatus('calling');
        const call = peerInstance.call(peer.id, stream);
        handleCallEvents(call);
        setActiveCall(call);
      }
    }

    return () => {
      localStream?.getTracks().forEach(t => t.stop());
      activeCall?.close();
    };
  }, []);

  const handleCallEvents = (call: any) => {
    call.on('stream', (rStream: MediaStream) => {
      setRemoteStream(rStream);
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = rStream;
      setCallStatus('connected');
    });
    call.on('close', onEnd);
    call.on('error', () => setCallStatus('error'));
  };

  const answerCall = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setLocalStream(stream);
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    incomingCall.answer(stream);
    handleCallEvents(incomingCall);
  };

  const toggleMic = () => {
    if (localStream) {
      localStream.getAudioTracks()[0].enabled = !micActive;
      setMicActive(!micActive);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks()[0].enabled = !videoActive;
      setVideoActive(!videoActive);
    }
  };

  if (callStatus === 'ringing') {
    return (
      <div className="absolute inset-0 z-[100] bg-[#111] flex flex-col items-center justify-center p-8">
        <div className="w-32 h-32 rounded-full border-4 border-blue-500 p-1 mb-8">
          <img src={peer.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${peer.id}`} className="w-full h-full rounded-full object-cover" alt="" />
        </div>
        <h2 className="text-3xl font-bold mb-2">{peer.name} zəng edir...</h2>
        <div className="flex gap-8 mt-12">
          <button onClick={onEnd} className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center"><PhoneOff size={30} /></button>
          <button onClick={answerCall} className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center animate-bounce"><PhoneCall size={30} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-[100] bg-black flex flex-col overflow-hidden">
      <div className="relative flex-1 bg-[#111]">
        {remoteStream ? (
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-4 animate-pulse">
              <User size={48} />
            </div>
            <p className="uppercase tracking-[0.2em] text-xs font-bold">
              {callStatus === 'calling' ? 'Zəng edilir...' : 'Gözlənilir...'}
            </p>
          </div>
        )}
        
        <div className="absolute top-6 right-6 w-32 aspect-[3/4] bg-slate-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl z-20">
          <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
        </div>
      </div>

      <div className="h-32 bg-black/80 flex items-center justify-center gap-6">
        <button onClick={toggleMic} className={`w-14 h-14 rounded-full flex items-center justify-center ${micActive ? 'bg-white/10' : 'bg-red-500'}`}>
          {micActive ? <Mic /> : <MicOff />}
        </button>
        <button onClick={onEnd} className="w-16 h-16 bg-red-500 rounded-3xl flex items-center justify-center shadow-lg"><PhoneOff size={28} /></button>
        <button onClick={toggleVideo} className={`w-14 h-14 rounded-full flex items-center justify-center ${videoActive ? 'bg-white/10' : 'bg-red-500'}`}>
          {videoActive ? <VideoIcon /> : <VideoOff />}
        </button>
      </div>
    </div>
  );
};

export default VideoCall;
