import asyncio

from app.ai.extraction_service import RequirementExtractionService


async def main():

    service = RequirementExtractionService()

    description = """
    We are an automotive parts manufacturer.
    We need 5000 aluminium brackets delivered within 15 days.
    The parts will be used in automobile assemblies.
    """

    print("\n========== VEXORA REQUIREMENT EXTRACTION ==========\n")
    print("CUSTOMER REQUEST:")
    print(description)

    print("\nExtracting requirements using AI...\n")

    result = await service.extract(description)

    print("STRUCTURED AI OUTPUT:\n")
    print(result.model_dump_json(indent=4))

    print("\nCLARIFICATION REQUIRED:", result.clarification_needed)
    print("\nEXTRACTION SUCCESSFUL!")


if __name__ == "__main__":
    asyncio.run(main())
