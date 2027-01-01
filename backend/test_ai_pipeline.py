import asyncio
from unittest.mock import AsyncMock, patch

from app.ai.schemas import ManufacturingRequirements
from app.ai.ai_pipeline import analyse_business_request


def test_complete_pipeline():

    async def run_test():

        mock_requirements = ManufacturingRequirements(
            material="Aluminium",
            quantity=5000,
            industry="Automotive",
            manufacturing_process="CNC machining",
            deadline_days=15,
            component_description="Precision automotive component"
        )

        with patch(
            "app.ai.ai_pipeline.extract_requirements",
            new_callable=AsyncMock
        ) as mock_extractor:

            mock_extractor.return_value = mock_requirements

            result = await analyse_business_request(
                "We need 5000 precision aluminium components "
                "for automotive assemblies within 15 days."
            )

            assert mock_extractor.called

            assert result.intelligence.requirements.material == "Aluminium"

            assert result.intelligence.process_analyses[0].process == (
                "CNC machining"
            )

            assert result.intelligence.process_analyses[0].compatibility.status == (
                "compatible"
            )

            assert len(
                result.intelligence.process_analyses[0].machine_categories
            ) == 2

    asyncio.run(run_test())


def test_empty_request():

    async def run_test():

        try:
            await analyse_business_request("   ")
            assert False, "Empty request should have failed."

        except ValueError:
            pass

    asyncio.run(run_test())


def test_json_serialisation():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        manufacturing_process="CNC machining",
        quantity=5000
    )

    from app.ai.unified_manufacturing_intelligence import (
        analyse_manufacturing_request
    )

    intelligence = analyse_manufacturing_request(requirements)

    json_output = intelligence.model_dump_json()

    assert isinstance(json_output, str)
    assert "CNC machining" in json_output
    assert "Aluminium" in json_output
