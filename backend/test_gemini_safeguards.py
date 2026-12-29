import pytest

from unittest.mock import patch

from app.ai.providers.gemini_provider import GeminiProvider


def test_gemini_timeout_configuration():

    with patch(
        "app.ai.providers.gemini_provider.genai.Client"
    ) as mock_client:

        GeminiProvider(
            api_key="mock-test-key",
            model="gemini-2.5-flash"
        )

        mock_client.assert_called_once()

        kwargs = mock_client.call_args.kwargs

        assert kwargs["http_options"].timeout == 120000

        assert kwargs["api_key"] == "mock-test-key"


def test_gemini_missing_api_key():

    with pytest.raises(
        ValueError,
        match="Gemini API key is required"
    ):
        GeminiProvider(api_key="")


def test_gemini_whitespace_api_key():

    with pytest.raises(
        ValueError,
        match="Gemini API key is required"
    ):
        GeminiProvider(api_key="   ")
