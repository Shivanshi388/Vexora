from app.ai.schemas import ManufacturingRequirements

requirements = ManufacturingRequirements(
    material="Aluminium",
    quantity=5000,
    industry="Automotive",
    deadline_days=15,
    missing_information=[
        "Material grade",
        "Component dimensions",
        "Manufacturing process"
    ]
)

print("\nVEXORA REQUIREMENT SCHEMA")
print(requirements.model_dump_json(indent=4))
print("\nSchema validation successful!")
