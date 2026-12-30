import type { IconType } from "react-icons";
import type impactImageWidths from "./impact-image-widths.json";

export type ImpactStory = {
  company: string;
  kicker: string;
  title: string;
  metrics: Array<{ value: string; label: string }>;
  productUrl?: string;
  productLabel?: string;
  galleryFormat?: "landscape" | "square" | "bookapo";
  images?: Array<{
    name: keyof typeof impactImageWidths;
    alt: string;
    caption: string;
    presentation?: "portrait" | "landscape";
  }>;
};

export type Technology = {
  name: string;
  icon: IconType;
};

export type SkillLane = {
  title: string;
  technologies: Technology[];
  duration: string;
};

export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";
export type SectionId = "top" | "skills" | "resume" | "contact";
