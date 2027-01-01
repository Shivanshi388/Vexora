import asyncio

from app.ai.extraction_service import RequirementExtractionService


TEST_CASES = [
    {
        "name": "CASE 1 - Incomplete request",
        "description": (
            "I need aluminium brackets manufactured. "
            "Can someone deliver them?"
        )
    },
    {
        "name": "CASE 2 - Detailed request",
        "description": (
            "We need 2500 stainless steel shafts made using "
            "CNC turning. Material grade SS 304. Dimensions "
            "are 200 mm length and 25 mm diameter. Tolerance "
            "is plus or minus 0.05 mm. Delivery required "
            "within 20 days in Pune. Budget is 450 rupees "
            "per component."
        )
    },
    {
        "name": "CASE 3 - Ambiguous request",
        "description": (
            "We need around 1000 metal components quickly "
            "for our automobile business. They should be "
            "strong and reasonably priced."
        )
    }
]


async def main():

    service = RequirementExtractionService()

    for case in TEST_CASES:

        print("\n" + "=" * 65)
        print(case["name"])
        print("=" * 65)

        print("\nINPUT:")
        print(case["description"])

        try:
            result = await service.extract(case["description"])

            print("\nEXTRACTED DATA:")
            print(result.model_dump_json(indent=4))

            print("\nVALIDATION: PASSED")

        except Exception as exc:
            print("\nVALIDATION: FAILED")
            print("ERROR:", exc)


if __name__ == "__main__":
    asyncio.run(main())
