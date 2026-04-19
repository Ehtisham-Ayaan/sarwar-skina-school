import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from "@react-navigation/native";
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  ImageBackground,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import EditorScreen from "@/app/editor";
import {
  homeTemplateHeroOverlay,
  TemplateLayoutPreview,
} from "@/components/template-layout-preview";
import { ThemedText } from "@/components/themed-text";
import { UI } from "@/constants/ui";
import { templates, type TemplateConfig } from "@/templates";

type RootStackParamList = {
  Home: undefined;
  Editor: {
    initialTemplateId: string;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: "#4F46E5",
    background: "#F8FBFF",
    card: "#F8FBFF",
    text: "#11181C",
    border: "#E2E8F0",
    notification: "#7C3AED",
  },
};
const TEMPLATE_USAGE_STORAGE_KEY = "template-usage-counts";
const DEFAULT_FEATURED_TEMPLATE_ID = "quote";

type TemplateUsageCounts = Record<string, number>;

type HomeScreenProps = NativeStackScreenProps<RootStackParamList, "Home">;
type EditorRouteScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Editor"
>;

function getTemplateById(templateId: string) {
  return templates.find((template) => template.id === templateId);
}

function getFeaturedTemplate(
  templateUsageCounts: TemplateUsageCounts,
): TemplateConfig {
  const mostUsedTemplateId = Object.entries(templateUsageCounts).sort(
    (left, right) => {
      if (right[1] !== left[1]) {
        return right[1] - left[1];
      }

      return left[0].localeCompare(right[0]);
    },
  )[0]?.[0];

  return (
    (mostUsedTemplateId ? getTemplateById(mostUsedTemplateId) : undefined) ??
    getTemplateById(DEFAULT_FEATURED_TEMPLATE_ID) ??
    templates[0]
  );
}

function HomeScreen({ navigation }: HomeScreenProps) {
  const { width } = useWindowDimensions();
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0].id);
  const [templateUsageCounts, setTemplateUsageCounts] =
    useState<TemplateUsageCounts>({});

  const selectedTemplate = useMemo(
    () =>
      templates.find((template) => template.id === selectedTemplateId) ??
      templates[0],
    [selectedTemplateId],
  );
  const featuredTemplate = useMemo(
    () => getFeaturedTemplate(templateUsageCounts),
    [templateUsageCounts],
  );

  const templateCardWidth = Math.min(width * 0.62, 248);

  useEffect(() => {
    const loadTemplateUsage = async () => {
      try {
        const rawUsageCounts = await AsyncStorage.getItem(
          TEMPLATE_USAGE_STORAGE_KEY,
        );

        if (!rawUsageCounts) {
          return;
        }

        const parsedUsageCounts = JSON.parse(
          rawUsageCounts,
        ) as TemplateUsageCounts;
        setTemplateUsageCounts(parsedUsageCounts);
      } catch {
        setTemplateUsageCounts({});
      }
    };

    void loadTemplateUsage();
  }, []);

  const openEditorForTemplate = async (templateId: string) => {
    const nextUsageCounts = {
      ...templateUsageCounts,
      [templateId]: (templateUsageCounts[templateId] ?? 0) + 1,
    };

    setTemplateUsageCounts(nextUsageCounts);
    setSelectedTemplateId(templateId);

    try {
      await AsyncStorage.setItem(
        TEMPLATE_USAGE_STORAGE_KEY,
        JSON.stringify(nextUsageCounts),
      );
    } catch {
      // Keep navigation responsive even if storage write fails.
    }

    navigation.navigate("Editor", {
      initialTemplateId: templateId,
    });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.eyebrow}>Sarwar Skina School</ThemedText>
          <ThemedText style={styles.heading}>Choose a post style</ThemedText>
          <ThemedText style={styles.subheading}>
            Jump into your most-used template
          </ThemedText>
        </View>

        <View style={styles.topHalf}>
          <Pressable
            style={styles.canvasLauncher}
            onPress={() => {
              void openEditorForTemplate(featuredTemplate.id);
            }}
          >
            <ImageBackground
              source={featuredTemplate.heroImage}
              imageStyle={styles.canvasPreviewBackground}
              style={[
                styles.canvasPreview,
                { backgroundColor: featuredTemplate.defaultStyles.bgColor },
              ]}
            >
              <View
                style={[
                  styles.canvasPreviewOverlay,
                  {
                    backgroundColor: homeTemplateHeroOverlay(
                      featuredTemplate.layoutType,
                    ),
                  },
                ]}
              />
              <View style={styles.canvasPreviewContent}>
                <View style={styles.canvasBadge}>
                  <ThemedText style={styles.canvasBadgeText}>
                    Most Used
                  </ThemedText>
                </View>
                <View style={styles.canvasPreviewDiagram}>
                  <TemplateLayoutPreview
                    layoutType={featuredTemplate.layoutType}
                  />
                </View>
                <ThemedText style={styles.canvasPreviewLabel}>
                  {featuredTemplate.name}
                </ThemedText>
                <ThemedText style={styles.canvasPreviewSubLabel}>
                  {featuredTemplate.tagline}
                </ThemedText>
                <ThemedText style={styles.canvasUsageText}>
                  Opened {templateUsageCounts[featuredTemplate.id] ?? 0} times
                </ThemedText>
              </View>
            </ImageBackground>
          </Pressable>
        </View>

        <View style={styles.bottomHalf}>
          <ThemedText style={styles.sectionTitle}>Templates</ThemedText>
          <ThemedText style={styles.sectionSubTitle}>
            Swipe left and right to preview styles.
          </ThemedText>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={templates}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.templateList}
            snapToInterval={templateCardWidth + UI.spacing.sm}
            snapToAlignment="start"
            decelerationRate="fast"
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.templateCard,
                  { width: templateCardWidth },
                  selectedTemplate.id === item.id && styles.templateCardActive,
                ]}
                onPress={() => {
                  void openEditorForTemplate(item.id);
                }}
              >
                <ImageBackground
                  source={item.heroImage}
                  imageStyle={styles.templatePreviewBackground}
                  style={[
                    styles.templatePreview,
                    { backgroundColor: item.defaultStyles.bgColor },
                  ]}
                >
                  <View
                    style={[
                      styles.templateOverlay,
                      { backgroundColor: homeTemplateHeroOverlay(item.layoutType) },
                    ]}
                  />
                  <View style={styles.templatePreviewContent}>
                    <View style={styles.templateTag}>
                      <ThemedText style={styles.templateTagText}>
                        {item.layoutType}
                      </ThemedText>
                    </View>
                    <View style={styles.templateDiagram}>
                      <TemplateLayoutPreview layoutType={item.layoutType} />
                    </View>
                  </View>
                </ImageBackground>
                <ThemedText style={styles.templateName}>{item.name}</ThemedText>
                <ThemedText numberOfLines={2} style={styles.templateType}>
                  {item.tagline}
                </ThemedText>
              </Pressable>
            )}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function EditorRouteScreen({ route }: EditorRouteScreenProps) {
  return <EditorScreen initialTemplateId={route.params.initialTemplateId} />;
}

export default function App() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: "#3730A3",
          headerStyle: {
            backgroundColor: "#F8FBFF",
          },
          contentStyle: {
            backgroundColor: "#F8FBFF",
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Editor"
          component={EditorRouteScreen}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FBFF",
  },
  container: {
    flex: 1,
    paddingHorizontal: UI.spacing.md,
    paddingTop: UI.spacing.sm,
    paddingBottom: UI.spacing.md,
  },
  header: {
    paddingTop: 4,
    paddingBottom: UI.spacing.md,
  },
  eyebrow: {
    color: "#4F46E5",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    fontSize: 12,
    marginBottom: 6,
    fontWeight: "700",
  },
  heading: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    color: "#0F172A",
  },
  subheading: {
    marginTop: 8,
    color: "#475569",
    fontSize: 15,
    lineHeight: 22,
  },
  topHalf: {
    flex: 1,
    paddingBottom: UI.spacing.sm,
  },
  bottomHalf: {
    flex: 1,
    paddingTop: UI.spacing.sm,
  },
  canvasLauncher: {
    flex: 1,
    borderRadius: UI.radius.lg,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    overflow: "hidden",
    ...UI.shadow.canvas,
  },
  canvasPreview: {
    flex: 1,
    justifyContent: "flex-end",
    padding: UI.spacing.lg,
  },
  canvasPreviewBackground: {
    borderRadius: UI.radius.lg,
  },
  canvasPreviewOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  canvasPreviewContent: {
    borderRadius: UI.radius.md,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderWidth: 1,
    borderColor: "rgba(199,210,254,0.9)",
    padding: UI.spacing.md,
    gap: 8,
  },
  canvasBadge: {
    alignSelf: "flex-start",
    borderRadius: UI.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#4F46E5",
  },
  canvasBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  canvasPreviewDiagram: {
    width: "100%",
    height: 132,
    borderRadius: UI.radius.sm,
    overflow: "hidden",
  },
  canvasPreviewLabel: {
    marginTop: 4,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    color: "#111111",
  },
  canvasPreviewSubLabel: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
  },
  canvasUsageText: {
    color: "#4F46E5",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  sectionSubTitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
    marginBottom: UI.spacing.sm,
  },
  templateList: {
    gap: UI.spacing.sm,
  },
  templateCard: {
    borderRadius: UI.radius.md,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    backgroundColor: "#FFFFFF",
    padding: UI.spacing.sm,
    ...UI.shadow.card,
  },
  templateCardActive: {
    borderColor: "#7C3AED",
    borderWidth: 2,
  },
  templatePreview: {
    height: 170,
    borderRadius: UI.radius.sm,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    overflow: "hidden",
  },
  templatePreviewBackground: {
    borderRadius: UI.radius.sm,
  },
  templateOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  templatePreviewContent: {
    flex: 1,
    justifyContent: "flex-start",
    padding: UI.spacing.sm,
    gap: UI.spacing.xs,
  },
  templateDiagram: {
    flex: 1,
    minHeight: 96,
    width: "100%",
  },
  templateTag: {
    alignSelf: "flex-start",
    borderRadius: UI.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "rgba(124,58,237,0.88)",
  },
  templateTagText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  templateName: {
    marginTop: UI.spacing.xs,
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  templateType: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
    minHeight: 36,
  },
});
