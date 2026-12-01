import { ChatMessage } from '../types/api';

/**
 * Carries an "Ask Aido" conversation into the booking flow (in memory, this app session only).
 * Nothing is saved on the phone; the chat reaches the server only if the patient attaches it to a visit.
 */
let handoff: { messages: ChatMessage[]; specialty: string | null; savedAt: number } | null = null;

export function saveChatHandoff(messages: ChatMessage[], specialty: string | null) {
  handoff = { messages, specialty, savedAt: Date.now() };
}

export function readChatHandoff() {
  if (!handoff || Date.now() - handoff.savedAt > 2 * 60 * 60 * 1000) return null;
  return handoff;
}

export function clearChatHandoff() {
  handoff = null;
}
