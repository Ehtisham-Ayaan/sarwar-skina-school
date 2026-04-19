import { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Image,
  ImageBackground,
  PanResponder,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import AnnouncementTemplate from "@/components/announcement-template";
import IslamicTemplate from "@/components/islamic-template";
import QuoteTemplate from "@/components/quote-template";
import { UI } from "@/constants/ui";
import { templates } from "@/templates";

type EditorCanvasProps = {
  templateId: string;
  text: string;
  onTextChange: (text: string) => void;
  logo: ImageSourcePropType;
  date: string;
  textStyle?: StyleProp<TextStyle>;
  layout?: "centered" | "quote" | "split" | "announcement" | "islamic";
  backgroundImage?: ImageSourcePropType;
  textPosition: { x: number; y: number };
  onTextPositionChange: (position: { x: number; y: number }) => void;
};

export function EditorCanvas({
  templateId,
  text,
  onTextChange,
  logo,
  date,
  textStyle,
  layout = "centered",
  backgroundImage,
  textPosition,
  onTextPositionChange,
}: EditorCanvasProps) {
  const activeTemplate =
    templates.find((template) => template.id === templateId) ??
    templates.find((template) => template.layoutType === layout) ??
    templates[0];
  const activeBackgroundImage = backgroundImage ?? activeTemplate.heroImage;
  const dragPosition = useRef(new Animated.ValueXY(textPosition)).current;
  const dragStart = useRef(textPosition);

  useEffect(() => {
    dragPosition.setValue(textPosition);
  }, [dragPosition, textPosition]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2,
        onPanResponderGrant: () => {
          dragStart.current = textPosition;
        },
        onPanResponderMove: (_, gestureState) => {
          dragPosition.setValue({
            x: dragStart.current.x + gestureState.dx,
            y: dragStart.current.y + gestureState.dy,
          });
        },
        onPanResponderRelease: (_, gestureState) => {
          onTextPositionChange({
            x: dragStart.current.x + gestureState.dx,
            y: dragStart.current.y + gestureState.dy,
          });
        },
      }),
    [dragPosition, onTextPositionChange, textPosition],
  );

  const renderDraggableTextInput = (
    containerStyle?: StyleProp<ViewStyle>,
    inputVariantStyle?: StyleProp<ViewStyle>,
    placeholderTextColor = "#71717A",
  ) => (
    <Animated.View
      style={[
        styles.draggableTextWrap,
        containerStyle,
        {
          transform: [
            { translateX: dragPosition.x },
            { translateY: dragPosition.y },
          ],
        },
      ]}
    >
      <View
        style={[styles.dragHandle, layout === "quote" && styles.dragHandleDark]}
        {...panResponder.panHandlers}
      >
        <Text
          style={[
            styles.dragHandleText,
            layout === "quote" && styles.dragHandleTextDark,
          ]}
        >
          Drag text
        </Text>
      </View>
      <View style={[styles.editableCard, inputVariantStyle]}>
        <TextInput
          multiline
          value={text}
          onChangeText={onTextChange}
          placeholder="Tap and write here..."
          placeholderTextColor={placeholderTextColor}
          style={[styles.textArea, textStyle]}
        />
      </View>
    </Animated.View>
  );

  let canvasContent = (
    <ImageBackground
      source={activeBackgroundImage}
      style={styles.backgroundLayer}
      imageStyle={styles.backgroundImage}
    >
      <View style={styles.backgroundOverlay} />
      <View style={styles.centeredContainer}>
        <View style={styles.logoBadge}>
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        </View>
        {renderDraggableTextInput()}
      </View>
    </ImageBackground>
  );

  if (layout === "quote") {
    canvasContent = (
      <QuoteTemplate
        data={{ quote: text, logo }}
        textStyle={textStyle}
        backgroundImage={activeBackgroundImage}
      >
        {renderDraggableTextInput(
          styles.quoteTextWrap,
          styles.darkEditableCard,
          "#D4D4D8",
        )}
      </QuoteTemplate>
    );
  } else if (layout === "split") {
    canvasContent = (
      <View style={styles.splitContainer}>
        <ImageBackground
          source={activeBackgroundImage}
          style={styles.leftVisualPane}
          imageStyle={styles.backgroundImage}
        >
          <View style={styles.splitOverlay} />
        </ImageBackground>
        <View style={styles.rightPane}>
          <View style={styles.splitHeader}>
            <View style={styles.splitHeaderSpacer} />
            <Image
              source={logo}
              style={styles.splitLogo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.splitTextContainer}>
            {renderDraggableTextInput(styles.splitTextWrap)}
          </View>
        </View>
      </View>
    );
  } else if (layout === "announcement") {
    canvasContent = (
      <AnnouncementTemplate
        data={{ title: text, subtitle: text, logo }}
        titleStyle={textStyle}
        subtitleStyle={styles.announcementSubtitle}
        backgroundImage={activeBackgroundImage}
      >
        {renderDraggableTextInput(styles.announcementTextWrap)}
      </AnnouncementTemplate>
    );
  } else if (layout === "islamic") {
    canvasContent = (
      <IslamicTemplate
        data={{ quote: text, logo }}
        textStyle={textStyle}
        backgroundImage={activeBackgroundImage}
      >
        {renderDraggableTextInput(
          styles.islamicTextWrap,
          styles.islamicEditableCard,
        )}
      </IslamicTemplate>
    );
  }

  return (
    <View style={styles.canvasWrapper}>
      {canvasContent}
      <View style={styles.dateBadge} pointerEvents="none">
        <Text style={styles.date}>{date}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvasWrapper: {
    flex: 1,
    position: "relative",
  },
  backgroundLayer: {
    flex: 1,
  },
  backgroundImage: {
    resizeMode: "cover",
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.38)",
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  logoBadge: {
    alignSelf: "flex-start",
    borderRadius: UI.radius.md,
    backgroundColor: "rgba(255,255,255,0.88)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  logo: {
    width: 44,
    height: 44,
  },
  textCard: {
    borderRadius: UI.radius.lg,
    backgroundColor: "rgba(255,255,255,0.84)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.76)",
    padding: 18,
    width: "100%",
  },
  draggableTextWrap: {
    width: "100%",
  },
  splitTextWrap: {
    width: "100%",
  },
  quoteTextWrap: {
    width: "100%",
  },
  announcementTextWrap: {
    width: "100%",
  },
  islamicTextWrap: {
    width: "100%",
  },
  dragHandle: {
    alignSelf: "center",
    borderRadius: UI.radius.pill,
    backgroundColor: "rgba(79,70,229,0.88)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 8,
  },
  dragHandleDark: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  dragHandleText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  dragHandleTextDark: {
    color: "#FFFFFF",
  },
  editableCard: {
    borderRadius: UI.radius.lg,
    backgroundColor: "rgba(255,255,255,0.84)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.76)",
    padding: 18,
    width: "100%",
  },
  darkEditableCard: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(255,255,255,0.16)",
  },
  islamicEditableCard: {
    backgroundColor: "rgba(255,255,255,0.36)",
    borderColor: "rgba(255,255,255,0.48)",
    padding: 14,
  },
  textArea: {
    borderRadius: UI.radius.md,
    fontSize: 20,
    lineHeight: 28,
    color: "#3730A3",
    minHeight: 120,
    textAlignVertical: "top",
  },
  date: {
    fontSize: 11,
    color: "#27272A",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  dateBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    borderRadius: UI.radius.pill,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "rgba(161,161,170,0.35)",
  },
  splitContainer: {
    flex: 1,
    flexDirection: "row",
  },
  leftVisualPane: {
    width: "36%",
    alignSelf: "stretch",
    overflow: "hidden",
  },
  splitOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(79,70,229,0.12)",
  },
  rightPane: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 20,
    paddingVertical: 24,
    justifyContent: "flex-start",
    alignItems: "flex-start",
    backgroundColor: "rgba(255,255,255,0.96)",
  },
  splitHeader: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  splitHeaderSpacer: {
    flex: 1,
  },
  splitLogo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
  },
  splitTextContainer: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    justifyContent: "flex-start",
  },
  announcementSubtitle: {
    fontSize: 16,
    lineHeight: 22,
    color: "#3F3F46",
  },
});
