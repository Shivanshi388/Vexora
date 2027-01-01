from app.ai.requirement_extractor import finalise_requirements

data = {
    "material": "Aluminium",
    "quantity": 5000,
    "industry": "Automotive",
    "deadline_days": 15,
    "material_grade": None,
    "manufacturing_process": None,
    "dimensions": None,
    "quality_standards": None,
    "missing_information": [
        "specific aluminium grade",
        "Material grade",
        "exact dimensions",
        "Component dimensions",
        "manufacturing process",
        "Manufacturing process",
        "surface finish requirements"
    ]
}

result = finalise_requirements(data)

print("\nNORMALISED MISSING INFORMATION:\n")

for item in result.missing_information:
    print("-", item)

assert result.missing_information.count("Material grade") == 1
assert result.missing_information.count("Component dimensions") == 1
assert result.missing_information.count("Manufacturing process") == 1
assert "specific aluminium grade" not in result.missing_information
assert "exact dimensions" not in result.missing_information

print("\nALL TESTS PASSED!")
