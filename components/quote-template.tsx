import { type ReactNode } from 'react';
import { Image, ImageBackground, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type TextStyle } from 'react-native';

type QuoteTemplateProps = {
  data: {
    quote: string;
    logo?: ImageSourcePropType;
  };
  textStyle?: StyleProp<TextStyle>;
  backgroundImage?: ImageSourcePropType;
  templateName?: string;
  children?: ReactNode;
};

export default function QuoteTemplate({ data, textStyle, backgroundImage, templateName, children }: QuoteTemplateProps) {
  const { quote, logo } = data;

  return (
    <ImageBackground source={backgroundImage} style={styles.container} imageStyle={styles.backgroundImage}>
      <View style={styles.overlay} />
      <View style={styles.card}>
        <View style={styles.header}>
          {templateName ? <Text style={styles.templateName}>{templateName}</Text> : <View style={styles.headerSpacer} />}
          {logo ? <Image source={logo} style={styles.logo} /> : null}
        </View>
        <View style={styles.quoteWrap}>
          {children ?? <Text style={[styles.quote, textStyle]}>{`“${quote}”`}</Text>}
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
  },
  backgroundImage: {
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(79,70,229,0.32)',
  },
  card: {
    margin: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(67,56,202,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    padding: 20,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  templateName: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.82)',
    fontWeight: '700',
    flexShrink: 1,
    marginRight: 12,
  },
  quoteWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  quote: {
    fontSize: 22,
    lineHeight: 32,
    textAlign: 'center',
    color: '#FFFFFF',
    fontWeight: '500',
  },
});
