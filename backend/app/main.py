import asyncio
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from .agent import TaraAgentOrchestrator
from .config import get_settings
from .delivery import NotificationDeliveryService
from .notifications import ConnectionManager, ProactiveReminderService
from .schemas import (
    EvaluateProactiveRequest,
    ExecuteToolRequest,
    ExecuteToolResponse,
    NotificationPreferencesPayload,
    ReminderCreateRequest,
    RespondNotificationRequest,
    ScheduleReminderRequest,
    TaraChatRequest,
    TaraChatResponse,
)
from .supabase_repo import SupabaseRepository
from .tools import ApprovedToolRegistry

settings = get_settings()
supabase_repo = SupabaseRepository(settings)
tool_registry = ApprovedToolRegistry(supabase_repo)
orchestrator = TaraAgentOrchestrator(settings, tool_registry)
delivery_service = NotificationDeliveryService(settings)
ws_manager = ConnectionManager()
reminder_service = ProactiveReminderService(
    repo=supabase_repo,
    delivery=delivery_service,
    tool_registry=tool_registry,
    ws_manager=ws_manager,
)


async def _reminder_scheduler_loop():
    """Reliable periodic background scheduler dispatching due reminders safely."""
    while True:
        try:
            await reminder_service.process_due_reminders()
        except Exception:
            pass
        await asyncio.sleep(15)


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(_reminder_scheduler_loop())
    try:
        yield
    finally:
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass


app = FastAPI(
    title="NAARI TARA Agent Backend",
    version="1.1.0",
    description="Tool-calling AI companion & proactive notification scheduler for NAARI Women's Health Sanctuary.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/tara/health")
def health_check():
    return {
        "status": "ok",
        "service": "naari-tara-agent",
        "llm_provider": settings.active_llm_provider,
        "has_llm_key": settings.has_llm,
        "has_supabase": settings.has_supabase,
        "approved_tools_count": len(tool_registry.list_tool_declarations()),
        "delivery_capabilities": delivery_service.get_channel_capabilities(),
        "last_scheduler_run_at": reminder_service.last_scheduler_run_at,
    }


@app.get("/api/tara/tools")
def list_approved_tools():
    return {"tools": tool_registry.list_tool_declarations()}


@app.post("/api/tara/chat", response_model=TaraChatResponse)
def tara_chat(req: TaraChatRequest):
    return orchestrator.handle_chat(req)


@app.post("/api/tara/execute-tool", response_model=ExecuteToolResponse)
def execute_approved_tool(req: ExecuteToolRequest):
    record, cards = tool_registry.execute(
        req.tool_name, req.arguments, req.context, confirmed=req.confirmed
    )
    return ExecuteToolResponse(tool_result=record, cards=cards)


@app.post("/api/tara/confirm-action", response_model=ExecuteToolResponse)
def confirm_sensitive_action(req: ExecuteToolRequest):
    record, cards = tool_registry.execute(
        req.tool_name, req.arguments, req.context, confirmed=True
    )
    return ExecuteToolResponse(tool_result=record, cards=cards)


@app.post("/api/tara/reminders")
def create_reminder(req: ReminderCreateRequest):
    persisted, detail = supabase_repo.insert_row(
        "tara_reminders",
        {
            "user_id": req.user_id,
            "title": req.title,
            "time_label": req.time_label,
            "category": req.category,
            "completed": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return {
        "status": "created" if persisted else "client_fallback_required",
        "persisted_to_supabase": persisted,
        "detail": detail,
        "reminder": req.model_dump(),
    }


# ------------------------------------------------------------------
# PROACTIVE NOTIFICATION CENTRE, PREFERENCES & SCHEDULER ENDPOINTS
# ------------------------------------------------------------------
@app.get("/api/tara/notifications/inbox")
def get_notification_inbox(user_id: str = "usr_ananya_01"):
    if not user_id.strip():
        raise HTTPException(status_code=401, detail="Authenticated user_id required")
    return reminder_service.get_inbox_snapshot(user_id.strip())


@app.put("/api/tara/notifications/preferences")
def update_notification_preferences(prefs: NotificationPreferencesPayload):
    if not prefs.user_id.strip():
        raise HTTPException(status_code=401, detail="Authenticated user_id required")
    return reminder_service.save_preferences(prefs)


@app.post("/api/tara/notifications/proactive-evaluate")
def evaluate_proactive_notifications(req: EvaluateProactiveRequest):
    return reminder_service.evaluate_and_generate(req)


@app.post("/api/tara/notifications/respond")
def respond_proactive_notification(req: RespondNotificationRequest):
    res = reminder_service.respond_to_notification(req)
    if not res.get("ok"):
        raise HTTPException(status_code=404, detail=res.get("error", "Not found"))
    return res


@app.post("/api/tara/notifications/schedule")
def schedule_proactive_reminder(req: ScheduleReminderRequest):
    return reminder_service.schedule_reminder(req)


@app.post("/api/tara/notifications/run-due")
async def run_due_notifications(user_id: Optional[str] = None):
    return await reminder_service.process_due_reminders(user_id_filter=user_id)


@app.websocket("/api/tara/notifications/ws/{user_id}")
async def notifications_websocket(websocket: WebSocket, user_id: str):
    await ws_manager.connect(user_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(user_id, websocket)
    except Exception:
        ws_manager.disconnect(user_id, websocket)
