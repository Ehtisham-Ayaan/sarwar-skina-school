import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Alert,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ViewShot from "react-native-view-shot";

import { EditorCanvas } from "@/components/editor-canvas";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { UI } from "@/constants/ui";
import { fetchRandomQuote } from "@/quote-service";
import { templates, type TemplateConfig } from "@/templates";

const DEFAULT_LOGO = require("@/assets/images/partial-react-logo.png");
const DEFAULT_POST_TEXT = "Tap the text on the canvas to start writing...";
const COLOR_OPTIONS = ["#4F46E5", "#7C3AED", "#0EA5E9", "#EC4899", "#FFFFFF"];
const ALIGNMENT_OPTIONS = ["left", "center", "right"] as const;
type FontOptionId =
  | "system"
  | "serif"
  | "mono"
  | "rounded"
  | "literary"
  | "classic"
  | "elegant"
  | "typewriter"
  | "expressive";

type FontOption = {
  id: FontOptionId;
  label: string;
  /** Platform font name or CSS stack (web). */
  family?: string;
};

const FONT_OPTIONS: FontOption[] = [
  { id: "system", label: "System" },
  {
    id: "literary",
    label: "Literary",
    family: Platform.select({
      ios: "Georgia",
      android: "serif",
      web: "Georgia, 'Times New Roman', serif",
      default: "serif",
    }),
  },
  {
    id: "classic",
    label: "Classic",
    family: Platform.select({
      ios: "Baskerville",
      android: "serif",
      web: "Baskerville, 'Palatino Linotype', Palatino, serif",
      default: "serif",
    }),
  },
  {
    id: "elegant",
    label: "Elegant",
    family: Platform.select({
      ios: "Didot",
      android: "sans-serif-light",
      web: "Didot, 'Bodoni MT', 'Times New Roman', serif",
      default: "serif",
    }),
  },
  {
    id: "serif",
    label: "Serif",
    family: Platform.select({
      ios: "Times New Roman",
      android: "serif",
      web: "'Times New Roman', Times, serif",
      default: "serif",
    }),
  },
  {
    id: "rounded",
    label: "Rounded",
    family: Platform.select({
      ios: "Avenir Next",
      android: "sans-serif-medium",
      web: "'Avenir Next', Avenir, 'Segoe UI', sans-serif",
      default: undefined,
    }),
  },
  {
    id: "typewriter",
    label: "Typewriter",
    family: Platform.select({
      ios: "American Typewriter",
      android: "monospace",
      web: "'American Typewriter', 'Courier New', Courier, monospace",
      default: "monospace",
    }),
  },
  {
    id: "expressive",
    label: "Expressive",
    family: Platform.select({
      ios: "Snell Roundhand",
      android: "cursive",
      web: "'Snell Roundhand', 'Brush Script MT', 'Segoe Script', cursive",
      default: "cursive",
    }),
  },
  {
    id: "mono",
    label: "Mono",
    family: Platform.select({
      ios: "Courier New",
      android: "monospace",
      web: "'Courier New', Courier, monospace",
      default: "monospace",
    }),
  },
];

type AnimatedPressableProps = PressableProps & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  pressScale?: number;
};

/** Single animated Pressable — avoids outer View + inner fill with height 100% (broken intrinsic sizing). */
const AnimatedPressableRN = Animated.createAnimatedComponent(Pressable);

function AnimatedPressable({
  children,
  style,
  pressScale = 0.97,
  onPressIn,
  onPressOut,
  ...pressableProps
}: AnimatedPressableProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue: number) => {
    Animated.timing(scale, {
      toValue,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressableRN
      {...pressableProps}
      style={[style, { transform: [{ scale }] }]}
      onPressIn={(event) => {
        animateScale(pressScale);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateScale(1);
        onPressOut?.(event);
      }}
    >
      {children}
    </AnimatedPressableRN>
  );
}

type EditorScreenProps = {
  initialTemplateId?: string;
};

type TextAlignment = (typeof ALIGNMENT_OPTIONS)[number];
type ToolbarTool = "text" | "color" | "font" | "logo" | "background" | "quote";

export default function EditorScreen({ initialTemplateId }: EditorScreenProps) {
  const { height } = useWindowDimensions();
  const viewShotRef = useRef<ViewShot | null>(null);
  const templateTransition = useRef(new Animated.Value(1)).current;
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    initialTemplateId ?? templates[0].id,
  );
  const selectedTemplate = useMemo(
    () =>
      templates.find((template) => template.id === selectedTemplateId) ??
      templates[0],
    [selectedTemplateId],
  );
  const [postText, setPostText] = useState(DEFAULT_POST_TEXT);
  const [isFetchingQuote, setIsFetchingQuote] = useState(false);
  const [fontSize, setFontSize] = useState(
    selectedTemplate.defaultStyles.fontSize,
  );
  const [textColor, setTextColor] = useState(
    selectedTemplate.defaultStyles.textColor,
  );
  const [alignment, setAlignment] = useState<TextAlignment>(
    selectedTemplate.defaultStyles.alignment,
  );
  const [logo, setLogo] = useState<ImageSourcePropType>(DEFAULT_LOGO);
  const [backgroundImageUri, setBackgroundImageUri] = useState<string | null>(
    null,
  );
  const [capturedImageUri, setCapturedImageUri] = useState<string | null>(null);
  const [textPosition, setTextPosition] = useState({ x: 0, y: 0 });
  const [activeTool, setActiveTool] = useState<ToolbarTool>("text");
  const [fontPreset, setFontPreset] = useState<FontOptionId>("system");
  const previewMinHeight = Math.max(320, Math.min(height * 0.46, 430));
  const controlsMinHeight = Math.max(210, Math.min(height * 0.32, 300));
  const selectedFont =
    FONT_OPTIONS.find((option) => option.id === fontPreset) ?? FONT_OPTIONS[0];

  const applyTemplateStyles = (template: TemplateConfig) => {
    setSelectedTemplateId(template.id);
    setFontSize(template.defaultStyles.fontSize);
    setTextColor(template.defaultStyles.textColor);
    setAlignment(template.defaultStyles.alignment);
    setCapturedImageUri(null);
    setTextPosition({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (!initialTemplateId) {
      return;
    }

    const template = templates.find((item) => item.id === initialTemplateId);
    if (!template) {
      return;
    }

    applyTemplateStyles(template);
  }, [initialTemplateId]);

  useEffect(() => {
    if (
      selectedTemplate.layoutType === "quote" &&
      (postText === DEFAULT_POST_TEXT || postText.trim().length === 0)
    ) {
      void loadRandomQuote();
    }
  }, [postText, selectedTemplate.layoutType]);

  useEffect(() => {
    if (selectedTemplate.layoutType !== "quote" && activeTool === "quote") {
      setActiveTool("text");
    }
  }, [activeTool, selectedTemplate.layoutType]);

  const canvasTextStyle: TextStyle = {
    lineHeight: Math.round(fontSize * 1.4),
    fontSize,
    color: textColor,
    textAlign: alignment,
    fontFamily: selectedFont.family,
  };

  const captureEditorCanvas = async (): Promise<string | null> => {
    const uri = await viewShotRef.current?.capture?.();

    if (!uri) {
      return null;
    }

    setCapturedImageUri(uri);
    return uri;
  };

  const loadRandomQuote = async () => {
    try {
      setIsFetchingQuote(true);
      const quote = await fetchRandomQuote();
      setPostText(quote);
    } catch {
      Alert.alert("Could not load quote", "Please try again in a moment.");
    } finally {
      setIsFetchingQuote(false);
    }
  };

  const shareToWhatsApp = async () => {
    const isAvailable = await Sharing.isAvailableAsync();

    if (!isAvailable) {
      Alert.alert(
        "Sharing not available",
        "Sharing is not available on this device.",
      );
      return;
    }

    const imageUri = capturedImageUri ?? (await captureEditorCanvas());

    if (!imageUri) {
      Alert.alert("Capture failed", "Could not generate an image to share.");
      return;
    }

    await Sharing.shareAsync(imageUri, {
      mimeType: "image/png",
      dialogTitle: "Share image to WhatsApp or other apps",
      UTI: "public.png",
    });
  };

  const pickImage = async (onSelected: (uri: string) => void) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Please allow photo access to continue.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      onSelected(result.assets[0].uri);
    }
  };

  const renderActiveToolPanel = () => {
    if (activeTool === "text") {
      return (
        <ThemedView style={styles.toolCard}>
          <ThemedText style={styles.toolCardTitle}>Text</ThemedText>
          <ThemedText style={styles.toolCardText}>
            Adjust size and alignment, then edit directly on the canvas.
          </ThemedText>
          <ThemedView style={styles.toolSection}>
            <ThemedText style={styles.toolSectionLabel}>Font size</ThemedText>
            <ThemedView style={styles.stepperRow}>
              <Pressable
                style={styles.stepperButton}
                onPress={() =>
                  setFontSize((current) => Math.max(12, current - 2))
                }
              >
                <ThemedText style={styles.stepperButtonText}>-</ThemedText>
              </Pressable>
              <ThemedText style={styles.stepperValue}>{fontSize}</ThemedText>
              <Pressable
                style={styles.stepperButton}
                onPress={() =>
                  setFontSize((current) => Math.min(48, current + 2))
                }
              >
                <ThemedText style={styles.stepperButtonText}>+</ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
          <ThemedView style={styles.toolSection}>
            <ThemedText style={styles.toolSectionLabel}>Alignment</ThemedText>
            <ThemedView style={styles.optionRow}>
              {ALIGNMENT_OPTIONS.map((option) => (
                <Pressable
                  key={option}
                  style={[
                    styles.choiceChip,
                    alignment === option && styles.choiceChipActive,
                  ]}
                  onPress={() => setAlignment(option)}
                >
                  <ThemedText
                    style={[
                      styles.choiceChipText,
                      alignment === option && styles.choiceChipTextActive,
                    ]}
                  >
                    {option}
                  </ThemedText>
                </Pressable>
              ))}
            </ThemedView>
          </ThemedView>
        </ThemedView>
      );
    }

    if (activeTool === "color") {
      return (
        <ThemedView style={styles.toolCard}>
          <ThemedText style={styles.toolCardTitle}>Color</ThemedText>
          <ThemedText style={styles.toolCardText}>
            Pick a text color for the canvas.
          </ThemedText>
          <ThemedView style={styles.colorRow}>
            {COLOR_OPTIONS.map((color) => (
              <Pressable
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  textColor === color && styles.colorSwatchActive,
                ]}
                onPress={() => setTextColor(color)}
              />
            ))}
          </ThemedView>
        </ThemedView>
      );
    }

    if (activeTool === "font") {
      return (
        <ThemedView style={styles.toolCard}>
          <ThemedText style={styles.toolCardTitle}>Font</ThemedText>
          <ThemedText style={styles.toolCardText}>
            Literary and Classic suit quotes; Expressive is script-style — best
            for short lines.
          </ThemedText>
          <ThemedView style={styles.optionWrap}>
            {FONT_OPTIONS.map((option) => (
              <Pressable
                key={option.id}
                style={[
                  styles.choiceChip,
                  fontPreset === option.id && styles.choiceChipActive,
                ]}
                onPress={() => setFontPreset(option.id)}
              >
                <ThemedText
                  style={[
                    styles.choiceChipText,
                    option.family ? { fontFamily: option.family } : null,
                    fontPreset === option.id && styles.choiceChipTextActive,
                  ]}
                >
                  {option.label}
                </ThemedText>
              </Pressable>
            ))}
          </ThemedView>
        </ThemedView>
      );
    }

    if (activeTool === "logo") {
      return (
        <ThemedView style={styles.toolCard}>
          <ThemedText style={styles.toolCardTitle}>Logo</ThemedText>
          <ThemedText style={styles.toolCardText}>
            Upload your school or brand logo to place it on the post.
          </ThemedText>
          <AnimatedPressable
            style={styles.toolActionButton}
            onPress={() => pickImage((uri) => setLogo({ uri }))}
          >
            <Text style={styles.toolActionButtonText}>Pick logo</Text>
          </AnimatedPressable>
        </ThemedView>
      );
    }

    if (activeTool === "background") {
      return (
        <ThemedView style={styles.toolCard}>
          <ThemedText style={styles.toolCardTitle}>Background</ThemedText>
          <ThemedText style={styles.toolCardText}>
            Choose a custom image from your gallery as the post background.
          </ThemedText>
          <AnimatedPressable
            style={styles.toolActionButton}
            onPress={() => pickImage(setBackgroundImageUri)}
          >
            <ThemedText style={styles.toolActionButtonText}>
              {backgroundImageUri ? "Change background" : "Pick background"}
            </ThemedText>
          </AnimatedPressable>
        </ThemedView>
      );
    }

    if (activeTool === "quote") {
      return (
        <ThemedView style={styles.toolCard}>
          <ThemedText style={styles.toolCardTitle}>Quote</ThemedText>
          <ThemedText style={styles.toolCardText}>
            Load a fresh quote automatically, then edit it directly on the
            canvas.
          </ThemedText>
          <AnimatedPressable
            style={styles.toolActionButtonDark}
            onPress={loadRandomQuote}
          >
            <ThemedText style={styles.toolActionButtonTextDark}>
              {isFetchingQuote ? "Loading..." : "New quote"}
            </ThemedText>
          </AnimatedPressable>
        </ThemedView>
      );
    }

    return null;
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
      <ThemedView style={styles.container}>
        <ThemedView
          style={[styles.previewSection, { minHeight: previewMinHeight }]}
        >
          <Animated.View
            style={[
              styles.canvasShell,
              {
                opacity: templateTransition,
                transform: [
                  {
                    translateY: templateTransition.interpolate({
                      inputRange: [0, 1],
                      outputRange: [6, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <ViewShot
              ref={viewShotRef}
              style={[
                styles.canvasCapture,
                { backgroundColor: selectedTemplate.defaultStyles.bgColor },
              ]}
              options={{ format: "png", quality: 1 }}
            >
              <EditorCanvas
                templateId={selectedTemplate.id}
                logo={logo}
                text={postText}
                onTextChange={setPostText}
                date={new Date().toDateString()}
                textStyle={canvasTextStyle}
                layout={selectedTemplate.layoutType}
                backgroundImage={
                  backgroundImageUri ? { uri: backgroundImageUri } : undefined
                }
                textPosition={textPosition}
                onTextPositionChange={setTextPosition}
              />
            </ViewShot>
          </Animated.View>
        </ThemedView>

        <ThemedView
          style={[styles.controlsSection, { minHeight: controlsMinHeight }]}
        >
          <View style={styles.controlsColumn}>
            <ThemedText style={styles.controlsHint}>
              Tap the text on canvas to edit it. Use the drag handle to move it.
            </ThemedText>

            {selectedTemplate.layoutType === "quote" ? (
              <AnimatedPressable
                style={styles.quoteQuickRefresh}
                onPress={loadRandomQuote}
                disabled={isFetchingQuote}
              >
                <ThemedText style={styles.quoteQuickRefreshText}>
                  {isFetchingQuote ? "Loading quote..." : "New quote"}
                </ThemedText>
              </AnimatedPressable>
            ) : null}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator
              style={styles.toolbarHorizontalScroll}
              contentContainerStyle={styles.toolbarRow}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              <Pressable
                style={[
                  styles.toolbarButton,
                  activeTool === "text" && styles.toolbarButtonActive,
                ]}
                onPress={() => setActiveTool("text")}
              >
                <ThemedText
                  style={[
                    styles.toolbarButtonText,
                    activeTool === "text" && styles.toolbarButtonTextActive,
                  ]}
                >
                  Text
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.toolbarButton,
                  activeTool === "color" && styles.toolbarButtonActive,
                ]}
                onPress={() => setActiveTool("color")}
              >
                <ThemedText
                  style={[
                    styles.toolbarButtonText,
                    activeTool === "color" && styles.toolbarButtonTextActive,
                  ]}
                >
                  Color
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.toolbarButton,
                  activeTool === "font" && styles.toolbarButtonActive,
                ]}
                onPress={() => setActiveTool("font")}
              >
                <ThemedText
                  style={[
                    styles.toolbarButtonText,
                    activeTool === "font" && styles.toolbarButtonTextActive,
                  ]}
                >
                  Font
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.toolbarButton,
                  activeTool === "logo" && styles.toolbarButtonActive,
                ]}
                onPress={() => setActiveTool("logo")}
              >
                <ThemedText
                  style={[
                    styles.toolbarButtonText,
                    activeTool === "logo" && styles.toolbarButtonTextActive,
                  ]}
                >
                  Logo
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.toolbarButton,
                  activeTool === "background" && styles.toolbarButtonActive,
                ]}
                onPress={() => setActiveTool("background")}
              >
                <ThemedText
                  style={[
                    styles.toolbarButtonText,
                    activeTool === "background" &&
                      styles.toolbarButtonTextActive,
                  ]}
                >
                  Background
                </ThemedText>
              </Pressable>
              {selectedTemplate.layoutType === "quote" ? (
                <Pressable
                  style={[
                    styles.toolbarButton,
                    activeTool === "quote" && styles.toolbarButtonActive,
                  ]}
                  onPress={() => setActiveTool("quote")}
                >
                  <ThemedText
                    style={[
                      styles.toolbarButtonText,
                      activeTool === "quote" && styles.toolbarButtonTextActive,
                    ]}
                  >
                    Quote
                  </ThemedText>
                </Pressable>
              ) : null}
            </ScrollView>

            <ScrollView
              style={styles.toolPanelScrollOuter}
              contentContainerStyle={styles.toolPanelScrollOuterContent}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              <ThemedView style={styles.toolPanel}>
                {renderActiveToolPanel()}
              </ThemedView>
            </ScrollView>

            <ThemedView style={styles.bottomPanel}>
              <ThemedView style={styles.actionRow}>
                <AnimatedPressable
                  style={styles.captureButton}
                  onPress={captureEditorCanvas}
                >
                  <ThemedText style={styles.captureButtonText}>
                    Capture
                  </ThemedText>
                </AnimatedPressable>
                <AnimatedPressable
                  style={styles.shareButton}
                  onPress={shareToWhatsApp}
                >
                  <ThemedText style={styles.shareButtonText}>
                    Share to Apps
                  </ThemedText>
                </AnimatedPressable>
              </ThemedView>
              {capturedImageUri ? (
                <ThemedText numberOfLines={1} style={styles.uriText}>
                  Ready to share: {capturedImageUri}
                </ThemedText>
              ) : null}
            </ThemedView>
          </View>
        </ThemedView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FBFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FBFF",
    paddingTop: UI.spacing.sm,
    paddingBottom: UI.spacing.sm,
  },
  editorHeader: {
    alignItems: "flex-start",
    marginBottom: UI.spacing.sm,
  },
  editorSubtitle: {
    color: "#475569",
    fontSize: 13,
    lineHeight: 18,
  },
  previewSection: {
    flex: 1,
    marginBottom: UI.spacing.md,
  },
  previewMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: UI.spacing.sm,
  },
  previewMetaChip: {
    borderRadius: UI.radius.pill,
    backgroundColor: "#4F46E5",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  previewMetaChipText: {
    color: "#FFFFFF",
    textTransform: "capitalize",
    fontSize: 11,
    fontWeight: "700",
  },
  previewMetaText: {
    color: "#64748B",
    fontSize: 12,
  },
  controlsSection: {
    gap: UI.spacing.xs,
  },
  controlsColumn: {
    gap: UI.spacing.xs,
    paddingHorizontal: UI.spacing.md,
    paddingBottom: UI.spacing.sm,
  },
  controlsHint: {
    fontSize: 11,
    lineHeight: 16,
    color: "#64748B",
    paddingHorizontal: 2,
  },
  quoteQuickRefresh: {
    alignSelf: "flex-start",
    borderRadius: UI.radius.pill,
    borderWidth: 1,
    borderColor: "#7C3AED",
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  quoteQuickRefreshText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#5B21B6",
  },
  toolbarHorizontalScroll: {
    flexGrow: 0,
    minHeight: 44,
    maxHeight: 44,
  },
  bottomPanel: {
    gap: UI.spacing.xs,
  },
  toolbarRow: {
    gap: UI.spacing.xs,
    paddingBottom: 2,
    paddingVertical: 4,
    alignItems: "center",
  },
  toolbarButton: {
    borderRadius: UI.radius.pill,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  toolbarButtonActive: {
    borderColor: "#7C3AED",
    backgroundColor: "#EEF2FF",
  },
  toolbarButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3730A3",
  },
  toolbarButtonTextActive: {
    color: "#5B21B6",
  },
  toolPanelScrollOuter: {
    flexGrow: 1,
    flexShrink: 1,
    maxHeight: 260,
  },
  toolPanelScrollOuterContent: {
    flexGrow: 1,
    paddingBottom: UI.spacing.xs,
  },
  toolPanel: {
    minHeight: 132,
  },
  toolPanelScroll: {
    flex: 1,
  },
  toolPanelScrollContent: {
    paddingBottom: UI.spacing.xs,
  },
  toolCard: {
    borderRadius: UI.radius.md,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    backgroundColor: "#FFFFFF",
    padding: UI.spacing.md,
    ...UI.shadow.card,
  },
  toolCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#3730A3",
  },
  toolCardText: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
  },
  toolSection: {
    marginTop: UI.spacing.sm,
    gap: UI.spacing.xs,
  },
  toolSectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: UI.spacing.sm,
  },
  stepperButton: {
    borderRadius: UI.radius.sm,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 40,
    alignItems: "center",
  },
  stepperButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#312E81",
  },
  stepperValue: {
    minWidth: 36,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#3730A3",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: UI.spacing.xs,
    flexWrap: "wrap",
  },
  optionWrap: {
    marginTop: UI.spacing.sm,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: UI.spacing.xs,
  },
  choiceChip: {
    borderRadius: UI.radius.pill,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  choiceChipActive: {
    borderColor: "#7C3AED",
    backgroundColor: "#EEF2FF",
  },
  choiceChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3730A3",
    textTransform: "capitalize",
  },
  choiceChipTextActive: {
    color: "#5B21B6",
  },
  colorRow: {
    marginTop: UI.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: UI.spacing.sm,
    flexWrap: "wrap",
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#C7D2FE",
  },
  colorSwatchActive: {
    borderColor: "#7C3AED",
    borderWidth: 3,
  },
  toolActionButton: {
    marginTop: UI.spacing.sm,
    alignSelf: "flex-start",
    borderRadius: UI.radius.pill,
    borderWidth: 2,
    borderColor: "#C7D2FE",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  toolActionButtonDark: {
    marginTop: UI.spacing.sm,
    alignSelf: "flex-start",
    borderRadius: UI.radius.pill,
    borderWidth: 1,
    borderColor: "#7C3AED",
    backgroundColor: "#7C3AED",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  toolActionButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3730A3",
  },
  toolActionButtonTextDark: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  canvasShell: {
    flex: 1,
    borderRadius: UI.radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    ...UI.shadow.canvas,
  },
  canvasCapture: {
    flex: 1,
  },
  actionRow: {
    flexDirection: "row",
    gap: UI.spacing.sm,
    marginTop: UI.spacing.sm,
  },
  captureButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    borderRadius: UI.radius.sm,
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: "center",
    backgroundColor: "#EEF2FF",
    alignItems: "center",
  },
  shareButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#7C3AED",
    borderRadius: UI.radius.sm,
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: "center",
    backgroundColor: "#7C3AED",
    alignItems: "center",
  },
  captureButtonText: {
    fontWeight: "600",
    fontSize: 14,
    color: "#312E81",
  },
  shareButtonText: {
    fontWeight: "700",
    fontSize: 14,
    color: "#FFFFFF",
  },
  uriText: {
    marginTop: UI.spacing.xs,
    color: "#64748B",
    fontSize: 12,
  },
  tabBar: {
    flexDirection: "row",
    gap: UI.spacing.xs,
    marginTop: 4,
    borderRadius: UI.radius.md,
    backgroundColor: "#ECECEC",
    padding: 3,
    borderWidth: 1,
    borderColor: "#D4D4D8",
  },
  tabBarItem: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: UI.radius.sm,
    alignItems: "center",
  },
  tabBarItemActive: {
    backgroundColor: "#FFFFFF",
    ...UI.shadow.card,
  },
  tabBarLabel: {
    fontSize: 11,
    color: UI.colors.muted,
    fontWeight: "600",
  },
  tabBarLabelActive: {
    color: "#5B21B6",
  },
});
