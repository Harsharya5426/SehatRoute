import { config } from '../config.js';

export interface RecommendationItem {
  facilityId: string;
  facilityName?: string;
  reason: string;
  caveat: string;
}

export interface ExplainResponse {
  summary: string;
  recommendations: RecommendationItem[];
  disclaimer: string;
}

export function generateDeterministicFallback(
  serviceName: string,
  rankedResults: any[],
  language: string = 'en'
): ExplainResponse {
  if (!rankedResults || rankedResults.length === 0) {
    const summary =
      language === 'hi'
        ? `चयनित क्षेत्र में ${serviceName} के लिए कोई रिपोर्ट की गई सुविधा नहीं मिली।`
        : `No reported facilities found for ${serviceName} in the selected area.`;
    return {
      summary,
      recommendations: [],
      disclaimer: 'Simulated demo data. Availability may have changed; contact facilities directly.',
    };
  }

  const top = rankedResults[0];
  const recs: RecommendationItem[] = rankedResults.slice(0, 3).map((r) => {
    const reasonParts = [
      `Confidence: ${r.confidenceScore}/100 (${r.confidenceBandLabel})`,
      `Source: ${r.sourceType?.replace('_', ' ').toLowerCase()}`,
      `Reported status: ${r.status}`,
    ];
    if (r.distanceKm !== null && r.distanceKm !== undefined) {
      reasonParts.push(`Approx ${r.distanceKm} km away`);
    }

    const caveat =
      r.status === 'UNAVAILABLE'
        ? 'Status was reported as UNAVAILABLE in latest update. Choose an alternative.'
        : 'Availability can change rapidly; call facility before travelling.';

    return {
      facilityId: r.facilityId,
      facilityName: r.facilityName,
      reason: reasonParts.join(' | '),
      caveat,
    };
  });

  let summary = '';
  let disclaimer = '';

  if (language === 'hi') {
    summary = `शीर्ष विकल्प '${top.facilityName}' है जिसका स्कोर ${top.confidenceScore}/100 है। इसकी पुष्टि स्थिति: ${top.confirmationStatus}। यात्रा से पहले फ़ोन करके पुष्टि अवश्य करें।`;
    disclaimer = 'यह सिम्युलेटेड डेमो डेटा है। यात्रा करने से पहले अस्पताल या केंद्र से सीधे संपर्क करें।';
  } else {
    summary = `Top ranked facility '${top.facilityName}' scored ${top.confidenceScore}/100 based on ${top.confirmationStatus?.replace('_', ' ').toLowerCase()} evidence. Verify via phone before traveling.`;
    disclaimer = 'Simulated demo data. Availability can change. Contact the facility before travelling.';
  }

  return {
    summary,
    recommendations: recs,
    disclaimer,
  };
}

export async function explainResults(
  serviceName: string,
  rankedResults: any[],
  language: string = 'en'
): Promise<ExplainResponse> {
  if (!config.bedrockEnabled) {
    return generateDeterministicFallback(serviceName, rankedResults, language);
  }

  try {
    const { BedrockRuntimeClient, ConverseCommand } = await import('@aws-sdk/client-bedrock-runtime');
    const client = new BedrockRuntimeClient({ region: config.awsRegion });

    const compactData = rankedResults.slice(0, 4).map((r) => ({
      facilityId: r.facilityId,
      facilityName: r.facilityName,
      status: r.status,
      confidenceScore: r.confidenceScore,
      confidenceBand: r.confidenceBand,
      sourceType: r.sourceType,
      confirmationStatus: r.confirmationStatus,
      reportedAt: r.reportedAt,
      validUntil: r.validUntil,
      distanceKm: r.distanceKm,
    }));

    const systemPrompt =
      "You are SehatRoute's availability explanation assistant. You are not a doctor. " +
      'Use only the supplied facility records and calculated fields. Do not infer or invent availability, ' +
      'stock, doctors, opening hours, fees, distance, confirmation or source details. Explain uncertainty. ' +
      'State that users should contact the facility before travelling. Do not provide diagnosis or treatment advice. ' +
      'If data is missing, say it is unknown. Return concise JSON matching the requested schema:\n' +
      '{"summary": "string", "recommendations": [{"facilityId": "string", "reason": "string", "caveat": "string"}], "disclaimer": "string"}';

    const command = new ConverseCommand({
      modelId: config.bedrockModelId,
      system: [{ text: systemPrompt }],
      messages: [
        {
          role: 'user',
          content: [
            {
              text: `Service Requested: ${serviceName}\nLanguage: ${language}\nRanked Facilities:\n${JSON.stringify(compactData, null, 2)}\n\nExplain ordering and caution user to call. Valid JSON only.`,
            },
          ],
        },
      ],
      inferenceConfig: {
        maxTokens: 600,
        temperature: 0.2,
      },
    });

    const response = await client.send(command);
    const contentText = response.output?.message?.content?.[0]?.text;
    if (contentText) {
      const parsed = JSON.parse(contentText.trim());
      if (parsed.summary && parsed.recommendations && parsed.disclaimer) {
        return parsed as ExplainResponse;
      }
    }
    return generateDeterministicFallback(serviceName, rankedResults, language);
  } catch (error) {
    console.warn('[Bedrock] Invocation error, falling back to deterministic explanation:', (error as Error).message);
    return generateDeterministicFallback(serviceName, rankedResults, language);
  }
}
