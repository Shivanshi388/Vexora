from app.ai import (
    analyse_business_request,
    analyse_business_request_with_drawing,
    DrawingManufacturingAnalysisResponse,
    explain_factory_match,
    explain_multiple_factories,
    merge_drawing_requirements
)

assert callable(analyse_business_request)
assert callable(analyse_business_request_with_drawing)
assert callable(explain_factory_match)
assert callable(explain_multiple_factories)
assert callable(merge_drawing_requirements)

print("TEST 1 PASSED: Text-based AI pipeline exported")
print("TEST 2 PASSED: Drawing-based AI pipeline exported")
print("TEST 3 PASSED: Factory explanation functions exported")
print("TEST 4 PASSED: Requirement merging exported")
print("TEST 5 PASSED: Drawing response schema exported")

print("\nVEXORA PUBLIC AI INTERFACE VERIFIED!")
