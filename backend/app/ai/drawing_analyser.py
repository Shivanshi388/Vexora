import base64
import io
import json
from pathlib import Path

import pymupdf
from PIL import Image

from app.ai.ai_service import get_ai_provider
from app.ai.drawing_processor import validate_file
from app.ai.drawing_schema import DrawingSpecifications
from app.ai.prompts.drawing_analysis import (
    DRAWING_ANALYSIS_SYSTEM_PROMPT
)


MAX_VISION_PAGES = 5
MAX_IMAGE_SIDE = 1600

# Maximum permitted PDF page dimensions.
# PyMuPDF uses points (72 points = 1 inch).
MAX_PDF_PAGE_DIMENSION = 200 * 72


def encode_image(image: Image.Image) -> str:

    image = image.convert("RGB")

    image.thumbnail(
        (MAX_IMAGE_SIDE, MAX_IMAGE_SIDE)
    )

    buffer = io.BytesIO()

    image.save(
        buffer,
        format="JPEG",
        quality=85,
        optimize=True
    )

    return base64.b64encode(
        buffer.getvalue()
    ).decode("utf-8")


def prepare_drawing_images(
    file_path: str | Path
) -> tuple[list[str], list[str]]:

    path = validate_file(file_path)

    encoded_images = []
    warnings = []

    if path.suffix.lower() == ".pdf":

        with pymupdf.open(path) as document:

            pages_to_process = min(
                document.page_count,
                MAX_VISION_PAGES
            )

            if document.page_count > MAX_VISION_PAGES:

                warnings.append(
                    f"Only the first {MAX_VISION_PAGES} pages "
                    "were prepared for vision analysis."
                )

            for page_number in range(pages_to_process):

                page = document[page_number]

                rect = page.rect

                if (
                    rect.width <= 0
                    or rect.height <= 0
                    or rect.width > MAX_PDF_PAGE_DIMENSION
                    or rect.height > MAX_PDF_PAGE_DIMENSION
                ):
                    raise ValueError(
                        f"PDF page {page_number + 1} has invalid "
                        "or excessively large dimensions."
                    )

                pixmap = page.get_pixmap(
                    matrix=pymupdf.Matrix(1.5, 1.5),
                    alpha=False
                )

                image = Image.open(
                    io.BytesIO(pixmap.tobytes("png"))
                )

                encoded_images.append(
                    encode_image(image)
                )

    else:

        with Image.open(path) as image:

            encoded_images.append(
                encode_image(image)
            )

    return encoded_images, warnings


def finalise_drawing_specifications(
    data: dict
) -> DrawingSpecifications:

    result = DrawingSpecifications.model_validate(data)

    missing = list(result.missing_information)

    def add_missing(label: str):

        if label.lower() not in [
            item.lower() for item in missing
        ]:

            missing.append(label)

    # Detect unknown or explicitly unspecified scalar fields.
    scalar_fields = {
        "component_description": "Component description",
        "material": "Material",
        "material_grade": "Material grade",
        "surface_finish": "Surface finish"
    }

    for field, label in scalar_fields.items():

        value = getattr(result, field)

        if value is None or not value.strip():

            add_missing(label)

        elif value.strip().lower() in [
            "not specified",
            "unknown",
            "not provided",
            "unspecified",
            "n/a"
        ]:

            setattr(result, field, None)

            add_missing(label)

    if not result.dimensions:

        add_missing("Component dimensions")

    if not result.tolerances:

        add_missing("Tolerances")

    result.missing_information = missing

    return result


async def analyse_drawing(
    file_path: str | Path
) -> DrawingSpecifications:

    images, warnings = prepare_drawing_images(
        file_path
    )

    if not images:

        raise ValueError(
            "No usable drawing images could be prepared."
        )

    ai = get_ai_provider()

    prompt = """
Analyse the supplied engineering drawing.

Extract:
- Component description
- Material and material grade
- All clearly readable dimensions
- Tolerances
- Surface finish
- Manufacturing notes

Do not infer missing specifications.
Use null for unknown scalar fields.
Use empty arrays for unknown list fields.

If a value is explicitly marked NOT SPECIFIED,
do not treat it as a confirmed specification.

If any page or region is unclear, state that in confidence_notes.

Additional document preparation warnings:
""" + "\n".join(warnings)

    response = await ai.generate_vision_structured(
        prompt=prompt,
        schema=DrawingSpecifications.model_json_schema(),
        images=images,
        system_prompt=DRAWING_ANALYSIS_SYSTEM_PROMPT
    )

    try:

        data = json.loads(response)

        if not isinstance(data, dict):

            raise ValueError(
                "Vision response must be a JSON object."
            )

        result = finalise_drawing_specifications(data)

        result.confidence_notes = (
            result.confidence_notes + warnings
        )

        return result

    except json.JSONDecodeError as exc:

        raise ValueError(
            f"Vision model returned malformed JSON: {exc}"
        ) from exc
