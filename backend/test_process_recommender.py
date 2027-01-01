from app.ai.schemas import ManufacturingRequirements
from app.ai.process_recommender import recommend_processes


def test_precision_component():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        component_description="Precision machined automotive component"
    )

    result = recommend_processes(requirements)

    assert len(result.candidates) == 1
    assert result.candidates[0].process == "CNC machining"

    print("TEST 1 PASSED: Precision machining candidate")


def test_aluminium_profile():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        component_description="Structural aluminium profile"
    )

    result = recommend_processes(requirements)

    assert len(result.candidates) == 1
    assert result.candidates[0].process == "Aluminium extrusion"

    print("TEST 2 PASSED: Aluminium extrusion candidate")


def test_missing_information():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        industry="Automotive"
    )

    result = recommend_processes(requirements)

    assert result.needs_clarification is True
    assert len(result.candidates) == 0

    print("TEST 3 PASSED: Insufficient information detected")


def test_explicit_process():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        manufacturing_process="CNC machining"
    )

    result = recommend_processes(requirements)

    assert result.confirmed_process == "CNC machining"
    assert len(result.candidates) == 0

    print("TEST 4 PASSED: Explicit process preserved")


def test_casting_description():

    requirements = ManufacturingRequirements(
        material="Aluminium",
        component_description="Aluminium die cast component"
    )

    result = recommend_processes(requirements)

    assert any(
        candidate.process == "Die casting"
        for candidate in result.candidates
    )

    print("TEST 5 PASSED: Die casting candidate")


if __name__ == "__main__":

    print("\n========== PROCESS RECOMMENDER TESTS ==========\n")

    test_precision_component()
    test_aluminium_profile()
    test_missing_information()
    test_explicit_process()
    test_casting_description()

    print("\nALL PROCESS RECOMMENDER TESTS PASSED!")
