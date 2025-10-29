export type SectionArea = "professional" | "personal";

export type Section = {
  id: string;
  key: string;
  area: SectionArea;
  label: string;
  enabled: boolean;
  order: number;
};
