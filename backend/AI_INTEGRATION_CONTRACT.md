# VEXORA AI Integration Contract

**Owner:** Shivanshi
**Module:** AI and Manufacturing Intelligence
**Interface Version:** 2.0
**Status:** Implemented - 69/69 production-safeguard regression tests passed

---

## 1. Purpose

The VEXORA AI module converts natural-language manufacturing requests and
technical drawings into structured manufacturing intelligence.

It provides:

- Manufacturing requirement extraction.
- Missing-information detection and clarification questions.
- Preliminary manufacturing process recommendations.
- Material and process compatibility assessment.
- Machine category inference.
- Technical drawing analysis.
- Factory-match explanations based on supplied evidence.

The module does not independently perform factory allocation,
production scheduling, cost optimisation or engineering certification.

---

## 2. Provider Architecture

The AI module supports two interchangeable providers:

| Provider | Purpose |
|---|---|
| Ollama | Local development and inference |
| Gemini | Cloud-based inference |

Provider selection is controlled through environment variables.

Example `.env`:

```dotenv
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3.5:4b
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

To switch to Gemini:

```dotenv
AI_PROVIDER=gemini
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Provider access:

```python
from app.ai.ai_service import get_ai_provider

provider = get_ai_provider()
```

Both providers implement the common BaseAIProvider interface:

- generate_text()
- generate_structured()
- generate_vision_structured()

Provider credentials must remain on the backend.
Never expose API keys or provider configuration secrets to the frontend.

---

## 3. Manufacturing Requirement Extraction

### Public interface

```python
from app.ai.extraction_service import RequirementExtractionService

service = RequirementExtractionService()
result = await service.extract(description)
```

**Input:** `description: str`

**Output:** `RequirementExtractionResponse`

### Response structure

```python
class RequirementExtractionResponse:
    requirements: ManufacturingRequirements
    clarification_needed: bool
    clarification_questions: list[str]
```

### ManufacturingRequirements fields

| Field | Type |
|---|---|
| material | str or None |
| material_grade | str or None |
| manufacturing_process | str or None |
| component_description | str or None |
| dimensions | str or None |
| tolerances | str or None |
| surface_finish | str or None |
| quantity | int or None |
| industry | str or None |
| deadline_days | int or None |
| quality_standards | list[str] |
| delivery_location | str or None |
| budget_per_unit | float or None |
| missing_information | list[str] |
| assumptions | list[str] |
| additional_notes | str or None |

Unknown scalar values should remain None.
Unknown list values should be empty lists.

The extraction module must not invent technical specifications.

### Example

```python
result = await service.extract(
    "We need 5000 aluminium components for automotive "
    "assemblies within 15 days."
)

print(result.requirements.material)
print(result.requirements.quantity)
print(result.clarification_needed)
print(result.clarification_questions)
```

---

## 4. Manufacturing Intelligence Pipeline

### Public interface

```python
from app.ai import analyse_business_request

result = await analyse_business_request(description)
```

**Input:** `description: str`

**Output:** `ManufacturingAnalysisResponse`

### Response structure

```python
class ManufacturingAnalysisResponse:
    original_description: str
    intelligence: UnifiedManufacturingIntelligence
```

The unified intelligence object contains:

- requirements
- process_recommendation
- process_analyses
- needs_clarification
- clarification_questions
- notes

Each process analysis contains:

- process
- compatibility
- machine_categories

### Manufacturing intelligence capabilities

1. Identifies explicitly specified manufacturing processes.
2. Recommends preliminary processes using deterministic rules.
3. Checks broad material-family compatibility.
4. Maps supported processes to relevant machine categories.
5. Identifies missing or ambiguous manufacturing information.

### Important distinction

A process recommendation is not automatically a confirmed process.

A machine category is not proof that a particular factory has
the correct machine, tooling, capacity or technical capability.

---

## 5. Technical Drawing Analysis

### Public interface

```python
from app.ai import analyse_business_request_with_drawing

result = await analyse_business_request_with_drawing(
    description,
    drawing_path
)
```

**Inputs:**

- `description: str`
- `drawing_path: str | pathlib.Path`

**Output:** `DrawingManufacturingAnalysisResponse`

### Supported input formats

- PDF
- PNG
- JPG
- JPEG

### Current processing limits

| Constraint | Limit |
|---|---:|
| Maximum file size | 20 MB |
| Maximum PDF pages | 20 |
| Maximum pages sent for vision analysis | 5 |
| Maximum processed image side | 1600 pixels |
| Maximum decoded image pixels | 25,000,000 pixels |
| Maximum PDF page dimension | 200 inches per side |

PDF text extraction is performed where embedded text is available.
Vision analysis is used to interpret drawing images.

### DrawingSpecifications structure

| Field | Type |
|---|---|
| component_description | str or None |
| material | str or None |
| material_grade | str or None |
| dimensions | list[str] |
| tolerances | list[str] |
| uncertain_specifications | list[str] |
| surface_finish | str or None |
| manufacturing_notes | list[str] |
| missing_information | list[str] |
| confidence_notes | list[str] |

### Combined response

```python
class DrawingManufacturingAnalysisResponse:
    original_description: str
    drawing_specifications: DrawingSpecifications
    intelligence: UnifiedManufacturingIntelligence
    source_conflicts: list[str]
```

### Business description and drawing merge rules

The merge operation:

```python
merged_requirements, conflicts = merge_drawing_requirements(
    requirements,
    drawing
)
```

- Business-provided values are preserved when they conflict with drawing values.
- Drawing information can fill missing business requirements.
- Source conflicts are recorded.
- Missing-information entries are updated when relevant values become available.

Drawing interpretation is an AI-assisted extraction process.
It does not replace professional engineering review or dimensional verification.

### Drawing confidence and uncertainty handling

Drawing specifications are separated into three categories:

- `dimensions` and `tolerances`: Clearly readable, confirmed values.
- `uncertain_specifications`: Ambiguous or partially readable values.
- `missing_information`: Specifications absent or unavailable in the drawing.

Uncertain specifications are not merged into confirmed manufacturing
requirements. Their presence triggers clarification questions in the
combined drawing-manufacturing pipeline.

Confidence notes communicate unreadable regions and interpretation
limitations. No numerical confidence score is claimed.

---

## 6. Factory Match Explanation

The AI module can explain factory suitability using evidence
calculated and supplied by the backend or optimisation module.

### Public interface

```python
from app.ai import (
    FactoryMatchEvidence,
    explain_factory_match,
    explain_multiple_factories,
)
```

### Input evidence

```python
evidence = FactoryMatchEvidence(
    factory_name="Factory A",
    order_quantity=5000,
    machine_capabilities_match=True,
    matched_capabilities=["CNC machining"],
    unmet_requirements=[],
    available_capacity=6000,
    estimated_delivery_days=12,
    deadline_days=15,
    estimated_cost=120.0,
    distance_km=25.0,
)
```

### Single factory

```python
explanation = explain_factory_match(evidence)
```

### Multiple factories

```python
explanations = explain_multiple_factories([
    evidence
])
```

### Output fields

`FactoryMatchExplanation` contains:

- factory_name
- status
- reasons
- concerns
- missing_information
- summary

### Status interpretation

| Status | Meaning |
|---|---|
| eligible_candidate | Supplied checks passed |
| needs_review | Important evidence is missing or requires review |
| not_eligible | Supplied evidence indicates a failed requirement |

The explanation module does not calculate factory capacity,
production cost, delivery estimates or machine availability.

Those values must be supplied by the relevant backend or
optimisation components.

---

## 7. Compatibility Statuses

Material compatibility assessments use the following statuses:

| Status | Meaning |
|---|---|
| compatible | Material family is listed in current compatibility rules |
| needs_review | Information is missing, unsupported or requires technical verification |

A compatible result does not certify engineering feasibility.

Compatibility rules are broad preliminary checks, not complete
material-grade or manufacturing-standard validation.

---

## 8. Error Handling and Integration Rules

The backend should handle:

- `ValueError`: Invalid or missing input, invalid image data or configuration input.
- `RuntimeError`: AI provider request failure or empty provider response.
- File-processing validation errors: Invalid, unsupported or oversized drawings.
- Pydantic `ValidationError`: Invalid structured model data.

Recommended integration behaviour:

1. Validate incoming API requests before calling the AI module.
2. Handle provider failures without exposing internal exception details.
3. Preserve the original manufacturing request.
4. Use structured response fields rather than parsing generated prose.
5. Display clarification questions when information is incomplete.
6. Do not treat preliminary recommendations as confirmed engineering decisions.
7. Keep provider credentials exclusively on the backend.
8. Do not assume factory suitability from machine category alone.

---

### Production safeguards

The AI architecture includes:

- Drawing file-size and PDF page-count limits.
- Decoded image pixel-count validation.
- PDF page-dimension validation before rendering.
- Business description length validation.
- Ollama response-shape and content validation.
- Gemini request timeout configuration.
- Gemini API authentication, rate-limit, timeout, server and network error classification.
- Structured logging for Ollama provider activity.
- Pydantic structured-output validation handling.
- Drawing uncertainty separation and clarification propagation.

## 9. Team Responsibilities

### Shivanshi — AI and LLM Architecture

- Maintains provider abstraction and configuration.
- Maintains requirement extraction and schemas.
- Maintains manufacturing intelligence.
- Maintains drawing analysis and source merging.
- Maintains factory-match explanation logic.
- Maintains AI tests and integration documentation.

### Vanshika — Backend and Database

- Integrates the AI interfaces with FastAPI.
- Handles authentication and API endpoints.
- Handles database persistence.
- Passes manufacturing requests and drawing paths to the AI module.
- Handles API-level validation and error responses.

### Nitya — Production Optimisation

- Uses manufacturing requirements and machine categories.
- Performs production feasibility calculations.
- Calculates capacity, cost and delivery estimates.
- Handles allocation and optimisation.
- Supplies factory evidence to the explanation module.

### Darshita — Frontend

- Displays extracted manufacturing requirements.
- Displays process recommendations and compatibility.
- Displays missing-information and clarification questions.
- Displays drawing analysis results and source conflicts.
- Displays factory-match explanations.

---

## 10. Current Limitations

1. Process recommendations use preliminary deterministic rules.
2. Material compatibility uses broad material-family rules.
3. Material grades and detailed machine specifications are not fully validated.
4. Drawing analysis is implemented but requires engineering verification.
5. Drawing interpretation can miss or misread technical details.
6. Factory explanations depend on evidence supplied by other modules.
7. Actual factory allocation and optimisation are external responsibilities.
8. Real Gemini cloud behaviour requires separate live verification.
9. Mocked regression tests do not establish deployed end-to-end reliability.

---

## 11. Testing and Verification

The combined production-safeguard regression suite currently contains
69 tests.

Latest verified result:

- Passed: 69
- Failed: 0
- Pass rate: 100%

The combined suite covers drawing processing, drawing analysis,
drawing finalisation, drawing confidence, drawing pipeline integration,
Ollama safeguards, Gemini provider behaviour, Gemini error classification,
and requirement input and validation safeguards.

Tests involving external AI providers use mocks. No real Gemini API
verification is claimed.

This result represents local regression testing of the listed suites.
It does not establish complete deployed end-to-end reliability.

---

## 12. Integration Principle

The AI module provides structured manufacturing intelligence.

The backend manages requests and persistence.
The optimisation module determines production feasibility and allocation.
The frontend communicates the results to the user.

Each module must consume structured data through the documented
interfaces rather than depending on another module's internal implementation.

**End of VEXORA AI Integration Contract — Version 2.0**
