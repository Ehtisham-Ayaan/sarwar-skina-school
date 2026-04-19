import type { ImageSourcePropType } from "react-native";

export type LayoutType =
  | "centered"
  | "quote"
  | "split"
  | "announcement"
  | "islamic";
export type TemplateTextAlignment = "left" | "center" | "right";

/** Mosque architecture — brightened for cards & editor (imgix `bri`). */
const ISLAMIC_HERO_URI =
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1080&q=85&bri=22";
const ISLAMIC_PREVIEW_URI =
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=720&q=80&bri=22";

export type TemplateConfig = {
  id: string;
  name: string;
  layoutType: LayoutType;
  previewImage: ImageSourcePropType;
  heroImage: ImageSourcePropType;
  tagline: string;
  defaultStyles: {
    bgColor: string;
    fontSize: number;
    textColor: string;
    alignment: TemplateTextAlignment;
  };
};

export const templates: TemplateConfig[] = [
  {
    id: "centered",
    name: "Editorial",
    layoutType: "centered",
    previewImage: { uri: "https://picsum.photos/id/1015/900/1200?grayscale" },
    heroImage: { uri: "https://picsum.photos/id/1015/900/1200?grayscale" },
    tagline: "Clean layout for polished school updates.",
    defaultStyles: {
      bgColor: "#F7F7F7",
      fontSize: 24,
      textColor: "#111111",
      alignment: "center",
    },
  },
  {
    id: "quote",
    name: "Minimal Quote",
    layoutType: "quote",
    previewImage: { uri: "https://picsum.photos/id/1025/900/1200?grayscale" },
    heroImage: { uri: "https://picsum.photos/id/1025/900/1200?grayscale" },
    tagline: "Bold quotes for stories and captions.",
    defaultStyles: {
      bgColor: "#EFEFEF",
      fontSize: 28,
      textColor: "#FFFFFF",
      alignment: "center",
    },
  },
  {
    id: "split",
    name: "Monochrome Split",
    layoutType: "split",
    previewImage: { uri: "https://picsum.photos/id/1043/900/1200?grayscale" },
    heroImage: { uri: "https://picsum.photos/id/1043/900/1200?grayscale" },
    tagline: "Split image and text for easy reading.",
    defaultStyles: {
      bgColor: "#ECECEC",
      fontSize: 22,
      textColor: "#111111",
      alignment: "left",
    },
  },
  {
    id: "announcement",
    name: "Modern Notice",
    layoutType: "announcement",
    previewImage: { uri: "https://picsum.photos/id/1068/900/1200?grayscale" },
    heroImage: { uri: "https://picsum.photos/id/1068/900/1200?grayscale" },
    tagline: "Best for events, notices, and highlights.",
    defaultStyles: {
      bgColor: "#EAEAEA",
      fontSize: 26,
      textColor: "#111111",
      alignment: "center",
    },
  },
  {
    id: "islamic",
    name: "Quiet Reflection",
    layoutType: "islamic",
    previewImage: { uri: ISLAMIC_PREVIEW_URI },
    heroImage: { uri: ISLAMIC_HERO_URI },
    tagline: "Mosque-inspired backdrop for thoughtful posts.",
    defaultStyles: {
      bgColor: "#FFFDF8",
      fontSize: 22,
      textColor: "#1C1917",
      alignment: "center",
    },
  },
];
