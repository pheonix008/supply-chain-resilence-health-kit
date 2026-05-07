import { GoogleGenAI } from "@google/genai";
import { DOMAINS, Domain } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

function extractJson(text: string) {
  try {
    // Attempt standard parse first
    return JSON.parse(text);
  } catch (e) {
    // If it fails, try to extract the first JSON block (object or array)
    const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (innerError) {
        throw new Error("Failed to parse extracted JSON block");
      }
    }
    throw e;
  }
}

export async function analyzeResponse(domain: Domain, userResponse: string) {
  const prompt = `
    You are a Supply Chain Resilience Auditor. 
    Analyze the following user response regarding the "${domain.name}" domain of their supply chain.
    Based on the response, assign a score of 1 to 5 for each of the following criteria:
    ${domain.criteria.map((c, i) => `${i + 1}. ${c.name} (Weight: ${c.weight * 100}%)`).join('\n')}

    User Response: "${userResponse}"

    Scoring Scale:
    1: Strongly Disagree / High Risk / Nil Capability
    2: Disagree / Significant Gaps
    3: Neutral / Partial Capability
    4: Agree / Good Resilience
    5: Strongly Agree / Highly Resilient / Industry Leader

    If the user's answer is vague, lean towards a conservative score (e.g., 2 or 3).
    Return the result ONLY as a JSON array of numbers representing the scores in the order of the criteria. 
    Example: [4, 3, 5, 2]
  `;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const text = result.text;
    if (!text) throw new Error("No text returned from Gemini");
    const scores = extractJson(text);
    return (Array.isArray(scores) ? scores : []) as number[];
  } catch (error) {
    console.error("Analysis failed:", error);
    return domain.criteria.map(() => 3);
  }
}

export async function generateReportNarrative(domainScores: Record<string, number[]>, narratives: Record<string, string>) {
  // Calculate average for each domain
  const domainAverages = Object.entries(domainScores).map(([id, scores]) => {
    const domain = DOMAINS.find(d => d.id === id)!;
    const weightedSum = scores.reduce((sum, score, i) => sum + (score || 3) * domain.criteria[i].weight, 0);
    return { name: domain.name, score: weightedSum, narrative: narratives[id] || "" };
  });

  const prompt = `
    You are a Lead Supply Chain Resilience Auditor.
    Based on the following domain scores (out of 5) and selective user context, generate a "Strategic Topology" narrative (approx 100 words) and industrial recommendations.

    Domain Metrics and Context:
    ${domainAverages.map(d => `- ${d.name}: ${d.score.toFixed(1)}/5. context: "${d.narrative}"`).join('\n')}

    The lowest scoring domain is: ${domainAverages.reduce((min, d) => d.score < min.score ? d : min, domainAverages[0]).name}

    Format the output as a JSON object with:
    - "topology": string (brief narrative, approx 100 words)
    - "bpmRecommendation": string (Business process optimization, BPMN focus)
    - "mathRecommendation": string (Mathematical constraint adjustment, Excel Solver/Linear Programming focus)
  `;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const text = result.text;
    if (!text) throw new Error("No text returned from Gemini");
    return extractJson(text);
  } catch (error) {
    console.error("Report generation failed:", error);
    return {
      topology: "The profile indicates a heterogeneous resilience profile with specific vulnerabilities that require targeted intervention.",
      bpmRecommendation: "Standardize data exchange protocols with Tier 2 suppliers via a gated approval workflow.",
      mathRecommendation: "Adjust safety stock coefficients using a multi-echelon inventory optimization (MEIO) model."
    };
  }
}
