import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { UI } from "@/constants/ui";

const COLOR_OPTIONS = ["#4F46E5", "#7C3AED", "#0EA5E9", "#EC4899", "#FFFFFF"];
const ALIGNMENT_OPTIONS = ["left", "center", "right"] as const;

export type TextAlignment = (typeof ALIGNMENT_OPTIONS)[number];

type TextControlsProps = {
  fontSize: number;
  textColor: string;
  alignment: TextAlignment;
  onFontSizeChange: (fontSize: number) => void;
  onTextColorChange: (color: string) => void;
  onAlignmentChange: (alignment: TextAlignment) => void;
};

export function TextControls({
  fontSize,
  textColor,
  alignment,
  onFontSizeChange,
  onTextColorChange,
  onAlignmentChange,
}: TextControlsProps) {
  const decreaseFont = () => onFontSizeChange(Math.max(12, fontSize - 2));
  const increaseFont = () => onFontSizeChange(Math.min(48, fontSize + 2));

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="defaultSemiBold" style={styles.heading}>
        Typography
      </ThemedText>
      <ThemedText style={styles.subheading}>
        Fine tune font style, color, and alignment.
      </ThemedText>

      <ThemedView style={styles.section}>
        <ThemedText style={styles.sectionLabel}>Font size</ThemedText>
        <ThemedView style={styles.fontRow}>
          <Pressable style={styles.controlButton} onPress={decreaseFont}>
            <ThemedText style={styles.controlButtonText}>-</ThemedText>
          </Pressable>
          <ThemedText style={styles.valueText}>{fontSize}</ThemedText>
          <Pressable style={styles.controlButton} onPress={increaseFont}>
            <ThemedText style={styles.controlButtonText}>+</ThemedText>
          </Pressable>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText style={styles.sectionLabel}>Text color</ThemedText>
        <ThemedView style={styles.optionsRow}>
          {COLOR_OPTIONS.map((color) => (
            <Pressable
              key={color}
              style={[
                styles.colorSwatch,
                { backgroundColor: color },
                textColor === color && styles.active,
              ]}
              onPress={() => onTextColorChange(color)}
            />
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText style={styles.sectionLabel}>Alignment</ThemedText>
        <ThemedView style={styles.optionsRow}>
          {ALIGNMENT_OPTIONS.map((option) => (
            <Pressable
              key={option}
              style={[
                styles.alignmentButton,
                alignment === option && styles.active,
              ]}
              onPress={() => onAlignmentChange(option)}
            >
              <ThemedText style={styles.alignmentLabel}>{option}</ThemedText>
            </Pressable>
          ))}
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: UI.spacing.md,
    borderWidth: 1,
    borderColor: UI.colors.border,
    borderRadius: UI.radius.md,
    gap: 14,
    backgroundColor: UI.colors.surface,
    ...UI.shadow.card,
  },
  heading: {
    fontSize: 18,
    lineHeight: 22,
  },
  subheading: {
    marginTop: -4,
    marginBottom: 4,
    color: UI.colors.muted,
    fontSize: 13,
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 13,
    opacity: 0.72,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  fontRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  controlButton: {
    borderRadius: UI.radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 42,
    alignItems: "center",
    backgroundColor: UI.colors.softSurface,
  },
  controlButtonText: {
    fontWeight: "700",
    fontSize: 16,
  },
  valueText: {
    minWidth: 40,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
  optionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: UI.colors.border,
  },
  alignmentButton: {
    borderWidth: 1,
    borderColor: UI.colors.border,
    borderRadius: UI.radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: UI.colors.softSurface,
  },
  alignmentLabel: {
    textTransform: "capitalize",
    fontSize: 13,
    fontWeight: "600",
  },
  active: {
    borderColor: UI.colors.accent,
    borderWidth: 2,
  },
});
