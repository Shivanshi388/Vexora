from pydantic import BaseModel, Field

from app.ai.requirement_extractor import extract_requirements

from app.ai.unified_manufacturing_intelligence import (
    analyse_manufacturing_request,
    UnifiedManufacturingIntelligence
)


class ManufacturingAnalysisRequest(BaseModel):

    description: str = Field(
        min_length=1,
        description="Natural-language manufacturing order description."
    )


class ManufacturingAnalysisResponse(BaseModel):

    original_description: str

    intelligence: UnifiedManufacturingIntelligence


async def analyse_business_request(
    description: str
) -> ManufacturingAnalysisResponse:

    if not description.strip():

        raise ValueError(
            "Manufacturing request cannot be empty."
        )

    # Stage 1: Extract structured requirements.
    requirements = await extract_requirements(description)

    # Stage 2: Analyse manufacturing requirements.
    intelligence = analyse_manufacturing_request(
        requirements
    )

    # Stage 3: Return a unified result.
    return ManufacturingAnalysisResponse(
        original_description=description,
        intelligence=intelligence
    )
