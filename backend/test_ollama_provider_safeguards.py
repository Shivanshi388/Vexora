import asyncio

import pytest
from unittest.mock import AsyncMock

from app.ai.providers.ollama_provider import OllamaProvider


def test_valid_response():
    result = OllamaProvider._extract_content(
        {"message": {"content": "  Hello VEXORA  "}},
        "text"
    )

    assert result == "Hello VEXORA"


@pytest.mark.parametrize(
    "data",
    [
        None,
        [],
        "invalid",
        {},
        {"message": None},
        {"message": "invalid"},
        {"message": {}},
        {"message": {"content": None}},
        {"message": {"content": 123}},
        {"message": {"content": ""}},
        {"message": {"content": "   "}}
    ]
)
def test_invalid_response_rejected(data):

    with pytest.raises(RuntimeError):
        OllamaProvider._extract_content(data, "text")


def test_generate_text_valid_response():

    async def run_test():
        provider = OllamaProvider()

        provider._send_request = AsyncMock(
            return_value={
                "message": {
                    "content": "Manufacturing analysis"
                }
            }
        )

        result = await provider.generate_text("Test prompt")

        assert result == "Manufacturing analysis"
        provider._send_request.assert_awaited_once()

    asyncio.run(run_test())


def test_generate_text_malformed_response():

    async def run_test():
        provider = OllamaProvider()

        provider._send_request = AsyncMock(
            return_value={"message": None}
        )

        with pytest.raises(RuntimeError):
            await provider.generate_text("Test prompt")

    asyncio.run(run_test())


def test_generate_structured_malformed_response():

    async def run_test():
        provider = OllamaProvider()

        provider._send_request = AsyncMock(
            return_value={}
        )

        with pytest.raises(RuntimeError):
            await provider.generate_structured(
                "Test prompt",
                {"type": "object"}
            )

    asyncio.run(run_test())


def test_generate_vision_empty_images():

    async def run_test():
        provider = OllamaProvider()

        with pytest.raises(ValueError):
            await provider.generate_vision_structured(
                "Analyse drawing",
                {"type": "object"},
                []
            )

    asyncio.run(run_test())


def test_generate_vision_malformed_response():

    async def run_test():
        provider = OllamaProvider()

        provider._send_request = AsyncMock(
            return_value={
                "message": {
                    "content": 123
                }
            }
        )

        with pytest.raises(RuntimeError):
            await provider.generate_vision_structured(
                "Analyse drawing",
                {"type": "object"},
                ["dummy-base64-image"]
            )

    asyncio.run(run_test())
