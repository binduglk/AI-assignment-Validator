import { GoogleGenAI } from '@google/genai';
import { ValidationResult } from '../types';

// Declares the mammoth object, which is loaded from a script tag in index.html
declare const mammoth: any;

const SYSTEM_PROMPT = `You are an automated assignment validator. Your task is to analyze the user-provided text and return a single, valid JSON object.
Do not output any text before or after the JSON object.
The JSON object must be enclosed in a markdown code block (\`\`\`json ... \`\`\`).

The JSON object must conform to the following structure:
{
  "relevance": number, // Score from 1-10 for how relevant the assignment is to a typical academic topic.
  "contentQuality": number, // Score from 1-10 for the quality and depth of the content.
  "grammar": number, // Score from 1-10 for grammar, spelling, and punctuation.
  "originality": number, // Score from 1-10. Use Google Search to check for plagiarism. 10 means completely original.
  "finalScore": number, // The rounded average of the other four scores.
  "feedback": string, // Constructive feedback for the student. Mention strengths, weaknesses, and suggestions for improvement.
  "plagiarismSources": [ // An array of objects. Use Google Search to populate this. If no plagiarism is found, return an empty array [].
    {
      "source": string, // The URL of the plagiarized source.
      "snippet": string // The text snippet that was plagiarized.
    }
  ],
  "correctedText": string // The full original text with all grammatical and spelling errors corrected.
}

If the assignment text is empty or nonsensical, all scores should be 0, and the "feedback" should explain the issue.`;

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove the "data:mime/type;base64," prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const validateAssignment = async (file: File): Promise<ValidationResult> => {
  if (!file) {
     return {
      relevance: 0,
      contentQuality: 0,
      grammar: 0,
      originality: 0,
      finalScore: 0,
      feedback: "Please provide the assignment file to be validated.",
      plagiarismSources: [],
      correctedText: "",
    };
  }

  try {
    let contents;

    if (file.type === 'application/pdf') {
        const base64Data = await fileToBase64(file);
        const userPrompt = "Please analyze the attached PDF assignment document. Follow your system instructions to evaluate it and return a single, valid JSON object in a markdown code block.";
        contents = {
            parts: [
                { text: userPrompt },
                { inlineData: { mimeType: file.type, data: base64Data } }
            ]
        };
    } else { // Handle text-based files: DOCX, DOC, TXT
        let extractedText = '';
        if (file.type === 'text/plain') {
            extractedText = await file.text();
        } else if (file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const arrayBuffer = await file.arrayBuffer();
             // Ensure mammoth is available
            if (typeof mammoth === 'undefined') {
                 throw new Error("The document reader library (Mammoth) failed to load. Please refresh the page and try again.");
            }
            const result = await mammoth.extractRawText({ arrayBuffer });
            extractedText = result.value;
             if (result.messages && result.messages.length > 0) {
                console.warn("Mammoth messages:", result.messages);
            }
        } else {
            throw new Error(`Unsupported file type: ${file.type}`);
        }

        if (!extractedText || extractedText.trim() === '') {
            return {
              relevance: 0, contentQuality: 0, grammar: 0, originality: 0, finalScore: 0,
              feedback: "Could not extract text from the document, or the document is empty.",
              plagiarismSources: [],
              correctedText: "",
            };
        }
        
        const userPrompt = `Please analyze the following assignment text. Follow your system instructions to evaluate it and return a single, valid JSON object in a markdown code block.

Here is the assignment text:
---
${extractedText}
---
`;
        contents = { parts: [{ text: userPrompt }] };
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{googleSearch: {}}],
        temperature: 0.2,
      }
    });
    
    const rawText = response.text;
    if (!rawText) {
        console.error("Empty response from model. Full response object:", JSON.stringify(response, null, 2));
        const finishReason = response.candidates?.[0]?.finishReason;
        let errorMessage = "The AI model returned an empty response.";
        if (finishReason === 'SAFETY') {
            errorMessage += " This was likely due to the content being flagged as unsafe. Please review the assignment for any sensitive topics.";
        } else if (finishReason) {
            errorMessage += ` The process finished unexpectedly (reason: ${finishReason}).`;
        } else {
            errorMessage += " This may be due to content filtering or an internal issue. Please try again.";
        }
        throw new Error(errorMessage);
    }

    // Extract JSON from a markdown code block if present
    const jsonMatch = rawText.match(/```json\s*([\s\S]*?)\s*```/);
    const jsonText = jsonMatch ? jsonMatch[1] : rawText;

    try {
      const result: ValidationResult = JSON.parse(jsonText.trim());
      // Ensure we have valid numbers
      result.relevance = result.relevance || 0;
      result.contentQuality = result.contentQuality || 0;
      result.grammar = result.grammar || 0;
      result.originality = result.originality || 0;
      result.finalScore = result.finalScore || 0;
      return result;
    } catch (parseError) {
       console.error("Failed to parse JSON from model response:", jsonText);
       throw new Error("The AI validator returned a response in an unexpected format. Please try again.");
    }

  } catch (error) {
    console.error("Error validating assignment:", error);
    if (error instanceof Error) {
      if (error.message.includes('mammoth')) {
        throw new Error("Failed to read the Word document. The file might be corrupted or in an unsupported format (.doc files have limited support).");
      }
      // Pass through specific AI errors or our own thrown errors
      throw error;
    }
    throw new Error("An unexpected error occurred while communicating with the AI validator. Please check your network connection and try again.");
  }
};