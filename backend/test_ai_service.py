import asyncio

from app.core.config import get_settings
from app.ai.ai_service import get_ai_provider


async def main():

    settings = get_settings()

    print("\n========== VEXORA AI CONFIGURATION ==========")
    print("Selected provider:", settings.AI_PROVIDER)

    ai = get_ai_provider()

    print("Provider class:", type(ai).__name__)
    print("Model:", ai.model)

    print("\nTesting AI response...\n")

    response = await ai.generate_text(
        prompt="Explain VEXORA in two simple sentences.",
        system_prompt=(
            "You are VEXORA, an intelligent "
            "manufacturing coordination assistant."
        )
    )

    print("AI RESPONSE:")
    print(response)

    print("\n=============================================")


if __name__ == "__main__":
    asyncio.run(main())
