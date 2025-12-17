import { supabase } from './supabase';
import type { Message, Settings, SuspiciousKeyword, MessageStats } from '@/types';

export const messagesApi = {
  async getAll(limit = 50, offset = 0): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('timestamp', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
    return Array.isArray(data) ? data : [];
  },

  async getById(id: string): Promise<Message | null> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching message:', error);
      return null;
    }
    return data;
  },

  async getByClassification(classification: 'safe' | 'suspicious' | 'harmful', limit = 50): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('classification', classification)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching messages by classification:', error);
      return [];
    }
    return Array.isArray(data) ? data : [];
  },

  async create(message: Omit<Message, 'id' | 'created_at'>): Promise<Message | null> {
    const { data, error } = await supabase
      .from('messages')
      .insert([message])
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating message:', error);
      return null;
    }
    return data;
  },

  async updateAction(id: string, action: 'blocked' | 'allowed'): Promise<boolean> {
    const { error } = await supabase
      .from('messages')
      .update({ action_taken: action })
      .eq('id', id);

    if (error) {
      console.error('Error updating message action:', error);
      return false;
    }
    return true;
  },

  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting message:', error);
      return false;
    }
    return true;
  },

  async getStats(): Promise<MessageStats> {
    const { data, error } = await supabase
      .from('messages')
      .select('classification, action_taken, blurred_phrases');

    if (error) {
      console.error('Error fetching message stats:', error);
      return {
        totalScanned: 0,
        threatsDetected: 0,
        actionsBlocked: 0,
        phrasesBlurred: 0,
        safeMessages: 0,
        suspiciousMessages: 0,
        harmfulMessages: 0,
      };
    }

    const messages = Array.isArray(data) ? data : [];
    const stats: MessageStats = {
      totalScanned: messages.length,
      threatsDetected: messages.filter(m => m.classification !== 'safe').length,
      actionsBlocked: messages.filter(m => m.action_taken === 'blocked').length,
      phrasesBlurred: messages.reduce((sum, m) => sum + (Array.isArray(m.blurred_phrases) ? m.blurred_phrases.length : 0), 0),
      safeMessages: messages.filter(m => m.classification === 'safe').length,
      suspiciousMessages: messages.filter(m => m.classification === 'suspicious').length,
      harmfulMessages: messages.filter(m => m.classification === 'harmful').length,
    };

    return stats;
  },

  async search(query: string, limit = 50): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`sender.ilike.%${query}%,content.ilike.%${query}%`)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error searching messages:', error);
      return [];
    }
    return Array.isArray(data) ? data : [];
  },
};

export const settingsApi = {
  async get(): Promise<Settings | null> {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching settings:', error);
      return null;
    }
    return data;
  },

  async update(settings: Partial<Settings>): Promise<boolean> {
    const current = await this.get();
    if (!current) return false;

    const { error } = await supabase
      .from('settings')
      .update({ ...settings, updated_at: new Date().toISOString() })
      .eq('id', current.id);

    if (error) {
      console.error('Error updating settings:', error);
      return false;
    }
    return true;
  },

  async addBlockedSender(sender: string): Promise<boolean> {
    const current = await this.get();
    if (!current) return false;

    const blockedSenders = Array.isArray(current.blocked_senders) ? current.blocked_senders : [];
    if (blockedSenders.includes(sender)) return true;

    return this.update({
      blocked_senders: [...blockedSenders, sender],
    });
  },

  async removeBlockedSender(sender: string): Promise<boolean> {
    const current = await this.get();
    if (!current) return false;

    const blockedSenders = Array.isArray(current.blocked_senders) ? current.blocked_senders : [];
    return this.update({
      blocked_senders: blockedSenders.filter(s => s !== sender),
    });
  },
};

export const keywordsApi = {
  async getAll(): Promise<SuspiciousKeyword[]> {
    const { data, error } = await supabase
      .from('suspicious_keywords')
      .select('*')
      .order('weight', { ascending: false });

    if (error) {
      console.error('Error fetching keywords:', error);
      return [];
    }
    return Array.isArray(data) ? data : [];
  },

  async getEnabled(): Promise<SuspiciousKeyword[]> {
    const { data, error } = await supabase
      .from('suspicious_keywords')
      .select('*')
      .eq('enabled', true)
      .order('weight', { ascending: false });

    if (error) {
      console.error('Error fetching enabled keywords:', error);
      return [];
    }
    return Array.isArray(data) ? data : [];
  },

  async create(keyword: Omit<SuspiciousKeyword, 'id' | 'created_at'>): Promise<SuspiciousKeyword | null> {
    const { data, error } = await supabase
      .from('suspicious_keywords')
      .insert([keyword])
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating keyword:', error);
      return null;
    }
    return data;
  },

  async update(id: string, updates: Partial<SuspiciousKeyword>): Promise<boolean> {
    const { error } = await supabase
      .from('suspicious_keywords')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Error updating keyword:', error);
      return false;
    }
    return true;
  },

  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('suspicious_keywords')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting keyword:', error);
      return false;
    }
    return true;
  },

  async toggleEnabled(id: string, enabled: boolean): Promise<boolean> {
    return this.update(id, { enabled });
  },
};
