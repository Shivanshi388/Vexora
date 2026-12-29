from pydantic import BaseModel, Field


class DrawingDocument(BaseModel):

    filename: str

    file_type: str

    page_count: int = 0

    image_width: int | None = None

    image_height: int | None = None

    extracted_text: str = ""

    requires_vision_analysis: bool = False

    warnings: list[str] = Field(default_factory=list)


class DrawingSpecifications(BaseModel):

    component_description: str | None = None

    material: str | None = None

    material_grade: str | None = None

    dimensions: list[str] = Field(default_factory=list)

    tolerances: list[str] = Field(default_factory=list)

    uncertain_specifications: list[str] = Field(
        default_factory=list
    )

    surface_finish: str | None = None

    manufacturing_notes: list[str] = Field(
        default_factory=list
    )

    missing_information: list[str] = Field(
        default_factory=list
    )

    confidence_notes: list[str] = Field(
        default_factory=list
    )
