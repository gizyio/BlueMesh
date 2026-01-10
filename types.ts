
export enum AppSection {
  DISCOVERY = 'discovery',
  CHAT = 'chat',
  CALL = 'call',
  FILES = 'files',
  MAP = 'map',
  SETTINGS = 'settings',
  GROUPS = 'groups'
}

export interface LocalProfile {
  id: string;
  name: string;
  avatar: string;
  meshId?: string;
  location?: {
    lat: number;
    lng: number;
  };
}

export interface Device {
  id: string;
  name: string;
  type: 'phone' | 'laptop' | 'tablet';
  signal: number;
  status: 'online' | 'pairing' | 'connected' | 'offline';
  avatar?: string;
  isGlobal?: boolean;
  lastSeen: number;
  location?: {
    lat: number;
    lng: number;
  };
}

export interface Group {
  id: string;
  name: string;
  members: string[]; // Array of Peer IDs
  avatar: string;
  createdBy: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName?: string;
  text: string;
  timestamp: number;
  type: 'text' | 'image' | 'voice' | 'file' | 'video';
  fileUrl?: string;
  status?: 'sent' | 'delivered' | 'read';
  groupId?: string; // If present, it's a group message
}

export interface Peer {
  id: string;
  name: string;
  avatar: string;
  isGlobal?: boolean;
  status: 'online' | 'offline' | 'connecting';
  location?: {
    lat: number;
    lng: number;
  };
}
