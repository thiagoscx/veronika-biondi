import { Pillar } from "./storyPlan";

export interface ClientConfig {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  units: string[];
  featuredProcedures: string[];
  valueProposition: string;
  brandMessage: string;
  toneOfVoice: string[];
  primaryPillars: Pillar[];
  idealAudience: string[];
  unwantedAudience: string[];
  primaryCta: string;
  strategicNotes: string;
  active: boolean;
}
