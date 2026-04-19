import { type ReactNode } from "react";
import {
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
} from "react-native";

type AnnouncementTemplateProps = {
  data: {
    title: string;
    subtitle: string;
    logo?: ImageSourcePropType;
  };
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
  backgroundImage?: ImageSourcePropType;
  templateName?: string;
  children?: ReactNode;
};

export default function AnnouncementTemplate({
  data,
  titleStyle,
  subtitleStyle,
  backgroundImage,
  templateName,
  children,
}: AnnouncementTemplateProps) {
  const { title, subtitle, logo } = data;

  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.container}
      imageStyle={styles.backgroundImage}
    >
      <View style={styles.overlay} />
      <View style={styles.panel}>
        <View style={styles.topRow}>
          {logo ? (
            <Image source={logo} style={styles.logo} />
          ) : (
            <View style={styles.logoPlaceholder} />
          )}
          {templateName ? (
            <Text style={styles.templateName}>{templateName}</Text>
          ) : null}
        </View>
        <View style={styles.copyBlock}>
          {children ? (
            children
          ) : (
            <>
              <Text style={[styles.title, titleStyle]}>{title}</Text>
              <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
            </>
          )}
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
  },
  backgroundImage: {
    resizeMode: "cover",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.34)",
  },
  panel: {
    margin: 20,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.86)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.74)",
    padding: 20,
    flex: 1,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  logoPlaceholder: {
    width: 42,
    height: 42,
  },
  templateName: {
    fontSize: 11,
    fontWeight: "700",
    color: "#27272A",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginLeft: 12,
    flexShrink: 1,
    textAlign: "right",
  },
  copyBlock: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "bold",
    color: "#111111",
    textAlign: "left",
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: "#3F3F46",
    marginTop: 10,
    textAlign: "left",
  },
});
