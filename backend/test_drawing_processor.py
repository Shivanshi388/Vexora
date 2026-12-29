import tempfile
from pathlib import Path

import pytest
import pymupdf
from PIL import Image

from app.ai.drawing_processor import process_drawing

@pytest.fixture
def directory(tmp_path):
    return tmp_path


@pytest.fixture
def drawing_files(directory):
    return create_test_files(directory)


@pytest.fixture
def pdf_path(drawing_files):
    return drawing_files[0]


@pytest.fixture
def image_path(drawing_files):
    return drawing_files[1]

def create_test_files(directory):

    pdf_path = directory / "sample_drawing.pdf"

    document = pymupdf.open()

    page = document.new_page()

    page.insert_text(
        (50, 50),
        "COMPONENT: Aluminium Bracket\n"
        "MATERIAL: Aluminium\n"
        "DIMENSION: 100 x 50 x 10 mm\n"
        "TOLERANCE: +/- 0.1 mm"
    )

    document.save(pdf_path)
    document.close()

    image_path = directory / "sample_drawing.png"

    image = Image.new(
        "RGB",
        (1200, 800),
        "white"
    )

    image.save(image_path)

    return pdf_path, image_path


def test_pdf_processing(pdf_path):

    result = process_drawing(pdf_path)

    assert result.file_type == "pdf"
    assert result.page_count == 1
    assert "Aluminium Bracket" in result.extracted_text
    assert result.requires_vision_analysis is True

    print("TEST 1 PASSED: PDF text extracted")


def test_image_processing(image_path):

    result = process_drawing(image_path)

    assert result.file_type == "png"
    assert result.image_width == 1200
    assert result.image_height == 800
    assert result.requires_vision_analysis is True

    print("TEST 2 PASSED: Image validated")


def test_missing_file():

    try:

        process_drawing("does_not_exist.pdf")

        assert False

    except FileNotFoundError:

        print("TEST 3 PASSED: Missing file detected")


def test_unsupported_file(directory):

    unsupported = directory / "drawing.txt"

    unsupported.write_text(
        "This is not an engineering drawing."
    )

    try:

        process_drawing(unsupported)

        assert False

    except ValueError:

        print("TEST 4 PASSED: Unsupported format rejected")


def test_corrupted_pdf(directory):

    corrupted = directory / "corrupted.pdf"

    corrupted.write_bytes(
        b"This is not a valid PDF document."
    )

    try:

        process_drawing(corrupted)

        assert False

    except ValueError:

        print("TEST 5 PASSED: Corrupted PDF rejected")


if __name__ == "__main__":

    print("\n========== DRAWING PROCESSOR TESTS ==========\n")

    with tempfile.TemporaryDirectory() as temp:

        directory = Path(temp)

        pdf_path, image_path = create_test_files(directory)

        test_pdf_processing(pdf_path)
        test_image_processing(image_path)
        test_missing_file()
        test_unsupported_file(directory)
        test_corrupted_pdf(directory)

    print("\nALL DRAWING PROCESSOR TESTS PASSED!")


def test_oversized_image_rejected(directory, monkeypatch):

    monkeypatch.setattr(
        "app.ai.drawing_processor.MAX_IMAGE_PIXELS",
        100
    )

    oversized = directory / "oversized.png"

    image = Image.new(
        "RGB",
        (20, 20),
        "white"
    )

    image.save(oversized)

    with pytest.raises(
        ValueError,
        match="maximum allowed pixel count"
    ):
        process_drawing(oversized)

    print("TEST 6 PASSED: Oversized image rejected")
