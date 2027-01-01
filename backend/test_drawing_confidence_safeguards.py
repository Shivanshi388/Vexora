from app.ai.drawing_analyser import finalise_drawing_specifications


def test_uncertain_dimension_not_confirmed():

    data = {
        "component_description": "Aluminium bracket",
        "material": "Aluminium",
        "material_grade": "6061",
        "dimensions": ["100 mm", "50 mm"],
        "tolerances": ["+/- 0.1 mm"],
        "uncertain_specifications": [
            "Possible dimension: 10.5 or 10.8 mm"
        ],
        "surface_finish": "Ra 3.2",
        "manufacturing_notes": [],
        "missing_information": [],
        "confidence_notes": [
            "One dimension is partially unreadable."
        ]
    }

    result = finalise_drawing_specifications(data)

    assert "100 mm" in result.dimensions
    assert "50 mm" in result.dimensions
    assert "10.5 or 10.8 mm" in result.uncertain_specifications[0]
    assert all(
        "10.5" not in dimension
        for dimension in result.dimensions
    )


def test_uncertain_specifications_preserved():

    data = {
        "component_description": "Metal component",
        "material": None,
        "material_grade": None,
        "dimensions": [],
        "tolerances": [],
        "uncertain_specifications": [
            "Material callout appears to read SS304, but is unclear."
        ],
        "surface_finish": None,
        "manufacturing_notes": [],
        "missing_information": [],
        "confidence_notes": []
    }

    result = finalise_drawing_specifications(data)

    assert len(result.uncertain_specifications) == 1
    assert "Material" in result.missing_information
    assert result.material is None


def test_uncertain_specifications_default_empty():

    data = {
        "component_description": "Bracket",
        "material": "Steel",
        "material_grade": "Mild steel",
        "dimensions": ["100 mm"],
        "tolerances": ["+/- 0.1 mm"],
        "surface_finish": "Ra 3.2",
        "manufacturing_notes": [],
        "missing_information": [],
        "confidence_notes": []
    }

    result = finalise_drawing_specifications(data)

    assert result.uncertain_specifications == []


def test_uncertain_and_missing_information_are_separate():

    data = {
        "component_description": "Bracket",
        "material": None,
        "material_grade": None,
        "dimensions": [],
        "tolerances": [],
        "uncertain_specifications": [
            "Possible diameter: Ø20 or Ø25 mm"
        ],
        "surface_finish": None,
        "manufacturing_notes": [],
        "missing_information": [],
        "confidence_notes": []
    }

    result = finalise_drawing_specifications(data)

    assert result.uncertain_specifications == [
        "Possible diameter: Ø20 or Ø25 mm"
    ]

    assert "Component dimensions" in result.missing_information
    assert "Tolerances" in result.missing_information


if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__, "-v"]))
