// Frontend Bridge to NAARI Python TARA Agent Backend
// Uses Vite /api proxy or VITE_TARA_API_BASE without storing any secret keys on the client.

import { SupportedLanguage } from './speechService';
import {
  TaraInteractiveCard,
  TaraActionButton,
  TaraActionStage,
  EmotionState,
} from './taraIntelligence';

export interface BackendHealthStatus {
  reachable: boolean;
  llmProvider: string;
  hasLlmKey: boolean;
  hasSupabase: boolean;
  approvedToolsCount: number;
}

export interface AgentClientMutation {
  type:
    | 'log_today'
    | 'add_water'
    | 'add_reminder'
    | 'complete_mission'
    | 'navigate'
    | 'book_consultation'
    | 'upsert_period_record'
    | 'open_marketplace_category'
    | 'add_to_cart'
    | 'make_donation';
  payload: Record<string, any>;
}

export interface AgentToolCallResult {
  tool_name: string;
  arguments: Record<string, any>;
  status:
    | 'executed'
    | 'awaiting_confirmation'
    | 'clarification_needed'
    | 'rejected'
    | 'failed';
  action_stage: TaraActionStage;
  persisted_to: 'supabase' | 'client_state_only' | 'none';
  client_mutation?: AgentClientMutation | null;
  message: string;
}

export interface BackendChatResult {
  handledByBackend: boolean;
  backendReachable: boolean;
  llmProvider: string;
  replyText?: string;
  toneTag?: string;
  detectedEmotion?: EmotionState;
  isEmergency?: boolean;
  toolCalls: AgentToolCallResult[];
  cards: TaraInteractiveCard[];
  suggestedFollowUps: string[];
  errorDetail?: string;
}

const API_BASE =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_TARA_API_BASE) || '';

function mapBackendButton(btn: any): TaraActionButton {
  return {
    label: btn.label,
    variant: btn.variant || 'primary',
    actionType: btn.action_type || 'execute_tool',
    toolName: btn.tool_name,
    toolArgs: btn.tool_args || {},
    targetPage: btn.target_page,
    promptText: btn.prompt_text,
  };
}

export function mapBackendCard(card: any): TaraInteractiveCard {
  return {
    id: card.id || `card_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    cardType: card.card_type || 'action_card',
    actionStage: card.action_stage || 'retrieved',
    title: card.title,
    subtitle: card.subtitle,
    metrics: card.metrics || [],
    statusBadge: card.status_badge,
    statusTone: card.status_tone || 'lavender',
    buttons: Array.isArray(card.buttons) ? card.buttons.map(mapBackendButton) : [],
  };
}

class TaraAgentService {
  public async getHealthStatus(): Promise<BackendHealthStatus> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    try {
      const resp = await fetch(`${API_BASE}/api/tara/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!resp.ok) {
        return {
          reachable: false,
          llmProvider: 'none',
          hasLlmKey: false,
          hasSupabase: false,
          approvedToolsCount: 0,
        };
      }
      const data = await resp.json();
      return {
        reachable: true,
        llmProvider: data.llm_provider || 'none',
        hasLlmKey: Boolean(data.has_llm_key),
        hasSupabase: Boolean(data.has_supabase),
        approvedToolsCount: Number(data.approved_tools_count || 0),
      };
    } catch {
      return {
        reachable: false,
        llmProvider: 'none',
        hasLlmKey: false,
        hasSupabase: false,
        approvedToolsCount: 0,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  public async sendChatToBackend(params: {
    message: string;
    language: SupportedLanguage;
    history: { sender: 'user' | 'tara'; text: string; timestamp?: string }[];
    context: Record<string, any>;
  }): Promise<BackendChatResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    try {
      const resp = await fetch(`${API_BASE}/api/tara/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          handledByBackend: false,
          backendReachable: true,
          llmProvider: 'none',
          toolCalls: [],
          cards: [],
          suggestedFollowUps: [],
          errorDetail: `Backend returned HTTP ${resp.status}`,
        };
      }

      const data = await resp.json();
      if (data.status === 'ok' && data.reply_text) {
        return {
          handledByBackend: true,
          backendReachable: true,
          llmProvider: data.provider || 'backend',
          replyText: data.reply_text,
          toneTag: data.tone_tag,
          detectedEmotion: data.detected_emotion,
          isEmergency: Boolean(data.is_emergency),
          toolCalls: data.tool_calls || [],
          cards: Array.isArray(data.cards) ? data.cards.map(mapBackendCard) : [],
          suggestedFollowUps: data.suggested_follow_ups || [],
        };
      }

      return {
        handledByBackend: false,
        backendReachable: true,
        llmProvider: data.provider || 'none',
        toolCalls: [],
        cards: [],
        suggestedFollowUps: [],
        errorDetail: data.error_detail,
      };
    } catch {
      return {
        handledByBackend: false,
        backendReachable: false,
        llmProvider: 'none',
        toolCalls: [],
        cards: [],
        suggestedFollowUps: [],
      };
    } finally {
      clearTimeout(timer);
    }
  }

  public async executeApprovedTool(params: {
    toolName: string;
    arguments?: Record<string, any>;
    confirmed?: boolean;
    context: Record<string, any>;
  }): Promise<{
    reachable: boolean;
    toolResult?: AgentToolCallResult;
    cards: TaraInteractiveCard[];
    errorDetail?: string;
  }> {
    const endpoint = params.confirmed
      ? `${API_BASE}/api/tara/confirm-action`
      : `${API_BASE}/api/tara/execute-tool`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool_name: params.toolName,
          arguments: params.arguments || {},
          confirmed: Boolean(params.confirmed),
          context: params.context,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          reachable: true,
          cards: [],
          errorDetail: `Backend tool endpoint returned HTTP ${resp.status}`,
        };
      }

      const data = await resp.json();
      return {
        reachable: true,
        toolResult: data.tool_result,
        cards: Array.isArray(data.cards) ? data.cards.map(mapBackendCard) : [],
      };
    } catch {
      return { reachable: false, cards: [] };
    } finally {
      clearTimeout(timer);
    }
  }
}

export const taraAgentService = new TaraAgentService();
