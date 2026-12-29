from app.ai.factory_explainer import (
    FactoryMatchEvidence,
    explain_factory_match
)


def test_eligible_factory():

    evidence = FactoryMatchEvidence(
        factory_name="Factory A",
        order_quantity=5000,
        machine_capabilities_match=True,
        matched_capabilities=["CNC milling", "CNC turning"],
        available_capacity=7000,
        estimated_delivery_days=12,
        deadline_days=15
    )

    result = explain_factory_match(evidence)

    assert result.status == "eligible_candidate"
    assert len(result.reasons) >= 3

    print("TEST 1 PASSED: Eligible factory explained")


def test_insufficient_capacity():

    evidence = FactoryMatchEvidence(
        factory_name="Factory B",
        order_quantity=5000,
        machine_capabilities_match=True,
        available_capacity=3000,
        estimated_delivery_days=10,
        deadline_days=15
    )

    result = explain_factory_match(evidence)

    assert result.status == "not_eligible"
    assert len(result.concerns) > 0

    print("TEST 2 PASSED: Capacity failure explained")


def test_wrong_machine_capability():

    evidence = FactoryMatchEvidence(
        factory_name="Factory C",
        order_quantity=5000,
        machine_capabilities_match=False,
        available_capacity=10000,
        estimated_delivery_days=10,
        deadline_days=15
    )

    result = explain_factory_match(evidence)

    assert result.status == "not_eligible"

    print("TEST 3 PASSED: Machine mismatch explained")


def test_deadline_failure():

    evidence = FactoryMatchEvidence(
        factory_name="Factory D",
        order_quantity=5000,
        machine_capabilities_match=True,
        available_capacity=6000,
        estimated_delivery_days=20,
        deadline_days=15
    )

    result = explain_factory_match(evidence)

    assert result.status == "not_eligible"

    print("TEST 4 PASSED: Deadline failure explained")


def test_missing_information():

    evidence = FactoryMatchEvidence(
        factory_name="Factory E",
        order_quantity=5000
    )

    result = explain_factory_match(evidence)

    assert result.status == "needs_review"
    assert len(result.missing_information) > 0

    print("TEST 5 PASSED: Missing information identified")


def test_unmet_requirement():

    evidence = FactoryMatchEvidence(
        factory_name="Factory F",
        order_quantity=5000,
        machine_capabilities_match=True,
        available_capacity=7000,
        estimated_delivery_days=10,
        deadline_days=15,
        unmet_requirements=["Required surface finish not supported"]
    )

    result = explain_factory_match(evidence)

    assert result.status == "not_eligible"

    print("TEST 6 PASSED: Additional manufacturing concern explained")


if __name__ == "__main__":

    print("\n========== FACTORY EXPLAINER TESTS ==========\n")

    test_eligible_factory()
    test_insufficient_capacity()
    test_wrong_machine_capability()
    test_deadline_failure()
    test_missing_information()
    test_unmet_requirement()

    print("\nALL FACTORY EXPLAINER TESTS PASSED!")
