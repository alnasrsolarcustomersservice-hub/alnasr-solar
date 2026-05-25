import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TranscriptSegment {
  speaker: string;
  text: string;
  timestamp: string;
}

export interface SentimentPoint {
  time: string;
  engagement: number;
}

export interface CoachingCard {
  strengths: string[];
  opportunities: string[];
}

export interface AnalysisResult {
  transcript: TranscriptSegment[];
  sentimentData: SentimentPoint[];
  coachingCard: CoachingCard;
  summary: string;
}

export async function analyzeSalesCall(audioBase64: string, mimeType: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: audioBase64,
              mimeType: mimeType,
            },
          },
          {
            text: `Analyze this sales call audio and provide a detailed report in JSON format.
            
            The JSON must follow this schema:
            {
              "transcript": [
                { "speaker": "Speaker A (Salesperson)", "text": "...", "timestamp": "0:00" },
                ...
              ],
              "sentimentData": [
                { "time": "0:00", "engagement": 0.5 },
                ... (provide at least 10 data points across the duration)
              ],
              "coachingCard": {
                "strengths": ["...", "...", "..."],
                "opportunities": ["...", "...", "..."]
              },
              "summary": "Overall call summary..."
            }
            
            Guidelines:
            1. Diarize the transcript accurately between Speaker A (Salesperson) and Speaker B (Customer).
            2. Engagement level should be between 0 and 1 (0 = low, 1 = high).
            3. Provide exactly 3 strengths and 3 missed opportunities in the coaching card.
            4. Ensure the transcript is complete and captures the key moments of the call.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                speaker: { type: Type.STRING },
                text: { type: Type.STRING },
                timestamp: { type: Type.STRING },
              },
              required: ["speaker", "text", "timestamp"],
            },
          },
          sentimentData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                engagement: { type: Type.NUMBER },
              },
              required: ["time", "engagement"],
            },
          },
          coachingCard: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["strengths", "opportunities"],
          },
          summary: { type: Type.STRING },
        },
        required: ["transcript", "sentimentData", "coachingCard", "summary"],
      },
    },
  });

  const result = JSON.parse(response.text);
  return result as AnalysisResult;
}
