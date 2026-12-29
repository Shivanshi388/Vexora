import base64
import binascii

import httpx

from google import genai
from google.genai import errors, types

from app.ai.providers.base import BaseAIProvider


class GeminiProvider(BaseAIProvider):

    def __init__(
        self,
        api_key: str,
        model: str = "gemini-2.5-flash"
    ):
        if not api_key or not api_key.strip():
            raise ValueError(
                "Gemini API key is required when using Gemini."
            )

        self.model = model

        self.client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=120000
            )
        )

    async def _generate(
        self,
        contents,
        system_prompt: str | None = None,
        temperature: float = 0.2,
        schema: dict | None = None,
        max_output_tokens: int = 2048
    ) -> str:

        config_args = {
            "temperature": temperature,
            "max_output_tokens": max_output_tokens
        }

        if system_prompt:
            config_args["system_instruction"] = system_prompt

        if schema is not None:
            config_args["response_mime_type"] = "application/json"
            config_args["response_schema"] = schema

        config = types.GenerateContentConfig(**config_args)

        try:
            response = await self.client.aio.models.generate_content(
                model=self.model,
                contents=contents,
                config=config
            )

            result = response.text

            if not result or not result.strip():
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            return result.strip()

        except RuntimeError:
            raise

        except errors.APIError as exc:
            status_code = exc.code

            if status_code in (401, 403):
                message = (
                    "Gemini authentication or permission failure. "
                    "Check the API key and its permissions."
                )

            elif status_code == 429:
                message = (
                    "Gemini rate limit exceeded. "
                    "Please retry after a delay."
                )

            elif status_code == 408:
                message = (
                    "Gemini API request timed out."
                )

            elif status_code is not None and status_code >= 500:
                message = (
                    f"Gemini server error (HTTP {status_code}). "
                    "Please retry later."
                )

            elif status_code is not None and 400 <= status_code < 500:
                message = (
                    f"Gemini rejected the request (HTTP {status_code}). "
                    "Check the request configuration and input."
                )

            else:
                message = (
                    "Gemini returned an unexpected API error."
                )

            raise RuntimeError(message) from exc

        except httpx.TimeoutException as exc:
            raise RuntimeError(
                "Gemini network request timed out."
            ) from exc

        except TimeoutError as exc:
            raise RuntimeError(
                "Gemini request timed out."
            ) from exc

        except httpx.NetworkError as exc:
            raise RuntimeError(
                "Gemini network connection failed."
            ) from exc

        except httpx.TransportError as exc:
            raise RuntimeError(
                "Gemini transport error occurred."
            ) from exc

        except Exception as exc:
            raise RuntimeError(
                f"Gemini request failed: {type(exc).__name__}"
            ) from exc

    async def generate_text(
        self,
        prompt: str,
        system_prompt: str | None = None
    ) -> str:

        return await self._generate(
            contents=prompt,
            system_prompt=system_prompt,
            temperature=0.2,
            max_output_tokens=1024
        )

    async def generate_structured(
        self,
        prompt: str,
        schema: dict,
        system_prompt: str | None = None
    ) -> str:

        return await self._generate(
            contents=prompt,
            system_prompt=system_prompt,
            temperature=0,
            schema=schema,
            max_output_tokens=2048
        )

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

        image_parts = []

        for encoded_image in images:
            try:
                image_bytes = base64.b64decode(
                    encoded_image,
                    validate=True
                )
            except (binascii.Error, ValueError) as exc:
                raise ValueError(
                    "Invalid base64 image supplied to Gemini."
                ) from exc

            image_parts.append(
                types.Part.from_bytes(
                    data=image_bytes,
                    mime_type="image/jpeg"
                )
            )

        contents = [
            types.Part.from_text(text=prompt),
            *image_parts
        ]

        return await self._generate(
            contents=contents,
            system_prompt=system_prompt,
            temperature=0,
            schema=schema,
            max_output_tokens=4096
        )
