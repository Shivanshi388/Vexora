import asyncio
from unittest.mock import AsyncMock, patch

import pytest

from app.ai.requirement_extractor import (
    extract_requirements,
    MAX_BUSINESS_DESCRIPTION_LENGTH
)


def test_normal_description_accepted():

    async def run_test():

        provider = AsyncMock()
        provider.generate_structured.return_value = "{}"

        with patch(
            "app.ai.requirement_extractor.get_ai_provider",
            return_value=provider
        ):
            result = await extract_requirements(
                "We need aluminium brackets."
            )

        assert result is not None
        provider.generate_structured.assert_awaited_once()

    asyncio.run(run_test())


def test_maximum_length_description_accepted():

    async def run_test():

        provider = AsyncMock()
        provider.generate_structured.return_value = "{}"

        description = "A" * MAX_BUSINESS_DESCRIPTION_LENGTH

        with patch(
            "app.ai.requirement_extractor.get_ai_provider",
            return_value=provider
        ):
            result = await extract_requirements(description)

        assert result is not None
        provider.generate_structured.assert_awaited_once()

    asyncio.run(run_test())


def test_oversized_description_rejected():

    async def run_test():

        with patch(
            "app.ai.requirement_extractor.get_ai_provider"
        ) as mock_provider:

            with pytest.raises(
                ValueError,
                match="maximum allowed length"
            ):
                await extract_requirements(
                    "A" * (MAX_BUSINESS_DESCRIPTION_LENGTH + 1)
                )

            mock_provider.assert_not_called()

    asyncio.run(run_test())


def test_empty_description_rejected():

    async def run_test():

        with pytest.raises(
            ValueError,
            match="cannot be empty"
        ):
            await extract_requirements("   ")

    asyncio.run(run_test())


def test_non_string_description_rejected():

    async def run_test():

        with pytest.raises(
            ValueError,
            match="must be a string"
        ):
            await extract_requirements(None)

    asyncio.run(run_test())
