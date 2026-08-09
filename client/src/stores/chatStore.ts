import { create } from 'zustand';
import type { ChatChannel, ChatMessage } from '../types/chat';
import { generateId } from '../utils/id';

interface ChatStore {
  messages: ChatMessage[];
  activeChannel: ChatChannel;
  unreadNarrative: number;
  unreadOoc: number;

  setActiveChannel: (channel: ChatChannel) => void;
  addMessage: (
    channel: ChatChannel,
    senderId: string,
    senderName: string,
    content: string,
    isGM?: boolean,
    whisperTo?: string
  ) => ChatMessage;
  addSystemMessage: (content: string) => void;
  addDiceMessage: (
    senderId: string,
    senderName: string,
    content: string,
    diceResult: ChatMessage['diceResult']
  ) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  activeChannel: 'narrative',
  unreadNarrative: 0,
  unreadOoc: 0,

  setActiveChannel: (channel) => {
    if (channel === 'narrative') {
      set({ activeChannel: channel, unreadNarrative: 0 });
    } else if (channel === 'ooc') {
      set({ activeChannel: channel, unreadOoc: 0 });
    } else {
      set({ activeChannel: channel });
    }
  },

  addMessage: (channel, senderId, senderName, content, isGM = false, whisperTo) => {
    const msg: ChatMessage = {
      id: generateId(),
      channel,
      senderId,
      senderName,
      content,
      timestamp: Date.now(),
      isGM,
      whisperTo,
    };
    set((state) => {
      const updates: Partial<ChatStore> = {
        messages: [...state.messages, msg],
      };
      if (channel === 'narrative' && state.activeChannel !== 'narrative') {
        updates.unreadNarrative = state.unreadNarrative + 1;
      } else if (channel === 'ooc' && state.activeChannel !== 'ooc') {
        updates.unreadOoc = state.unreadOoc + 1;
      }
      return updates;
    });
    return msg;
  },

  addSystemMessage: (content) => {
    const msg: ChatMessage = {
      id: generateId(),
      channel: 'system',
      senderId: 'system',
      senderName: '系统',
      content,
      timestamp: Date.now(),
      isGM: false,
    };
    set((state) => ({
      messages: [...state.messages, msg],
    }));
  },

  addDiceMessage: (senderId, senderName, content, diceResult) => {
    const msg: ChatMessage = {
      id: generateId(),
      channel: 'system',
      senderId,
      senderName,
      content,
      timestamp: Date.now(),
      isGM: false,
      diceResult,
    };
    set((state) => ({
      messages: [...state.messages, msg],
    }));
  },

  clearMessages: () =>
    set({
      messages: [],
      unreadNarrative: 0,
      unreadOoc: 0,
    }),
}));
