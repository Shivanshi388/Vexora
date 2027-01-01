from app.ai import (
    FactoryMatchEvidence,
    explain_factory_match,
    explain_multiple_factories
)


def test_public_single_factory():

    evidence = FactoryMatchEvidence(
        factory_name="Factory A",
        order_quantity=5000,
        machine_capabilities_match=True,
        available_capacity=7000,
        estimated_delivery_days=12,
        deadline_days=15
    )

    result = explain_factory_match(evidence)

    assert result.factory_name == "Factory A"
    assert result.status == "eligible_candidate"

    print("TEST 1 PASSED: Public single-factory explanation")


def test_multiple_factories():

    factories = [

        FactoryMatchEvidence(
            factory_name="Factory A",
            order_quantity=5000,
            machine_capabilities_match=True,
            available_capacity=7000,
            estimated_delivery_days=12,
            deadline_days=15
        ),

        FactoryMatchEvidence(
            factory_name="Factory B",
            order_quantity=5000,
            machine_capabilities_match=True,
            available_capacity=3000,
            estimated_delivery_days=10,
            deadline_days=15
        ),

        FactoryMatchEvidence(
            factory_name="Factory C",
            order_quantity=5000
        )

    ]

    results = explain_multiple_factories(factories)

    assert len(results) == 3

    assert results[0].status == "eligible_candidate"
    assert results[1].status == "not_eligible"
    assert results[2].status == "needs_review"

    print("TEST 2 PASSED: Multiple factory explanations")


def test_empty_factory_list():

    results = explain_multiple_factories([])

    assert results == []

    print("TEST 3 PASSED: Empty factory list handled")


if __name__ == "__main__":

    print("\n========== FACTORY PUBLIC INTERFACE ==========\n")

    test_public_single_factory()
    test_multiple_factories()
    test_empty_factory_list()

    print("\nALL PUBLIC INTERFACE TESTS PASSED!")
