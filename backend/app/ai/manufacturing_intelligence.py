from pydantic import BaseModel, Field


class MachineCategoryMatch(BaseModel):
    category: str
    purpose: str
    required_process: str


class ManufacturingIntelligenceResult(BaseModel):
    confirmed_process: str | None = None
    machine_categories: list[MachineCategoryMatch] = Field(
        default_factory=list
    )
    needs_clarification: bool = False
    clarification_questions: list[str] = Field(
        default_factory=list
    )
    notes: list[str] = Field(default_factory=list)


# Explicit process aliases. We do not infer a process from
# material or industry alone.
PROCESS_ALIASES = {
    "cnc machining": "CNC machining",
    "cnc milling": "CNC machining",
    "cnc turning": "CNC machining",
    "machining": "CNC machining",

    "aluminium extrusion": "Aluminium extrusion",
    "aluminum extrusion": "Aluminium extrusion",
    "extrusion": "Aluminium extrusion",

    "die casting": "Die casting",
    "aluminium die casting": "Die casting",
    "aluminum die casting": "Die casting",

    "sheet metal fabrication": "Sheet metal fabrication",
    "sheet metal forming": "Sheet metal fabrication",
    "stamping": "Sheet metal fabrication",

    "sand casting": "Sand casting",
    "investment casting": "Investment casting"
}


# Machine categories associated with confirmed processes.
PROCESS_MACHINE_MAP = {
    "CNC machining": [
        MachineCategoryMatch(
            category="CNC milling machine",
            purpose="Machine component features using rotating cutting tools.",
            required_process="CNC machining"
        ),
        MachineCategoryMatch(
            category="CNC turning machine",
            purpose="Machine rotational features on a workpiece.",
            required_process="CNC machining"
        )
    ],

    "Aluminium extrusion": [
        MachineCategoryMatch(
            category="Aluminium extrusion press",
            purpose="Force heated aluminium billet through a shaped die.",
            required_process="Aluminium extrusion"
        ),
        MachineCategoryMatch(
            category="Industrial cutting saw",
            purpose="Cut extruded profiles to required lengths.",
            required_process="Aluminium extrusion"
        )
    ],

    "Die casting": [
        MachineCategoryMatch(
            category="High-pressure die casting machine",
            purpose="Inject molten aluminium into a metal die.",
            required_process="Die casting"
        ),
        MachineCategoryMatch(
            category="Trimming press",
            purpose="Remove excess material from cast components.",
            required_process="Die casting"
        )
    ],

    "Sheet metal fabrication": [
        MachineCategoryMatch(
            category="CNC laser cutting machine",
            purpose="Cut sheet material into required profiles.",
            required_process="Sheet metal fabrication"
        ),
        MachineCategoryMatch(
            category="CNC press brake",
            purpose="Bend sheet material into the required shape.",
            required_process="Sheet metal fabrication"
        ),
        MachineCategoryMatch(
            category="Stamping press",
            purpose="Form sheet metal using dies.",
            required_process="Sheet metal fabrication"
        )
    ],

    "Sand casting": [
        MachineCategoryMatch(
            category="Sand casting equipment",
            purpose="Produce moulds and cast metal components.",
            required_process="Sand casting"
        )
    ],

    "Investment casting": [
        MachineCategoryMatch(
            category="Investment casting equipment",
            purpose="Produce precision components using expendable patterns.",
            required_process="Investment casting"
        )
    ]
}


def normalise_process(process: str) -> str | None:

    cleaned = process.strip().lower()

    return PROCESS_ALIASES.get(cleaned)


def infer_machine_categories(
    requirements
) -> ManufacturingIntelligenceResult:
    """
    Map an explicitly provided manufacturing process
    to relevant machine categories.

    Does not guess a manufacturing process.
    """

    process = requirements.manufacturing_process

    if not process or not process.strip():

        return ManufacturingIntelligenceResult(
            needs_clarification=True,
            clarification_questions=[
                "Which manufacturing process is required?",
                "Can you provide component drawings or dimensions?",
                "Are there specific tolerances or surface finish requirements?"
            ],
            notes=[
                "A manufacturing process has not been confirmed.",
                "Machine categories cannot be reliably selected yet.",
                "Material and industry alone are insufficient to determine the process."
            ]
        )

    canonical_process = normalise_process(process)

    if canonical_process is None:

        return ManufacturingIntelligenceResult(
            confirmed_process=process,
            needs_clarification=True,
            clarification_questions=[
                "Please confirm the exact manufacturing process.",
                "Can you provide more details about the production method?"
            ],
            notes=[
                "The supplied process is not currently supported by the machine mapping database.",
                "No machine categories have been assigned."
            ]
        )

    return ManufacturingIntelligenceResult(
        confirmed_process=canonical_process,
        machine_categories=PROCESS_MACHINE_MAP[canonical_process],
        needs_clarification=False,
        notes=[
            "Machine categories were mapped from the confirmed manufacturing process.",
            "Actual machine suitability must still be checked against technical specifications and capacity."
        ]
    )
