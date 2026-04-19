import * as ImagePicker from 'expo-image-picker';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { UI } from '@/constants/ui';

type LogoPickerProps = {
  onLogoSelected: (uri: string) => void;
};

export function LogoPicker({ onLogoSelected }: LogoPickerProps) {
  const handlePickLogo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow photo access to select a logo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      onLogoSelected(result.assets[0].uri);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="defaultSemiBold" style={styles.heading}>
        Brand Logo
      </ThemedText>
      <ThemedText style={styles.subheading}>Upload a square logo for your post template.</ThemedText>
      <Pressable style={styles.button} onPress={handlePickLogo}>
        <ThemedText style={styles.buttonText}>Upload / Select Logo</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: UI.spacing.md,
    borderWidth: 1,
    borderColor: UI.colors.border,
    borderRadius: UI.radius.md,
    gap: 10,
    backgroundColor: UI.colors.surface,
    ...UI.shadow.card,
  },
  heading: {
    fontSize: 18,
    lineHeight: 22,
  },
  subheading: {
    color: UI.colors.muted,
    fontSize: 13,
  },
  button: {
    borderWidth: 1,
    borderColor: UI.colors.border,
    borderRadius: UI.radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: UI.colors.softSurface,
  },
  buttonText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
