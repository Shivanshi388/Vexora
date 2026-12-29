import asyncio
import base64
import json
import tempfile

from pathlib import Path

import pytest
from unittest.mock import AsyncMock, patch

import pymupdf
from PIL import Image

from app.ai.drawing_analyser import (
    encode_image,
    prepare_drawing_images,
    analyse_drawing
)


def create_test_files(directory):

    image_path = directory / "sample.png"

    Image.new(
        "RGB",
        (2400, 1800),
        "white"
    ).save(image_path)

    pdf_path = directory / "sample.pdf"

    document = pymupdf.open()

    for number in range(3):

        page = document.new_page()

        page.insert_text(
            (50, 50),
            f"ENGINEERING DRAWING PAGE {number + 1}"
        )

    document.save(pdf_path)
    document.close()

    return image_path, pdf_path



@pytest.fixture
def directory(tmp_path):
    return tmp_path


@pytest.fixture
def drawing_files(directory):
    return create_test_files(directory)


@pytest.fixture
def image_path(drawing_files):
    return drawing_files[0]


@pytest.fixture
def pdf_path(drawing_files):
    return drawing_files[1]

def test_image_encoding(image_path):

    with Image.open(image_path) as image:

        encoded = encode_image(image)

    decoded = base64.b64decode(encoded)

    assert len(decoded) > 0

    print("TEST 1 PASSED: Image encoded for Ollama")


def test_pdf_image_preparation(pdf_path):

    images, warnings = prepare_drawing_images(pdf_path)

    assert len(images) == 3
    assert len(warnings) == 0

    print("TEST 2 PASSED: PDF pages converted into images")


def test_image_preparation(image_path):

    images, warnings = prepare_drawing_images(image_path)

    assert len(images) == 1
    assert len(warnings) == 0

    print("TEST 3 PASSED: Image prepared for vision analysis")


def test_large_pdf_limit(directory):

    pdf_path = directory / "large.pdf"

    document = pymupdf.open()

    for _ in range(7):
        document.new_page()

    document.save(pdf_path)
    document.close()

    images, warnings = prepare_drawing_images(pdf_path)

    assert len(images) == 5
    assert len(warnings) == 1

    print("TEST 4 PASSED: Vision page limit enforced")


def test_mocked_vision_analysis(image_path):

    simulated_response = {
        "component_description": "Aluminium bracket",
        "material": "Aluminium",
        "material_grade": None,
        "dimensions": ["100 x 50 x 10 mm"],
        "tolerances": ["+/- 0.1 mm"],
        "surface_finish": None,
        "manufacturing_notes": [],
        "missing_information": [
            "Material grade",
            "Surface finish"
        ],
        "confidence_notes": []
    }

    mock_provider = AsyncMock()

    mock_provider.generate_vision_structured.return_value = (
        json.dumps(simulated_response)
    )

    with patch(
        "app.ai.drawing_analyser.get_ai_provider",
        return_value=mock_provider
    ):

        result = asyncio.run(analyse_drawing(image_path))

    assert result.material == "Aluminium"
    assert result.material_grade is None
    assert len(result.dimensions) == 1
    assert len(result.missing_information) == 2

    mock_provider.generate_vision_structured.assert_awaited_once()

    print("TEST 5 PASSED: Structured drawing analysis validated")


async def main():

    print("\n========== DRAWING ANALYSER TESTS ==========\n")

    with tempfile.TemporaryDirectory() as temp:

        directory = Path(temp)

        image_path, pdf_path = create_test_files(directory)

        test_image_encoding(image_path)
        test_pdf_image_preparation(pdf_path)
        test_image_preparation(image_path)
        test_large_pdf_limit(directory)

        await test_mocked_vision_analysis(image_path)

    print("\nALL DRAWING ANALYSER TESTS PASSED!")


if __name__ == "__main__":

    asyncio.run(main())




def test_oversized_pdf_page_rejected(directory):

    pdf_path = directory / "oversized_page.pdf"

    document = pymupdf.open()

    document.new_page(
        width=15000,
        height=1000
    )

    document.save(pdf_path)
    document.close()

    with pytest.raises(
        ValueError,
        match="excessively large dimensions"
    ):
        prepare_drawing_images(pdf_path)

    print("TEST 6 PASSED: Oversized PDF page rejected")
