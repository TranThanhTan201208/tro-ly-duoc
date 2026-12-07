export type SeverityLevel = 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ';

export type MechanismType =
  | 'Dược động học (PK)'
  | 'Dược lực học (PD)'
  | 'Cả hai (PK & PD)';

export interface StandardizedDrug {
  inputName: string;
  genericName: string;
  vietnameseName: string;
  rxcui: string | null;
  drugClass: string;
  metabolismPathway: string;
  fdaLabelUrl: string | null;
  fdaBoxedWarning: string | null;
  databasesChecked: string[];
}

export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  mechanismType: MechanismType;
  mechanismSummary: string;
  clinicalConsequence: string;
  management: string;
  evidenceSource: string;
  databaseEvidenceSnippet: string | null;
}

export interface DatabaseSourceStatus {
  name: string;
  status: 'verified' | 'partial';
  detail: string;
  url: string;
}

export interface AnalysisResponse {
  drugs: StandardizedDrug[];
  interactions: DrugInteraction[];
  overallRiskSummary: string;
  studyPearl: string;
  databaseSources: DatabaseSourceStatus[];
  disclaimer: string;
  analyzedAt: string;
}

export interface DrugSuggestion {
  name: string;
  genericName: string;
  drugClass: string;
  source: 'RxTerms (NIH)' | 'Danh mục Dược lâm sàng';
}

export interface ClinicalCasePreset {
  id: string;
  title: string;
  specialty: string;
  scenario: string;
  drugs: string[];
}
