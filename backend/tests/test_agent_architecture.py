import sys
import unittest
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.main import (  # noqa: E402
    confirm_sensitive_action,
    execute_approved_tool,
    health_check,
    list_approved_tools,
    tara_chat,
)
from app.schemas import (  # noqa: E402
    ExecuteToolRequest,
    HealthContextPayload,
    LabReportSummary,
    PeriodRecordSummary,
    TaraChatRequest,
)


class TestTaraAgentBackend(unittest.TestCase):
    def setUp(self):
        self.auth_ctx = HealthContextPayload(
            is_authenticated=True,
            user_id="usr_ananya_01",
            user_name="Ananya Sharma",
            consent_active=True,
            period_records=[
                PeriodRecordSummary(
                    id="prd_rec_03",
                    start_date="2026-10-24",
                    end_date="2026-10-28",
                    flow_intensity="medium",
                    symptoms=["Bloating"],
                ),
                PeriodRecordSummary(
                    id="prd_rec_04",
                    start_date="2026-11-20",
                    end_date="2026-11-24",
                    flow_intensity="medium",
                    symptoms=["Cramps"],
                ),
            ],
            lab_reports=[
                LabReportSummary(
                    id="lab_hormone_nov",
                    date="2026-11-04",
                    test_name="Comprehensive Female Reproductive Hormone Matrix",
                    diagnostic_lab="Apollo Diagnostics Specialty Endocrine Lab",
                    category="Hormonal Panel",
                    overall_status="optimal",
                    key_markers=[{"marker": "AMH", "value": "3.2 ng/mL"}],
                )
            ],
        )

    def test_health_and_allowlist(self):
        data = health_check()
        self.assertEqual(data["status"], "ok")
        self.assertGreaterEqual(data["approved_tools_count"], 15)

        tools_data = list_approved_tools()
        names = [t["name"] for t in tools_data["tools"]]
        self.assertIn("add_or_update_period_record", names)
        self.assertIn("log_daily_symptom", names)
        self.assertIn("get_cycle_history", names)
        self.assertIn("get_health_reports", names)
        self.assertIn("find_doctors", names)
        self.assertIn("open_marketplace_category", names)
        self.assertIn("prepare_care_fund_donation", names)

    def test_unauthenticated_and_unapproved_rejected(self):
        # Unapproved SQL/code execution blocked
        res = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="execute_sql",
                arguments={"sql": "SELECT * FROM users"},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(res.tool_result.status, "rejected")

        # Unauthenticated request blocked
        unauth_ctx = HealthContextPayload(is_authenticated=False, user_id="usr_ananya_01")
        unauth = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="get_cycle_history",
                arguments={},
                context=unauth_ctx,
            )
        )
        self.assertEqual(unauth.tool_result.status, "rejected")
        self.assertIn("Authentication required", unauth.tool_result.message)

    def test_demo_1_log_cramps_asks_missing_severity_then_executes(self):
        # Missing severity -> asks user cleanly
        ask = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="log_daily_symptom",
                arguments={"symptom": "Menstrual Cramps", "ask_severity_if_missing": True},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(ask.tool_result.status, "clarification_needed")
        self.assertEqual(ask.tool_result.action_stage, "clarification_needed")
        self.assertEqual(ask.cards[0].card_type, "clarification_card")

        # Invalid cramp bounds rejected cleanly
        bad = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="log_daily_symptom",
                arguments={"symptom": "Cramps", "cramp_score": 9},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(bad.tool_result.status, "failed")

        # Valid score completes cleanly
        done = confirm_sensitive_action(
            ExecuteToolRequest(
                tool_name="log_daily_symptom",
                arguments={"symptom": "Moderate Cramps", "cramp_score": 3},
                context=self.auth_ctx,
                confirmed=True,
            )
        )
        self.assertEqual(done.tool_result.status, "executed")
        self.assertEqual(done.tool_result.action_stage, "completed")
        self.assertEqual(done.tool_result.client_mutation["type"], "log_today")

    def test_demo_2_previous_cycle_and_period_validation(self):
        hist = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="get_cycle_history",
                arguments={},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(hist.tool_result.status, "executed")
        self.assertEqual(hist.tool_result.action_stage, "retrieved")
        self.assertIn("2026-11-20", hist.tool_result.message)
        self.assertIn("2026-10-24", hist.tool_result.message)

        # Invalid end < start rejected
        invalid_dates = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="add_or_update_period_record",
                arguments={"start_date": "2026-12-05", "end_date": "2026-12-01"},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(invalid_dates.tool_result.status, "failed")

        # Overlapping dates rejected
        overlap = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="add_or_update_period_record",
                arguments={"start_date": "2026-11-22", "end_date": "2026-11-26"},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(overlap.tool_result.status, "failed")

    def test_demo_3_4_5_reports_fitness_and_reminder(self):
        # Demo 3: Open latest health report
        rep = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="get_health_reports",
                arguments={"open_page": True},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(rep.tool_result.status, "executed")
        self.assertEqual(rep.tool_result.action_stage, "navigated")
        self.assertIn("Comprehensive Female Reproductive Hormone Matrix", rep.tool_result.message)
        self.assertEqual(rep.tool_result.client_mutation["payload"]["page"], "lab-reports")

        # Demo 4: Show fitness plan
        fit = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="navigate_to_section",
                arguments={"page": "fitness"},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(fit.tool_result.action_stage, "navigated")
        self.assertEqual(fit.tool_result.client_mutation["payload"]["page"], "fitness")

        # Demo 5: Remind me to exercise tomorrow
        rem = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="create_reminder",
                arguments={
                    "title": "Exercise & Cycle-Synced Movement",
                    "time_label": "Tomorrow, 07:30 AM",
                    "category": "fitness",
                },
                context=self.auth_ctx,
            )
        )
        self.assertEqual(rem.tool_result.status, "executed")
        self.assertEqual(rem.tool_result.action_stage, "completed")
        self.assertEqual(rem.cards[0].card_type, "reminder_card")

    def test_sensitive_actions_require_confirmation_and_no_fake_doctors(self):
        # Unverified doctor ID rejected
        fake_doc = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="request_consultation_booking",
                arguments={"doctor_id": "doc_fake_999"},
                context=self.auth_ctx,
                confirmed=True,
            )
        )
        self.assertEqual(fake_doc.tool_result.status, "rejected")

        # Valid doctor without confirmation -> prepared only
        prep_doc = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="request_consultation_booking",
                arguments={"doctor_id": "doc_priya_01"},
                context=self.auth_ctx,
                confirmed=False,
            )
        )
        self.assertEqual(prep_doc.tool_result.status, "awaiting_confirmation")
        self.assertEqual(prep_doc.tool_result.action_stage, "prepared")

        # Essential market category opens cleanly without purchasing
        mkt = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="open_marketplace_category",
                arguments={"category": "Menstrual Cups"},
                context=self.auth_ctx,
            )
        )
        self.assertEqual(mkt.tool_result.action_stage, "navigated")

        # Care Fund donation requires explicit confirmation
        don_prep = execute_approved_tool(
            ExecuteToolRequest(
                tool_name="prepare_care_fund_donation",
                arguments={"amount": 500, "cause": "menstrual_dignity"},
                context=self.auth_ctx,
                confirmed=False,
            )
        )
        self.assertEqual(don_prep.tool_result.status, "awaiting_confirmation")
        self.assertEqual(don_prep.tool_result.action_stage, "prepared")

    def test_chat_reports_unconfigured_honestly(self):
        resp = tara_chat(TaraChatRequest(message="Show my health summary", language="en"))
        self.assertIn(resp.status, ("ok", "llm_unconfigured"))


if __name__ == "__main__":
    unittest.main()
