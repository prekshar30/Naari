import {
  NotificationPreferences,
  ProactiveNotificationCategory,
  ProactiveNotificationItem,
  ScheduledProactiveReminder,
} from '../types';

export interface NotificationInboxSnapshot {
  backendReachable: boolean;
  user_id: string;
  unread_count: number;
  notifications: ProactiveNotificationItem[];
  scheduled_reminders: ScheduledProactiveReminder[];
  preferences: NotificationPreferences;
  persisted_to: 'supabase' | 'local_backend_store' | 'browser_local_storage';
  delivery_capabilities: {
    in_app_websocket: boolean;
    browser_notification: string;
    email_smtp_configured: boolean;
    push_webhook_configured: boolean;
  };
  last_scheduler_run_at?: string | null;
  skipped_reason?: string | null;
}

export const NOTIFICATION_CATEGORY_META: Record<
  ProactiveNotificationCategory,
  { label: string; description: string; badgeTone: string }
> = {
  daily_checkin: {
    label: 'Daily Health Check-In',
    description: 'Gentle daily energy and mood reflection',
    badgeTone: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  period_symptom: {
    label: 'Period & Symptom Tracking',
    description: 'Optional flow, cramps, and comfort logs',
    badgeTone: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  fitness: {
    label: 'Fitness Activities',
    description: 'Cycle-synced movement & recovery nudges',
    badgeTone: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  nutrition_hydration: {
    label: 'Nutrition & Hydration',
    description: 'Water balance & nourishing Indian meal support',
    badgeTone: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  health_reports: {
    label: 'Health Report Summaries',
    description: 'Reminders when stored lab reports are ready to review',
    badgeTone: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  weekly_wellness: {
    label: 'Weekly Wellness Summary',
    description: 'Positive reflections on weekly habit consistency',
    badgeTone: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  upcoming_cycle: {
    label: 'Estimated Upcoming Cycle',
    description: 'Supportive prep notice ahead of predicted cycle window',
    badgeTone: 'bg-pink-100 text-pink-800 border-pink-200',
  },
};

export function createDefaultNotificationPreferences(
  userId: string,
  email?: string
): NotificationPreferences {
  return {
    user_id: userId,
    opt_in: true,
    pause_all: false,
    lock_screen_privacy: true,
    browser_push_enabled: false,
    email_delivery_enabled: false,
    email_address: email || '',
    quiet_hours_start: '22:00',
    quiet_hours_end: '07:30',
    max_per_day: 3,
    enabled_categories: {
      daily_checkin: true,
      period_symptom: true,
      fitness: true,
      nutrition_hydration: true,
      health_reports: true,
      weekly_wellness: true,
      upcoming_cycle: true,
    },
  };
}

const API_BASE =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_TARA_API_BASE) || '';

class TaraNotificationService {
  private localKey(userId: string) {
    return `naari_proactive_notifications_${userId}`;
  }

  private loadLocalStore(userId: string, email?: string) {
    try {
      const raw = localStorage.getItem(this.localKey(userId));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return {
      preferences: createDefaultNotificationPreferences(userId, email),
      notifications: [] as ProactiveNotificationItem[],
      scheduled_reminders: [] as ScheduledProactiveReminder[],
    };
  }

  private saveLocalStore(userId: string, data: any) {
    try {
      localStorage.setItem(this.localKey(userId), JSON.stringify(data));
    } catch {}
  }

  public async getInbox(
    userId: string,
    email?: string
  ): Promise<NotificationInboxSnapshot> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const resp = await fetch(
        `${API_BASE}/api/tara/notifications/inbox?user_id=${encodeURIComponent(userId)}`,
        { signal: controller.signal }
      );
      if (resp.ok) {
        const data = await resp.json();
        this.saveLocalStore(userId, {
          preferences: data.preferences,
          notifications: data.notifications,
          scheduled_reminders: data.scheduled_reminders,
        });
        return {
          backendReachable: true,
          ...data,
        };
      }
    } catch {
      // Fallback transparently to local store
    } finally {
      clearTimeout(timer);
    }

    const local = this.loadLocalStore(userId, email);
    const unread = (local.notifications || []).filter(
      (n: ProactiveNotificationItem) => n.status === 'unread'
    ).length;

    return {
      backendReachable: false,
      user_id: userId,
      unread_count: unread,
      notifications: local.notifications || [],
      scheduled_reminders: local.scheduled_reminders || [],
      preferences: local.preferences,
      persisted_to: 'browser_local_storage',
      delivery_capabilities: {
        in_app_websocket: false,
        browser_notification:
          typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
        email_smtp_configured: false,
        push_webhook_configured: false,
      },
      last_scheduler_run_at: null,
    };
  }

  public async savePreferences(
    prefs: NotificationPreferences
  ): Promise<NotificationPreferences> {
    const local = this.loadLocalStore(prefs.user_id, prefs.email_address);
    local.preferences = prefs;
    this.saveLocalStore(prefs.user_id, local);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const resp = await fetch(`${API_BASE}/api/tara/notifications/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
        signal: controller.signal,
      });
      if (resp.ok) {
        const data = await resp.json();
        return data.preferences;
      }
    } catch {} finally {
      clearTimeout(timer);
    }
    return prefs;
  }

  public async evaluateProactive(params: {
    context: Record<string, any>;
    completedMissionsCount: number;
    totalMissionsCount: number;
  }): Promise<{
    backendReachable: boolean;
    generated: ProactiveNotificationItem[];
    snapshot: NotificationInboxSnapshot;
  }> {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const resp = await fetch(
        `${API_BASE}/api/tara/notifications/proactive-evaluate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            context: params.context,
            local_time_hhmm: hhmm,
            today_date: today,
            completed_missions_count: params.completedMissionsCount,
            total_missions_count: params.totalMissionsCount,
          }),
          signal: controller.signal,
        }
      );

      if (resp.ok) {
        const data = await resp.json();
        const snapshot: NotificationInboxSnapshot = {
          backendReachable: true,
          user_id: data.user_id || params.context.user_id,
          unread_count: data.unread_count ?? 0,
          notifications: data.notifications || [],
          scheduled_reminders: data.scheduled_reminders || [],
          preferences:
            data.preferences ||
            createDefaultNotificationPreferences(params.context.user_id),
          persisted_to: data.persisted_to || 'local_backend_store',
          delivery_capabilities: data.delivery_capabilities,
          last_scheduler_run_at: data.last_scheduler_run_at,
          skipped_reason: data.skipped_reason,
        };
        return {
          backendReachable: true,
          generated: data.generated || [],
          snapshot,
        };
      }
    } catch {} finally {
      clearTimeout(timer);
    }

    const fallback = await this.getInbox(params.context.user_id);
    return {
      backendReachable: false,
      generated: [],
      snapshot: {
        ...fallback,
        skipped_reason: 'python_scheduler_offline',
      },
    };
  }

  public async respond(params: {
    userId: string;
    notificationId: string;
    action: 'YES' | 'NO' | 'SKIP' | 'LATER';
    snoozeMinutes?: number;
    laterLabel?: string;
    context: Record<string, any>;
  }): Promise<{
    ok: boolean;
    toolExecution?: any;
    scheduledReminder?: ScheduledProactiveReminder;
    snapshot?: NotificationInboxSnapshot;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const resp = await fetch(`${API_BASE}/api/tara/notifications/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: params.userId,
          notification_id: params.notificationId,
          action: params.action,
          snooze_minutes: params.snoozeMinutes ?? 60,
          later_label: params.laterLabel,
          context: params.context,
        }),
        signal: controller.signal,
      });

      if (resp.ok) {
        const data = await resp.json();
        const snapshot: NotificationInboxSnapshot = {
          backendReachable: true,
          user_id: data.user_id || params.userId,
          unread_count: data.unread_count ?? 0,
          notifications: data.notifications || [],
          scheduled_reminders: data.scheduled_reminders || [],
          preferences: data.preferences,
          persisted_to: data.persisted_to,
          delivery_capabilities: data.delivery_capabilities,
          last_scheduler_run_at: data.last_scheduler_run_at,
        };
        return {
          ok: true,
          toolExecution: data.tool_execution,
          scheduledReminder: data.scheduled_reminder,
          snapshot,
        };
      }
    } catch {} finally {
      clearTimeout(timer);
    }
    return { ok: false };
  }

  public async runDueScheduler(userId: string) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const resp = await fetch(
        `${API_BASE}/api/tara/notifications/run-due?user_id=${encodeURIComponent(userId)}`,
        { method: 'POST', signal: controller.signal }
      );
      if (resp.ok) {
        return await resp.json();
      }
    } catch {} finally {
      clearTimeout(timer);
    }
    return null;
  }

  public triggerBrowserNotificationIfAllowed(
    notif: ProactiveNotificationItem,
    prefs: NotificationPreferences
  ): boolean {
    if (
      !prefs.browser_push_enabled ||
      typeof window === 'undefined' ||
      typeof Notification === 'undefined' ||
      Notification.permission !== 'granted'
    ) {
      return false;
    }

    try {
      // Strictly use lock-screen safe preview when privacy filter is active
      const title = prefs.lock_screen_privacy ? 'Naari Companion' : `Naari • ${notif.title}`;
      const body = prefs.lock_screen_privacy
        ? notif.lock_screen_preview
        : notif.message;

      new Notification(title, {
        body,
        tag: notif.id,
      });
      return true;
    } catch {
      return false;
    }
  }

  public connectWebSocket(
    userId: string,
    onNotification: (notif: ProactiveNotificationItem) => void
  ): () => void {
    if (typeof window === 'undefined') return () => {};
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/api/tara/notifications/ws/${encodeURIComponent(
      userId
    )}`;

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(wsUrl);
      ws.onmessage = event => {
        try {
          const payload = JSON.parse(event.data);
          if (
            payload?.type === 'TARA_SCHEDULED_NOTIFICATION' &&
            payload.notification
          ) {
            onNotification(payload.notification);
          }
        } catch {}
      };
    } catch {}

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }
}

export const taraNotificationService = new TaraNotificationService();
