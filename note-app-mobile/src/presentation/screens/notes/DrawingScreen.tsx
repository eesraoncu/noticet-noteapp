import React, { useRef, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Appbar, useTheme, Button, SegmentedButtons } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import SignatureCanvas from 'react-native-signature-canvas';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NoteAttachment } from '@/types';
import { spacing, typography } from '@/presentation/theme/theme';

type DrawingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Drawing'>;
type DrawingScreenRouteProp = RouteProp<RootStackParamList, 'Drawing'>;

export default function DrawingScreen() {
  const theme = useTheme();
  const navigation = useNavigation<DrawingScreenNavigationProp>();
  const route = useRoute<DrawingScreenRouteProp>();
  const { noteId } = route.params || {};
  
  const signatureRef = useRef<any>(null);
  const [penColor, setPenColor] = useState('#000000');
  const [penSize, setPenSize] = useState<'small' | 'medium' | 'large'>('medium');

  const getPenSizeValue = () => {
    switch (penSize) {
      case 'small':
        return 2;
      case 'medium':
        return 4;
      case 'large':
        return 8;
      default:
        return 4;
    }
  };

  const handleSave = (signature: string) => {
    if (!noteId) {
      Alert.alert('Error', 'No note selected');
      return;
    }

    saveDrawing(signature);
  };

  const saveDrawing = async (drawingData: string) => {
    try {
      // Get existing attachments
      const stored = await AsyncStorage.getItem(`attachments_${noteId}`);
      const attachments: NoteAttachment[] = stored ? JSON.parse(stored) : [];

      // Create drawing attachment
      const drawingAttachment: NoteAttachment = {
        id: `drawing_${Date.now()}`,
        type: 'drawing',
        uri: drawingData,
        name: `Drawing ${new Date().toLocaleString()}`,
        drawingData: drawingData,
      };

      // Add to attachments
      attachments.push(drawingAttachment);
      await AsyncStorage.setItem(`attachments_${noteId}`, JSON.stringify(attachments));

      Alert.alert('Success', 'Drawing saved to note', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving drawing:', error);
      Alert.alert('Error', 'Failed to save drawing');
    }
  };

  const handleClear = () => {
    signatureRef.current?.clearSignature();
  };

  const handleUndo = () => {
    signatureRef.current?.undo();
  };

  const handleColorChange = (color: string) => {
    setPenColor(color);
    // Recreate canvas with new color
    signatureRef.current?.changePenColor(color);
  };

  const style = `.m-signature-pad {
    box-shadow: none;
    border: none;
    background-color: ${theme.dark ? '#1a1a1a' : '#ffffff'};
  }
  .m-signature-pad--body {
    border: none;
  }
  .m-signature-pad--footer {
    display: none;
  }`;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Draw" />
        <Appbar.Action icon="undo" onPress={handleUndo} />
        <Appbar.Action icon="eraser" onPress={handleClear} />
        <Appbar.Action 
          icon="check" 
          onPress={() => signatureRef.current?.readSignature()}
        />
      </Appbar.Header>

      {/* Drawing Canvas */}
      <View style={styles.canvasContainer}>
        <SignatureCanvas
          ref={signatureRef}
          onOK={handleSave}
          onEmpty={() => Alert.alert('Drawing is empty', 'Please draw something first')}
          descriptionText=""
          clearText="Clear"
          confirmText="Save"
          webStyle={style}
          penColor={penColor}
          minWidth={getPenSizeValue() / 2}
          maxWidth={getPenSizeValue()}
          autoClear={false}
          backgroundColor={theme.dark ? '#1a1a1a' : '#ffffff'}
        />
      </View>

      {/* Drawing Tools */}
      <View style={[styles.toolsContainer, { backgroundColor: theme.colors.surface }]}>
        {/* Pen Size */}
        <SegmentedButtons
          value={penSize}
          onValueChange={(value) => setPenSize(value as 'small' | 'medium' | 'large')}
          buttons={[
            { value: 'small', label: 'Thin', icon: 'pencil' },
            { value: 'medium', label: 'Medium', icon: 'pen' },
            { value: 'large', label: 'Thick', icon: 'marker' },
          ]}
          style={styles.sizeButtons}
        />

        {/* Color Palette */}
        <View style={styles.colorPalette}>
          {[
            '#000000', // Black
            '#FF0000', // Red
            '#0000FF', // Blue
            '#00FF00', // Green
            '#FFFF00', // Yellow
            '#FF00FF', // Magenta
            '#00FFFF', // Cyan
            '#FF8800', // Orange
          ].map((color) => (
            <View
              key={color}
              style={[
                styles.colorButton,
                { backgroundColor: color },
                penColor === color && styles.colorButtonSelected,
              ]}
              onTouchEnd={() => handleColorChange(color)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  canvasContainer: {
    flex: 1,
  },
  toolsContainer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  sizeButtons: {
    marginBottom: spacing.lg,
  },
  colorPalette: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorButtonSelected: {
    borderColor: '#8B5CF6',
    borderWidth: 3,
  },
});
