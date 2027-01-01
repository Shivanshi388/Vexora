from app.ai.schemas import ManufacturingRequirements

from app.ai.unified_manufacturing_intelligence import (
    analyse_manufacturing_request
)


def test_confirmed_process():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        manufacturing_process="CNC machining",
        quantity=5000,
        industry="Automotive",
        deadline_days=15
    )

    result = analyse_manufacturing_request(requirements)

    assert len(result.process_analyses) == 1

    analysis = result.process_analyses[0]

    assert analysis.process == "CNC machining"
    assert analysis.compatibility.status == "compatible"
    assert len(analysis.machine_categories) == 2

    print("TEST 1 PASSED: Confirmed process integrated")


def test_recommended_process():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        component_description="Precision machined automotive component"
    )

    result = analyse_manufacturing_request(requirements)

    assert len(result.process_analyses) == 1

    analysis = result.process_analyses[0]

    assert analysis.process == "CNC machining"
    assert analysis.compatibility.status == "compatible"

    print("TEST 2 PASSED: Process recommendation integrated")


def test_missing_process():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        industry="Automotive"
    )

    result = analyse_manufacturing_request(requirements)

    assert result.needs_clarification is True
    assert len(result.process_analyses) == 0
    assert len(result.clarification_questions) > 0

    print("TEST 3 PASSED: Missing process handled")


def test_unlisted_material():

    requirements = ManufacturingRequirements(
        material="Steel",
        manufacturing_process="Aluminium extrusion"
    )

    result = analyse_manufacturing_request(requirements)

    assert len(result.process_analyses) == 1

    analysis = result.process_analyses[0]

    assert analysis.compatibility.status == "needs_review"
    assert result.needs_clarification is True

    print("TEST 4 PASSED: Material compatibility warning integrated")


def test_aluminium_profile():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        component_description="Structural aluminium profile"
    )

    result = analyse_manufacturing_request(requirements)

    assert len(result.process_analyses) == 1

    analysis = result.process_analyses[0]

    assert analysis.process == "Aluminium extrusion"
    assert analysis.compatibility.status == "compatible"
    assert len(analysis.machine_categories) == 2

    print("TEST 5 PASSED: Extrusion pipeline integrated")


if __name__ == "__main__":

    print("\n========== UNIFIED INTELLIGENCE TESTS ==========\n")

    test_confirmed_process()
    test_recommended_process()
    test_missing_process()
    test_unlisted_material()
    test_aluminium_profile()

    print("\nALL UNIFIED INTELLIGENCE TESTS PASSED!")
