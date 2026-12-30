import asyncio
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys
import tempfile
import unittest

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import get_settings  # noqa: E402
from app.delivery import NotificationDeliveryService  # noqa: E402
from app.notifications import (  # noqa: E402
    ConnectionManager,
    ProactiveReminderService,
    is_within_quiet_hours,
)
from app.schemas import (  # noqa: E402
    EvaluateProactiveRequest,
    HealthContextPayload,
    LabReportSummary,
    NotificationPreferencesPayload,
    RespondNotificationRequest,
    ScheduleReminderRequest,
)
from app.supabase_repo import SupabaseRepository  # noqa: E402
from app.tools import ApprovedToolRegistry  # noqa: E402


def _run_coro(coro):
    """Run an async coroutine cleanly without requiring socketpair event loops when non-blocking."""
    try:
        while True:
            coro.send(None)
    except StopIteration as exc:
        return exc.value
    except RuntimeError:
        return asyncio.run(coro)


class TestProactiveNotificationSystem(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.store_file = Path(self.tmpdir.name) / "test_notifications.json"
        settings = get_settings()
        repo = SupabaseRepository(settings)
        delivery = NotificationDeliveryService(settings)
        registry = ApprovedToolRegistry(repo)
        ws_manager = ConnectionManager()
        self.service = ProactiveReminderService(
            repo=repo,
            delivery=delivery,
            tool_registry=registry,
            ws_manager=ws_manager,
            store_path=self.store_file,
        )
        self.ctx = HealthContextPayload(
            is_authenticated=True,
            user_id="usr_test_01",
            user_name="Ananya Sharma",
            cycle_day=26,
            cycle_phase="Luteal",
            days_until_next_period=2,
            water_intake_liters=1.2,
            water_goal_liters=2.5,
            consent_active=True,
            lab_reports=[
                LabReportSummary(
                    id="lab_1",
                    date="2026-11-04",
                    test_name="Comprehensive Hormone Matrix",
                    diagnostic_lab="Apollo Diagnostics",
                    category="Hormonal Panel",
                    overall_status="optimal",
                )
            ],
        )

    def tearDown(self):
        self.tmpdir.cleanup()

    def test_quiet_hours_and_pause_and_category_preferences(self):
        self.assertTrue(is_within_quiet_hours("23:15", "22:00", "07:30"))
        self.assertTrue(is_within_quiet_hours("06:45", "22:00", "07:30"))
        self.assertFalse(is_within_quiet_hours("14:00", "22:00", "07:30"))

        # During quiet hours -> blocked cleanly
        quiet_res = self.service.evaluate_and_generate(
            EvaluateProactiveRequest(
                context=self.ctx, local_time_hhmm="23:15", today_date="2026-12-01"
            )
        )
        self.assertEqual(len(quiet_res["generated"]), 0)
        self.assertIn("quiet_hours_active", quiet_res["skipped_reason"])

        # Pause all -> blocked cleanly
        prefs = self.service.get_preferences("usr_test_01")
        prefs.pause_all = True
        self.service.save_preferences(prefs)
        paused_res = self.service.evaluate_and_generate(
            EvaluateProactiveRequest(
                context=self.ctx, local_time_hhmm="14:00", today_date="2026-12-01"
            )
        )
        self.assertEqual(paused_res["skipped_reason"], "paused_all")

        # Disable upcoming_cycle category and cap at 2/day
        prefs.pause_all = False
        prefs.max_per_day = 2
        prefs.enabled_categories["upcoming_cycle"] = False
        self.service.save_preferences(prefs)

        active_res = self.service.evaluate_and_generate(
            EvaluateProactiveRequest(
                context=self.ctx, local_time_hhmm="14:00", today_date="2026-12-01"
            )
        )
        self.assertEqual(len(active_res["generated"]), 2)
        cats = [item["category"] for item in active_res["generated"]]
        self.assertNotIn("upcoming_cycle", cats)
        # Lock screen preview must NEVER leak cycle/health specifics
        for item in active_res["generated"]:
            self.assertNotIn("water", item["lock_screen_preview"].lower())
            self.assertNotIn("cycle", item["lock_screen_preview"].lower())

    def test_yes_no_skip_and_later_buttons(self):
        prefs = self.service.get_preferences("usr_test_01")
        prefs.max_per_day = 5
        self.service.save_preferences(prefs)

        res = self.service.evaluate_and_generate(
            EvaluateProactiveRequest(
                context=self.ctx, local_time_hhmm="15:00", today_date="2026-12-01"
            )
        )
        generated = res["generated"]
        self.assertGreaterEqual(len(generated), 3)

        hydration_notif = next(
            n for n in generated if n["category"] == "nutrition_hydration"
        )
        cycle_notif = next(
            n for n in generated if n["category"] == "upcoming_cycle"
        )
        fitness_notif = next(n for n in generated if n["category"] == "fitness")

        # 1. Test YES button -> executes log_water_intake (+0.25L)
        yes_res = self.service.respond_to_notification(
            RespondNotificationRequest(
                user_id="usr_test_01",
                notification_id=hydration_notif["id"],
                action="YES",
                context=self.ctx,
            )
        )
        self.assertTrue(yes_res["ok"])
        self.assertEqual(yes_res["notification"]["status"], "accepted")
        self.assertEqual(
            yes_res["tool_execution"]["tool_result"]["client_mutation"]["type"],
            "add_water",
        )

        # 2. Test NO / SKIP button -> marks skipped and prevents repeating same category today
        skip_res = self.service.respond_to_notification(
            RespondNotificationRequest(
                user_id="usr_test_01",
                notification_id=cycle_notif["id"],
                action="SKIP",
                context=self.ctx,
            )
        )
        self.assertTrue(skip_res["ok"])
        self.assertEqual(skip_res["notification"]["status"], "skipped")

        # Re-evaluating today must NOT re-generate upcoming_cycle
        re_eval = self.service.evaluate_and_generate(
            EvaluateProactiveRequest(
                context=self.ctx, local_time_hhmm="16:00", today_date="2026-12-01"
            )
        )
        re_cats = [g["category"] for g in re_eval["generated"]]
        self.assertNotIn("upcoming_cycle", re_cats)

        # 3. Test LATER button -> creates scheduled reminder and runner dispatches when due
        later_res = self.service.respond_to_notification(
            RespondNotificationRequest(
                user_id="usr_test_01",
                notification_id=fitness_notif["id"],
                action="LATER",
                snooze_minutes=30,
                context=self.ctx,
            )
        )
        self.assertTrue(later_res["ok"])
        self.assertEqual(later_res["notification"]["status"], "snoozed")
        self.assertEqual(later_res["scheduled_reminder"]["status"], "scheduled")

    def test_scheduled_due_runner_and_honest_delivery_status(self):
        past_due = (datetime.now(timezone.utc) - timedelta(minutes=2)).isoformat()
        sched = self.service.schedule_reminder(
            ScheduleReminderRequest(
                user_id="usr_test_01",
                category="daily_checkin",
                title="Evening Calm Check-In",
                message="Take a quiet breath and log your mood.",
                due_at_iso=past_due,
            )
        )
        self.assertEqual(sched["scheduled_reminder"]["status"], "scheduled")

        run_out = _run_coro(
            self.service.process_due_reminders(user_id_filter="usr_test_01")
        )
        self.assertEqual(run_out["dispatched_count"], 1)
        notif = run_out["dispatched"][0]["notification"]
        self.assertTrue(notif["delivery_confirmed"])
        self.assertIn("in_app_inbox_queued", notif["delivered_channels"])
        # Because SMTP & PUSH_WEBHOOK_URL are unset in test env, external push MUST report False (never faked)
        self.assertFalse(notif["external_push_confirmed"])


if __name__ == "__main__":
    unittest.main()
