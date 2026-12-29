from functools import lru_cache

from app.core.config import get_settings
from app.ai.providers.base import BaseAIProvider
from app.ai.providers.ollama_provider import OllamaProvider
from app.ai.providers.gemini_provider import GeminiProvider


@lru_cache
def get_ai_provider() -> BaseAIProvider:

    settings = get_settings()

    provider_name = settings.AI_PROVIDER.lower().strip()

    if provider_name == "ollama":
        return OllamaProvider(
            model=settings.OLLAMA_MODEL,
            base_url=settings.OLLAMA_BASE_URL
        )

    if provider_name == "gemini":
        return GeminiProvider(
            api_key=settings.GEMINI_API_KEY,
            model=settings.GEMINI_MODEL
        )

    raise ValueError(
        f"Unsupported AI provider: {provider_name}"
    )
