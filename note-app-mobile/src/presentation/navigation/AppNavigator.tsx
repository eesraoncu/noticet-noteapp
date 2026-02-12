// App Navigator with Authentication Flow
import React, { useState, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { getToken } from '@/data/storage/tokenStorage';
import { subscribeAuth } from '@/data/storage/authEvents';
import { APP_CONFIG } from '@/data/config/appConfig';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import DashboardScreen from '../screens/notes/DashboardScreen';
import NoteEditorScreen from '../screens/notes/NoteEditorScreen';
import TrashScreen from '../screens/notes/TrashScreen';
import HiddenNotesScreen from '../screens/notes/HiddenNotesScreen';
import DrawingScreen from '../screens/notes/DrawingScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import ThemeSelectorScreen from '../screens/settings/ThemeSelectorScreen';
import { ActivityIndicator, View } from 'react-native';

export type RootStackParamList = {
    Onboarding: undefined;
    Login: undefined;
    Register: undefined;
    Dashboard: undefined;
    NoteEditor: { noteId?: string };
    ThemeSelector: undefined;
    Trash: undefined;
    HiddenNotes: undefined;
    Drawing: { noteId?: string };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuth();
        const unsubscribe = subscribeAuth((authed) => {
            setIsAuthenticated(authed);
        });
        return unsubscribe;
    }, []);

    const checkAuth = async () => {
        const token = await getToken();
        if (__DEV__ && APP_CONFIG.DEV_SKIP_AUTH) {
            setIsAuthenticated(true);
        } else {
            setIsAuthenticated(!!token);
        }
        setIsLoading(false);
    };

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    const initialRouteName = isAuthenticated ? 'Dashboard' : 'Login';

    return (
        <Stack.Navigator
            key={initialRouteName}
            initialRouteName={initialRouteName}
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen
                name="NoteEditor"
                component={NoteEditorScreen}
                options={{
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="ThemeSelector"
                component={ThemeSelectorScreen}
                options={{
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="Trash"
                component={TrashScreen}
            />
            <Stack.Screen
                name="HiddenNotes"
                component={HiddenNotesScreen}
            />
            <Stack.Screen
                name="Drawing"
                component={DrawingScreen}
            />
        </Stack.Navigator>
    );
}
