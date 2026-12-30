import json
from typing import Any, Dict, List, Tuple
import requests

from .config import Settings
from .schemas import (
    ActionCardPayload,
    TaraChatRequest,
    TaraChatResponse,
    ToolCallRecord,
)
from .tools import ApprovedToolRegistry

LANGUAGE_INSTRUCTIONS = {
    "en": "Respond naturally in warm, empathetic Indian English.",
    "hi": "Respond strictly in natural, warm, conversational Hindi (हिन्दी). Do not switch into English sentences.",
    "kn": "Respond strictly in natural, warm, conversational Kannada (ಕನ್ನಡ). Do not switch into English sentences.",
}


class TaraAgentOrchestrator:
    """
    Coordinates LLM conversation + allowlisted application tool calling.
    Never invents fake LLM responses when API keys are unconfigured.
    """

    def __init__(self, settings: Settings, registry: ApprovedToolRegistry) -> None:
        self.settings = settings
        self.registry = registry

    def _build_system_prompt(self, req: TaraChatRequest) -> str:
        ctx = req.context
        lang_rule = LANGUAGE_INSTRUCTIONS.get(req.language, LANGUAGE_INSTRUCTIONS["en"])
        return (
            "You are TARA, a warm, empathetic, intelligent female AI health companion on the NAARI platform. "
            f"{lang_rule} "
            "Never diagnose diseases from symptoms alone or invent medical values, lab results, doctors, or confirmations. "
            "Always distinguish clearly between: (1) opening a page, (2) preparing an action that awaits confirmation, and (3) actually completing it. "
            "If required parameters (such as period start/end dates, cramp severity, or donation amount) are missing, ask clearly or let the tool request clarification. "
            "Be conversational, affectionate like a supportive best friend, and NEVER repeat earlier replies verbatim. "
            "When the user asks to view a summary, log symptoms/water, set a reminder, open a section, or book a doctor, "
            "call the appropriate approved tool instead of pretending the action happened. "
            f"Authorized User Context (consent_active={ctx.consent_active}): "
            f"Name={ctx.user_name}, Cycle Day={ctx.cycle_day} ({ctx.cycle_phase} phase), "
            f"Days Until Next Period={ctx.days_until_next_period}, PCOS AI Risk={ctx.pcos_risk_score}%, "
            f"Ferritin={ctx.ferritin_value}, Water Intake={ctx.water_intake_liters}L/{ctx.water_goal_liters}L."
        )

    def handle_chat(self, req: TaraChatRequest) -> TaraChatResponse:
        if not self.settings.has_llm:
            return TaraChatResponse(
                status="llm_unconfigured",
                provider="none",
                reply_text=None,
                error_detail=(
                    "No server-side GEMINI_API_KEY or OPENAI_API_KEY is configured in backend/.env."
                ),
            )

        if self.settings.active_llm_provider == "gemini":
            return self._run_gemini(req)
        return self._run_openai(req)

    def _run_gemini(self, req: TaraChatRequest) -> TaraChatResponse:
        endpoint = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.settings.gemini_model}:generateContent"
        )
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self.settings.gemini_api_key,
        }

        contents: List[Dict[str, Any]] = []
        for item in req.history[-10:]:
            role = "user" if item.sender == "user" else "model"
            contents.append({"role": role, "parts": [{"text": item.text}]})
        contents.append({"role": "user", "parts": [{"text": req.message}]})

        tool_declarations = self.registry.list_tool_declarations()
        payload: Dict[str, Any] = {
            "systemInstruction": {"parts": [{"text": self._build_system_prompt(req)}]},
            "contents": contents,
            "tools": [{"functionDeclarations": tool_declarations}],
        }

        tool_calls_out: List[ToolCallRecord] = []
        cards_out: List[ActionCardPayload] = []

        try:
            resp = requests.post(endpoint, headers=headers, json=payload, timeout=20)
            resp.raise_for_status()
            data = resp.json()
            candidates = data.get("candidates") or []
            if not candidates:
                return TaraChatResponse(
                    status="error",
                    provider="gemini",
                    error_detail="Empty response from Gemini API.",
                )

            parts = candidates[0].get("content", {}).get("parts", [])
            function_calls = [p["functionCall"] for p in parts if "functionCall" in p]

            if function_calls:
                function_responses = []
                for fc in function_calls:
                    t_name = fc.get("name", "")
                    t_args = fc.get("args", {}) or {}
                    record, new_cards = self.registry.execute(
                        t_name, t_args, req.context, confirmed=False
                    )
                    tool_calls_out.append(record)
                    cards_out.extend(new_cards)
                    function_responses.append(
                        {
                            "functionResponse": {
                                "name": t_name,
                                "response": {
                                    "status": record.status,
                                    "message": record.message,
                                },
                            }
                        }
                    )

                # Second turn: synthesize final empathetic answer grounded in actual tool results
                followup_contents = contents + [
                    {"role": "model", "parts": parts},
                    {"role": "user", "parts": function_responses},
                ]
                followup_payload = {
                    "systemInstruction": {"parts": [{"text": self._build_system_prompt(req)}]},
                    "contents": followup_contents,
                }
                resp2 = requests.post(
                    endpoint, headers=headers, json=followup_payload, timeout=20
                )
                resp2.raise_for_status()
                data2 = resp2.json()
                parts2 = (
                    (data2.get("candidates") or [{}])[0]
                    .get("content", {})
                    .get("parts", [])
                )
                reply_text = " ".join(
                    p.get("text", "") for p in parts2 if "text" in p
                ).strip()
            else:
                reply_text = " ".join(
                    p.get("text", "") for p in parts if "text" in p
                ).strip()

            return TaraChatResponse(
                status="ok",
                provider="gemini",
                reply_text=reply_text or "I'm right here with you.",
                tone_tag="✨ TARA Python Agent (Gemini)",
                tool_calls=tool_calls_out,
                cards=cards_out,
            )
        except requests.RequestException as exc:
            return TaraChatResponse(
                status="error",
                provider="gemini",
                error_detail=f"Gemini request failed: {exc.__class__.__name__}",
            )

    def _run_openai(self, req: TaraChatRequest) -> TaraChatResponse:
        endpoint = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.settings.openai_api_key}",
        }

        messages: List[Dict[str, Any]] = [
            {"role": "system", "content": self._build_system_prompt(req)}
        ]
        for item in req.history[-10:]:
            role = "user" if item.sender == "user" else "assistant"
            messages.append({"role": role, "content": item.text})
        messages.append({"role": "user", "content": req.message})

        openai_tools = [
            {"type": "function", "function": decl}
            for decl in self.registry.list_tool_declarations()
        ]
        tool_calls_out: List[ToolCallRecord] = []
        cards_out: List[ActionCardPayload] = []

        try:
            resp = requests.post(
                endpoint,
                headers=headers,
                json={
                    "model": self.settings.openai_model,
                    "messages": messages,
                    "tools": openai_tools,
                },
                timeout=20,
            )
            resp.raise_for_status()
            data = resp.json()
            msg = data["choices"][0]["message"]
            raw_tool_calls = msg.get("tool_calls") or []

            if raw_tool_calls:
                messages.append(msg)
                for tc in raw_tool_calls:
                    fn = tc.get("function", {})
                    t_name = fn.get("name", "")
                    try:
                        t_args = json.loads(fn.get("arguments", "{}") or "{}")
                    except json.JSONDecodeError:
                        t_args = {}

                    record, new_cards = self.registry.execute(
                        t_name, t_args, req.context, confirmed=False
                    )
                    tool_calls_out.append(record)
                    cards_out.extend(new_cards)
                    messages.append(
                        {
                            "role": "tool",
                            "tool_call_id": tc.get("id", ""),
                            "content": json.dumps(
                                {"status": record.status, "message": record.message}
                            ),
                        }
                    )

                resp2 = requests.post(
                    endpoint,
                    headers=headers,
                    json={"model": self.settings.openai_model, "messages": messages},
                    timeout=20,
                )
                resp2.raise_for_status()
                reply_text = resp2.json()["choices"][0]["message"].get("content", "")
            else:
                reply_text = msg.get("content", "")

            return TaraChatResponse(
                status="ok",
                provider="openai",
                reply_text=reply_text or "I'm right here with you.",
                tone_tag="✨ TARA Python Agent (OpenAI)",
                tool_calls=tool_calls_out,
                cards=cards_out,
            )
        except requests.RequestException as exc:
            return TaraChatResponse(
                status="error",
                provider="openai",
                error_detail=f"OpenAI request failed: {exc.__class__.__name__}",
            )
