import logging

import httpx

from app.ai.providers.base import BaseAIProvider


logger = logging.getLogger(__name__)


class OllamaProvider(BaseAIProvider):

    def __init__(
        self,
        model: str = "qwen3.5:4b",
        base_url: str = "http://localhost:11434"
    ):
        self.model = model
        self.base_url = base_url.rstrip("/")

    @staticmethod
    def _extract_content(data: dict, response_type: str) -> str:

        if not isinstance(data, dict):
            raise RuntimeError(
                "Ollama returned an invalid response format."
            )

        message = data.get("message")

        if not isinstance(message, dict):
            raise RuntimeError(
                "Ollama response is missing a valid message object."
            )

        content = message.get("content")

        if not isinstance(content, str) or not content.strip():
            raise RuntimeError(
                f"Ollama returned an empty or invalid {response_type} response."
            )

        return content.strip()

    async def _send_request(self, payload: dict) -> dict:

        timeout = httpx.Timeout(
            connect=10.0,
            read=300.0,
            write=30.0,
            pool=10.0
        )

        try:
            async with httpx.AsyncClient(timeout=timeout) as client:

                logger.info("Connecting to VEXORA local AI.")

                response = await client.post(
                    f"{self.base_url}/api/chat",
                    json=payload
                )

                response.raise_for_status()

                try:
                    data = response.json()
                except ValueError as exc:
                    raise RuntimeError(
                        "Ollama returned invalid JSON."
                    ) from exc

                if not isinstance(data, dict):
                    raise RuntimeError(
                        "Ollama returned an invalid response format."
                    )

                return data

        except httpx.ConnectError as exc:
            raise RuntimeError(
                "Cannot connect to Ollama. Check whether it is running."
            ) from exc

        except httpx.TimeoutException as exc:
            raise RuntimeError(
                "Ollama request timed out."
            ) from exc

        except httpx.HTTPStatusError as exc:
            raise RuntimeError(
                f"Ollama HTTP error: {exc.response.status_code}"
            ) from exc

    async def generate_text(
        self,
        prompt: str,
        system_prompt: str | None = None
    ) -> str:

        messages = []

        if system_prompt:
            messages.append({
                "role": "system",
                "content": system_prompt
            })

        messages.append({
            "role": "user",
            "content": prompt
        })

        payload = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "think": False,
            "options": {
                "temperature": 0.2,
                "num_predict": 1024
            }
        }

        data = await self._send_request(payload)

        return self._extract_content(data, "text")

    async def generate_structured(
        self,
        prompt: str,
        schema: dict,
        system_prompt: str | None = None
    ) -> str:

        messages = []

        if system_prompt:
            messages.append({
                "role": "system",
                "content": system_prompt
            })

        messages.append({
            "role": "user",
            "content": prompt
        })

        payload = {
            "model": self.model,
            "messages": messages,
            "format": schema,
            "stream": False,
            "think": False,
            "options": {
                "temperature": 0,
                "num_predict": 1024
            }
        }

        data = await self._send_request(payload)

        return self._extract_content(data, "structured")

    async def generate_vision_structured(
        self,
        prompt: str,
        schema: dict,
        images: list[str],
        system_prompt: str | None = None
    ) -> str:

        if not images:
            raise ValueError(
                "At least one image is required for vision analysis."
            )

        messages = []

        if system_prompt:
            messages.append({
                "role": "system",
                "content": system_prompt
            })

        messages.append({
            "role": "user",
            "content": prompt,
            "images": images
        })

        payload = {
            "model": self.model,
            "messages": messages,
            "format": schema,
            "stream": False,
            "think": False,
            "options": {
                "temperature": 0,
                "num_predict": 2048
            }
        }

        data = await self._send_request(payload)

        return self._extract_content(data, "vision")
