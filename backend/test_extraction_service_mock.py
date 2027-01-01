import asyncio
from unittest.mock import AsyncMock, patch

from app.ai.extraction_service import RequirementExtractionService
from app.ai.schemas import ManufacturingRequirements


async def main():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        component_description="Automotive aluminium brackets",
        industry="Automotive",
        quantity=5000,
        deadline_days=15,
        missing_information=[
            "Material grade",
            "Component dimensions",
            "Manufacturing process"
        ]
    )

    with patch(
        "app.ai.extraction_service.extract_requirements",
        new_callable=AsyncMock,
        return_value=requirements
    ) as mock_extract:

        service = RequirementExtractionService()

        result = await service.extract(
            "We need 5000 aluminium brackets."
        )

        assert result.requirements.quantity == 5000
        assert result.clarification_needed is True
        assert len(result.clarification_questions) == 3
        mock_extract.assert_awaited_once()

    print("TEST 1 PASSED: Legacy extraction service delegates correctly")
    print("TEST 2 PASSED: Requirements preserved")
    print("TEST 3 PASSED: Clarification questions generated")
    print("TEST 4 PASSED: No additional model request")

    print("\nCONSOLIDATED EXTRACTION SERVICE VERIFIED!")


asyncio.run(main())
