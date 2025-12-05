export interface InfographicRow {
  id: string;
  title: string;
  ageGroup?: string; // e.g. "Infants (0-2y)", "Teens"
  description: string;
  treatments: string[];
  visualPrompt: string; // The prompt to generate the image for this row
  generatedImageUrl?: string; // The URL/Base64 of the generated image
  isGeneratingImage?: boolean;
}

export interface InfographicData {
  mainTitle: string;
  subtitle: string;
  columns: string[]; // e.g. ["Type", "Description", "Treatments"]
  rows: InfographicRow[];
}

export enum GenerationState {
  IDLE = 'IDLE',
  LOADING_TEXT = 'LOADING_TEXT',
  READY_FOR_IMAGES = 'READY_FOR_IMAGES',
  GENERATING_IMAGES = 'GENERATING_IMAGES',
}

export interface AppState {
  topic: string;
  generationState: GenerationState;
  data: InfographicData | null;
  error: string | null;
}