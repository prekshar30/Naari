from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

SupportedLanguage = Literal["en", "hi", "kn"]
CardType = Literal[
    "health_summary",
    "reminder_card",
    "confirmation_prompt",
    "task_confirmation",
    "action_card",
    "clarification_card",
]
ActionStage = Literal[
    "navigated",
    "retrieved",
    "prepared",
    "completed",
    "clarification_needed",
    "rejected",
    "failed",
]


class ChatHistoryItem(BaseModel):
    sender: Literal["user", "tara"]
    text: str
    timestamp: Optional[str] = None


class PeriodRecordSummary(BaseModel):
    id: str
    start_date: str
    end_date: str
    flow_intensity: str
    symptoms: List[str] = Field(default_factory=list)
    notes: Optional[str] = None


class LabReportSummary(BaseModel):
    id: str
    date: str
    test_name: str
    diagnostic_lab: str
    category: str
    overall_status: str
    key_markers: List[Dict[str, str]] = Field(default_factory=list)


class DoctorSummary(BaseModel):
    id: str
    name: str
    specialization: str
    hospital: str
    next_available_slot: str
    consultation_fee: int


class MissionSummary(BaseModel):
    id: str
    title: str
    category: str
    completed: bool
    gems_reward: int


class HealthContextPayload(BaseModel):
    is_authenticated: bool = True
    user_id: str = "usr_ananya_01"
    user_name: str = "Ananya Sharma"
    active_role: str = "woman"
    cycle_day: int = 9
    cycle_phase: str = "Follicular"
    days_until_next_period: int = 19
    next_predicted_period: Optional[str] = None
    average_cycle_length: Optional[int] = 28
    average_period_length: Optional[int] = 5
    pcos_risk_score: Optional[int] = None
    pcos_risk_label: Optional[str] = None
    lh_fsh_ratio: Optional[float] = None
    ferritin_value: Optional[str] = None
    water_intake_liters: Optional[float] = None
    water_goal_liters: Optional[float] = 2.7
    recent_symptoms: List[str] = Field(default_factory=list)
    active_reminders_count: int = 0
    consent_active: bool = True
    period_records: List[PeriodRecordSummary] = Field(default_factory=list)
    lab_reports: List[LabReportSummary] = Field(default_factory=list)
    available_doctors: List[DoctorSummary] = Field(default_factory=list)
    missions: List[MissionSummary] = Field(default_factory=list)


class ActionButtonPayload(BaseModel):
    label: str
    variant: Literal["yes", "no", "primary", "secondary"] = "primary"
    action_type: Literal[
        "confirm_tool", "cancel", "navigate", "execute_tool", "send_prompt"
    ]
    tool_name: Optional[str] = None
    tool_args: Dict[str, Any] = Field(default_factory=dict)
    target_page: Optional[str] = None
    prompt_text: Optional[str] = None


class ActionCardPayload(BaseModel):
    id: str
    card_type: CardType
    action_stage: ActionStage = "retrieved"
    title: str
    subtitle: Optional[str] = None
    metrics: List[Dict[str, str]] = Field(default_factory=list)
    status_badge: Optional[str] = None
    status_tone: Literal["lavender", "pink", "emerald", "amber", "rose"] = "lavender"
    buttons: List[ActionButtonPayload] = Field(default_factory=list)


class ToolCallRecord(BaseModel):
    tool_name: str
    arguments: Dict[str, Any] = Field(default_factory=dict)
    status: Literal[
        "executed",
        "awaiting_confirmation",
        "clarification_needed",
        "rejected",
        "failed",
    ]
    action_stage: ActionStage
    persisted_to: Literal["supabase", "client_state_only", "none"] = "none"
    client_mutation: Optional[Dict[str, Any]] = None
    message: str


class TaraChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    language: SupportedLanguage = "en"
    history: List[ChatHistoryItem] = Field(default_factory=list)
    context: HealthContextPayload = Field(default_factory=HealthContextPayload)


class TaraChatResponse(BaseModel):
    status: Literal["ok", "llm_unconfigured", "error"]
    provider: str
    reply_text: Optional[str] = None
    tone_tag: Optional[str] = None
    detected_emotion: Optional[str] = None
    is_emergency: bool = False
    tool_calls: List[ToolCallRecord] = Field(default_factory=list)
    cards: List[ActionCardPayload] = Field(default_factory=list)
    suggested_follow_ups: List[str] = Field(default_factory=list)
    error_detail: Optional[str] = None


class ExecuteToolRequest(BaseModel):
    tool_name: str
    arguments: Dict[str, Any] = Field(default_factory=dict)
    context: HealthContextPayload = Field(default_factory=HealthContextPayload)
    confirmed: bool = False


class ExecuteToolResponse(BaseModel):
    tool_result: ToolCallRecord
    cards: List[ActionCardPayload] = Field(default_factory=list)


class ReminderCreateRequest(BaseModel):
    user_id: str = "usr_ananya_01"
    title: str = Field(..., min_length=1, max_length=200)
    time_label: str = Field(default="Today, 08:00 PM", max_length=80)
    category: Literal[
        "hydration", "medication", "cycle", "sleep", "fitness", "appointment"
    ] = "hydration"


NotificationCategory = Literal[
    "daily_checkin",
    "period_symptom",
    "fitness",
    "nutrition_hydration",
    "health_reports",
    "weekly_wellness",
    "upcoming_cycle",
]


class NotificationPreferencesPayload(BaseModel):
    user_id: str = "usr_ananya_01"
    opt_in: bool = True
    pause_all: bool = False
    lock_screen_privacy: bool = True
    browser_push_enabled: bool = False
    email_delivery_enabled: bool = False
    email_address: Optional[str] = None
    quiet_hours_start: str = "22:00"
    quiet_hours_end: str = "07:30"
    max_per_day: int = Field(default=3, ge=1, le=8)
    enabled_categories: Dict[NotificationCategory, bool] = Field(
        default_factory=lambda: {
            "daily_checkin": True,
            "period_symptom": True,
            "fitness": True,
            "nutrition_hydration": True,
            "health_reports": True,
            "weekly_wellness": True,
            "upcoming_cycle": True,
        }
    )


class ProactiveNotificationItem(BaseModel):
    id: str
    user_id: str
    reminder_id: Optional[str] = None
    category: NotificationCategory
    title: str
    message: str
    lock_screen_preview: str
    status: Literal["unread", "accepted", "skipped", "snoozed", "delivered"] = "unread"
    user_action: Optional[Literal["YES", "NO", "SKIP", "LATER"]] = None
    action_date: str
    target_page: Optional[str] = None
    action_tool: Optional[str] = None
    action_args: Dict[str, Any] = Field(default_factory=dict)
    delivered_channels: List[str] = Field(default_factory=list)
    unconfirmed_channels: List[Dict[str, str]] = Field(default_factory=list)
    delivery_confirmed: bool = False
    external_push_confirmed: bool = False
    created_at: str
    responded_at: Optional[str] = None


class ScheduledReminderItem(BaseModel):
    id: str
    user_id: str
    category: NotificationCategory
    title: str
    message: str
    target_page: Optional[str] = None
    action_tool: Optional[str] = None
    action_args: Dict[str, Any] = Field(default_factory=dict)
    due_at: str
    status: Literal["scheduled", "dispatched", "cancelled", "failed"] = "scheduled"
    delivery_channels: List[str] = Field(default_factory=list)
    delivery_confirmed: bool = False
    delivery_detail: Optional[str] = None
    created_at: str


class EvaluateProactiveRequest(BaseModel):
    context: HealthContextPayload
    local_time_hhmm: Optional[str] = None
    today_date: Optional[str] = None
    completed_missions_count: int = 0
    total_missions_count: int = 6


class RespondNotificationRequest(BaseModel):
    user_id: str = "usr_ananya_01"
    notification_id: str
    action: Literal["YES", "NO", "SKIP", "LATER"]
    snooze_minutes: int = Field(default=60, ge=1, le=1440)
    later_label: Optional[str] = None
    context: Optional[HealthContextPayload] = None


class ScheduleReminderRequest(BaseModel):
    user_id: str = "usr_ananya_01"
    category: NotificationCategory = "daily_checkin"
    title: str = Field(..., min_length=1, max_length=160)
    message: str = Field(..., min_length=1, max_length=400)
    target_page: Optional[str] = None
    action_tool: Optional[str] = None
    action_args: Dict[str, Any] = Field(default_factory=dict)
    delay_minutes: Optional[int] = Field(default=None, ge=0, le=10080)
    due_at_iso: Optional[str] = None

