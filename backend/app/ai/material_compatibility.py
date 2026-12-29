from pydantic import BaseModel, Field


class MaterialCompatibilityResult(BaseModel):

    material: str | None = None
    process: str
    status: str

    explanation: str

    limitations: list[str] = Field(default_factory=list)


# These rules cover broad material families, not individual grades.
PROCESS_MATERIAL_COMPATIBILITY = {

    "CNC machining": [
        "aluminium",
        "steel",
        "stainless steel",
        "copper",
        "brass",
        "titanium",
        "plastic"
    ],

    "Aluminium extrusion": [
        "aluminium"
    ],

    "Die casting": [
        "aluminium",
        "zinc",
        "magnesium"
    ],

    "Sheet metal fabrication": [
        "aluminium",
        "steel",
        "stainless steel",
        "copper"
    ],

    "Sand casting": [
        "aluminium",
        "steel",
        "cast iron",
        "copper",
        "bronze"
    ],

    "Investment casting": [
        "steel",
        "stainless steel",
        "aluminium",
        "titanium",
        "copper"
    ]
}


def normalise_material(material: str) -> str:

    value = material.lower().strip()

    aliases = {
        "aluminum": "aluminium",
        "aluminum alloy": "aluminium",
        "aluminium alloy": "aluminium",
        "mild steel": "steel",
        "carbon steel": "steel",
        "stainless": "stainless steel",
        "ss": "stainless steel",
        "cast iron": "cast iron",
        "brass alloy": "brass",
        "bronze alloy": "bronze",
        "plastic polymer": "plastic"
    }

    return aliases.get(value, value)


def check_material_compatibility(
    material: str | None,
    process: str
) -> MaterialCompatibilityResult:

    from app.ai.manufacturing_intelligence import normalise_process

    normalised_process = normalise_process(process)

    if not normalised_process:

        return MaterialCompatibilityResult(
            material=material,
            process=process,
            status="needs_review",
            explanation=(
                "The manufacturing process is not supported "
                "by the current compatibility rules."
            ),
            limitations=[
                "A technical manufacturing review is required."
            ]
        )

    if not material or not material.strip():

        return MaterialCompatibilityResult(
            material=None,
            process=normalised_process,
            status="needs_review",
            explanation=(
                "Material information is missing. "
                "Compatibility cannot be evaluated."
            ),
            limitations=[
                "Provide the material and grade."
            ]
        )

    normalised_material = normalise_material(material)

    supported_materials = PROCESS_MATERIAL_COMPATIBILITY[
        normalised_process
    ]

    if normalised_material not in supported_materials:

        return MaterialCompatibilityResult(
            material=material,
            process=normalised_process,
            status="needs_review",
            explanation=(
                f"The material '{material}' is not covered by "
                f"the current rules for {normalised_process}."
            ),
            limitations=[
                "This does not prove that the process is impossible.",
                "A material and process specialist should verify suitability."
            ]
        )

    return MaterialCompatibilityResult(
        material=material,
        process=normalised_process,
        status="compatible",
        explanation=(
            f"The material family '{normalised_material}' is "
            f"listed as compatible with {normalised_process}."
        ),
        limitations=[
            "Specific grade and alloy suitability is not verified.",
            "Machine capability and technical specifications "
            "must still be checked.",
            "Production parameters require engineering validation."
        ]
    )
