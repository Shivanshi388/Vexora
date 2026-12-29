from pydantic import BaseModel, Field


class FactoryMatchEvidence(BaseModel):

    factory_name: str

    order_quantity: int = Field(gt=0)

    machine_capabilities_match: bool | None = None

    matched_capabilities: list[str] = Field(
        default_factory=list
    )

    unmet_requirements: list[str] = Field(
        default_factory=list
    )

    available_capacity: int | None = Field(
        default=None,
        ge=0
    )

    estimated_delivery_days: int | None = Field(
        default=None,
        gt=0
    )

    deadline_days: int | None = Field(
        default=None,
        gt=0
    )

    estimated_cost: float | None = Field(
        default=None,
        gt=0
    )

    distance_km: float | None = Field(
        default=None,
        ge=0
    )


class FactoryMatchExplanation(BaseModel):

    factory_name: str

    status: str

    reasons: list[str] = Field(default_factory=list)

    concerns: list[str] = Field(default_factory=list)

    missing_information: list[str] = Field(
        default_factory=list
    )

    summary: str


def explain_factory_match(
    evidence: FactoryMatchEvidence
) -> FactoryMatchExplanation:

    reasons = []
    concerns = []
    missing = []

    # Check machine capabilities.
    if evidence.machine_capabilities_match is True:

        reasons.append(
            "The factory has the required machine capabilities."
        )

    elif evidence.machine_capabilities_match is False:

        concerns.append(
            "The factory does not meet the required machine capabilities."
        )

    else:

        missing.append(
            "Machine capability verification"
        )

    # Check production capacity.
    if evidence.available_capacity is None:

        missing.append(
            "Available production capacity"
        )

    elif evidence.available_capacity >= evidence.order_quantity:

        reasons.append(
            "Available production capacity is sufficient "
            "for the requested order."
        )

    else:

        concerns.append(
            "Available production capacity is insufficient "
            "for the requested order."
        )

    # Check delivery feasibility.
    if evidence.deadline_days is not None:

        if evidence.estimated_delivery_days is None:

            missing.append(
                "Estimated delivery time"
            )

        elif evidence.estimated_delivery_days <= evidence.deadline_days:

            reasons.append(
                "Estimated delivery time meets the requested deadline."
            )

        else:

            concerns.append(
                "Estimated delivery time exceeds the requested deadline."
            )

    elif evidence.estimated_delivery_days is not None:

        reasons.append(
            "An estimated delivery time is available, "
            "but no order deadline was supplied for comparison."
        )

    # Check additional unmet requirements.
    for requirement in evidence.unmet_requirements:

        concerns.append(
            f"Unmet manufacturing requirement: {requirement}"
        )

    # Optional information is reported only when supplied.
    if evidence.estimated_cost is not None:

        reasons.append(
            f"Estimated production cost: {evidence.estimated_cost:.2f}."
        )

    if evidence.distance_km is not None:

        reasons.append(
            f"Factory distance: {evidence.distance_km:.2f} km."
        )

    # Determine status from actual evidence.
    hard_failure = (
        evidence.machine_capabilities_match is False
        or (
            evidence.available_capacity is not None
            and evidence.available_capacity < evidence.order_quantity
        )
        or (
            evidence.deadline_days is not None
            and evidence.estimated_delivery_days is not None
            and evidence.estimated_delivery_days > evidence.deadline_days
        )
        or bool(evidence.unmet_requirements)
    )

    if hard_failure:

        status = "not_eligible"

        summary = (
            f"{evidence.factory_name} does not currently meet "
            "all evaluated order requirements."
        )

    elif missing:

        status = "needs_review"

        summary = (
            f"{evidence.factory_name} requires further verification "
            "before its suitability can be established."
        )

    else:

        status = "eligible_candidate"

        summary = (
            f"{evidence.factory_name} meets all supplied "
            "manufacturing feasibility checks."
        )

    return FactoryMatchExplanation(
        factory_name=evidence.factory_name,
        status=status,
        reasons=reasons,
        concerns=concerns,
        missing_information=missing,
        summary=summary
    )

def explain_multiple_factories(
    factories: list[FactoryMatchEvidence]
) -> list[FactoryMatchExplanation]:

    if not factories:
        return []

    return [
        explain_factory_match(factory)
        for factory in factories
    ]
