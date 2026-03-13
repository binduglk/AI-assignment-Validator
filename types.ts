
export interface PlagiarismSource {
  source: string;
  snippet: string;
}

export interface ValidationResult {
  relevance: number;
  contentQuality: number;
  grammar: number;
  originality: number;
  finalScore: number;
  feedback: string;
  plagiarismSources: PlagiarismSource[];
  correctedText: string;
}
