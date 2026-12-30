from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
from typing import Any, Dict, List, Optional
import uuid
from fastapi import WebSocket

from .delivery import NotificationDeliveryService
from .schemas import (
    EvaluateProactiveRequest,
    HealthContextPayload,
    NotificationCategory,
    NotificationPreferencesPayload,
    ProactiveNotificationItem,
    RespondNotificationRequest,
    ScheduleReminderRequest,
    ScheduledReminderItem,
)
from .supabase_repo import SupabaseRepository
from .tools import ApprovedToolRegistry

ALL_CATEGORIES: List[NotificationCategory] = [
    "daily_checkin",
    "period_symptom",
    "fitness",
    "nutrition_hydration",
    "health_reports",
    "weekly_wellness",
    "upcoming_cycle",
]


def is_within_quiet_hours(now_hhmm: str, start_hhmm: str, end_hhmm: str) -> bool:
    """Checks whether HH:MM falls inside quiet window (handles overnight spans like 22:00–07:30)."""
    try:
        nh, nm = [int(x) for x in now_hhmm.split(":")]
        sh, sm = [int(x) for x in start_hhmm.split(":")]
        eh, em = [int(x) for x in end_hhmm.split(":")]
    except (ValueError, AttributeError):
        return False

    now_m = nh * 60 + nm
    start_m = sh * 60 + sm
    end_m = eh * 60 + em

    if start_m == end_m:
        return False
    if start_m < end_m:
        return start_m <= now_m < end_m
    return now_m >= start_m or now_m < end_m


class ConnectionManager:
    """Tracks live WebSocket connections per authenticated user_id for real-time reminder push."""

    def __init__(self) -> None:
        self._connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, user_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections.setdefault(user_id, []).append(websocket)

    def disconnect(self, user_id: str, websocket: WebSocket) -> None:
        conns = self._connections.get(user_id, [])
        if websocket in conns:
            conns.remove(websocket)
        if not conns and user_id in self._connections:
            del self._connections[user_id]

    def is_user_connected(self, user_id: str) -> bool:
        return len(self._connections.get(user_id, [])) > 0

    async def push_to_user(self, user_id: str, payload: Dict[str, Any]) -> bool:
        conns = list(self._connections.get(user_id, []))
        if not conns:
            return False
        delivered_any = False
        for ws in conns:
            try:
                await ws.send_json(payload)
                delivered_any = True
            except Exception:
                self.disconnect(user_id, ws)
        return delivered_any


class ProactiveReminderService:
    """
    User-controlled proactive reminder engine, scheduler, preference manager,
    and Supabase + local persistent repository.
    """

    def __init__(
        self,
        repo: SupabaseRepository,
        delivery: NotificationDeliveryService,
        tool_registry: ApprovedToolRegistry,
        ws_manager: ConnectionManager,
        store_path: Optional[Path] = None,
    ) -> None:
        self.repo = repo
        self.delivery = delivery
        self.tool_registry = tool_registry
        self.ws_manager = ws_manager
        self.store_path = (
            store_path
            or Path(__file__).resolve().parent.parent / "data" / "notifications_store.json"
        )
        self.store_path.parent.mkdir(parents=True, exist_ok=True)
        self._state = self._load_store()
        self.last_scheduler_run_at: Optional[str] = None

    def _load_store(self) -> Dict[str, Any]:
        if self.store_path.exists():
            try:
                raw = json.loads(self.store_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    raw.setdefault("preferences", {})
                    raw.setdefault("history", [])
                    raw.setdefault("scheduled", [])
                    return raw
            except (OSError, json.JSONDecodeError):
                pass
        return {"preferences": {}, "history": [], "scheduled": []}

    def _save_store(self) -> None:
        try:
            self.store_path.write_text(
                json.dumps(self._state, indent=2), encoding="utf-8"
            )
        except OSError:
            pass

    @property
    def persistence_target(self) -> str:
        return "supabase" if self.repo.is_configured else "local_backend_store"

    # ------------------------------------------------------------------
    # PREFERENCES
    # ------------------------------------------------------------------
    def get_preferences(self, user_id: str) -> NotificationPreferencesPayload:
        if self.repo.is_configured:
            ok, rows, _ = self.repo.fetch_rows(
                "tara_notification_preferences", {"user_id": user_id}, limit=1
            )
            if ok and rows:
                return NotificationPreferencesPayload(**rows[0])

        saved = self._state["preferences"].get(user_id)
        if saved:
            return NotificationPreferencesPayload(**saved)

        default_prefs = NotificationPreferencesPayload(user_id=user_id)
        self._state["preferences"][user_id] = default_prefs.model_dump()
        self._save_store()
        return default_prefs

    def save_preferences(
        self, prefs: NotificationPreferencesPayload
    ) -> Dict[str, Any]:
        payload = prefs.model_dump()
        payload["updated_at"] = datetime.now(timezone.utc).isoformat()
        self._state["preferences"][prefs.user_id] = prefs.model_dump()
        self._save_store()

        persisted_supabase, supa_detail = self.repo.upsert_row(
            "tara_notification_preferences", payload, on_conflict="user_id"
        )
        return {
            "preferences": prefs.model_dump(),
            "persisted_to": "supabase" if persisted_supabase else "local_backend_store",
            "supabase_detail": supa_detail,
        }

    # ------------------------------------------------------------------
    # INBOX & HISTORY QUERIES (Strictly scoped by user_id)
    # ------------------------------------------------------------------
    def get_inbox_snapshot(self, user_id: str) -> Dict[str, Any]:
        prefs = self.get_preferences(user_id)

        history_rows = [
            h for h in self._state["history"] if h.get("user_id") == user_id
        ]
        scheduled_rows = [
            s for s in self._state["scheduled"] if s.get("user_id") == user_id
        ]

        # Prefer Supabase rows when configured and available
        if self.repo.is_configured:
            ok_h, supa_h, _ = self.repo.fetch_rows(
                "tara_notification_history", {"user_id": user_id}, limit=50
            )
            if ok_h and isinstance(supa_h, list) and supa_h:
                history_rows = supa_h
            ok_s, supa_s, _ = self.repo.fetch_rows(
                "tara_scheduled_reminders", {"user_id": user_id}, limit=50
            )
            if ok_s and isinstance(supa_s, list) and supa_s:
                scheduled_rows = supa_s

        history_sorted = sorted(
            history_rows, key=lambda x: x.get("created_at", ""), reverse=True
        )
        scheduled_sorted = sorted(
            scheduled_rows, key=lambda x: x.get("due_at", "")
        )
        unread_count = sum(
            1 for h in history_sorted if h.get("status") == "unread"
        )

        return {
            "user_id": user_id,
            "unread_count": unread_count,
            "notifications": history_sorted,
            "scheduled_reminders": scheduled_sorted,
            "preferences": prefs.model_dump(),
            "persisted_to": self.persistence_target,
            "delivery_capabilities": self.delivery.get_channel_capabilities(),
            "last_scheduler_run_at": self.last_scheduler_run_at,
        }

    # ------------------------------------------------------------------
    # PROACTIVE GENERATION (Grounded in Health Info + User Controls)
    # ------------------------------------------------------------------
    def evaluate_and_generate(
        self, req: EvaluateProactiveRequest
    ) -> Dict[str, Any]:
        ctx = req.context
        if not ctx.is_authenticated or not ctx.user_id.strip():
            return {
                "generated": [],
                "skipped_reason": "unauthenticated",
                "notifications": [],
            }

        prefs = self.get_preferences(ctx.user_id)
        if not prefs.opt_in:
            return {
                "generated": [],
                "skipped_reason": "opt_in_disabled",
                "notifications": self.get_inbox_snapshot(ctx.user_id)["notifications"],
            }
        if prefs.pause_all:
            return {
                "generated": [],
                "skipped_reason": "paused_all",
                "notifications": self.get_inbox_snapshot(ctx.user_id)["notifications"],
            }

        now_utc = datetime.now(timezone.utc)
        today_date = req.today_date or now_utc.strftime("%Y-%m-%d")
        local_hhmm = req.local_time_hhmm or datetime.now().strftime("%H:%M")

        if is_within_quiet_hours(
            local_hhmm, prefs.quiet_hours_start, prefs.quiet_hours_end
        ):
            return {
                "generated": [],
                "skipped_reason": f"quiet_hours_active ({prefs.quiet_hours_start}–{prefs.quiet_hours_end})",
                "notifications": self.get_inbox_snapshot(ctx.user_id)["notifications"],
            }

        user_history_today = [
            h
            for h in self._state["history"]
            if h.get("user_id") == ctx.user_id and h.get("action_date") == today_date
        ]
        if len(user_history_today) >= prefs.max_per_day:
            return {
                "generated": [],
                "skipped_reason": f"daily_frequency_limit_reached ({prefs.max_per_day}/day)",
                "notifications": self.get_inbox_snapshot(ctx.user_id)["notifications"],
            }

        # Never repeat any category already interacted with, skipped, snoozed, or sent today
        categories_sent_or_skipped_today = {
            h.get("category") for h in user_history_today
        }

        candidates = self._build_grounded_candidates(ctx, req)
        remaining_quota = prefs.max_per_day - len(user_history_today)
        created_items: List[ProactiveNotificationItem] = []

        for cand in candidates:
            if remaining_quota <= 0:
                break
            cat = cand["category"]
            if not prefs.enabled_categories.get(cat, True):
                continue
            if cat in categories_sent_or_skipped_today:
                continue

            item = self._create_and_deliver_notification(
                user_id=ctx.user_id,
                prefs=prefs,
                category=cat,
                title=cand["title"],
                message=cand["message"],
                action_date=today_date,
                target_page=cand.get("target_page"),
                action_tool=cand.get("action_tool"),
                action_args=cand.get("action_args", {}),
            )
            created_items.append(item)
            categories_sent_or_skipped_today.add(cat)
            remaining_quota -= 1

        snapshot = self.get_inbox_snapshot(ctx.user_id)
        return {
            "generated": [c.model_dump() for c in created_items],
            "skipped_reason": None if created_items else "no_new_eligible_reminders_today",
            **snapshot,
        }

    def _build_grounded_candidates(
        self, ctx: HealthContextPayload, req: EvaluateProactiveRequest
    ) -> List[Dict[str, Any]]:
        """
        Builds gentle, non-alarming, non-diagnostic reminders strictly from
        available health-tracking data (never inventing reports or cycle values).
        """
        candidates: List[Dict[str, Any]] = []
        first_name = ctx.user_name.split()[0] if ctx.user_name else "Friend"

        # 1. Estimated upcoming cycle reminder (only when real period estimate is 1–5 days away)
        if 1 <= ctx.days_until_next_period <= 5:
            candidates.append(
                {
                    "category": "upcoming_cycle",
                    "title": "Upcoming Cycle Preparation",
                    "message": (
                        f"Hi {first_name}, your estimated next cycle may start in about "
                        f"{ctx.days_until_next_period} day(s). Would you like to review your calendar or essentials?"
                    ),
                    "target_page": "cycle",
                }
            )

        # 2. Nutrition & Hydration reminder (only if current water < goal)
        water_now = ctx.water_intake_liters or 0.0
        water_goal = ctx.water_goal_liters or 2.7
        if water_now < water_goal:
            candidates.append(
                {
                    "category": "nutrition_hydration",
                    "title": "Gentle Hydration & Nourishment Check",
                    "message": (
                        f"You're at {water_now}L of your {water_goal}L hydration target today. "
                        "Tap Yes to log a +0.25L glass of water or explore nourishing meals."
                    ),
                    "target_page": "nutrition",
                    "action_tool": "log_water_intake",
                    "action_args": {"liters_to_add": 0.25},
                }
            )

        # 3. Daily Health Check-in
        candidates.append(
            {
                "category": "daily_checkin",
                "title": "Daily Gentle Check-In",
                "message": (
                    f"Happy Day {ctx.cycle_day} ({ctx.cycle_phase} phase), {first_name}. "
                    "Would you like a quick 10-second energy & mood check-in?"
                ),
                "target_page": "cycle",
                "action_tool": "log_daily_symptom",
                "action_args": {"symptom": "Daily Mindful Check-In", "mood": "serene"},
            }
        )

        # 4. Period & Symptom Tracking
        candidates.append(
            {
                "category": "period_symptom",
                "title": "Cycle & Comfort Log",
                "message": (
                    "Taking a moment to note cramps, flow, or comfort keeps your cycle insights personal. "
                    "Open your calendar?"
                ),
                "target_page": "cycle",
            }
        )

        # 5. Fitness Activity (cycle-phase aware, zero guilt)
        phase_move = {
            "Menstrual": "gentle restorative stretching or a slow walk",
            "Follicular": "light strength or energizing movement",
            "Ovulatory": "uplifting cardio or strength flow",
            "Luteal": "calming Pilates or mobility work",
        }.get(ctx.cycle_phase, "cycle-synced movement")
        candidates.append(
            {
                "category": "fitness",
                "title": "Cycle-Synced Movement Idea",
                "message": (
                    f"Your {ctx.cycle_phase} phase pairs nicely with {phase_move}. "
                    "Want to open your fitness plan?"
                ),
                "target_page": "fitness",
            }
        )

        # 6. Available Health Report Summary (ONLY when real lab report exists!)
        if ctx.lab_reports:
            latest = sorted(ctx.lab_reports, key=lambda r: r.date, reverse=True)[0]
            candidates.append(
                {
                    "category": "health_reports",
                    "title": "Health Report Ready to Review",
                    "message": (
                        f"Your report '{latest.test_name}' ({latest.date}) is available in your records. "
                        "Would you like to open your report summary?"
                    ),
                    "target_page": "lab-reports",
                }
            )

        # 7. Weekly Personal Wellness Summary
        candidates.append(
            {
                "category": "weekly_wellness",
                "title": "Weekly Wellness Reflection",
                "message": (
                    f"You've completed {req.completed_missions_count} of {req.total_missions_count} wellness habits today "
                    f"across {len(ctx.period_records)} tracked cycles. View your personal insights?"
                ),
                "target_page": "ai-insights",
            }
        )

        return candidates

    def _create_and_deliver_notification(
        self,
        *,
        user_id: str,
        prefs: NotificationPreferencesPayload,
        category: NotificationCategory,
        title: str,
        message: str,
        action_date: str,
        target_page: Optional[str] = None,
        action_tool: Optional[str] = None,
        action_args: Optional[Dict[str, Any]] = None,
        reminder_id: Optional[str] = None,
    ) -> ProactiveNotificationItem:
        ws_connected = self.ws_manager.is_user_connected(user_id)
        receipt = self.delivery.dispatch(
            user_id=user_id,
            title=title,
            message=message,
            lock_screen_privacy=prefs.lock_screen_privacy,
            email_enabled=prefs.email_delivery_enabled,
            email_address=prefs.email_address or "",
            ws_connected=ws_connected,
        )

        item = ProactiveNotificationItem(
            id=f"notif_{uuid.uuid4().hex[:10]}",
            user_id=user_id,
            reminder_id=reminder_id,
            category=category,
            title=title,
            message=message,
            lock_screen_preview=receipt["lock_screen_preview"],
            status="unread",
            user_action=None,
            action_date=action_date,
            target_page=target_page,
            action_tool=action_tool,
            action_args=action_args or {},
            delivered_channels=receipt["delivered_channels"],
            unconfirmed_channels=receipt["unconfirmed_channels"],
            delivery_confirmed=receipt["delivery_confirmed"],
            external_push_confirmed=receipt["external_push_confirmed"],
            created_at=datetime.now(timezone.utc).isoformat(),
        )

        self._state["history"].append(item.model_dump())
        self._save_store()
        self.repo.insert_row("tara_notification_history", item.model_dump())
        return item

    # ------------------------------------------------------------------
    # YES / NO / SKIP / LATER RESPONSE HANDLER
    # ------------------------------------------------------------------
    def respond_to_notification(
        self, req: RespondNotificationRequest
    ) -> Dict[str, Any]:
        target_item = next(
            (
                h
                for h in self._state["history"]
                if h.get("id") == req.notification_id and h.get("user_id") == req.user_id
            ),
            None,
        )
        if not target_item:
            return {
                "ok": False,
                "error": "Notification not found for this authenticated user.",
            }

        now_iso = datetime.now(timezone.utc).isoformat()
        tool_execution = None
        scheduled_item = None

        if req.action == "YES":
            target_item["status"] = "accepted"
            target_item["user_action"] = "YES"
            target_item["responded_at"] = now_iso

            if target_item.get("action_tool") and req.context:
                tool_record, cards = self.tool_registry.execute(
                    target_item["action_tool"],
                    target_item.get("action_args") or {},
                    req.context,
                    confirmed=True,
                )
                tool_execution = {
                    "tool_result": tool_record.model_dump(),
                    "cards": [c.model_dump() for c in cards],
                }
            elif target_item.get("target_page"):
                tool_execution = {
                    "tool_result": {
                        "tool_name": "navigate_to_section",
                        "status": "executed",
                        "action_stage": "navigated",
                        "client_mutation": {
                            "type": "navigate",
                            "payload": {"page": target_item["target_page"]},
                        },
                        "message": f"Opened {target_item['target_page'].replace('-', ' ').title()} section.",
                    },
                    "cards": [],
                }

        elif req.action in ("NO", "SKIP"):
            target_item["status"] = "skipped"
            target_item["user_action"] = req.action
            target_item["responded_at"] = now_iso

        elif req.action == "LATER":
            target_item["status"] = "snoozed"
            target_item["user_action"] = "LATER"
            target_item["responded_at"] = now_iso

            due_dt = datetime.now(timezone.utc) + timedelta(minutes=req.snooze_minutes)
            sched_res = self.schedule_reminder(
                ScheduleReminderRequest(
                    user_id=req.user_id,
                    category=target_item["category"],
                    title=target_item["title"],
                    message=target_item["message"],
                    target_page=target_item.get("target_page"),
                    action_tool=target_item.get("action_tool"),
                    action_args=target_item.get("action_args") or {},
                    due_at_iso=due_dt.isoformat(),
                )
            )
            scheduled_item = sched_res["scheduled_reminder"]

        self._save_store()
        if self.repo.is_configured:
            self.repo.update_rows(
                "tara_notification_history",
                {"id": req.notification_id, "user_id": req.user_id},
                {
                    "status": target_item["status"],
                    "user_action": target_item["user_action"],
                    "responded_at": now_iso,
                },
            )

        return {
            "ok": True,
            "notification": target_item,
            "tool_execution": tool_execution,
            "scheduled_reminder": scheduled_item,
            **self.get_inbox_snapshot(req.user_id),
        }

    # ------------------------------------------------------------------
    # SCHEDULE REMINDER & BACKGROUND DUE RUNNER
    # ------------------------------------------------------------------
    def schedule_reminder(self, req: ScheduleReminderRequest) -> Dict[str, Any]:
        if req.due_at_iso:
            due_iso = req.due_at_iso
        else:
            delay = req.delay_minutes if req.delay_minutes is not None else 60
            due_iso = (
                datetime.now(timezone.utc) + timedelta(minutes=delay)
            ).isoformat()

        sched = ScheduledReminderItem(
            id=f"sched_{uuid.uuid4().hex[:10]}",
            user_id=req.user_id,
            category=req.category,
            title=req.title,
            message=req.message,
            target_page=req.target_page,
            action_tool=req.action_tool,
            action_args=req.action_args,
            due_at=due_iso,
            status="scheduled",
            delivery_channels=[],
            delivery_confirmed=False,
            created_at=datetime.now(timezone.utc).isoformat(),
        )
        self._state["scheduled"].append(sched.model_dump())
        self._save_store()
        persisted_supa, detail = self.repo.insert_row(
            "tara_scheduled_reminders", sched.model_dump()
        )
        return {
            "scheduled_reminder": sched.model_dump(),
            "persisted_to": "supabase" if persisted_supa else "local_backend_store",
            "supabase_detail": detail,
        }

    async def process_due_reminders(self, user_id_filter: Optional[str] = None) -> Dict[str, Any]:
        """
        Scheduled backend job runner: finds `scheduled` reminders whose `due_at <= now_utc`,
        honors pause_all and quiet hours, dispatches through NotificationDeliveryService,
        adds to notification inbox/history, and broadcasts via WebSocket if client is connected.
        """
        now_utc = datetime.now(timezone.utc)
        self.last_scheduler_run_at = now_utc.isoformat()
        now_hhmm = datetime.now().strftime("%H:%M")
        today_date = now_utc.strftime("%Y-%m-%d")

        dispatched: List[Dict[str, Any]] = []
        deferred: List[str] = []

        for sched in self._state["scheduled"]:
            if sched.get("status") != "scheduled":
                continue
            uid = sched.get("user_id")
            if user_id_filter and uid != user_id_filter:
                continue

            try:
                due_dt = datetime.fromisoformat(sched["due_at"].replace("Z", "+00:00"))
                if due_dt.tzinfo is None:
                    due_dt = due_dt.replace(tzinfo=timezone.utc)
            except (KeyError, ValueError):
                continue

            if due_dt > now_utc:
                continue

            prefs = self.get_preferences(uid)
            if prefs.pause_all or not prefs.opt_in:
                deferred.append(sched["id"])
                continue
            if is_within_quiet_hours(now_hhmm, prefs.quiet_hours_start, prefs.quiet_hours_end):
                deferred.append(sched["id"])
                continue

            notif = self._create_and_deliver_notification(
                user_id=uid,
                prefs=prefs,
                category=sched["category"],
                title=sched["title"],
                message=sched["message"],
                action_date=today_date,
                target_page=sched.get("target_page"),
                action_tool=sched.get("action_tool"),
                action_args=sched.get("action_args"),
                reminder_id=sched["id"],
            )

            await self.ws_manager.push_to_user(
                uid,
                {
                    "type": "TARA_SCHEDULED_NOTIFICATION",
                    "notification": notif.model_dump(),
                },
            )

            sched["status"] = "dispatched"
            sched["delivery_channels"] = notif.delivered_channels
            sched["delivery_confirmed"] = notif.delivery_confirmed
            sched["delivery_detail"] = (
                f"Dispatched at {now_utc.isoformat()} via {', '.join(notif.delivered_channels)}"
            )

            if self.repo.is_configured:
                self.repo.update_rows(
                    "tara_scheduled_reminders",
                    {"id": sched["id"], "user_id": uid},
                    {
                        "status": "dispatched",
                        "delivery_channels": sched["delivery_channels"],
                        "delivery_confirmed": sched["delivery_confirmed"],
                        "delivery_detail": sched["delivery_detail"],
                    },
                )

            dispatched.append(
                {"scheduled_id": sched["id"], "notification": notif.model_dump()}
            )

        if dispatched:
            self._save_store()

        return {
            "checked_at": self.last_scheduler_run_at,
            "dispatched_count": len(dispatched),
            "deferred_count": len(deferred),
            "dispatched": dispatched,
        }
