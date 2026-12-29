from abc import ABC, abstractmethod


class BaseAIProvider(ABC):

    @abstractmethod
    async def generate_text(
        self,
        prompt: str,
        system_prompt: str | None = None
    ) -> str:
        pass

    @abstractmethod
    async def generate_structured(
        self,
        prompt: str,
        schema: dict,
        system_prompt: str | None = None
    ) -> str:
        pass

    async def generate_vision_structured(
        self,
        prompt: str,
        schema: dict,
        images: list[str],
        system_prompt: str | None = None
    ) -> str:

        raise NotImplementedError(
            "This AI provider does not support vision analysis."
        )
