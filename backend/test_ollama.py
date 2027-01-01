import asyncio

from app.ai.providers.ollama_provider import OllamaProvider


async def main():

    ai = OllamaProvider()

    response = await ai.generate_text(
        prompt=(
            "A business needs 5000 aluminium components "
            "within 15 days. What information should "
            "VEXORA collect before finding factories?"
        ),
        system_prompt=(
            "You are VEXORA, an intelligent manufacturing "
            "coordination assistant."
        )
    )

    print("\n========== VEXORA AI RESPONSE ==========\n")
    print(response)
    print("\n========================================\n")


if __name__ == "__main__":
    asyncio.run(main())
