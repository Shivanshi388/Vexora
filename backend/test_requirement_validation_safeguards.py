import asyncio
import json

import pytest
from pydantic import ValidationError
from unittest.mock import AsyncMock, patch

from app.ai.requirement_extractor import extract_requirements


@pytest.mark.parametrize(
    "invalid_data",
    [
        {"quantity": -500},
        {"deadline_days": -10},
        {"unexpected_field": "invalid"}
    ]
)
def test_invalid_ai_requirements_rejected(invalid_data):

    async def run_test():

        provider = AsyncMock()
        provider.generate_structured.return_value = json.dumps(
            invalid_data
        )

        with patch(
            "app.ai.requirement_extractor.get_ai_provider",
            return_value=provider
        ):

            with pytest.raises(
                ValueError,
                match="invalid manufacturing requirements"
            ) as error:

                await extract_requirements(
                    "We need aluminium components."
                )

        assert isinstance(error.value.__cause__, ValidationError)
        provider.generate_structured.assert_awaited_once()

    asyncio.run(run_test())


def test_valid_ai_requirements_still_accepted():

    async def run_test():

        provider = AsyncMock()

        provider.generate_structured.return_value = json.dumps({
            "material": "Aluminium",
            "quantity": 5000,
            "deadline_days": 15
        })

        with patch(
            "app.ai.requirement_extractor.get_ai_provider",
            return_value=provider
        ):

            result = await extract_requirements(
                "We need 5000 aluminium components."
            )

        assert result.quantity == 5000
        assert result.material == "Aluminium"

    asyncio.run(run_test())
