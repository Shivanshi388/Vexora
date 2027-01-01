import asyncio
from unittest.mock import AsyncMock, patch

from app.ai.schemas import ManufacturingRequirements
from app.ai.drawing_schema import DrawingSpecifications

from app.ai.drawing_pipeline import (
    analyse_business_request_with_drawing,
    merge_drawing_requirements
)


def test_merge_missing_requirements():

    requirements = ManufacturingRequirements(
        material=None,
        dimensions=None,
        tolerances=None,
        manufacturing_process="CNC machining",
        missing_information=[
            "Material",
            "Component dimensions",
            "Tolerances"
        ]
    )

    drawing = DrawingSpecifications(
        component_description="Aluminium bracket",
        material="Aluminium",
        material_grade=None,
        dimensions=["100 mm", "50 mm", "10 mm"],
        tolerances=["+/- 0.1 mm"],
        surface_finish=None,
        manufacturing_notes=[],
        missing_information=[
            "Material grade",
            "Surface finish"
        ]
    )

    merged, conflicts = merge_drawing_requirements(
        requirements,
        drawing
    )

    assert merged.material == "Aluminium"
    assert merged.dimensions == "100 mm; 50 mm; 10 mm"
    assert merged.tolerances == "+/- 0.1 mm"

    assert "Material" not in merged.missing_information
    assert "Component dimensions" not in merged.missing_information
    assert "Tolerances" not in merged.missing_information

    assert "Material grade" in merged.missing_information
    assert "Surface finish" in merged.missing_information

    assert not conflicts


def test_source_conflict():

    requirements = ManufacturingRequirements(
        material="Steel",
        dimensions="200 x 100 mm"
    )

    drawing = DrawingSpecifications(
        material="Aluminium",
        dimensions=["100 x 50 mm"]
    )

    merged, conflicts = merge_drawing_requirements(
        requirements,
        drawing
    )

    assert merged.material == "Steel"
    assert len(conflicts) == 2


def test_existing_information_preserved():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        material_grade="6061-T6",
        manufacturing_process="CNC machining",
        quantity=5000,
        deadline_days=15
    )

    drawing = DrawingSpecifications(
        material="Aluminium",
        material_grade=None,
        dimensions=["100 mm"],
        tolerances=["+/- 0.1 mm"]
    )

    merged, conflicts = merge_drawing_requirements(
        requirements,
        drawing
    )

    assert merged.material_grade == "6061-T6"
    assert merged.quantity == 5000
    assert merged.deadline_days == 15
    assert merged.dimensions == "100 mm"
    assert not conflicts


def test_complete_drawing_pipeline():

    async def run_test():

        mock_requirements = ManufacturingRequirements(
            material="Aluminium",
            quantity=5000,
            manufacturing_process="CNC machining",
            deadline_days=15
        )

        mock_drawing = DrawingSpecifications(
            component_description="Aluminium bracket",
            material="Aluminium",
            dimensions=["100 mm", "50 mm", "10 mm"],
            tolerances=["+/- 0.1 mm"],
            missing_information=["Material grade"]
        )

        with patch(
            "app.ai.drawing_pipeline.extract_requirements",
            new_callable=AsyncMock
        ) as mock_extractor, patch(
            "app.ai.drawing_pipeline.analyse_drawing",
            new_callable=AsyncMock
        ) as mock_analyser:

            mock_extractor.return_value = mock_requirements
            mock_analyser.return_value = mock_drawing

            result = await analyse_business_request_with_drawing(
                description="We need 5000 aluminium brackets.",
                drawing_path="sample.pdf"
            )

            assert result.intelligence.requirements.material == "Aluminium"

            assert result.intelligence.requirements.dimensions == (
                "100 mm; 50 mm; 10 mm"
            )

            assert len(result.intelligence.process_analyses) == 1

            mock_extractor.assert_awaited_once()
            mock_analyser.assert_awaited_once()

    asyncio.run(run_test())


def test_empty_description():

    async def run_test():

        try:
            await analyse_business_request_with_drawing(
                description=" ",
                drawing_path="sample.pdf"
            )

            assert False, "Expected ValueError"

        except ValueError:
            pass

    asyncio.run(run_test())


if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__, "-v"]))

def test_uncertain_drawing_triggers_clarification():

    async def run_test():

        mock_requirements = ManufacturingRequirements(
            material="Aluminium",
            quantity=500,
            manufacturing_process="CNC machining"
        )

        mock_drawing = DrawingSpecifications(
            component_description="Aluminium bracket",
            material="Aluminium",
            dimensions=["100 mm"],
            tolerances=[],
            uncertain_specifications=[
                "Possible hole diameter: 10.5 or 10.8 mm"
            ]
        )

        with patch(
            "app.ai.drawing_pipeline.extract_requirements",
            new_callable=AsyncMock
        ) as mock_extractor, patch(
            "app.ai.drawing_pipeline.analyse_drawing",
            new_callable=AsyncMock
        ) as mock_analyser:

            mock_extractor.return_value = mock_requirements
            mock_analyser.return_value = mock_drawing

            result = await analyse_business_request_with_drawing(
                description="We need 500 aluminium brackets.",
                drawing_path="sample.pdf"
            )

            assert result.intelligence.needs_clarification is True

            assert any(
                "10.5 or 10.8 mm" in question
                for question in result.intelligence.clarification_questions
            )

            assert result.intelligence.requirements.dimensions == "100 mm"

            assert result.drawing_specifications.uncertain_specifications == [
                "Possible hole diameter: 10.5 or 10.8 mm"
            ]

    asyncio.run(run_test())
