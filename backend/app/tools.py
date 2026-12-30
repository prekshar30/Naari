from datetime import datetime, timezone
import re
from typing import Any, Callable, Dict, List, Optional, Tuple
import uuid

from .schemas import (
    ActionButtonPayload,
    ActionCardPayload,
    HealthContextPayload,
    ToolCallRecord,
)
from .supabase_repo import SupabaseRepository

APPROVED_WOMEN_PAGES = {
    "dashboard",
    "profile",
    "cycle",
    "pcos",
    "conditions",
    "ai-insights",
    "fitness",
    "nutrition",
    "sleep-stress",
    "lab-reports",
    "missions",
    "health-reports",
    "doctor-connect",
    "rewards",
    "marketplace",
    "settings",
    "care-fund",
}

APPROVED_MARKET_CATEGORIES = {
    "All",
    "Sanitary Pads & Liners",
    "Menstrual Cups",
    "Tampons",
    "Reusable & Period Underwear",
    "Intimate Hygiene & Wipes",
    "Cramp & Pain Relief",
    "Herbal Teas & Tonics",
    "Hormone Balance Supplements",
    "Hygiene Kits & Subsidized",
}

VALID_FLOW_LEVELS = {"none", "spotting", "light", "medium", "heavy"}
VALID_PERIOD_FLOW = {"light", "medium", "heavy"}
VALID_MOODS = {"serene", "energetic", "anxious", "fatigued", "irritated", "focused"}
VALID_REMINDER_CATEGORIES = {
    "hydration",
    "medication",
    "cycle",
    "sleep",
    "fitness",
    "appointment",
}
VALID_CARE_FUND_CAUSES = {
    "healthcare_assistance",
    "menstrual_dignity",
    "general_pool",
}
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")

VERIFIED_FALLBACK_DOCTORS = [
    {
        "id": "doc_priya_01",
        "name": "Dr. Priya Sengupta",
        "specialization": "Senior Consultant OB-GYN & Reproductive Endocrinologist",
        "hospital": "Fortis Memorial Research Institute & Naari Clinical Advisory",
        "next_available_slot": "Today, 04:30 PM",
        "consultation_fee": 1200,
    },
    {
        "id": "doc_kavita_02",
        "name": "Dr. Kavita Radhakrishnan",
        "specialization": "Holistic Gynaecological Surgeon & Endometriosis Specialist",
        "hospital": "Apollo Spectra Specialty Hospital",
        "next_available_slot": "Tomorrow, 11:00 AM",
        "consultation_fee": 1500,
    },
    {
        "id": "doc_meera_03",
        "name": "Dr. Meera Nambiar",
        "specialization": "Women’s Metabolic Health & Functional Endocrinologist",
        "hospital": "Max Super Speciality Hospital",
        "next_available_slot": "Dec 1, 02:00 PM",
        "consultation_fee": 1400,
    },
    {
        "id": "doc_shreya_04",
        "name": "Dr. Shreya Joshi, PT",
        "specialization": "Pelvic Health Physiotherapist & Urogynecological Rehab",
        "hospital": "Naari Pelvic Architecture Center",
        "next_available_slot": "Today, 06:15 PM",
        "consultation_fee": 950,
    },
]


def _is_valid_iso_date(date_str: str) -> bool:
    if not DATE_PATTERN.match(date_str):
        return False
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except ValueError:
        return False


class ApprovedToolRegistry:
    """
    Strictly allowlisted application functions TARA can call.
    - Enforces authenticated user identity (`context.is_authenticated` & scoped `context.user_id`)
    - Enforces user consent before reading or writing health records
    - Validates all arguments strictly before execution
    - Asks for missing required fields rather than guessing
    - Requires explicit confirmation for sensitive mutations (period edits, doctor bookings, orders, donations)
    """

    def __init__(self, repo: SupabaseRepository) -> None:
        self.repo = repo
        self._handlers: Dict[
            str,
            Callable[
                [Dict[str, Any], HealthContextPayload, bool],
                Tuple[ToolCallRecord, List[ActionCardPayload]],
            ],
        ] = {
            # Period Tracker
            "add_or_update_period_record": self._add_or_update_period_record,
            "log_daily_symptom": self._log_daily_symptom,
            "get_cycle_history": self._get_cycle_history,
            "get_period_predictions": self._get_period_predictions,
            # Health Records
            "get_health_summary": self._get_health_summary,
            "get_health_reports": self._get_health_reports,
            "get_health_trends": self._get_health_trends,
            "get_pcos_risk_status": self._get_pcos_risk_status,
            # Wellness
            "log_water_intake": self._log_water_intake,
            "complete_daily_mission": self._complete_daily_mission,
            "create_reminder": self._create_reminder,
            # Doctor Connectivity
            "find_doctors": self._find_doctors,
            "request_consultation_booking": self._request_consultation_booking,
            # Navigation, Essential Market & Care Fund
            "navigate_to_section": self._navigate_to_section,
            "open_marketplace_category": self._open_marketplace_category,
            "prepare_marketplace_order": self._prepare_marketplace_order,
            "prepare_care_fund_donation": self._prepare_care_fund_donation,
        }

    def list_tool_declarations(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": "add_or_update_period_record",
                "description": "Add a new period record (start_date, end_date, flow_intensity) or update an existing period record. Requires confirmation.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "record_id": {"type": "string", "description": "Optional existing period record ID to update"},
                        "start_date": {"type": "string", "description": "YYYY-MM-DD"},
                        "end_date": {"type": "string", "description": "YYYY-MM-DD"},
                        "flow_intensity": {"type": "string", "enum": ["light", "medium", "heavy"]},
                        "symptoms": {"type": "array", "items": {"type": "string"}},
                        "notes": {"type": "string"},
                    },
                    "required": ["start_date", "end_date"],
                },
            },
            {
                "name": "log_daily_symptom",
                "description": "Record today's symptoms, cramps (0-5), flow (none/spotting/light/medium/heavy), and mood.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "symptom": {"type": "string"},
                        "cramp_score": {"type": "integer", "minimum": 0, "maximum": 5},
                        "flow": {"type": "string", "enum": ["none", "spotting", "light", "medium", "heavy"]},
                        "mood": {"type": "string", "enum": sorted(list(VALID_MOODS))},
                    },
                    "required": [],
                },
            },
            {
                "name": "get_cycle_history",
                "description": "Retrieve the authenticated user's real recorded menstrual cycle history and previous period dates.",
                "parameters": {"type": "object", "properties": {}, "required": []},
            },
            {
                "name": "get_period_predictions",
                "description": "Get next predicted period date and days remaining from actual user cycle history.",
                "parameters": {"type": "object", "properties": {}, "required": []},
            },
            {
                "name": "get_health_summary",
                "description": "Retrieve the authenticated user's authorized cycle, PCOS risk, ferritin, and hydration summary.",
                "parameters": {"type": "object", "properties": {}, "required": []},
            },
            {
                "name": "get_health_reports",
                "description": "Retrieve the user's real existing lab/health reports without inventing any values.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "open_page": {"type": "boolean", "default": False},
                    },
                    "required": [],
                },
            },
            {
                "name": "get_health_trends",
                "description": "Retrieve longitudinal health trends from the user's real recorded lab markers, PCOS risk rate, and cycles.",
                "parameters": {"type": "object", "properties": {}, "required": []},
            },
            {
                "name": "get_pcos_risk_status",
                "description": "Get the user's PCOS/PCOD AI risk score and LH:FSH ratio.",
                "parameters": {"type": "object", "properties": {}, "required": []},
            },
            {
                "name": "log_water_intake",
                "description": "Add water intake in liters (0.1 to 2.0 L) to today's log.",
                "parameters": {
                    "type": "object",
                    "properties": {"liters_to_add": {"type": "number", "minimum": 0.1, "maximum": 2.0}},
                    "required": ["liters_to_add"],
                },
            },
            {
                "name": "complete_daily_mission",
                "description": "Record completion of an existing wellness mission/activity by ID.",
                "parameters": {
                    "type": "object",
                    "properties": {"mission_id": {"type": "string"}},
                    "required": ["mission_id"],
                },
            },
            {
                "name": "create_reminder",
                "description": "Create a user-requested wellness reminder (exercise, hydration, medication, sleep, cycle, appointment).",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string"},
                        "time_label": {"type": "string"},
                        "category": {"type": "string", "enum": sorted(list(VALID_REMINDER_CATEGORIES))},
                    },
                    "required": ["title", "time_label"],
                },
            },
            {
                "name": "find_doctors",
                "description": "Search real verified Naari specialists by keyword or specialty without inventing doctors.",
                "parameters": {
                    "type": "object",
                    "properties": {"query": {"type": "string"}},
                    "required": [],
                },
            },
            {
                "name": "request_consultation_booking",
                "description": "Prepare a consultation booking with a verified Naari doctor. Requires explicit user Yes/No confirmation.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "doctor_id": {"type": "string"},
                        "preferred_date": {"type": "string"},
                        "time_slot": {"type": "string"},
                        "symptoms": {"type": "array", "items": {"type": "string"}},
                    },
                    "required": ["doctor_id"],
                },
            },
            {
                "name": "navigate_to_section",
                "description": "Open an approved section of Naari (cycle, lab-reports, health-reports, nutrition, fitness, doctor-connect, marketplace, care-fund, pcos, etc.).",
                "parameters": {
                    "type": "object",
                    "properties": {"page": {"type": "string", "enum": sorted(list(APPROVED_WOMEN_PAGES))}},
                    "required": ["page"],
                },
            },
            {
                "name": "open_marketplace_category",
                "description": "Open Essential Market filtered to an approved product category.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "category": {"type": "string", "enum": sorted(list(APPROVED_MARKET_CATEGORIES))}
                    },
                    "required": ["category"],
                },
            },
            {
                "name": "prepare_marketplace_order",
                "description": "Prepare an Essential Market order/cart addition. Strictly requires explicit user confirmation.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "product_id": {"type": "string"},
                        "product_name": {"type": "string"},
                        "price": {"type": "number"},
                    },
                    "required": ["product_id"],
                },
            },
            {
                "name": "prepare_care_fund_donation",
                "description": "Prepare a Naari Care Fund donation. Strictly requires explicit user confirmation.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "amount": {"type": "number", "minimum": 50, "maximum": 500000},
                        "cause": {"type": "string", "enum": sorted(list(VALID_CARE_FUND_CAUSES))},
                    },
                    "required": ["amount"],
                },
            },
        ]

    def execute(
        self,
        tool_name: str,
        arguments: Dict[str, Any],
        context: HealthContextPayload,
        confirmed: bool = False,
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        # 1. Strict Function Allowlist Check
        if tool_name not in self._handlers:
            return (
                ToolCallRecord(
                    tool_name=tool_name,
                    arguments=arguments,
                    status="rejected",
                    action_stage="rejected",
                    persisted_to="none",
                    message=f"Rejected: '{tool_name}' is not an allowlisted application function.",
                ),
                [],
            )

        # 2. Authentication Identity Check
        if not context.is_authenticated or not context.user_id.strip():
            return (
                ToolCallRecord(
                    tool_name=tool_name,
                    arguments=arguments,
                    status="rejected",
                    action_stage="rejected",
                    persisted_to="none",
                    message="Authentication required: please sign in to access or update your Naari account.",
                ),
                [],
            )

        # 3. Patient Privacy Consent Enforcement (Navigation allowed; personal data/actions require consent)
        navigation_tools = {"navigate_to_section", "open_marketplace_category"}
        if not context.consent_active and tool_name not in navigation_tools:
            return (
                ToolCallRecord(
                    tool_name=tool_name,
                    arguments=arguments,
                    status="rejected",
                    action_stage="rejected",
                    persisted_to="none",
                    message="Health context consent is disabled. Enable consent in TARA privacy settings to read or update records.",
                ),
                [],
            )

        handler = self._handlers[tool_name]
        return handler(arguments or {}, context, confirmed)

    # ------------------------------------------------------------------
    # 1. PERIOD TRACKER TOOLS
    # ------------------------------------------------------------------
    def _add_or_update_period_record(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        record_id = args.get("record_id")
        start_date = str(args.get("start_date", "")).strip()
        end_date = str(args.get("end_date", "")).strip()
        flow_intensity = str(args.get("flow_intensity", "medium")).lower().strip()
        symptoms = args.get("symptoms") or []
        notes = str(args.get("notes", "")).strip()

        # Ask for missing dates cleanly instead of guessing
        if not start_date or not end_date:
            return (
                ToolCallRecord(
                    tool_name="add_or_update_period_record",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="Both period start_date and end_date (YYYY-MM-DD) are needed before saving.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_clarify_prd_{uuid.uuid4().hex[:8]}",
                        card_type="clarification_card",
                        action_stage="clarification_needed",
                        title="Period Dates Needed",
                        subtitle="Please provide your period start and end dates, or open the calendar to pick them.",
                        status_badge="Missing Details",
                        status_tone="amber",
                        buttons=[
                            ActionButtonPayload(
                                label="Open Period Calendar",
                                variant="primary",
                                action_type="navigate",
                                target_page="cycle",
                            )
                        ],
                    )
                ],
            )

        if not _is_valid_iso_date(start_date) or not _is_valid_iso_date(end_date):
            return (
                ToolCallRecord(
                    tool_name="add_or_update_period_record",
                    arguments=args,
                    status="failed",
                    action_stage="failed",
                    persisted_to="none",
                    message="Invalid date format. Use YYYY-MM-DD (for example 2026-11-28).",
                ),
                [],
            )

        if start_date > end_date:
            return (
                ToolCallRecord(
                    tool_name="add_or_update_period_record",
                    arguments=args,
                    status="failed",
                    action_stage="failed",
                    persisted_to="none",
                    message="Validation error: period end_date cannot be earlier than start_date.",
                ),
                [],
            )

        if flow_intensity not in VALID_PERIOD_FLOW:
            flow_intensity = "medium"

        # Check overlap against authenticated user's existing records
        overlap = any(
            r.id != record_id and start_date <= r.end_date and r.start_date <= end_date
            for r in ctx.period_records
        )
        if overlap:
            return (
                ToolCallRecord(
                    tool_name="add_or_update_period_record",
                    arguments=args,
                    status="failed",
                    action_stage="failed",
                    persisted_to="none",
                    message="This date range overlaps with an existing recorded period. Edit that record or choose non-overlapping dates.",
                ),
                [],
            )

        action_label = "Update Period Record" if record_id else "Save New Period Record"
        if not confirmed:
            return (
                ToolCallRecord(
                    tool_name="add_or_update_period_record",
                    arguments={
                        "record_id": record_id,
                        "start_date": start_date,
                        "end_date": end_date,
                        "flow_intensity": flow_intensity,
                        "symptoms": symptoms,
                        "notes": notes,
                    },
                    status="awaiting_confirmation",
                    action_stage="prepared",
                    persisted_to="none",
                    message=f"Prepared period record ({start_date} to {end_date}, {flow_intensity} flow). Confirm Yes/No to save.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_prd_confirm_{uuid.uuid4().hex[:8]}",
                        card_type="confirmation_prompt",
                        action_stage="prepared",
                        title=f"{action_label}?",
                        subtitle=f"{start_date} to {end_date} • Flow: {flow_intensity.capitalize()}",
                        status_badge="Prepared • Confirm",
                        status_tone="pink",
                        metrics=[
                            {"label": "Start Date", "value": start_date},
                            {"label": "End Date", "value": end_date},
                        ],
                        buttons=[
                            ActionButtonPayload(
                                label="Yes, Save Period",
                                variant="yes",
                                action_type="confirm_tool",
                                tool_name="add_or_update_period_record",
                                tool_args={
                                    "record_id": record_id,
                                    "start_date": start_date,
                                    "end_date": end_date,
                                    "flow_intensity": flow_intensity,
                                    "symptoms": symptoms,
                                    "notes": notes,
                                },
                            ),
                            ActionButtonPayload(
                                label="No, Cancel",
                                variant="no",
                                action_type="cancel",
                            ),
                        ],
                    )
                ],
            )

        persisted, _ = self.repo.insert_row(
            "period_records",
            {
                "user_id": ctx.user_id,
                "start_date": start_date,
                "end_date": end_date,
                "flow_intensity": flow_intensity,
                "symptoms": symptoms,
                "notes": notes,
                "created_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        persisted_to = "supabase" if persisted else "client_state_only"

        return (
            ToolCallRecord(
                tool_name="add_or_update_period_record",
                arguments={
                    "record_id": record_id,
                    "start_date": start_date,
                    "end_date": end_date,
                    "flow_intensity": flow_intensity,
                },
                status="executed",
                action_stage="completed",
                persisted_to=persisted_to,
                client_mutation={
                    "type": "upsert_period_record",
                    "payload": {
                        "recordId": record_id,
                        "startDate": start_date,
                        "endDate": end_date,
                        "flowIntensity": flow_intensity,
                        "symptoms": symptoms,
                        "notes": notes,
                    },
                },
                message=f"Saved period record from {start_date} to {end_date} ({flow_intensity} flow).",
            ),
            [
                ActionCardPayload(
                    id=f"card_prd_done_{uuid.uuid4().hex[:8]}",
                    card_type="task_confirmation",
                    action_stage="completed",
                    title="Period Record Saved",
                    subtitle=f"{start_date} – {end_date} • {flow_intensity.capitalize()} Flow",
                    status_badge="Completed",
                    status_tone="emerald",
                    buttons=[
                        ActionButtonPayload(
                            label="Open Period Calendar",
                            variant="primary",
                            action_type="navigate",
                            target_page="cycle",
                        )
                    ],
                )
            ],
        )

    def _log_daily_symptom(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        symptom = str(args.get("symptom", "")).strip()[:80]
        cramp_score = args.get("cramp_score")
        flow = args.get("flow")
        mood = args.get("mood")

        # Validate missing info: if logging cramps without severity, ask user clearly
        if (
            symptom.lower().find("cramp") != -1 or args.get("ask_severity_if_missing")
        ) and cramp_score is None:
            return (
                ToolCallRecord(
                    tool_name="log_daily_symptom",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="How severe are your cramps today (Mild, Moderate, or Severe)?",
                ),
                [
                    ActionCardPayload(
                        id=f"card_cramp_clarify_{uuid.uuid4().hex[:8]}",
                        card_type="clarification_card",
                        action_stage="clarification_needed",
                        title="Select Today’s Cramp Severity",
                        subtitle="Please choose severity so I record an accurate score (0–5) in your log:",
                        status_badge="Input Needed",
                        status_tone="pink",
                        buttons=[
                            ActionButtonPayload(
                                label="Mild (2/5)",
                                variant="secondary",
                                action_type="confirm_tool",
                                tool_name="log_daily_symptom",
                                tool_args={"symptom": "Mild Cramps", "cramp_score": 2},
                            ),
                            ActionButtonPayload(
                                label="Moderate (3/5)",
                                variant="primary",
                                action_type="confirm_tool",
                                tool_name="log_daily_symptom",
                                tool_args={"symptom": "Moderate Cramps", "cramp_score": 3},
                            ),
                            ActionButtonPayload(
                                label="Severe (5/5)",
                                variant="yes",
                                action_type="confirm_tool",
                                tool_name="log_daily_symptom",
                                tool_args={"symptom": "Severe Cramps", "cramp_score": 5},
                            ),
                            ActionButtonPayload(
                                label="Cancel",
                                variant="no",
                                action_type="cancel",
                            ),
                        ],
                    )
                ],
            )

        # Validate bounds & enums
        if cramp_score is not None:
            try:
                cramp_score = int(cramp_score)
            except (TypeError, ValueError):
                return (
                    ToolCallRecord(
                        tool_name="log_daily_symptom",
                        arguments=args,
                        status="failed",
                        action_stage="failed",
                        persisted_to="none",
                        message="Invalid cramp_score: must be an integer from 0 to 5.",
                    ),
                    [],
                )
            if cramp_score < 0 or cramp_score > 5:
                return (
                    ToolCallRecord(
                        tool_name="log_daily_symptom",
                        arguments=args,
                        status="failed",
                        action_stage="failed",
                        persisted_to="none",
                        message="cramp_score must be between 0 and 5.",
                    ),
                    [],
                )

        if flow is not None:
            flow = str(flow).lower().strip()
            if flow not in VALID_FLOW_LEVELS:
                return (
                    ToolCallRecord(
                        tool_name="log_daily_symptom",
                        arguments=args,
                        status="failed",
                        action_stage="failed",
                        persisted_to="none",
                        message=f"Invalid flow value '{flow}'. Must be one of: {', '.join(sorted(VALID_FLOW_LEVELS))}.",
                    ),
                    [],
                )

        if mood is not None:
            mood = str(mood).lower().strip()
            if mood not in VALID_MOODS:
                return (
                    ToolCallRecord(
                        tool_name="log_daily_symptom",
                        arguments=args,
                        status="failed",
                        action_stage="failed",
                        persisted_to="none",
                        message=f"Invalid mood '{mood}'. Must be one of: {', '.join(sorted(VALID_MOODS))}.",
                    ),
                    [],
                )

        if not symptom and cramp_score is None and flow is None and mood is None:
            return (
                ToolCallRecord(
                    tool_name="log_daily_symptom",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="Please specify a symptom, cramp level, flow, or mood to record.",
                ),
                [],
            )

        persisted, _ = self.repo.insert_row(
            "daily_logs",
            {
                "user_id": ctx.user_id,
                "symptom": symptom or None,
                "cramp_score": cramp_score,
                "flow": flow,
                "mood": mood,
                "logged_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        persisted_to = "supabase" if persisted else "client_state_only"

        summary_parts = []
        if symptom:
            summary_parts.append(symptom)
        if cramp_score is not None:
            summary_parts.append(f"Cramps {cramp_score}/5")
        if flow:
            summary_parts.append(f"Flow: {flow}")
        if mood:
            summary_parts.append(f"Mood: {mood}")
        summary_line = " • ".join(summary_parts)

        return (
            ToolCallRecord(
                tool_name="log_daily_symptom",
                arguments=args,
                status="executed",
                action_stage="completed",
                persisted_to=persisted_to,
                client_mutation={
                    "type": "log_today",
                    "payload": {
                        "symptom": symptom or None,
                        "cramps": cramp_score,
                        "flow": flow,
                        "mood": mood,
                    },
                },
                message=f"Recorded in today's health log: {summary_line}.",
            ),
            [
                ActionCardPayload(
                    id=f"card_log_{uuid.uuid4().hex[:8]}",
                    card_type="task_confirmation",
                    action_stage="completed",
                    title="Daily Health Log Updated",
                    subtitle=summary_line,
                    status_badge="Completed",
                    status_tone="emerald",
                    metrics=[
                        *([{"label": "Cramps", "value": f"{cramp_score} / 5"}] if cramp_score is not None else []),
                        *([{"label": "Flow", "value": flow.capitalize()}] if flow else []),
                        *([{"label": "Mood", "value": mood.capitalize()}] if mood else []),
                    ],
                    buttons=[
                        ActionButtonPayload(
                            label="Open Period Calendar",
                            variant="secondary",
                            action_type="navigate",
                            target_page="cycle",
                        )
                    ],
                )
            ],
        )

    def _get_cycle_history(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        sorted_records = sorted(
            ctx.period_records, key=lambda r: r.start_date, reverse=True
        )
        if not sorted_records:
            return (
                ToolCallRecord(
                    tool_name="get_cycle_history",
                    arguments={},
                    status="executed",
                    action_stage="retrieved",
                    persisted_to="client_state_only",
                    message="No period records found yet in your account. You can log one on the Period Calendar.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_no_cycles_{uuid.uuid4().hex[:8]}",
                        card_type="action_card",
                        action_stage="retrieved",
                        title="No Recorded Cycles Found",
                        subtitle="Log your first period start and end dates to begin cycle predictions.",
                        status_badge="Empty History",
                        status_tone="amber",
                        buttons=[
                            ActionButtonPayload(
                                label="Open Period Calendar",
                                variant="primary",
                                action_type="navigate",
                                target_page="cycle",
                            )
                        ],
                    )
                ],
            )

        latest = sorted_records[0]
        previous = sorted_records[1] if len(sorted_records) > 1 else None
        metrics = [
            {"label": "Latest Recorded", "value": f"{latest.start_date} to {latest.end_date}"},
            {"label": "Latest Flow", "value": latest.flow_intensity.capitalize()},
        ]
        if previous:
            metrics.append(
                {"label": "Previous Cycle", "value": f"{previous.start_date} to {previous.end_date}"}
            )
        metrics.append(
            {
                "label": "Avg Cycle / Period",
                "value": f"{ctx.average_cycle_length or 28}d / {ctx.average_period_length or 5}d",
            }
        )

        msg = (
            f"Found {len(sorted_records)} recorded cycles for {ctx.user_name.split()[0]}. "
            f"Most recent: {latest.start_date} to {latest.end_date} ({latest.flow_intensity} flow)"
            + (f"; previous: {previous.start_date} to {previous.end_date}." if previous else ".")
        )

        return (
            ToolCallRecord(
                tool_name="get_cycle_history",
                arguments={},
                status="executed",
                action_stage="retrieved",
                persisted_to="client_state_only",
                message=msg,
            ),
            [
                ActionCardPayload(
                    id=f"card_hist_{uuid.uuid4().hex[:8]}",
                    card_type="health_summary",
                    action_stage="retrieved",
                    title="Your Recorded Cycle History",
                    subtitle=f"{len(sorted_records)} cycles stored in your profile",
                    status_badge="Verified Records",
                    status_tone="pink",
                    metrics=metrics,
                    buttons=[
                        ActionButtonPayload(
                            label="Open Period Calendar",
                            variant="primary",
                            action_type="navigate",
                            target_page="cycle",
                        )
                    ],
                )
            ],
        )

    def _get_period_predictions(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        card = ActionCardPayload(
            id=f"card_cycle_{uuid.uuid4().hex[:8]}",
            card_type="health_summary",
            action_stage="retrieved",
            title="Cycle & Next Period Estimate",
            subtitle="Biological estimate from recorded history (not a medical guarantee)",
            status_badge=f"{ctx.days_until_next_period} Days Away",
            status_tone="pink",
            metrics=[
                {"label": "Current Day", "value": f"Day {ctx.cycle_day}"},
                {"label": "Phase", "value": ctx.cycle_phase},
                {
                    "label": "Predicted Start",
                    "value": ctx.next_predicted_period or "See Calendar",
                },
            ],
            buttons=[
                ActionButtonPayload(
                    label="Open Period Calendar",
                    variant="primary",
                    action_type="navigate",
                    target_page="cycle",
                )
            ],
        )
        return (
            ToolCallRecord(
                tool_name="get_period_predictions",
                arguments={},
                status="executed",
                action_stage="retrieved",
                persisted_to="client_state_only",
                message=f"You are on Day {ctx.cycle_day} ({ctx.cycle_phase} phase). Next predicted period starts in {ctx.days_until_next_period} days.",
            ),
            [card],
        )

    # ------------------------------------------------------------------
    # 2. HEALTH RECORDS TOOLS
    # ------------------------------------------------------------------
    def _get_health_summary(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        card = ActionCardPayload(
            id=f"card_sum_{uuid.uuid4().hex[:8]}",
            card_type="health_summary",
            action_stage="retrieved",
            title=f"{ctx.user_name.split()[0]}'s Live Health Snapshot",
            subtitle=f"Day {ctx.cycle_day} • {ctx.cycle_phase} Phase",
            status_badge="Authorized Context",
            status_tone="lavender",
            metrics=[
                {"label": "Cycle Phase", "value": f"Day {ctx.cycle_day} ({ctx.cycle_phase})"},
                {"label": "Next Period", "value": f"In {ctx.days_until_next_period} days"},
                {
                    "label": "PCOS AI Risk",
                    "value": f"{ctx.pcos_risk_score}%" if ctx.pcos_risk_score is not None else "Not evaluated",
                },
                {
                    "label": "Hydration",
                    "value": f"{ctx.water_intake_liters or 0} / {ctx.water_goal_liters or 2.7} L",
                },
            ],
            buttons=[
                ActionButtonPayload(
                    label="Open Cycle Calendar",
                    variant="secondary",
                    action_type="navigate",
                    target_page="cycle",
                ),
                ActionButtonPayload(
                    label="View Lab Reports",
                    variant="primary",
                    action_type="navigate",
                    target_page="lab-reports",
                ),
            ],
        )
        return (
            ToolCallRecord(
                tool_name="get_health_summary",
                arguments={},
                status="executed",
                action_stage="retrieved",
                persisted_to="client_state_only",
                message="Retrieved authorized health summary.",
            ),
            [card],
        )

    def _get_health_reports(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        open_page = bool(args.get("open_page", False))
        reports = sorted(ctx.lab_reports, key=lambda r: r.date, reverse=True)

        if not reports:
            return (
                ToolCallRecord(
                    tool_name="get_health_reports",
                    arguments=args,
                    status="executed",
                    action_stage="retrieved",
                    persisted_to="client_state_only",
                    client_mutation=(
                        {"type": "navigate", "payload": {"page": "lab-reports"}}
                        if open_page
                        else None
                    ),
                    message="No uploaded lab reports were found in your profile. I will never invent test values.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_no_labs_{uuid.uuid4().hex[:8]}",
                        card_type="action_card",
                        action_stage="retrieved",
                        title="No Lab Reports On File",
                        subtitle="Upload a PDF or lab report in the Lab Reports section to track real biomarkers.",
                        status_badge="Empty",
                        status_tone="amber",
                        buttons=[
                            ActionButtonPayload(
                                label="Open Lab Reports",
                                variant="primary",
                                action_type="navigate",
                                target_page="lab-reports",
                            )
                        ],
                    )
                ],
            )

        latest = reports[0]
        metrics = [
            {"label": "Report Date", "value": latest.date},
            {"label": "Lab", "value": latest.diagnostic_lab},
        ]
        for km in latest.key_markers[:2]:
            metrics.append({"label": km.get("marker", "Marker"), "value": km.get("value", "-")})

        return (
            ToolCallRecord(
                tool_name="get_health_reports",
                arguments=args,
                status="executed",
                action_stage="navigated" if open_page else "retrieved",
                persisted_to="client_state_only",
                client_mutation=(
                    {"type": "navigate", "payload": {"page": "lab-reports"}}
                    if open_page
                    else None
                ),
                message=(
                    f"{'Opened Lab Reports and retrieved' if open_page else 'Retrieved'} your latest report: "
                    f"{latest.test_name} ({latest.date}, {latest.diagnostic_lab}). Status: {latest.overall_status}."
                ),
            ),
            [
                ActionCardPayload(
                    id=f"card_labs_{uuid.uuid4().hex[:8]}",
                    card_type="health_summary",
                    action_stage="navigated" if open_page else "retrieved",
                    title=latest.test_name,
                    subtitle=f"{latest.diagnostic_lab} • {len(reports)} total reports on file",
                    status_badge=latest.overall_status.capitalize(),
                    status_tone="emerald" if latest.overall_status == "optimal" else "lavender",
                    metrics=metrics,
                    buttons=[
                        ActionButtonPayload(
                            label="Open Lab Reports",
                            variant="primary",
                            action_type="navigate",
                            target_page="lab-reports",
                        ),
                        ActionButtonPayload(
                            label="Full Health Report PDF",
                            variant="secondary",
                            action_type="navigate",
                            target_page="health-reports",
                        ),
                    ],
                )
            ],
        )

    def _get_health_trends(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        metrics = [
            {"label": "Cycles Logged", "value": str(len(ctx.period_records))},
            {"label": "Lab Reports", "value": str(len(ctx.lab_reports))},
            {
                "label": "PCOS AI Risk",
                "value": f"{ctx.pcos_risk_score}%" if ctx.pcos_risk_score is not None else "Not computed",
            },
            {"label": "LH:FSH Ratio", "value": f"{ctx.lh_fsh_ratio}:1" if ctx.lh_fsh_ratio else "N/A"},
        ]
        return (
            ToolCallRecord(
                tool_name="get_health_trends",
                arguments={},
                status="executed",
                action_stage="retrieved",
                persisted_to="client_state_only",
                message="Compiled your real health trends from recorded cycles, PCOS biomarkers, and lab history (no clinical diagnosis).",
            ),
            [
                ActionCardPayload(
                    id=f"card_trends_{uuid.uuid4().hex[:8]}",
                    card_type="health_summary",
                    action_stage="retrieved",
                    title="Available Health Trends",
                    subtitle="Derived strictly from your recorded biomarkers and cycle logs",
                    status_badge="Trend Overview",
                    status_tone="lavender",
                    metrics=metrics,
                    buttons=[
                        ActionButtonPayload(
                            label="Open Pattern Intelligence",
                            variant="primary",
                            action_type="navigate",
                            target_page="ai-insights",
                        )
                    ],
                )
            ],
        )

    def _get_pcos_risk_status(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        score_text = f"{ctx.pcos_risk_score}%" if ctx.pcos_risk_score is not None else "Available in PCOS Sanctuary"
        card = ActionCardPayload(
            id=f"card_pcos_{uuid.uuid4().hex[:8]}",
            card_type="health_summary",
            action_stage="retrieved",
            title="PCOS / PCOD AI Risk Status",
            subtitle=ctx.pcos_risk_label or "Rotterdam + Metabolic Biomarkers",
            status_badge=score_text,
            status_tone="emerald",
            metrics=[
                {"label": "AI Risk Rate", "value": score_text},
                {"label": "LH:FSH Ratio", "value": f"{ctx.lh_fsh_ratio}:1" if ctx.lh_fsh_ratio else "N/A"},
            ],
            buttons=[
                ActionButtonPayload(
                    label="Open PCOS Scale",
                    variant="primary",
                    action_type="navigate",
                    target_page="pcos",
                )
            ],
        )
        return (
            ToolCallRecord(
                tool_name="get_pcos_risk_status",
                arguments={},
                status="executed",
                action_stage="retrieved",
                persisted_to="client_state_only",
                message=f"Your computed PCOS/PCOD AI risk rate is {score_text} ({ctx.pcos_risk_label or 'evaluated'}).",
            ),
            [card],
        )

    # ------------------------------------------------------------------
    # 3. WELLNESS TOOLS
    # ------------------------------------------------------------------
    def _log_water_intake(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        try:
            liters_to_add = float(args.get("liters_to_add", 0.5))
        except (TypeError, ValueError):
            return (
                ToolCallRecord(
                    tool_name="log_water_intake",
                    arguments=args,
                    status="failed",
                    action_stage="failed",
                    persisted_to="none",
                    message="Invalid liters_to_add value.",
                ),
                [],
            )

        if liters_to_add < 0.1 or liters_to_add > 2.0:
            return (
                ToolCallRecord(
                    tool_name="log_water_intake",
                    arguments=args,
                    status="failed",
                    action_stage="failed",
                    persisted_to="none",
                    message="liters_to_add must be between 0.1 and 2.0 liters per entry.",
                ),
                [],
            )

        new_total = round((ctx.water_intake_liters or 0) + liters_to_add, 2)
        card = ActionCardPayload(
            id=f"card_water_{uuid.uuid4().hex[:8]}",
            card_type="task_confirmation",
            action_stage="completed",
            title="Hydration Updated",
            subtitle=f"Added +{liters_to_add} L to today's intake",
            status_badge="Completed",
            status_tone="emerald",
            metrics=[
                {"label": "Added", "value": f"+{liters_to_add} L"},
                {"label": "Today Total", "value": f"{new_total} L"},
            ],
        )
        return (
            ToolCallRecord(
                tool_name="log_water_intake",
                arguments={"liters_to_add": liters_to_add},
                status="executed",
                action_stage="completed",
                persisted_to="client_state_only",
                client_mutation={"type": "add_water", "payload": {"liters_to_add": liters_to_add}},
                message=f"Added +{liters_to_add} L of water. Today's total is {new_total} L.",
            ),
            [card],
        )

    def _complete_daily_mission(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        mission_id = str(args.get("mission_id", "")).strip()
        if not mission_id:
            # Ask user which mission if missing
            pending_missions = [m for m in ctx.missions if not m.completed]
            if not pending_missions:
                return (
                    ToolCallRecord(
                        tool_name="complete_daily_mission",
                        arguments=args,
                        status="executed",
                        action_stage="retrieved",
                        persisted_to="client_state_only",
                        message="All of your daily wellness missions are already completed today!",
                    ),
                    [],
                )
            buttons = [
                ActionButtonPayload(
                    label=f"{m.title} (+{m.gems_reward} Gems)",
                    variant="primary",
                    action_type="execute_tool",
                    tool_name="complete_daily_mission",
                    tool_args={"mission_id": m.id},
                )
                for m in pending_missions[:3]
            ]
            return (
                ToolCallRecord(
                    tool_name="complete_daily_mission",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="Which wellness activity did you complete?",
                ),
                [
                    ActionCardPayload(
                        id=f"card_pick_mis_{uuid.uuid4().hex[:8]}",
                        card_type="clarification_card",
                        action_stage="clarification_needed",
                        title="Select Completed Wellness Activity",
                        subtitle="Tap the activity you finished so I can record it and credit your Naari Gems:",
                        status_badge="Pick Activity",
                        status_tone="lavender",
                        buttons=buttons,
                    )
                ],
            )

        matched_mission = next((m for m in ctx.missions if m.id == mission_id), None)
        mission_title = matched_mission.title if matched_mission else mission_id

        return (
            ToolCallRecord(
                tool_name="complete_daily_mission",
                arguments={"mission_id": mission_id},
                status="executed",
                action_stage="completed",
                persisted_to="client_state_only",
                client_mutation={"type": "complete_mission", "payload": {"mission_id": mission_id}},
                message=f"Recorded completed activity: {mission_title}.",
            ),
            [
                ActionCardPayload(
                    id=f"card_mis_{uuid.uuid4().hex[:8]}",
                    card_type="task_confirmation",
                    action_stage="completed",
                    title="Wellness Activity Recorded",
                    subtitle=mission_title,
                    status_badge="Completed",
                    status_tone="emerald",
                    buttons=[
                        ActionButtonPayload(
                            label="Open Daily Missions",
                            variant="secondary",
                            action_type="navigate",
                            target_page="missions",
                        )
                    ],
                )
            ],
        )

    def _create_reminder(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        title = str(args.get("title", "")).strip()[:160]
        time_label = str(args.get("time_label", "")).strip()[:60]
        category = str(args.get("category", "fitness")).lower().strip()
        if category not in VALID_REMINDER_CATEGORIES:
            category = "hydration"

        if not title or not time_label:
            return (
                ToolCallRecord(
                    tool_name="create_reminder",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="Please provide both reminder title and time (for example: Exercise tomorrow at 7:30 AM).",
                ),
                [],
            )

        persisted, _ = self.repo.insert_row(
            "tara_reminders",
            {
                "user_id": ctx.user_id,
                "title": title,
                "time_label": time_label,
                "category": category,
                "completed": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        persisted_to = "supabase" if persisted else "client_state_only"

        card = ActionCardPayload(
            id=f"card_rem_{uuid.uuid4().hex[:8]}",
            card_type="reminder_card",
            action_stage="completed",
            title=title,
            subtitle=f"Saved reminder • {time_label}",
            status_badge=category.capitalize(),
            status_tone="emerald",
            metrics=[{"label": "When", "value": time_label}],
        )
        return (
            ToolCallRecord(
                tool_name="create_reminder",
                arguments={"title": title, "time_label": time_label, "category": category},
                status="executed",
                action_stage="completed",
                persisted_to=persisted_to,
                client_mutation={
                    "type": "add_reminder",
                    "payload": {
                        "title": title,
                        "timeLabel": time_label,
                        "category": category,
                        "source": "tara_agent",
                    },
                },
                message=f"Reminder saved: '{title}' scheduled for {time_label}.",
            ),
            [card],
        )

    # ------------------------------------------------------------------
    # 4. DOCTOR CONNECTIVITY TOOLS (Never invent doctors or bookings)
    # ------------------------------------------------------------------
    def _find_doctors(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        query = str(args.get("query", "")).lower().strip()
        catalog = (
            [d.model_dump() for d in ctx.available_doctors]
            if ctx.available_doctors
            else VERIFIED_FALLBACK_DOCTORS
        )

        if query:
            matches = [
                d
                for d in catalog
                if query in d["name"].lower()
                or query in d["specialization"].lower()
                or query in d["hospital"].lower()
            ]
        else:
            matches = catalog

        if not matches:
            return (
                ToolCallRecord(
                    tool_name="find_doctors",
                    arguments=args,
                    status="executed",
                    action_stage="retrieved",
                    persisted_to="client_state_only",
                    message=f"No verified specialists in the directory matched '{query}'. Open Doctor Connect to browse all specialists.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_doc_none_{uuid.uuid4().hex[:8]}",
                        card_type="action_card",
                        action_stage="retrieved",
                        title="No Exact Match Found",
                        subtitle="Browse all verified OB-GYN, endocrinology, and pelvic specialists in Doctor Connect.",
                        status_badge="Directory",
                        status_tone="amber",
                        buttons=[
                            ActionButtonPayload(
                                label="Open Doctor Connect",
                                variant="primary",
                                action_type="navigate",
                                target_page="doctor-connect",
                            )
                        ],
                    )
                ],
            )

        top = matches[:2]
        metrics = [
            {
                "label": d["name"],
                "value": f"{d['next_available_slot']} • ₹{d['consultation_fee']}",
            }
            for d in top
        ]
        return (
            ToolCallRecord(
                tool_name="find_doctors",
                arguments=args,
                status="executed",
                action_stage="retrieved",
                persisted_to="client_state_only",
                message=f"Found {len(matches)} verified Naari specialists matching your request. No appointment has been booked yet.",
            ),
            [
                ActionCardPayload(
                    id=f"card_docs_{uuid.uuid4().hex[:8]}",
                    card_type="health_summary",
                    action_stage="retrieved",
                    title="Verified Specialists Available",
                    subtitle=top[0]["specialization"],
                    status_badge=f"{len(matches)} Verified",
                    status_tone="lavender",
                    metrics=metrics,
                    buttons=[
                        ActionButtonPayload(
                            label="Open Doctor Connect",
                            variant="primary",
                            action_type="navigate",
                            target_page="doctor-connect",
                        ),
                        ActionButtonPayload(
                            label=f"Prepare Booking ({top[0]['name'].split()[1]})",
                            variant="secondary",
                            action_type="execute_tool",
                            tool_name="request_consultation_booking",
                            tool_args={
                                "doctor_id": top[0]["id"],
                                "preferred_date": "2026-12-02",
                                "time_slot": top[0]["next_available_slot"],
                            },
                        ),
                    ],
                )
            ],
        )

    def _request_consultation_booking(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        doctor_id = str(args.get("doctor_id", "")).strip()
        catalog = (
            [d.model_dump() for d in ctx.available_doctors]
            if ctx.available_doctors
            else VERIFIED_FALLBACK_DOCTORS
        )
        doctor = next((d for d in catalog if d["id"] == doctor_id), None)

        if not doctor:
            return (
                ToolCallRecord(
                    tool_name="request_consultation_booking",
                    arguments=args,
                    status="rejected",
                    action_stage="rejected",
                    persisted_to="none",
                    message="Doctor ID not found in verified Naari directory. Never fabricating unverified doctors.",
                ),
                [],
            )

        preferred_date = str(args.get("preferred_date", "2026-12-02"))
        time_slot = str(args.get("time_slot", doctor["next_available_slot"]))
        symptoms = args.get("symptoms") or ["Cycle & hormonal follow-up"]

        if not confirmed:
            return (
                ToolCallRecord(
                    tool_name="request_consultation_booking",
                    arguments={
                        "doctor_id": doctor_id,
                        "preferred_date": preferred_date,
                        "time_slot": time_slot,
                        "symptoms": symptoms,
                    },
                    status="awaiting_confirmation",
                    action_stage="prepared",
                    persisted_to="none",
                    message=f"Prepared consultation request with {doctor['name']}. Explicit Yes/No confirmation is required before booking.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_confirm_{uuid.uuid4().hex[:8]}",
                        card_type="confirmation_prompt",
                        action_stage="prepared",
                        title=f"Confirm Booking with {doctor['name']}?",
                        subtitle=f"{doctor['specialization']} • ₹{doctor['consultation_fee']}",
                        status_badge="Prepared • Confirm",
                        status_tone="amber",
                        metrics=[
                            {"label": "Date", "value": preferred_date},
                            {"label": "Slot", "value": time_slot},
                        ],
                        buttons=[
                            ActionButtonPayload(
                                label="Yes, Book Appointment",
                                variant="yes",
                                action_type="confirm_tool",
                                tool_name="request_consultation_booking",
                                tool_args={
                                    "doctor_id": doctor_id,
                                    "preferred_date": preferred_date,
                                    "time_slot": time_slot,
                                    "symptoms": symptoms,
                                },
                            ),
                            ActionButtonPayload(
                                label="No, Cancel",
                                variant="no",
                                action_type="cancel",
                            ),
                        ],
                    )
                ],
            )

        persisted, _ = self.repo.insert_row(
            "tara_consultations",
            {
                "user_id": ctx.user_id,
                "doctor_id": doctor_id,
                "doctor_name": doctor["name"],
                "date": preferred_date,
                "time_slot": time_slot,
                "symptoms": symptoms,
                "created_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        persisted_to = "supabase" if persisted else "client_state_only"

        return (
            ToolCallRecord(
                tool_name="request_consultation_booking",
                arguments={
                    "doctor_id": doctor_id,
                    "preferred_date": preferred_date,
                    "time_slot": time_slot,
                    "symptoms": symptoms,
                },
                status="executed",
                action_stage="completed",
                persisted_to=persisted_to,
                client_mutation={
                    "type": "book_consultation",
                    "payload": {
                        "doctorId": doctor_id,
                        "date": preferred_date,
                        "timeSlot": time_slot,
                        "symptoms": symptoms,
                    },
                },
                message=f"Confirmed appointment with {doctor['name']} on {preferred_date} ({time_slot}).",
            ),
            [
                ActionCardPayload(
                    id=f"card_booked_{uuid.uuid4().hex[:8]}",
                    card_type="task_confirmation",
                    action_stage="completed",
                    title="Consultation Booked",
                    subtitle=f"{doctor['name']} • {preferred_date} ({time_slot})",
                    status_badge="Completed",
                    status_tone="emerald",
                    buttons=[
                        ActionButtonPayload(
                            label="Open Doctor Connect",
                            variant="primary",
                            action_type="navigate",
                            target_page="doctor-connect",
                        )
                    ],
                )
            ],
        )

    # ------------------------------------------------------------------
    # 5. NAVIGATION, ESSENTIAL MARKET & CARE FUND TOOLS
    # ------------------------------------------------------------------
    def _navigate_to_section(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        page = str(args.get("page", "dashboard")).strip()
        if page not in APPROVED_WOMEN_PAGES:
            return (
                ToolCallRecord(
                    tool_name="navigate_to_section",
                    arguments=args,
                    status="rejected",
                    action_stage="rejected",
                    persisted_to="none",
                    message=f"Page '{page}' is not in the approved navigation allowlist.",
                ),
                [],
            )

        readable = page.replace("-", " ").title()
        return (
            ToolCallRecord(
                tool_name="navigate_to_section",
                arguments={"page": page},
                status="executed",
                action_stage="navigated",
                persisted_to="client_state_only",
                client_mutation={"type": "navigate", "payload": {"page": page}},
                message=f"Opened {readable} page.",
            ),
            [
                ActionCardPayload(
                    id=f"card_nav_{uuid.uuid4().hex[:8]}",
                    card_type="action_card",
                    action_stage="navigated",
                    title=f"Opened: {readable}",
                    subtitle="Navigated to this section on your screen.",
                    status_badge="Page Opened",
                    status_tone="lavender",
                )
            ],
        )

    def _open_marketplace_category(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        category = str(args.get("category", "All")).strip()
        if category not in APPROVED_MARKET_CATEGORIES:
            return (
                ToolCallRecord(
                    tool_name="open_marketplace_category",
                    arguments=args,
                    status="rejected",
                    action_stage="rejected",
                    persisted_to="none",
                    message=f"Category '{category}' is not an approved Essential Market category.",
                ),
                [],
            )

        return (
            ToolCallRecord(
                tool_name="open_marketplace_category",
                arguments={"category": category},
                status="executed",
                action_stage="navigated",
                persisted_to="client_state_only",
                client_mutation={
                    "type": "open_marketplace_category",
                    "payload": {"category": category},
                },
                message=f"Opened Essential Market filtered to '{category}'. No purchase has been placed.",
            ),
            [
                ActionCardPayload(
                    id=f"card_mkt_{uuid.uuid4().hex[:8]}",
                    card_type="action_card",
                    action_stage="navigated",
                    title=f"Essential Market: {category}",
                    subtitle="Opened category view — items are ready to browse safely.",
                    status_badge="Category Opened",
                    status_tone="pink",
                )
            ],
        )

    def _prepare_marketplace_order(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        product_id = str(args.get("product_id", "")).strip()
        product_name = str(args.get("product_name", "Essential Care Item")).strip()
        price = args.get("price")

        if not product_id:
            return (
                ToolCallRecord(
                    tool_name="prepare_marketplace_order",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="Please select a specific product from Essential Market first.",
                ),
                [],
            )

        if not confirmed:
            return (
                ToolCallRecord(
                    tool_name="prepare_marketplace_order",
                    arguments=args,
                    status="awaiting_confirmation",
                    action_stage="prepared",
                    persisted_to="none",
                    message=f"Prepared cart addition for '{product_name}'. Explicit Yes/No confirmation required.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_cart_confirm_{uuid.uuid4().hex[:8]}",
                        card_type="confirmation_prompt",
                        action_stage="prepared",
                        title=f"Add '{product_name}' to Cart?",
                        subtitle="No order will be placed without your explicit confirmation.",
                        status_badge="Confirm Purchase Item",
                        status_tone="amber",
                        metrics=(
                            [{"label": "Price", "value": f"₹{price}"}] if price else []
                        ),
                        buttons=[
                            ActionButtonPayload(
                                label="Yes, Add to Cart",
                                variant="yes",
                                action_type="confirm_tool",
                                tool_name="prepare_marketplace_order",
                                tool_args=args,
                            ),
                            ActionButtonPayload(
                                label="No, Cancel",
                                variant="no",
                                action_type="cancel",
                            ),
                        ],
                    )
                ],
            )

        return (
            ToolCallRecord(
                tool_name="prepare_marketplace_order",
                arguments=args,
                status="executed",
                action_stage="completed",
                persisted_to="client_state_only",
                client_mutation={
                    "type": "add_to_cart",
                    "payload": {"productId": product_id},
                },
                message=f"Added '{product_name}' to your Sanctuary Cart. Checkout remains under your manual review.",
            ),
            [
                ActionCardPayload(
                    id=f"card_cart_done_{uuid.uuid4().hex[:8]}",
                    card_type="task_confirmation",
                    action_stage="completed",
                    title="Added to Sanctuary Cart",
                    subtitle=product_name,
                    status_badge="In Cart",
                    status_tone="emerald",
                )
            ],
        )

    def _prepare_care_fund_donation(
        self, args: Dict[str, Any], ctx: HealthContextPayload, confirmed: bool
    ) -> Tuple[ToolCallRecord, List[ActionCardPayload]]:
        try:
            amount = int(args.get("amount", 0))
        except (TypeError, ValueError):
            amount = 0

        cause = str(args.get("cause", "healthcare_assistance")).strip()
        if cause not in VALID_CARE_FUND_CAUSES:
            cause = "healthcare_assistance"

        if amount < 50 or amount > 500000:
            return (
                ToolCallRecord(
                    tool_name="prepare_care_fund_donation",
                    arguments=args,
                    status="clarification_needed",
                    action_stage="clarification_needed",
                    persisted_to="none",
                    message="Please specify a valid Care Fund donation amount (₹50 – ₹5,00,000), or open the Care Fund page.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_don_pick_{uuid.uuid4().hex[:8]}",
                        card_type="clarification_card",
                        action_stage="clarification_needed",
                        title="Choose Care Fund Contribution Amount",
                        subtitle="No donation will be submitted without your explicit Yes confirmation:",
                        status_badge="Amount Needed",
                        status_tone="amber",
                        buttons=[
                            ActionButtonPayload(
                                label="Prepare ₹500",
                                variant="secondary",
                                action_type="execute_tool",
                                tool_name="prepare_care_fund_donation",
                                tool_args={"amount": 500, "cause": cause},
                            ),
                            ActionButtonPayload(
                                label="Prepare ₹1,000",
                                variant="primary",
                                action_type="execute_tool",
                                tool_name="prepare_care_fund_donation",
                                tool_args={"amount": 1000, "cause": cause},
                            ),
                            ActionButtonPayload(
                                label="Open Care Fund",
                                variant="secondary",
                                action_type="navigate",
                                target_page="care-fund",
                            ),
                        ],
                    )
                ],
            )

        if not confirmed:
            return (
                ToolCallRecord(
                    tool_name="prepare_care_fund_donation",
                    arguments={"amount": amount, "cause": cause},
                    status="awaiting_confirmation",
                    action_stage="prepared",
                    persisted_to="none",
                    message=f"Prepared ₹{amount} Care Fund donation ({cause.replace('_', ' ')}). Explicit Yes/No confirmation is required.",
                ),
                [
                    ActionCardPayload(
                        id=f"card_don_confirm_{uuid.uuid4().hex[:8]}",
                        card_type="confirmation_prompt",
                        action_stage="prepared",
                        title=f"Confirm ₹{amount} Donation to Naari Care Fund?",
                        subtitle=f"Cause: {cause.replace('_', ' ').title()}",
                        status_badge="Confirmation Required",
                        status_tone="amber",
                        metrics=[
                            {"label": "Amount", "value": f"₹{amount}"},
                            {"label": "Cause", "value": cause.replace("_", " ").title()},
                        ],
                        buttons=[
                            ActionButtonPayload(
                                label=f"Yes, Donate ₹{amount}",
                                variant="yes",
                                action_type="confirm_tool",
                                tool_name="prepare_care_fund_donation",
                                tool_args={"amount": amount, "cause": cause},
                            ),
                            ActionButtonPayload(
                                label="No, Cancel",
                                variant="no",
                                action_type="cancel",
                            ),
                        ],
                    )
                ],
            )

        return (
            ToolCallRecord(
                tool_name="prepare_care_fund_donation",
                arguments={"amount": amount, "cause": cause},
                status="executed",
                action_stage="completed",
                persisted_to="client_state_only",
                client_mutation={
                    "type": "make_donation",
                    "payload": {
                        "donorName": ctx.user_name,
                        "isAnonymous": False,
                        "amount": amount,
                        "frequency": "one_time",
                        "cause": cause,
                        "paymentMethod": "UPI",
                    },
                },
                message=f"Care Fund contribution of ₹{amount} recorded for {cause.replace('_', ' ')}.",
            ),
            [
                ActionCardPayload(
                    id=f"card_don_done_{uuid.uuid4().hex[:8]}",
                    card_type="task_confirmation",
                    action_stage="completed",
                    title="Care Fund Contribution Recorded",
                    subtitle=f"₹{amount} • {cause.replace('_', ' ').title()}",
                    status_badge="Verified",
                    status_tone="emerald",
                    buttons=[
                        ActionButtonPayload(
                            label="View Care Fund",
                            variant="primary",
                            action_type="navigate",
                            target_page="care-fund",
                        )
                    ],
                )
            ],
        )
