import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { Provider as PaperProvider } from "react-native-paper";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { enableScreens } from "react-native-screens";
import AppNavigator from "./src/presentation/navigation/AppNavigator";
import { ThemeProvider, useAppTheme } from "./src/presentation/theme/themeContext";

enableScreens();

function AppContent() {
  const { currentTheme } = useAppTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider theme={{ ...currentTheme.colors, dark: currentTheme.id === 'dark' || currentTheme.id === 'neon' }}>
        <NavigationContainer>
          <StatusBar style={currentTheme.id === 'dark' || currentTheme.id === 'neon' ? "light" : "dark"} />
          <AppNavigator />
        </NavigationContainer>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
