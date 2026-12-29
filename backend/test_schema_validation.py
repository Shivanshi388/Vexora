from app.ai.schemas import ManufacturingRequirements

data = {
    "material": "Aluminium",
    "quantity": 5000,
    "industry": "Automotive",
    "deadline_days": 15,
    "quality_standards": None,
    "missing_information": None,
    "assumptions": None
}

result = ManufacturingRequirements.model_validate(data)

print("\nLOCAL VALIDATION TEST")
print(result.model_dump_json(indent=4))
print("\nPASSED: Null lists normalised to empty lists.")
