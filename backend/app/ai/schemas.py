from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    field_validator,
    model_validator
)


class ManufacturingRequirements(BaseModel):

    model_config = ConfigDict(extra="forbid")

    material: str | None = None
    material_grade: str | None = None

    manufacturing_process: str | None = None
    component_description: str | None = None
    dimensions: str | None = None
    tolerances: str | None = None
    surface_finish: str | None = None

    quantity: int | None = Field(default=None, gt=0)
    industry: str | None = None
    deadline_days: int | None = Field(default=None, gt=0)

    quality_standards: list[str] = Field(default_factory=list)
    delivery_location: str | None = None

    budget_per_unit: float | None = Field(default=None, gt=0)

    missing_information: list[str] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)
    additional_notes: str | None = None

    @model_validator(mode="before")
    @classmethod
    def support_legacy_product_description(cls, data):

        if isinstance(data, dict) and "product_description" in data:
            data = dict(data)

            if "component_description" not in data:
                data["component_description"] = data["product_description"]

            data.pop("product_description")

        return data

    @field_validator(
        "quality_standards",
        "missing_information",
        "assumptions",
        mode="before"
    )
    @classmethod
    def normalise_empty_lists(cls, value):

        if value is None:
            return []

        return value


class RequirementExtractionResponse(BaseModel):

    model_config = ConfigDict(extra="forbid")

    requirements: ManufacturingRequirements

    clarification_needed: bool = False

    clarification_questions: list[str] = Field(
        default_factory=list
    )

    @field_validator("clarification_questions", mode="before")
    @classmethod
    def normalise_questions(cls, value):

        if value is None:
            return []

        return value
