from app.ai.schemas import RequirementExtractionResponse
from app.ai.requirement_extractor import extract_requirements


CLARIFICATION_QUESTIONS = {
    "Material": "What material is required?",
    "Material grade": "What material grade is required?",
    "Manufacturing process": "Which manufacturing process is required?",
    "Component dimensions": "What are the component dimensions?",
    "Order quantity": "What is the required order quantity?",
    "Delivery deadline": "What is the required delivery deadline?",
}


class RequirementExtractionService:

    async def extract(
        self,
        description: str
    ) -> RequirementExtractionResponse:

        requirements = await extract_requirements(description)

        questions = []

        for item in requirements.missing_information:

            question = CLARIFICATION_QUESTIONS.get(
                item,
                f"Please provide more information about: {item}."
            )

            questions.append(question)

        return RequirementExtractionResponse(
            requirements=requirements,
            clarification_needed=bool(questions),
            clarification_questions=questions
        )
