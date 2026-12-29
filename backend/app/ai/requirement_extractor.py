import json

from pydantic import ValidationError

from app.ai.ai_service import get_ai_provider
from app.ai.schemas import ManufacturingRequirements
from app.ai.prompts.requirement_extraction import (
    REQUIREMENT_EXTRACTION_SYSTEM_PROMPT
)


MAX_BUSINESS_DESCRIPTION_LENGTH = 10000


FIELD_LABELS = {
    "material": "Material",
    "quantity": "Order quantity",
    "deadline_days": "Delivery deadline",
    "material_grade": "Material grade",
    "manufacturing_process": "Manufacturing process",
    "dimensions": "Component dimensions"
}


def normalise_missing_information(items: list[str]) -> list[str]:

    result = []
    seen = set()

    for item in items:

        cleaned = item.strip()
        key = cleaned.lower()

        if "grade" in key:
            canonical = "Material grade"

        elif "dimension" in key or "measurement" in key:
            canonical = "Component dimensions"

        elif "manufacturing process" in key or "production process" in key:
            canonical = "Manufacturing process"

        elif "quantity" in key:
            canonical = "Order quantity"

        elif "deadline" in key:
            canonical = "Delivery deadline"

        else:
            canonical = cleaned

        canonical_key = canonical.lower()

        if canonical_key not in seen:
            result.append(canonical)
            seen.add(canonical_key)

    return result


def finalise_requirements(data: dict) -> ManufacturingRequirements:

    requirements = ManufacturingRequirements.model_validate(data)

    missing = normalise_missing_information(
        requirements.missing_information
    )

    for field, label in FIELD_LABELS.items():

        value = getattr(requirements, field)

        if value is None or (
            isinstance(value, str) and not value.strip()
        ):
            if label.lower() not in [item.lower() for item in missing]:
                missing.append(label)

    requirements.missing_information = missing

    return requirements


async def extract_requirements(
    business_description: str
) -> ManufacturingRequirements:

    if not isinstance(business_description, str):
        raise ValueError("Business description must be a string.")

    if not business_description.strip():
        raise ValueError("Business description cannot be empty.")

    if len(business_description) > MAX_BUSINESS_DESCRIPTION_LENGTH:
        raise ValueError(
            f"Business description exceeds the maximum allowed "
            f"length of {MAX_BUSINESS_DESCRIPTION_LENGTH:,} characters."
        )

    ai = get_ai_provider()

    prompt = f"""
Extract manufacturing requirements from this business request:

{business_description}

Extract only explicitly provided information.
Use null for unknown fields.
Use empty arrays for unknown list fields.
"""

    schema = ManufacturingRequirements.model_json_schema()

    response = await ai.generate_structured(
        prompt=prompt,
        schema=schema,
        system_prompt=REQUIREMENT_EXTRACTION_SYSTEM_PROMPT
    )

    try:
        data = json.loads(response)

        if not isinstance(data, dict):
            raise ValueError("AI response must be a JSON object.")

        return finalise_requirements(data)

    except ValidationError as exc:
        raise ValueError(
            f"AI returned invalid manufacturing requirements: {exc}"
        ) from exc

    except json.JSONDecodeError as exc:
        raise ValueError(
            f"AI returned malformed JSON: {exc}"
        ) from exc
