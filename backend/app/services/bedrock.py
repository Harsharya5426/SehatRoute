import json
import logging
from typing import List, Dict, Any, Optional
from app.config import settings
from app.models.schemas import SearchResultItem, ExplainResponse, RecommendationItem

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = (
    "You are SehatRoute's availability explanation assistant. You are not a doctor. "
    "Use only the supplied facility records and calculated fields. Do not infer or invent availability, "
    "stock, doctors, opening hours, fees, distance, confirmation or source details. Explain uncertainty. "
    "State that users should contact the facility before travelling. Do not provide diagnosis or treatment advice. "
    "If data is missing, say it is unknown. Return concise JSON matching the requested schema:\n"
    '{"summary": "string", "recommendations": [{"facilityId": "string", "reason": "string", "caveat": "string"}], "disclaimer": "string"}'
)

def generate_deterministic_fallback(
    service_name: str,
    ranked_results: List[SearchResultItem],
    language: str = "en"
) -> ExplainResponse:
    """Deterministic fallback explanation when Bedrock is disabled or unreachable."""
    if not ranked_results:
        summary_text = (
            f"No reported facilities found for {service_name} in the selected area."
            if language == "en"
            else f"चयनित क्षेत्र में {service_name} के लिए कोई रिपोर्ट की गई सुविधा नहीं मिली।"
        )
        return ExplainResponse(
            summary=summary_text,
            recommendations=[],
            disclaimer="Simulated demo data. Availability may have changed; contact facilities directly."
        )

    top_facility = ranked_results[0]
    recs: List[RecommendationItem] = []

    for r in ranked_results[:3]:
        reason_parts = [
            f"Confidence: {r.confidenceScore}/100 ({r.confidenceBandLabel})",
            f"Source: {r.sourceType.value.replace('_', ' ').title()}",
            f"Reported status: {r.status.value}"
        ]
        if r.distanceKm is not None:
            reason_parts.append(f"Approx {r.distanceKm} km away")
            
        caveat_text = (
            "Status was reported as UNAVAILABLE in latest update. Choose an alternative."
            if r.status.value == "UNAVAILABLE"
            else "Availability can change rapidly; call facility before travelling."
        )
        
        recs.append(RecommendationItem(
            facilityId=r.facilityId,
            facilityName=r.facilityName,
            reason=" | ".join(reason_parts),
            caveat=caveat_text
        ))

    if language == "hi":
        summary = (
            f"शीर्ष विकल्प '{top_facility.facilityName}' है जिसका स्कोर {top_facility.confidenceScore}/100 है। "
            f"इसकी पुष्टि स्थिति: {top_facility.confirmationStatus.value}। यात्रा से पहले फ़ोन करके पुष्टि अवश्य करें।"
        )
        disclaimer = "यह सिम्युलेटेड डेमो डेटा है। यात्रा करने से पहले अस्पताल या केंद्र से सीधे संपर्क करें।"
    else:
        summary = (
            f"Top ranked facility '{top_facility.facilityName}' scored {top_facility.confidenceScore}/100 "
            f"based on {top_facility.confirmationStatus.value.replace('_', ' ').lower()} evidence. "
            f"Verify via phone before traveling."
        )
        disclaimer = "Simulated demo data. Availability can change. Contact the facility before travelling."

    return ExplainResponse(
        summary=summary,
        recommendations=recs,
        disclaimer=disclaimer
    )

def explain_results(
    service_name: str,
    ranked_results: List[SearchResultItem],
    language: str = "en"
) -> ExplainResponse:
    """
    Invokes Amazon Bedrock if enabled, or falls back to deterministic template.
    Never hallucinates data or fails silently.
    """
    if not settings.BEDROCK_ENABLED:
        logger.info("Bedrock disabled via configuration; using deterministic explanation.")
        return generate_deterministic_fallback(service_name, ranked_results, language)

    try:
        import boto3
        bedrock = boto3.client("bedrock-runtime", region_name=settings.AWS_REGION)
        
        # Prepare structured payload for Bedrock
        compact_results = []
        for r in ranked_results[:4]:
            compact_results.append({
                "facilityId": r.facilityId,
                "facilityName": r.facilityName,
                "status": r.status.value,
                "confidenceScore": r.confidenceScore,
                "confidenceBand": r.confidenceBand.value,
                "sourceType": r.sourceType.value,
                "confirmationStatus": r.confirmationStatus.value,
                "reportedAt": r.reportedAt,
                "validUntil": r.validUntil,
                "distanceKm": r.distanceKm,
            })
            
        user_message = (
            f"Service Requested: {service_name}\n"
            f"Language: {language}\n"
            f"Ranked Facilities Data:\n{json.dumps(compact_results, indent=2)}\n\n"
            "Explain why these facilities are ordered this way based on their confidence, freshness, and status. "
            "Return valid JSON only."
        )

        # Amazon Nova / Converse API or InvokeModel
        model_id = settings.BEDROCK_MODEL_ID
        
        # Converse API is standard for Bedrock Nova / modern models
        response = bedrock.converse(
            modelId=model_id,
            system=[{"text": SYSTEM_PROMPT}],
            messages=[
                {"role": "user", "content": [{"text": user_message}]}
            ],
            inferenceConfig={
                "maxTokens": 600,
                "temperature": 0.2
            }
        )
        
        output_text = response["output"]["message"]["content"][0]["text"]
        parsed = json.loads(output_text.strip())
        
        # Validate required fields
        if "summary" in parsed and "recommendations" in parsed and "disclaimer" in parsed:
            recs = [
                RecommendationItem(
                    facilityId=item.get("facilityId", ""),
                    facilityName=item.get("facilityName", None),
                    reason=item.get("reason", ""),
                    caveat=item.get("caveat", "Call facility before travelling.")
                )
                for item in parsed["recommendations"]
            ]
            return ExplainResponse(
                summary=parsed["summary"],
                recommendations=recs,
                disclaimer=parsed["disclaimer"]
            )
        else:
            logger.warning("Bedrock response missing required schema fields; falling back to deterministic explanation.")
            return generate_deterministic_fallback(service_name, ranked_results, language)

    except Exception as e:
        logger.error(f"Bedrock invocation failed: {str(e)}; falling back to deterministic explanation.")
        return generate_deterministic_fallback(service_name, ranked_results, language)
