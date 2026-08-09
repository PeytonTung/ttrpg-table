export type ChatChannel = 'narrative' | 'ooc' | 'system';

export const CHANNEL_LABELS: Record<ChatChannel, string> = {
  narrative: '叙事',
  ooc: 'OOC',
  system: '系统',
};

export interface ChatMessage {
  id: string;
  channel: ChatChannel;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: number;
  isGM: boolean;
  whisperTo?: string; // playerId for private messages
  diceResult?: DiceResult; // embedded dice result
}

export interface DiceResult {
  expression: string;
  rolls: number[];
  modifier: number;
  total: number;
  advantage?: 'advantage' | 'disadvantage';
}
