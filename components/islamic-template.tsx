import { type ReactNode } from 'react';
import { Image, ImageBackground, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type TextStyle } from 'react-native';

type IslamicTemplateProps = {
  data: {
    quote: string;
    logo?: ImageSourcePropType;
  };
  textStyle?: StyleProp<TextStyle>;
  backgroundImage?: ImageSourcePropType;
  templateName?: string;
  children?: ReactNode;
};

export default function IslamicTemplate({
  data,
  textStyle,
  backgroundImage,
  templateName,
  children,
}: IslamicTemplateProps) {
  const { quote, logo } = data;

  return (
    <ImageBackground source={backgroundImage} style={styles.container} imageStyle={styles.backgroundImage}>
      <View style={styles.overlay} />
      <View style={styles.frame}>
        <View style={styles.archGateHint} pointerEvents="none" importantForAccessibility="no" />
        {templateName ? <Text style={styles.templateName}>{templateName}</Text> : null}
        <View style={styles.quotePanel}>
          {children ?? <Text style={[styles.quote, textStyle]}>{quote}</Text>}
        </View>
        {logo ? <Image source={logo} style={styles.logo} /> : null}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImage: {
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    // Light veil only — keeps the hero photo visible across most of the canvas.
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  archGateHint: {
    alignSelf: 'center',
    width: '58%',
    height: 14,
    marginBottom: 10,
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: 'rgba(180, 151, 90, 0.14)',
  },
  frame: {
    width: '86%',
    maxWidth: 400,
    minHeight: '46%',
    maxHeight: '72%',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(191, 162, 107, 0.38)',
    backgroundColor: 'rgba(255, 252, 247, 0.34)',
    padding: 18,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  templateName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3F3F46',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  quotePanel: {
    width: '100%',
    flex: 1,
    minHeight: 140,
    // No extra frosted layer — editor text card provides the only glass surface.
    backgroundColor: 'transparent',
    paddingHorizontal: 4,
    paddingVertical: 4,
    justifyContent: 'center',
    marginVertical: 8,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  quote: {
    fontSize: 20,
    lineHeight: 30,
    textAlign: 'center',
    fontWeight: '500',
    color: '#18181B',
  },
});
