from pathlib import Path

import pymupdf
from PIL import Image

from app.ai.drawing_schema import DrawingDocument


MAX_FILE_SIZE_MB = 20
MAX_PDF_PAGES = 20

# Reject excessively large decoded images to prevent
# memory exhaustion during drawing processing.
MAX_IMAGE_PIXELS = 25_000_000

Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS

SUPPORTED_IMAGE_FORMATS = {
    ".png",
    ".jpg",
    ".jpeg"
}


def validate_file(file_path: str | Path) -> Path:

    path = Path(file_path)

    if not path.exists():

        raise FileNotFoundError(
            f"Drawing file not found: {path}"
        )

    if not path.is_file():

        raise ValueError(
            "The supplied path is not a file."
        )

    if path.stat().st_size > MAX_FILE_SIZE_MB * 1024 * 1024:

        raise ValueError(
            f"File exceeds the {MAX_FILE_SIZE_MB} MB limit."
        )

    if path.suffix.lower() != ".pdf" and (
        path.suffix.lower() not in SUPPORTED_IMAGE_FORMATS
    ):

        raise ValueError(
            "Unsupported file type. Use PDF, PNG or JPG."
        )

    return path


def process_pdf(path: Path) -> DrawingDocument:

    try:

        with pymupdf.open(path) as document:

            if document.needs_pass:

                raise ValueError(
                    "Password-protected PDFs are not supported."
                )

            if document.page_count == 0:

                raise ValueError(
                    "The PDF contains no pages."
                )

            if document.page_count > MAX_PDF_PAGES:

                raise ValueError(
                    f"PDF exceeds the {MAX_PDF_PAGES} page limit."
                )

            extracted_pages = []

            for page_number, page in enumerate(document):

                text = page.get_text("text").strip()

                if text:

                    extracted_pages.append(
                        f"PAGE {page_number + 1}\n{text}"
                    )

            extracted_text = "\n\n".join(extracted_pages)

            warnings = []

            if not extracted_text:

                warnings.append(
                    "No embedded text found. "
                    "The PDF may contain scanned drawings."
                )

            return DrawingDocument(
                filename=path.name,
                file_type="pdf",
                page_count=document.page_count,
                extracted_text=extracted_text,
                requires_vision_analysis=True,
                warnings=warnings
            )

    except pymupdf.FileDataError as exc:

        raise ValueError(
            "The PDF file is invalid or corrupted."
        ) from exc


def process_image(path: Path) -> DrawingDocument:

    try:

        with Image.open(path) as image:

            image.verify()

        with Image.open(path) as image:

            width, height = image.size

            if width <= 0 or height <= 0:
                raise ValueError(
                    "Image dimensions are invalid."
                )

            if width * height > MAX_IMAGE_PIXELS:
                raise ValueError(
                    f"Image exceeds the maximum allowed "
                    f"pixel count of {MAX_IMAGE_PIXELS:,}."
                )

            return DrawingDocument(
                filename=path.name,
                file_type=image.format.lower(),
                image_width=width,
                image_height=height,
                requires_vision_analysis=True,
                warnings=[
                    "Image-based drawing analysis is required."
                ]
            )

    except Exception as exc:

        if isinstance(exc, ValueError):
            raise

        raise ValueError(
            "The supplied image is invalid or unreadable."
        ) from exc


def process_drawing(
    file_path: str | Path
) -> DrawingDocument:

    path = validate_file(file_path)

    if path.suffix.lower() == ".pdf":

        return process_pdf(path)

    return process_image(path)
