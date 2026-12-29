from app.ai import (
    analyse_business_request,
    ManufacturingAnalysisRequest,
    ManufacturingAnalysisResponse
)

request = ManufacturingAnalysisRequest(
    description="We need 5000 aluminium components."
)

assert request.description == "We need 5000 aluminium components."

assert callable(analyse_business_request)

print("TEST 1 PASSED: Public pipeline import")
print("TEST 2 PASSED: Request schema")
print("TEST 3 PASSED: Pipeline function available")

print("\nAI INTEGRATION INTERFACE VERIFIED!")
