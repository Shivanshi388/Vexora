from app.ai.drawing_analyser import (
    finalise_drawing_specifications
)


def test_missing_grade():

    data = {
        "component_description": "Aluminium bracket",
        "material": "Aluminium",
        "material_grade": None,
        "dimensions": ["100 mm", "50 mm", "10 mm"],
        "tolerances": ["+/- 0.1 mm"],
        "surface_finish": "NOT SPECIFIED",
        "manufacturing_notes": [],
        "missing_information": [],
        "confidence_notes": []
    }

    result = finalise_drawing_specifications(data)

    assert "Material grade" in result.missing_information
    assert "Surface finish" in result.missing_information
    assert result.surface_finish is None

    print("TEST 1 PASSED: Missing grade and finish detected")


def test_missing_dimensions():

    data = {
        "component_description": "Metal component",
        "material": None,
        "material_grade": None,
        "dimensions": [],
        "tolerances": [],
        "surface_finish": None,
        "manufacturing_notes": [],
        "missing_information": [],
        "confidence_notes": []
    }

    result = finalise_drawing_specifications(data)

    assert "Material" in result.missing_information
    assert "Component dimensions" in result.missing_information
    assert "Tolerances" in result.missing_information

    print("TEST 2 PASSED: Missing technical details detected")


def test_no_duplicate_missing_information():

    data = {
        "component_description": "Bracket",
        "material": "Aluminium",
        "material_grade": None,
        "dimensions": ["100 mm"],
        "tolerances": [],
        "surface_finish": None,
        "manufacturing_notes": [],
        "missing_information": [
            "Material grade"
        ],
        "confidence_notes": []
    }

    result = finalise_drawing_specifications(data)

    assert result.missing_information.count(
        "Material grade"
    ) == 1

    print("TEST 3 PASSED: Duplicate missing information prevented")


if __name__ == "__main__":

    print("\n========== DRAWING FINALISATION TESTS ==========\n")

    test_missing_grade()
    test_missing_dimensions()
    test_no_duplicate_missing_information()

    print("\nALL DRAWING FINALISATION TESTS PASSED!")
