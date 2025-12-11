export interface Question {
  id: number;
  sectionId: number;
  question: string;
  options: string[];
  correctAnswer: string; // The full string of the correct answer
  explanation: string;
}

export interface Section {
  id: number;
  title: string;
  description: string;
}

export interface QuizState {
  status: 'menu' | 'playing' | 'feedback' | 'finished';
  currentSectionId: number | null;
  currentQuestionIndex: number;
  score: number;
  selectedAnswer: string | null;
  isCorrect: boolean | null;
  history: {
    questionId: number;
    isCorrect: boolean;
  }[];
}

export const SECTIONS: Section[] = [
  { id: 1, title: "Section 1: Intro to Pharmacology", description: "Pharmacokinetics, Dynamics, and Drug Basics" },
  { id: 2, title: "Section 2: Therapeutic Index", description: "Safety Margins, TI Calculations, and Toxicity" },
  { id: 3, title: "Section 3: Prescriptions (RX)", description: "Abbreviations, Legalities, and Error Prevention" },
  { id: 4, title: "Section 4: Drug Dosage Forms", description: "Tablets, Injections, Topicals, and Delivery Systems" },
  { id: 5, title: "Section 5: Antimicrobial Stewardship", description: "Resistance, Guidelines, and Rational Use" },
  { id: 6, title: "Section 6: Antibiotics in Dentistry", description: "Indications, Prophylaxis, and Specific Agents" },
  { id: 7, title: "Section 7: Guidelines for Systemic Antibiotics", description: "Clinical Protocols and Safety Profiles" },
];