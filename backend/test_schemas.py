from app.ai.schemas import (
    ManufacturingRequirements,
    RequirementExtractionResponse
)


requirements = ManufacturingRequirements(
    product_description="Automotive aluminium brackets",
    material="Aluminium",
    industry="Automotive",
    quantity=5000,
    deadline_days=15,
    missing_information=[
        "Material grade",
        "Component dimensions",
        "Manufacturing process"
    ]
)

result = RequirementExtractionResponse(
    requirements=requirements,
    clarification_needed=True,
    clarification_questions=[
        "What aluminium grade is required?",
        "What are the component dimensions?",
        "Which manufacturing process is preferred?"
    ]
)

print("\nVEXORA REQUIREMENT SCHEMA TEST")
print("=" * 45)
print(result.model_dump_json(indent=4))
print("=" * 45)
print("\nSchema validation successful!")
