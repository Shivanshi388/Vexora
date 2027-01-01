import unittest
import httpx

from unittest.mock import AsyncMock, patch

from google.genai import errors

from app.ai.providers.gemini_provider import GeminiProvider


class TestGeminiErrorClassification(unittest.IsolatedAsyncioTestCase):

    def setUp(self):
        self.provider = GeminiProvider(
            api_key="mock-test-key"
        )

    async def check_api_error(self, code, expected_message):
        original_error = errors.ClientError(
            code,
            {"message": "Mock API failure"}
        )

        mock = AsyncMock(side_effect=original_error)

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            with self.assertRaises(RuntimeError) as context:
                await self.provider.generate_text("Test prompt")

        self.assertIn(
            expected_message,
            str(context.exception)
        )

        self.assertIs(
            context.exception.__cause__,
            original_error
        )

    async def test_unauthorized_error(self):
        await self.check_api_error(
            401,
            "authentication or permission failure"
        )

    async def test_forbidden_error(self):
        await self.check_api_error(
            403,
            "authentication or permission failure"
        )

    async def test_rate_limit_error(self):
        await self.check_api_error(
            429,
            "rate limit exceeded"
        )

    async def test_api_timeout_error(self):
        await self.check_api_error(
            408,
            "request timed out"
        )

    async def test_server_error(self):
        await self.check_api_error(
            500,
            "Gemini server error"
        )

    async def test_invalid_request_error(self):
        await self.check_api_error(
            400,
            "Gemini rejected the request"
        )

    async def test_httpx_timeout(self):
        original_error = httpx.TimeoutException(
            "Mock timeout"
        )

        mock = AsyncMock(side_effect=original_error)

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            with self.assertRaises(RuntimeError) as context:
                await self.provider.generate_text("Test prompt")

        self.assertIn(
            "Gemini network request timed out",
            str(context.exception)
        )

        self.assertIs(
            context.exception.__cause__,
            original_error
        )

    async def test_network_failure(self):
        original_error = httpx.NetworkError(
            "Mock network failure"
        )

        mock = AsyncMock(side_effect=original_error)

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            with self.assertRaises(RuntimeError) as context:
                await self.provider.generate_text("Test prompt")

        self.assertIn(
            "Gemini network connection failed",
            str(context.exception)
        )

        self.assertIs(
            context.exception.__cause__,
            original_error
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
