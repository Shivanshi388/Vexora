from pydantic import BaseModel, Field

from app.ai.schemas import ManufacturingRequirements
from app.ai.manufacturing_intelligence import normalise_process


class ProcessCandidate(BaseModel):

    process: str

    reason: str

    suitability_conditions: list[str] = Field(
        default_factory=list
    )


class ProcessRecommendationResult(BaseModel):

    confirmed_process: str | None = None

    candidates: list[ProcessCandidate] = Field(
        default_factory=list
    )

    needs_clarification: bool = False

    clarification_questions: list[str] = Field(
        default_factory=list
    )

    notes: list[str] = Field(
        default_factory=list
    )


def recommend_processes(
    requirements: ManufacturingRequirements
) -> ProcessRecommendationResult:

    process = requirements.manufacturing_process

    # Never replace an explicitly provided manufacturing process.
    if process and process.strip():

        normalised = normalise_process(process)

        if normalised:

            return ProcessRecommendationResult(
                confirmed_process=normalised,
                needs_clarification=False,
                notes=[
                    "The manufacturing process was explicitly "
                    "provided and recognised."
                ]
            )

        return ProcessRecommendationResult(
            needs_clarification=True,
            clarification_questions=[
                "Can you clarify the manufacturing process?"
            ],
            notes=[
                "The supplied process is not currently supported "
                "by VEXORA's process mapping."
            ]
        )

    material = (requirements.material or "").lower()

    description = (
        requirements.component_description or ""
    ).lower()

    candidates = []

    # CNC machining: only suggest when precision or machining
    # requirements are indicated.
    if any(word in description for word in [
        "precision",
        "machined",
        "machining",
        "tight tolerance",
        "holes",
        "threads"
    ]):

        candidates.append(
            ProcessCandidate(
                process="CNC machining",
                reason=(
                    "The description mentions machining or "
                    "features that may require precision machining."
                ),
                suitability_conditions=[
                    "Confirm dimensions and tolerances.",
                    "Confirm the component geometry."
                ]
            )
        )

    # Aluminium extrusion: profile-related descriptions.
    if "aluminium" in material or "aluminum" in material:

        if any(word in description for word in [
            "profile",
            "extruded",
            "cross-section",
            "structural section"
        ]):

            candidates.append(
                ProcessCandidate(
                    process="Aluminium extrusion",
                    reason=(
                        "The description suggests a component "
                        "with a potentially consistent cross-section."
                    ),
                    suitability_conditions=[
                        "Confirm the required cross-sectional profile.",
                        "Confirm dimensions and material grade."
                    ]
                )
            )

        # Die casting: only when casting is explicitly suggested.
        if any(word in description for word in [
            "die cast",
            "cast component",
            "casting"
        ]):

            candidates.append(
                ProcessCandidate(
                    process="Die casting",
                    reason=(
                        "The description explicitly mentions "
                        "casting or die-cast components."
                    ),
                    suitability_conditions=[
                        "Confirm component geometry.",
                        "Confirm material grade and casting requirements."
                    ]
                )
            )

    # General uncertainty handling.
    if not candidates:

        return ProcessRecommendationResult(
            needs_clarification=True,
            clarification_questions=[
                "What is the shape and geometry of the component?",
                "Is the component a solid part, hollow part or profile?",
                "Are precision tolerances required?",
                "Can you provide a component drawing or reference image?"
            ],
            notes=[
                "Available information is insufficient to "
                "recommend a manufacturing process reliably.",
                "Material and industry alone do not establish "
                "the correct manufacturing process."
            ]
        )

    return ProcessRecommendationResult(
        candidates=candidates,
        needs_clarification=True,
        clarification_questions=[
            "Can you provide the component drawing or dimensions?",
            "What tolerances and surface finish are required?",
            "Is the component solid, hollow or profile-shaped?"
        ],
        notes=[
            "These are preliminary process candidates, not "
            "confirmed manufacturing requirements.",
            "Final suitability requires technical evaluation."
        ]
    )
