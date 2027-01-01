from pathlib import Path

from pydantic import BaseModel, Field

from app.ai.schemas import ManufacturingRequirements

from app.ai.requirement_extractor import extract_requirements

from app.ai.drawing_analyser import analyse_drawing

from app.ai.drawing_schema import DrawingSpecifications

from app.ai.unified_manufacturing_intelligence import (
    analyse_manufacturing_request,
    UnifiedManufacturingIntelligence
)


class DrawingManufacturingAnalysisResponse(BaseModel):

    original_description: str

    drawing_specifications: DrawingSpecifications

    intelligence: UnifiedManufacturingIntelligence

    source_conflicts: list[str] = Field(
        default_factory=list
    )


def merge_drawing_requirements(
    requirements: ManufacturingRequirements,
    drawing: DrawingSpecifications
) -> tuple[ManufacturingRequirements, list[str]]:

    conflicts = []

    updates = {}

    # Map drawing fields to manufacturing requirement fields.
    scalar_mapping = {
        "material": drawing.material,
        "material_grade": drawing.material_grade,
        "surface_finish": drawing.surface_finish,
        "component_description": drawing.component_description
    }

    for field, drawing_value in scalar_mapping.items():

        if not drawing_value or not drawing_value.strip():

            continue

        existing_value = getattr(requirements, field)

        if not existing_value:

            updates[field] = drawing_value

        elif existing_value.strip().lower() != drawing_value.strip().lower():

            conflicts.append(
                f"{field}: Business description states "
                f"'{existing_value}', while the drawing states "
                f"'{drawing_value}'."
            )

    # Dimensions are represented as a string in the main schema.
    if drawing.dimensions:

        drawing_dimensions = "; ".join(drawing.dimensions)

        if not requirements.dimensions:

            updates["dimensions"] = drawing_dimensions

        elif requirements.dimensions.strip().lower() != (
            drawing_dimensions.strip().lower()
        ):

            conflicts.append(
                "Dimensions: Business description and drawing "
                "contain different dimension information."
            )

    # Tolerances are also represented as a string.
    if drawing.tolerances:

        drawing_tolerances = "; ".join(drawing.tolerances)

        if not requirements.tolerances:

            updates["tolerances"] = drawing_tolerances

        elif requirements.tolerances.strip().lower() != (
            drawing_tolerances.strip().lower()
        ):

            conflicts.append(
                "Tolerances: Business description and drawing "
                "contain different tolerance information."
            )

    # Preserve missing information from both sources.
    missing = list(requirements.missing_information)

    for item in drawing.missing_information:

        if item.lower() not in [
            existing.lower() for existing in missing
        ]:

            missing.append(item)

    updates["missing_information"] = missing

    # Record source conflicts in additional notes.
    if conflicts:

        existing_notes = requirements.additional_notes or ""

        conflict_notes = "\n".join(conflicts)

        updates["additional_notes"] = (
            existing_notes
            + ("\n" if existing_notes else "")
            + "SOURCE CONFLICTS:\n"
            + conflict_notes
        )

    merged = requirements.model_copy(
        update=updates
    )

    # Remove missing-information entries that are now populated.
    known_labels = {
        "material": "material",
        "material grade": "material_grade",
        "component dimensions": "dimensions",
        "dimensions": "dimensions",
        "tolerances": "tolerances",
        "surface finish": "surface_finish",
        "component description": "component_description"
    }

    filtered_missing = []

    for item in merged.missing_information:

        field = known_labels.get(item.strip().lower())

        if field and getattr(merged, field):

            continue

        filtered_missing.append(item)

    merged.missing_information = filtered_missing

    return merged, conflicts


async def analyse_business_request_with_drawing(
    description: str,
    drawing_path: str | Path
) -> DrawingManufacturingAnalysisResponse:

    if not description.strip():

        raise ValueError(
            "Manufacturing description cannot be empty."
        )

    # Stage 1: Extract requirements from business description.
    requirements = await extract_requirements(description)

    # Stage 2: Analyse attached engineering drawing.
    drawing = await analyse_drawing(drawing_path)

    # Stage 3: Combine information from both sources.
    merged_requirements, conflicts = merge_drawing_requirements(
        requirements,
        drawing
    )

    # Stage 4: Run manufacturing intelligence.
    intelligence = analyse_manufacturing_request(
        merged_requirements
    )

    # Stage 5: Flag uncertain drawing specifications.
    if drawing.uncertain_specifications:

        intelligence.needs_clarification = True

        uncertainty_questions = [
            f"Please verify this uncertain drawing specification: {item}"
            for item in drawing.uncertain_specifications
        ]

        existing_questions = list(
            intelligence.clarification_questions
        )

        seen = {
            question.strip().lower()
            for question in existing_questions
        }

        for question in uncertainty_questions:

            if question.strip().lower() not in seen:
                existing_questions.append(question)
                seen.add(question.strip().lower())

        intelligence.clarification_questions = existing_questions

    # Stage 6: Flag source conflicts for clarification.
    if conflicts:

        intelligence.needs_clarification = True

        intelligence.clarification_questions = list(
            intelligence.clarification_questions
        ) + [
            "Please resolve the differences between "
            "the business description and engineering drawing."
        ]

    return DrawingManufacturingAnalysisResponse(
        original_description=description,
        drawing_specifications=drawing,
        intelligence=intelligence,
        source_conflicts=conflicts
    )
