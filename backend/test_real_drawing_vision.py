import asyncio
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from app.ai.drawing_analyser import analyse_drawing


def create_engineering_drawing(path):

    image = Image.new(
        "RGB",
        (1600, 1100),
        "white"
    )

    draw = ImageDraw.Draw(image)

    try:
        font = ImageFont.truetype("arial.ttf", 34)
        heading = ImageFont.truetype("arial.ttf", 48)
    except OSError:
        font = ImageFont.load_default()
        heading = font

    draw.text(
        (100, 60),
        "ENGINEERING DRAWING - ALUMINIUM BRACKET",
        fill="black",
        font=heading
    )

    # Front view
    draw.rectangle(
        (350, 300, 1050, 650),
        outline="black",
        width=5
    )

    # Mounting holes
    draw.ellipse(
        (480, 410, 560, 490),
        outline="black",
        width=4
    )

    draw.ellipse(
        (840, 410, 920, 490),
        outline="black",
        width=4
    )

    # Dimension lines and labels
    draw.line(
        (350, 700, 1050, 700),
        fill="black",
        width=3
    )

    draw.text(
        (650, 720),
        "100 mm",
        fill="black",
        font=font
    )

    draw.text(
        (1100, 440),
        "50 mm",
        fill="black",
        font=font
    )

    draw.text(
        (350, 820),
        "MATERIAL: ALUMINIUM",
        fill="black",
        font=font
    )

    draw.text(
        (350, 880),
        "THICKNESS: 10 mm",
        fill="black",
        font=font
    )

    draw.text(
        (350, 940),
        "TOLERANCE: +/- 0.1 mm",
        fill="black",
        font=font
    )

    draw.text(
        (350, 1000),
        "SURFACE FINISH: NOT SPECIFIED",
        fill="black",
        font=font
    )

    image.save(path)


async def main():

    print("\n========== REAL QWEN VISION TEST ==========\n")

    with tempfile.TemporaryDirectory() as temp:

        drawing_path = Path(temp) / "aluminium_bracket.png"

        create_engineering_drawing(drawing_path)

        print("Synthetic drawing created.")
        print("Sending one vision request to Ollama...")
        print("Please wait for the model response.\n")

        result = await analyse_drawing(drawing_path)

        print("EXTRACTED SPECIFICATIONS")
        print("------------------------")

        print(result.model_dump_json(indent=2))

        print("\nVISION TEST COMPLETED!")


if __name__ == "__main__":

    asyncio.run(main())
