import React, { useEffect, useState, useCallback } from 'react';
import { useNaari, WomensPageId } from '../context/NaariContext';
import { Card3DTilt } from './Card3DTilt';
import { TaraAvatar } from './TaraAvatar';
import { calculatePCOSRiskScore } from '../services/pcosRiskService';
import {
  taraNotificationService,
  NOTIFICATION_CATEGORY_META,
  NotificationInboxSnapshot,
  createDefaultNotificationPreferences,
} from '../services/taraNotificationService';
import {
  NotificationPreferences,
  ProactiveNotificationCategory,
  ProactiveNotificationItem,
} from '../types';
import {
  Check,
  X,
  Clock,
  Sliders,
  Sparkles,
  Shield,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  CalendarClock,
  History,
  CheckCircle2,
  Inbox,
  Mail,
  Smartphone,
} from 'lucide-react';

export const TaraNotificationCentre: React.FC = () => {
  const {
    user,
    isAuthenticated,
    cycleDay,
    currentCyclePhase,
    daysUntilNextPeriod,
    dynamicCycleStats,
    periodRecords,
    labReports,
    pcosData,
    todayLog,
    logToday,
    missions,
    completeMission,
    setActiveWomensPage,
    addToast,
  } = useNaari();

  const [activeTab, setActiveTab] = useState<
    'inbox' | 'scheduled' | 'history' | 'preferences'
  >('inbox');
  const [snapshot, setSnapshot] = useState<NotificationInboxSnapshot | null>(null);
  const [prefs, setPrefs] = useState<NotificationPreferences>(() =>
    createDefaultNotificationPreferences(user.id, user.email)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [openLaterId, setOpenLaterId] = useState<string | null>(null);
  const [browserPerm, setBrowserPerm] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const buildContextPayload = useCallback(() => {
    const pcosRisk = calculatePCOSRiskScore(pcosData);
    return {
      is_authenticated: isAuthenticated,
      user_id: user.id,
      user_name: user.name,
      active_role: 'woman',
      cycle_day: cycleDay,
      cycle_phase: currentCyclePhase,
      days_until_next_period: daysUntilNextPeriod,
      next_predicted_period: dynamicCycleStats.nextPredictedPeriodStartDate,
      average_cycle_length: dynamicCycleStats.averageCycleLength,
      average_period_length: dynamicCycleStats.averagePeriodLength,
      pcos_risk_score: pcosRisk.score,
      pcos_risk_label: pcosRisk.riskRateLabel,
      lh_fsh_ratio: pcosData.lhFshRatio,
      water_intake_liters: todayLog.waterIntakeLiters || 0,
      water_goal_liters: user.lifestyle.waterGoalLiters || 2.7,
      recent_symptoms: todayLog.symptoms || [],
      consent_active: true,
      period_records: periodRecords.map(r => ({
        id: r.id,
        start_date: r.startDate,
        end_date: r.endDate,
        flow_intensity: r.flowIntensity,
        symptoms: r.symptoms || [],
      })),
      lab_reports: labReports.map(rep => ({
        id: rep.id,
        date: rep.date,
        test_name: rep.testName,
        diagnostic_lab: rep.diagnosticLab,
        category: rep.category,
        overall_status: rep.overallStatus,
        key_markers: (rep.biomarkers || []).slice(0, 3).map(b => ({
          marker: b.marker,
          value: `${b.value} ${b.unit}`,
        })),
      })),
    };
  }, [
    isAuthenticated,
    user,
    cycleDay,
    currentCyclePhase,
    daysUntilNextPeriod,
    dynamicCycleStats,
    pcosData,
    todayLog,
    periodRecords,
    labReports,
  ]);

  const refreshAndEvaluate = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    const completedCount = missions.filter(m => m.completed).length;
    const evalRes = await taraNotificationService.evaluateProactive({
      context: buildContextPayload(),
      completedMissionsCount: completedCount,
      totalMissionsCount: missions.length,
    });
    setSnapshot(evalRes.snapshot);
    setPrefs(evalRes.snapshot.preferences);
    if (evalRes.generated.length > 0 && evalRes.snapshot.preferences.browser_push_enabled) {
      evalRes.generated.forEach(item => {
        taraNotificationService.triggerBrowserNotificationIfAllowed(
          item,
          evalRes.snapshot.preferences
        );
      });
    }
    setIsLoading(false);
  }, [isAuthenticated, missions, buildContextPayload]);

  // Load inbox & connect WebSocket for live scheduled reminders
  useEffect(() => {
    if (!isAuthenticated) return;
    refreshAndEvaluate();

    const disconnectWs = taraNotificationService.connectWebSocket(
      user.id,
      incomingNotif => {
        setSnapshot(prev => {
          if (!prev) return prev;
          const exists = prev.notifications.some(n => n.id === incomingNotif.id);
          if (exists) return prev;
          const updatedNotifs = [incomingNotif, ...prev.notifications];
          return {
            ...prev,
            unread_count: updatedNotifs.filter(n => n.status === 'unread').length,
            notifications: updatedNotifs,
          };
        });
        taraNotificationService.triggerBrowserNotificationIfAllowed(
          incomingNotif,
          prefs
        );
        addToast('info', 'Scheduled Reminder Delivered', incomingNotif.title);
      }
    );

    return () => disconnectWs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, isAuthenticated]);

  const handleAction = async (
    notif: ProactiveNotificationItem,
    action: 'YES' | 'NO' | 'SKIP' | 'LATER',
    snoozeMinutes: number = 60,
    laterLabel?: string
  ) => {
    setOpenLaterId(null);
    const res = await taraNotificationService.respond({
      userId: user.id,
      notificationId: notif.id,
      action,
      snoozeMinutes,
      laterLabel,
      context: buildContextPayload(),
    });

    if (!res.ok || !res.snapshot) {
      addToast('warning', 'Action Could Not Sync', 'Ensure the Python scheduler backend is running.');
      return;
    }

    setSnapshot(res.snapshot);

    if (action === 'YES') {
      // Apply real frontend NaariContext state update / navigation from backend confirmation
      const toolExec = res.toolExecution?.tool_result;
      if (toolExec?.client_mutation) {
        const mut = toolExec.client_mutation;
        if (mut.type === 'add_water') {
          const added = Number(mut.payload?.liters_to_add || 0.25);
          const nextWater = Number(((todayLog.waterIntakeLiters || 0) + added).toFixed(2));
          logToday({ waterIntakeLiters: nextWater });
          if (nextWater >= (user.lifestyle.waterGoalLiters || 2.5)) {
            completeMission('mis_01');
          }
          addToast('success', 'Hydration Logged', `+${added}L added (${nextWater}L today).`);
        } else if (mut.type === 'log_today') {
          const sym = mut.payload?.symptom;
          const existing = todayLog.symptoms || [];
          logToday({
            ...(mut.payload?.mood ? { mood: mut.payload.mood } : {}),
            symptoms: sym && !existing.includes(sym) ? [...existing, sym] : existing,
          });
          addToast('success', 'Check-In Recorded', 'Saved into your daily wellness log.');
        } else if (mut.type === 'navigate' && mut.payload?.page) {
          setActiveWomensPage(mut.payload.page as WomensPageId);
          addToast('info', 'Opened Section', `Navigated to ${mut.payload.page.replace('-', ' ')}`);
        }
      } else if (notif.target_page) {
        setActiveWomensPage(notif.target_page as WomensPageId);
        addToast('info', 'Opened Section', `Opened ${notif.target_page.replace('-', ' ')}`);
      }
    } else if (action === 'NO' || action === 'SKIP') {
      addToast(
        'info',
        'Skipped for Today',
        `Recorded your choice. TARA will not repeat "${notif.title}" today.`
      );
    } else if (action === 'LATER') {
      addToast(
        'success',
        'Scheduled for Later',
        laterLabel
          ? `Scheduled "${notif.title}" for ${laterLabel}.`
          : `Scheduled "${notif.title}" in ${snoozeMinutes} minute(s).`
      );
    }
  };

  const handleSavePrefs = async (nextPrefs: NotificationPreferences) => {
    setPrefs(nextPrefs);
    const saved = await taraNotificationService.savePreferences(nextPrefs);
    setPrefs(saved);
    addToast(
      'success',
      'Notification Preferences Updated',
      nextPrefs.pause_all
        ? 'All proactive reminders paused.'
        : 'Saved to your user preferences.'
    );
  };

  const handleRequestBrowserPermission = async () => {
    if (typeof Notification === 'undefined') {
      addToast('warning', 'Unsupported Browser', 'Web Notifications are unavailable in this browser.');
      return;
    }
    const perm = await Notification.requestPermission();
    setBrowserPerm(perm);
    if (perm === 'granted') {
      await handleSavePrefs({ ...prefs, browser_push_enabled: true });
    } else {
      await handleSavePrefs({ ...prefs, browser_push_enabled: false });
    }
  };

  const handleRunDueNow = async () => {
    const res = await taraNotificationService.runDueScheduler(user.id);
    const fresh = await taraNotificationService.getInbox(user.id, user.email);
    setSnapshot(fresh);
    if (res && res.dispatched_count > 0) {
      addToast('success', 'Scheduler Dispatched', `${res.dispatched_count} due reminder(s) delivered.`);
    } else {
      addToast('info', 'Scheduler Checked', 'No due reminders ready right now.');
    }
  };

  const notifications = snapshot?.notifications || [];
  const unreadNotifications = notifications.filter(n => n.status === 'unread');
  const scheduledReminders = snapshot?.scheduled_reminders || [];
  const unreadCount = snapshot?.unread_count || 0;

  return (
    <Card3DTilt className="rounded-3xl glass-card p-5 sm:p-6 bg-gradient-to-br from-[#FAF8FE]/95 via-white/95 to-[#FDF4F7]/95 backdrop-blur-2xl border border-naari-lavender-200/80 shadow-[0_14px_40px_rgba(158,113,235,0.1)] space-y-5">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-naari-lavender-100">
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <TaraAvatar size="sm" state={unreadCount > 0 ? 'idle' : 'task_completed'} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-naari-pink-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-white animate-pulse">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif font-black text-base sm:text-lg text-slate-900">
                TARA Notification Centre
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  prefs.pause_all || !prefs.opt_in
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : unreadCount > 0
                    ? 'bg-pink-100 text-pink-800 border-pink-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {prefs.pause_all
                  ? 'Paused'
                  : !prefs.opt_in
                  ? 'Opt-Out Active'
                  : unreadCount > 0
                  ? `${unreadCount} Unread`
                  : 'All Caught Up'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Opt-in, lock-screen private wellness nudges • Storage:{' '}
              <span className="font-semibold text-naari-lavender-700">
                {snapshot?.persisted_to === 'supabase'
                  ? 'Supabase PostgreSQL'
                  : snapshot?.persisted_to === 'local_backend_store'
                  ? 'Python Scheduler Store'
                  : 'Browser Local Store'}
              </span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs + Quick Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-1 rounded-2xl bg-naari-lavender-50 border border-naari-lavender-200/70 text-[11px] font-bold">
            {(
              [
                { id: 'inbox', label: `Inbox (${unreadCount})`, icon: Inbox },
                { id: 'scheduled', label: `Scheduled (${scheduledReminders.filter(s => s.status === 'scheduled').length})`, icon: CalendarClock },
                { id: 'history', label: 'History', icon: History },
                { id: 'preferences', label: 'Preferences', icon: Sliders },
              ] as const
            ).map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'bg-white text-naari-lavender-800 shadow-soft-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleSavePrefs({ ...prefs, pause_all: !prefs.pause_all })}
            className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition ${
              prefs.pause_all
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                : 'bg-white border-naari-lavender-200 text-slate-700 hover:bg-naari-lavender-50'
            }`}
            title={prefs.pause_all ? 'Resume proactive reminders' : 'Pause all reminders'}
          >
            {prefs.pause_all ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{prefs.pause_all ? 'Resume' : 'Pause All'}</span>
          </button>

          <button
            type="button"
            onClick={refreshAndEvaluate}
            disabled={isLoading}
            className="p-2 rounded-xl bg-white border border-naari-lavender-200 text-naari-lavender-700 hover:bg-naari-lavender-50 transition"
            title="Check for new context-aware reminders"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* TAB 1: INBOX (Unread Notification Cards with YES / NO / LATER) */}
      {activeTab === 'inbox' && (
        <div className="space-y-3">
          {snapshot?.skipped_reason && unreadNotifications.length === 0 && (
            <div className="p-3 rounded-2xl bg-naari-lavender-50/70 border border-naari-lavender-200 text-xs text-naari-lavender-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-naari-lavender-600 shrink-0" />
              <span>
                Status: <strong>{snapshot.skipped_reason.replace(/_/g, ' ')}</strong> — TARA respects your preferences and quiet schedule.
              </span>
            </div>
          )}

          {unreadNotifications.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white/80 border border-naari-lavender-100 text-center space-y-2">
              <Sparkles className="w-6 h-6 text-naari-lavender-500 mx-auto" />
              <h4 className="font-serif font-bold text-sm text-slate-800">
                Your notification inbox is peaceful
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No pending suggestions right now. TARA only sends respectful, non-repetitive reminders inside your enabled categories and active hours.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {unreadNotifications.map(notif => {
                const catMeta = NOTIFICATION_CATEGORY_META[notif.category];
                return (
                  <div
                    key={notif.id}
                    className="p-4 rounded-2xl bg-gradient-to-br from-white via-[#FAF8FE] to-[#FDF4F7] border border-naari-pink-200/80 shadow-soft-sm hover:shadow-soft transition-all flex flex-col justify-between gap-3 relative"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <TaraAvatar size="sm" />
                          <div>
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                                catMeta?.badgeTone || 'bg-purple-100 text-purple-800 border-purple-200'
                              }`}
                            >
                              {catMeta?.label || notif.category}
                            </span>
                            <h4 className="font-serif font-bold text-xs text-slate-900 mt-1">
                              {notif.title}
                            </h4>
                          </div>
                        </div>
                        <span className="w-2.5 h-2.5 rounded-full bg-naari-pink-500 shrink-0 mt-1" title="Unread" />
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {notif.message}
                      </p>
                    </div>

                    {/* Actionable Buttons: YES / NO (SKIP) / LATER */}
                    <div className="space-y-2 pt-2 border-t border-naari-lavender-100">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAction(notif, 'YES')}
                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white text-[11px] font-bold shadow-soft-sm hover:opacity-95 transition flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>YES</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAction(notif, 'SKIP')}
                          className="py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[11px] font-bold transition flex items-center justify-center gap-1"
                        >
                          <X className="w-3.5 h-3.5 text-slate-500" />
                          <span>NO / SKIP</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenLaterId(openLaterId === notif.id ? null : notif.id)
                          }
                          className="py-1.5 px-2.5 rounded-xl bg-naari-lavender-50 border border-naari-lavender-200 text-naari-lavender-800 hover:bg-naari-lavender-100 text-[11px] font-bold transition flex items-center justify-center gap-1"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>LATER</span>
                        </button>
                      </div>

                      {/* Snooze Schedule Options when LATER clicked */}
                      {openLaterId === notif.id && (
                        <div className="p-2 rounded-xl bg-naari-lavender-50/90 border border-naari-lavender-200 flex flex-wrap gap-1.5 animate-in fade-in">
                          {[
                            { label: 'In 15 min', mins: 15 },
                            { label: 'In 1 hour', mins: 60 },
                            { label: 'In 3 hours', mins: 180 },
                            { label: 'Tomorrow', mins: 1440 },
                          ].map(opt => (
                            <button
                              key={opt.mins}
                              type="button"
                              onClick={() =>
                                handleAction(notif, 'LATER', opt.mins, opt.label)
                              }
                              className="px-2 py-1 rounded-lg bg-white border border-naari-lavender-200 text-[10px] font-bold text-naari-lavender-900 hover:bg-naari-lavender-600 hover:text-white transition"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SCHEDULED & LATER REMINDERS */}
      {activeTab === 'scheduled' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <p className="text-slate-600">
              Reminders scheduled via <strong>LATER</strong> or TARA tools are checked periodically by the backend scheduler.
            </p>
            <button
              type="button"
              onClick={handleRunDueNow}
              className="px-3 py-1.5 rounded-xl bg-naari-lavender-600 text-white text-[11px] font-bold hover:bg-naari-lavender-700 transition shadow-soft-sm shrink-0"
            >
              Run Due Check Now
            </button>
          </div>

          {scheduledReminders.length === 0 ? (
            <div className="p-5 rounded-2xl bg-white/80 border border-naari-lavender-100 text-center text-xs text-slate-500">
              No scheduled reminders queued yet. Click <strong>LATER</strong> on any notification card to schedule one.
            </div>
          ) : (
            <div className="space-y-2">
              {scheduledReminders.map(sched => (
                <div
                  key={sched.id}
                  className="p-3.5 rounded-2xl bg-white border border-naari-lavender-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{sched.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          sched.status === 'dispatched'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {sched.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Due: {new Date(sched.due_at).toLocaleString()}
                      {sched.delivery_detail ? ` • ${sched.delivery_detail}` : ''}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-naari-lavender-700">
                    {sched.delivery_confirmed ? 'Delivery Confirmed' : 'Queued'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NOTIFICATION HISTORY & DELIVERY AUDIT */}
      {activeTab === 'history' && (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {notifications.length === 0 ? (
            <div className="p-5 rounded-2xl bg-white/80 border border-naari-lavender-100 text-center text-xs text-slate-500">
              No notification interactions logged yet.
            </div>
          ) : (
            notifications.map(item => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-white border border-naari-lavender-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[9px] font-bold uppercase">
                      {item.user_action || item.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {item.action_date} • Channels:{' '}
                    {item.delivered_channels?.join(', ') || 'in_app_inbox'}
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {item.external_push_confirmed ? 'External Push Confirmed' : 'In-App Delivered'}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: PREFERENCES, QUIET HOURS, FREQUENCY & DELIVERY CHANNELS */}
      {activeTab === 'preferences' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          {/* Left: Global Controls, Quiet Hours & Delivery Channels */}
          <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-naari-lavender-100 space-y-3">
            <h4 className="font-serif font-bold text-sm text-slate-900">
              Privacy, Quiet Hours & Delivery
            </h4>

            <label className="flex items-center justify-between p-2.5 rounded-xl bg-naari-lavender-50/60 border border-naari-lavender-100 cursor-pointer">
              <span className="font-semibold text-slate-800">Enable Proactive Reminders (Opt-In)</span>
              <input
                type="checkbox"
                checked={prefs.opt_in}
                onChange={e => handleSavePrefs({ ...prefs, opt_in: e.target.checked })}
                className="accent-naari-lavender-600 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/50 border border-rose-100 cursor-pointer">
              <div>
                <span className="font-semibold text-slate-800 block">Lock-Screen Privacy Guard</span>
                <span className="text-[10px] text-slate-500">Hides sensitive cycle/health terms on OS lock screens</span>
              </div>
              <input
                type="checkbox"
                checked={prefs.lock_screen_privacy}
                onChange={e =>
                  handleSavePrefs({ ...prefs, lock_screen_privacy: e.target.checked })
                }
                className="accent-rose-500 w-4 h-4"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Quiet Hours Start
                </label>
                <input
                  type="time"
                  value={prefs.quiet_hours_start}
                  onChange={e =>
                    handleSavePrefs({ ...prefs, quiet_hours_start: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Quiet Hours End
                </label>
                <input
                  type="time"
                  value={prefs.quiet_hours_end}
                  onChange={e =>
                    handleSavePrefs({ ...prefs, quiet_hours_end: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Daily Reminder Cap: {prefs.max_per_day} / day
              </label>
              <input
                type="range"
                min={1}
                max={6}
                value={prefs.max_per_day}
                onChange={e =>
                  handleSavePrefs({ ...prefs, max_per_day: Number(e.target.value) })
                }
                className="w-full accent-naari-lavender-600"
              />
            </div>

            {/* Real Delivery Transport Controls */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-naari-lavender-600" />
                  Browser Push ({browserPerm})
                </span>
                <button
                  type="button"
                  onClick={handleRequestBrowserPermission}
                  className="px-2.5 py-1 rounded-lg bg-naari-lavender-100 text-naari-lavender-800 font-bold text-[10px] hover:bg-naari-lavender-200 transition"
                >
                  {browserPerm === 'granted' ? 'Enabled' : 'Enable Browser Push'}
                </button>
              </div>

              <label className="flex items-center justify-between text-[11px] text-slate-600 cursor-pointer">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-naari-pink-500" />
                  Email SMTP Delivery (
                  {snapshot?.delivery_capabilities.email_smtp_configured
                    ? 'Configured'
                    : 'Needs SMTP in backend/.env'}
                  )
                </span>
                <input
                  type="checkbox"
                  checked={prefs.email_delivery_enabled}
                  onChange={e =>
                    handleSavePrefs({
                      ...prefs,
                      email_delivery_enabled: e.target.checked,
                      email_address: user.email,
                    })
                  }
                  className="accent-naari-lavender-600"
                />
              </label>
            </div>
          </div>

          {/* Right: 7 Category Opt-In Toggles */}
          <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-naari-lavender-100 space-y-2.5">
            <h4 className="font-serif font-bold text-sm text-slate-900">
              Reminder Categories (User-Controlled)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(Object.keys(NOTIFICATION_CATEGORY_META) as ProactiveNotificationCategory[]).map(
                catKey => {
                  const meta = NOTIFICATION_CATEGORY_META[catKey];
                  const enabled = prefs.enabled_categories[catKey] ?? true;
                  return (
                    <label
                      key={catKey}
                      className={`p-2.5 rounded-xl border cursor-pointer flex items-start justify-between gap-2 transition ${
                        enabled
                          ? 'bg-naari-lavender-50/50 border-naari-lavender-200'
                          : 'bg-slate-50 border-slate-200 opacity-70'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-[11px] text-slate-900 block">
                          {meta.label}
                        </span>
                        <span className="text-[10px] text-slate-500">{meta.description}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={e =>
                          handleSavePrefs({
                            ...prefs,
                            enabled_categories: {
                              ...prefs.enabled_categories,
                              [catKey]: e.target.checked,
                            },
                          })
                        }
                        className="accent-naari-lavender-600 mt-0.5"
                      />
                    </label>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}
    </Card3DTilt>
  );
};
