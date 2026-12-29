import json

from app.ai.schemas import ManufacturingRequirements
from app.ai.providers.ollama_provider import OllamaProvider


schema = ManufacturingRequirements.model_json_schema()

provider = OllamaProvider()

assert isinstance(schema, dict)
assert "properties" in schema
assert "material" in schema["properties"]
assert "quantity" in schema["properties"]

assert hasattr(provider, "generate_structured")

print("\n========== STRUCTURED OUTPUT CHECK ==========\n")
print("Provider:", type(provider).__name__)
print("Structured generation method: Available")
print("Schema fields:", len(schema["properties"]))
print("Schema generated successfully.")

print("\nSchema preview:")
print(json.dumps(schema, indent=2)[:2000])

print("\nALL LOCAL CHECKS PASSED!")
