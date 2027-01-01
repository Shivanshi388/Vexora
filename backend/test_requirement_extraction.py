import asyncio

from app.ai.requirement_extractor import extract_requirements


async def main():

    business_request = """
    We are an automotive parts manufacturer.

    We need 5000 aluminium components delivered within 15 days.
    The components will be used in vehicle assemblies.
    We have not finalised the aluminium grade or dimensions yet.
    """

    print("\n========== VEXORA AI EXTRACTION ==========\n")

    requirements = await extract_requirements(business_request)

    print("EXTRACTED MANUFACTURING REQUIREMENTS:\n")
    print(requirements.model_dump_json(indent=4))

    print("\n========== EXTRACTION SUMMARY ==========\n")

    print("Material:", requirements.material)
    print("Quantity:", requirements.quantity)
    print("Industry:", requirements.industry)
    print("Deadline:", requirements.deadline_days)
    print("Manufacturing process:", requirements.manufacturing_process)

    print("\nMissing information:")
    for item in requirements.missing_information:
        print("-", item)

    print("\nPydantic validation: PASSED")


if __name__ == "__main__":
    asyncio.run(main())
