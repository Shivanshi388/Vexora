from pydantic import BaseModel, Field

from app.ai.schemas import ManufacturingRequirements

from app.ai.process_recommender import (
    recommend_processes,
    ProcessRecommendationResult,
    ProcessCandidate
)

from app.ai.material_compatibility import (
    check_material_compatibility,
    MaterialCompatibilityResult
)

from app.ai.manufacturing_intelligence import (
    infer_machine_categories,
    MachineCategoryMatch
)


class ProcessAnalysis(BaseModel):

    process: str

    compatibility: MaterialCompatibilityResult

    machine_categories: list[MachineCategoryMatch] = Field(
        default_factory=list
    )


class UnifiedManufacturingIntelligence(BaseModel):

    requirements: ManufacturingRequirements

    process_recommendation: ProcessRecommendationResult

    process_analyses: list[ProcessAnalysis] = Field(
        default_factory=list
    )

    needs_clarification: bool = False

    clarification_questions: list[str] = Field(
        default_factory=list
    )

    notes: list[str] = Field(
        default_factory=list
    )


def unique_items(items: list[str]) -> list[str]:

    result = []
    seen = set()

    for item in items:

        cleaned = item.strip()

        if cleaned and cleaned.lower() not in seen:

            result.append(cleaned)
            seen.add(cleaned.lower())

    return result


def analyse_process(
    requirements: ManufacturingRequirements,
    process: str
) -> ProcessAnalysis:

    compatibility = check_material_compatibility(
        material=requirements.material,
        process=process
    )

    updated_requirements = requirements.model_copy(
        update={
            "manufacturing_process": process
        }
    )

    machine_result = infer_machine_categories(
        updated_requirements
    )

    return ProcessAnalysis(
        process=process,
        compatibility=compatibility,
        machine_categories=machine_result.machine_categories
    )


def analyse_manufacturing_request(
    requirements: ManufacturingRequirements
) -> UnifiedManufacturingIntelligence:

    recommendation = recommend_processes(requirements)

    analyses = []
    questions = list(
        recommendation.clarification_questions
    )
    notes = list(recommendation.notes)

    # Explicitly confirmed process.
    if recommendation.confirmed_process:

        analyses.append(
            analyse_process(
                requirements,
                recommendation.confirmed_process
            )
        )

    # Preliminary process candidates.
    for candidate in recommendation.candidates:

        analyses.append(
            analyse_process(
                requirements,
                candidate.process
            )
        )

    # Add compatibility and machine-related clarification.
    for analysis in analyses:

        if analysis.compatibility.status != "compatible":

            questions.append(
                f"Please verify material suitability for "
                f"{analysis.process}."
            )

        if not analysis.machine_categories:

            questions.append(
                f"Machine categories could not be established "
                f"for {analysis.process}."
            )

    if not analyses:

        notes.append(
            "No process could be analysed with the available information."
        )

    return UnifiedManufacturingIntelligence(
        requirements=requirements,
        process_recommendation=recommendation,
        process_analyses=analyses,
        needs_clarification=(
            recommendation.needs_clarification
            or any(
                item.compatibility.status != "compatible"
                or not item.machine_categories
                for item in analyses
            )
        ),
        clarification_questions=unique_items(questions),
        notes=unique_items(notes)
    )
