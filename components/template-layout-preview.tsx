import { StyleSheet, View } from "react-native";

import type { LayoutType } from "@/templates";

type Props = {
  layoutType: LayoutType;
};

/** Light wash on the hero photo so each template card reads with a distinct mood. */
export function homeTemplateHeroOverlay(layoutType: LayoutType): string {
  switch (layoutType) {
    case "quote":
      return "rgba(67, 56, 202, 0.3)";
    case "split":
      return "rgba(255, 255, 255, 0.12)";
    case "announcement":
      return "rgba(14, 165, 233, 0.14)";
    case "islamic":
      return "rgba(255, 253, 246, 0.55)";
    case "centered":
    default:
      return "rgba(255, 255, 255, 0.16)";
  }
}

/**
 * Tiny abstract of each editor layout so home / list cards mirror what’s inside
 * (quote card, split panes, framed islamic, etc.).
 */
export function TemplateLayoutPreview({ layoutType }: Props) {
  switch (layoutType) {
    case "quote":
      return (
        <View style={styles.fill}>
          <View style={styles.quoteCard}>
            <View style={styles.quoteLine} />
            <View style={[styles.quoteLine, { width: "72%" }]} />
            <View style={[styles.quoteLine, { width: "48%" }]} />
          </View>
        </View>
      );
    case "split":
      return (
        <View style={[styles.fill, styles.splitRow]}>
          <View style={styles.splitPhoto} />
          <View style={styles.splitAside}>
            <View style={styles.splitDot} />
            <View style={styles.splitBar} />
            <View style={[styles.splitBar, { width: "76%" }]} />
          </View>
        </View>
      );
    case "announcement":
      return (
        <View style={[styles.fill, styles.announceCol]}>
          <View style={styles.announceTitle} />
          <View style={styles.announceBody} />
          <View style={[styles.announceBody, { width: "65%" }]} />
        </View>
      );
    case "islamic":
      return (
        <View style={[styles.fill, styles.islamOuter]}>
          <View style={styles.islamFrame}>
            <View style={styles.islamArch} />
            <View style={styles.islamInner}>
              <View style={[styles.quoteLine, { opacity: 0.35 }]} />
              <View style={[styles.quoteLine, { width: "55%", opacity: 0.35 }]} />
            </View>
          </View>
        </View>
      );
    case "centered":
    default:
      return (
        <View style={[styles.fill, styles.centeredCol]}>
          <View style={styles.logoBadge} />
          <View style={styles.centeredCard} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  quoteCard: {
    width: "82%",
    maxWidth: 200,
    aspectRatio: 1.05,
    borderRadius: 18,
    backgroundColor: "rgba(67, 56, 202, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    paddingHorizontal: 14,
    paddingVertical: 18,
    justifyContent: "center",
    gap: 10,
  },
  quoteLine: {
    height: 6,
    borderRadius: 3,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.88)",
  },
  splitRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 10,
    alignItems: "stretch",
  },
  splitPhoto: {
    width: "34%",
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.65)",
  },
  splitAside: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
    padding: 12,
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(199,210,254,0.85)",
  },
  splitDot: {
    alignSelf: "flex-end",
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: "rgba(224,231,255,1)",
    borderWidth: 1,
    borderColor: "rgba(199,210,254,1)",
  },
  splitBar: {
    height: 6,
    borderRadius: 3,
    width: "100%",
    backgroundColor: "rgba(71,85,105,0.35)",
  },
  announceCol: {
    gap: 10,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  announceTitle: {
    height: 14,
    width: "88%",
    borderRadius: 7,
    backgroundColor: "rgba(15,23,42,0.72)",
  },
  announceBody: {
    height: 8,
    width: "100%",
    borderRadius: 4,
    backgroundColor: "rgba(71,85,105,0.42)",
  },
  islamOuter: {
    paddingHorizontal: 16,
  },
  islamFrame: {
    width: "100%",
    maxWidth: 210,
    flex: 1,
    maxHeight: 118,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(191,162,107,0.55)",
    backgroundColor: "rgba(255,252,247,0.72)",
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 10,
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 8,
  },
  islamArch: {
    width: "62%",
    height: 14,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: "rgba(176,142,68,0.35)",
  },
  islamInner: {
    flex: 1,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    paddingHorizontal: 12,
    paddingVertical: 14,
    justifyContent: "center",
    gap: 8,
  },
  centeredCol: {
    gap: 12,
    paddingHorizontal: 18,
  },
  logoBadge: {
    alignSelf: "flex-start",
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
  },
  centeredCard: {
    width: "100%",
    height: 56,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.88)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.75)",
  },
});
