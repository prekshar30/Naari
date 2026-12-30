from typing import Any, Dict, Tuple
import requests

from .config import Settings


class SupabaseRepository:
    """
    Server-side Supabase persistence helper using service-role key.
    Never called from frontend; degrades honestly when env vars are unset.
    """

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @property
    def is_configured(self) -> bool:
        return self.settings.has_supabase

    def _headers(self, prefer: str = "return=representation") -> Dict[str, str]:
        return {
            "apikey": self.settings.supabase_service_role_key,
            "Authorization": f"Bearer {self.settings.supabase_service_role_key}",
            "Content-Type": "application/json",
            "Prefer": prefer,
        }

    def insert_row(self, table: str, payload: Dict[str, Any]) -> Tuple[bool, str]:
        if not self.is_configured:
            return False, "supabase_not_configured"

        url = f"{self.settings.supabase_url}/rest/v1/{table}"
        try:
            resp = requests.post(
                url, headers=self._headers(), json=payload, timeout=8
            )
            if 200 <= resp.status_code < 300:
                return True, "persisted"
            return False, f"supabase_http_{resp.status_code}"
        except requests.RequestException as exc:
            return False, f"supabase_network_error: {exc.__class__.__name__}"

    def upsert_row(
        self, table: str, payload: Dict[str, Any], on_conflict: str = "id"
    ) -> Tuple[bool, str]:
        if not self.is_configured:
            return False, "supabase_not_configured"

        url = f"{self.settings.supabase_url}/rest/v1/{table}"
        try:
            resp = requests.post(
                url,
                headers=self._headers(prefer="resolution=merge-duplicates,return=representation"),
                params={"on_conflict": on_conflict},
                json=payload,
                timeout=8,
            )
            if 200 <= resp.status_code < 300:
                return True, "persisted"
            return False, f"supabase_http_{resp.status_code}"
        except requests.RequestException as exc:
            return False, f"supabase_network_error: {exc.__class__.__name__}"

    def update_rows(
        self, table: str, filters: Dict[str, str], updates: Dict[str, Any]
    ) -> Tuple[bool, str]:
        if not self.is_configured:
            return False, "supabase_not_configured"

        params = {k: f"eq.{v}" for k, v in filters.items()}
        url = f"{self.settings.supabase_url}/rest/v1/{table}"
        try:
            resp = requests.patch(
                url, headers=self._headers(), params=params, json=updates, timeout=8
            )
            if 200 <= resp.status_code < 300:
                return True, "updated"
            return False, f"supabase_http_{resp.status_code}"
        except requests.RequestException as exc:
            return False, f"supabase_network_error: {exc.__class__.__name__}"

    def fetch_rows(
        self, table: str, filters: Dict[str, str], limit: int = 50
    ) -> Tuple[bool, Any, str]:
        if not self.is_configured:
            return False, [], "supabase_not_configured"

        params = {k: f"eq.{v}" for k, v in filters.items()}
        params["limit"] = str(limit)
        url = f"{self.settings.supabase_url}/rest/v1/{table}"
        try:
            resp = requests.get(
                url, headers=self._headers(), params=params, timeout=8
            )
            if 200 <= resp.status_code < 300:
                return True, resp.json(), "ok"
            return False, [], f"supabase_http_{resp.status_code}"
        except requests.RequestException as exc:
            return False, [], f"supabase_network_error: {exc.__class__.__name__}"
