import base64
import unittest

from unittest.mock import AsyncMock, patch, MagicMock

from app.ai.providers.gemini_provider import GeminiProvider
from app.ai.providers.base import BaseAIProvider


class TestGeminiProvider(unittest.IsolatedAsyncioTestCase):

    def setUp(self):
        self.provider = GeminiProvider(
            api_key="mock-test-key",
            model="gemini-2.5-flash"
        )

        self.schema = {
            "type": "object",
            "properties": {
                "answer": {"type": "string"}
            },
            "required": ["answer"]
        }

    def mock_response(self, text):
        response = MagicMock()
        response.text = text
        return response

    async def test_text_generation(self):
        mock = AsyncMock(
            return_value=self.mock_response("VEXORA AI response")
        )

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            result = await self.provider.generate_text(
                "Explain manufacturing."
            )

        self.assertEqual(result, "VEXORA AI response")
        print("TEST 1 PASSED: Text generation")

    async def test_structured_generation(self):
        mock = AsyncMock(
            return_value=self.mock_response('{"answer":"success"}')
        )

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            result = await self.provider.generate_structured(
                "Return an answer.",
                self.schema
            )

        self.assertEqual(result, '{"answer":"success"}')

        kwargs = mock.await_args.kwargs
        self.assertEqual(
            kwargs["config"].response_mime_type,
            "application/json"
        )

        print("TEST 2 PASSED: Structured JSON generation")

    async def test_vision_generation(self):
        mock = AsyncMock(
            return_value=self.mock_response('{"answer":"drawing read"}')
        )

        image = base64.b64encode(b"mock-image-data").decode("utf-8")

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            result = await self.provider.generate_vision_structured(
                "Analyse this drawing.",
                self.schema,
                [image]
            )

        self.assertEqual(result, '{"answer":"drawing read"}')

        contents = mock.await_args.kwargs["contents"]
        self.assertEqual(len(contents), 2)

        print("TEST 3 PASSED: Vision structured generation")

    async def test_empty_response(self):
        mock = AsyncMock(
            return_value=self.mock_response("")
        )

        with patch.object(
            self.provider.client.aio.models,
            "generate_content",
            mock
        ):
            with self.assertRaises(RuntimeError):
                await self.provider.generate_text("Test")

        print("TEST 4 PASSED: Empty response handling")

    async def test_missing_images(self):
        with self.assertRaises(ValueError):
            await self.provider.generate_vision_structured(
                "Analyse drawing.",
                self.schema,
                []
            )

        print("TEST 5 PASSED: Missing image validation")

    async def test_invalid_image(self):
        with self.assertRaises(ValueError):
            await self.provider.generate_vision_structured(
                "Analyse drawing.",
                self.schema,
                ["not-valid-base64!!!"]
            )

        print("TEST 6 PASSED: Invalid image validation")

    async def test_provider_interface(self):
        self.assertIsInstance(self.provider, BaseAIProvider)

        print("TEST 7 PASSED: Base provider compatibility")


if __name__ == "__main__":
    unittest.main(verbosity=2)
