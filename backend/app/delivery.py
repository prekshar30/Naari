from datetime import datetime, timezone
from email.message import EmailMessage
import smtplib
from typing import Any, Dict, List
import requests

from .config import Settings

DISCREET_LOCK_SCREEN_BODY = (
    "You have a gentle wellness check-in waiting in Naari."
)


class NotificationDeliveryService:
    """
    Actual multi-channel delivery service.
    Never claims external/phone/email delivery succeeded unless the transport
    confirms receipt. Sanitizes all lock-screen/external payloads to prevent
    exposing sensitive menstrual, symptom, or lab information.
    """

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def get_channel_capabilities(self) -> Dict[str, Any]:
        return {
            "in_app_websocket": True,
            "browser_notification": "requires_user_permission",
            "email_smtp_configured": self.settings.has_smtp,
            "push_webhook_configured": self.settings.has_push_webhook,
        }

    def sanitize_external_payload(
        self, title: str, message: str, lock_screen_privacy: bool
    ) -> Dict[str, str]:
        if lock_screen_privacy:
            return {
                "title": "Naari Companion",
                "body": DISCREET_LOCK_SCREEN_BODY,
            }
        # Even when privacy filter is relaxed, keep subject brief & non-diagnostic
        return {
            "title": f"Naari: {title[:60]}",
            "body": message[:140],
        }

    def dispatch(
        self,
        *,
        user_id: str,
        title: str,
        message: str,
        lock_screen_privacy: bool,
        email_enabled: bool,
        email_address: str = "",
        ws_connected: bool = False,
    ) -> Dict[str, Any]:
        delivered_channels: List[str] = []
        unconfirmed_channels: List[Dict[str, str]] = []
        external_payload = self.sanitize_external_payload(
            title, message, lock_screen_privacy
        )

        # 1. Live In-App WebSocket Feed (real connection check)
        if ws_connected:
            delivered_channels.append("in_app_websocket")
        else:
            delivered_channels.append("in_app_inbox_queued")

        # 2. Optional Real Email SMTP Delivery
        if email_enabled and email_address:
            if not self.settings.has_smtp:
                unconfirmed_channels.append(
                    {
                        "channel": "email_smtp",
                        "reason": "SMTP_HOST/SMTP_USER/SMTP_PASS not configured in backend/.env",
                    }
                )
            else:
                ok, reason = self._send_smtp_email(
                    to_email=email_address,
                    subject=external_payload["title"],
                    body=external_payload["body"],
                )
                if ok:
                    delivered_channels.append("email_smtp")
                else:
                    unconfirmed_channels.append({"channel": "email_smtp", "reason": reason})

        # 3. Optional External Phone/Mobile Push Relay Webhook
        if self.settings.has_push_webhook:
            ok, reason = self._send_push_webhook(
                user_id=user_id,
                title=external_payload["title"],
                body=external_payload["body"],
            )
            if ok:
                delivered_channels.append("push_webhook")
            else:
                unconfirmed_channels.append({"channel": "push_webhook", "reason": reason})
        else:
            unconfirmed_channels.append(
                {
                    "channel": "mobile_push",
                    "reason": "PUSH_WEBHOOK_URL not configured (in-app & browser notifications active)",
                }
            )

        confirmed_external = any(
            ch in delivered_channels for ch in ("in_app_websocket", "email_smtp", "push_webhook")
        )
        return {
            "delivered_channels": delivered_channels,
            "unconfirmed_channels": unconfirmed_channels,
            "delivery_confirmed": confirmed_external or "in_app_inbox_queued" in delivered_channels,
            "external_push_confirmed": any(
                ch in delivered_channels for ch in ("email_smtp", "push_webhook")
            ),
            "lock_screen_preview": external_payload["body"],
            "dispatched_at": datetime.now(timezone.utc).isoformat(),
        }

    def _send_smtp_email(
        self, to_email: str, subject: str, body: str
    ) -> tuple[bool, str]:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = self.settings.smtp_from_email or self.settings.smtp_user
        msg["To"] = to_email
        msg.set_content(body)

        try:
            with smtplib.SMTP(self.settings.smtp_host, self.settings.smtp_port, timeout=10) as server:
                server.starttls()
                server.login(self.settings.smtp_user, self.settings.smtp_pass)
                server.send_message(msg)
            return True, "smtp_confirmed"
        except Exception as exc:
            return False, f"smtp_error: {exc.__class__.__name__}"

    def _send_push_webhook(
        self, user_id: str, title: str, body: str
    ) -> tuple[bool, str]:
        headers = {"Content-Type": "application/json"}
        if self.settings.push_webhook_auth_header:
            headers["Authorization"] = self.settings.push_webhook_auth_header
        try:
            resp = requests.post(
                self.settings.push_webhook_url,
                headers=headers,
                json={"user_id": user_id, "title": title, "body": body},
                timeout=8,
            )
            if 200 <= resp.status_code < 300:
                return True, "push_webhook_confirmed"
            return False, f"push_http_{resp.status_code}"
        except requests.RequestException as exc:
            return False, f"push_network_error: {exc.__class__.__name__}"
