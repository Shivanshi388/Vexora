from app.ai.material_compatibility import (
    check_material_compatibility
)


def test_aluminium_extrusion():

    result = check_material_compatibility(
        "Aluminium",
        "Aluminium extrusion"
    )

    assert result.status == "compatible"

    print("TEST 1 PASSED: Aluminium + extrusion")


def test_aluminium_die_casting():

    result = check_material_compatibility(
        "Aluminium",
        "Die casting"
    )

    assert result.status == "compatible"

    print("TEST 2 PASSED: Aluminium + die casting")


def test_steel_extrusion():

    result = check_material_compatibility(
        "Steel",
        "Aluminium extrusion"
    )

    assert result.status == "needs_review"

    print("TEST 3 PASSED: Unlisted material combination flagged")


def test_missing_material():

    result = check_material_compatibility(
        None,
        "CNC machining"
    )

    assert result.status == "needs_review"

    print("TEST 4 PASSED: Missing material detected")


def test_material_alias():

    result = check_material_compatibility(
        "Aluminum",
        "Aluminium extrusion"
    )

    assert result.status == "compatible"

    print("TEST 5 PASSED: Material alias normalised")


def test_unsupported_process():

    result = check_material_compatibility(
        "Aluminium",
        "Laser welding"
    )

    assert result.status == "needs_review"

    print("TEST 6 PASSED: Unsupported process detected")


if __name__ == "__main__":

    print("\n========== MATERIAL COMPATIBILITY TESTS ==========\n")

    test_aluminium_extrusion()
    test_aluminium_die_casting()
    test_steel_extrusion()
    test_missing_material()
    test_material_alias()
    test_unsupported_process()

    print("\nALL MATERIAL COMPATIBILITY TESTS PASSED!")
