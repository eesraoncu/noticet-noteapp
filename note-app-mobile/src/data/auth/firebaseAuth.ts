// Firebase Authentication Service
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { googleSignInConfig } from '@/data/config/firebaseConfig';
import { setToken } from '@/data/storage/tokenStorage';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

// Configure Google Sign-In
export const configureGoogleSignIn = () => {
  GoogleSignin.configure({
    webClientId: googleSignInConfig.webClientId,
  });
};

// Google Sign-In
export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const { idToken } = await GoogleSignin.signIn();
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const userCredential = await auth().signInWithCredential(googleCredential);
    const firebaseToken = await userCredential.user.getIdToken();
    await setToken(firebaseToken);
    return {
      user: {
        id: userCredential.user.uid,
        email: userCredential.user.email || '',
        name: userCredential.user.displayName || '',
        avatar: userCredential.user.photoURL || undefined,
      },
      token: firebaseToken,
    };
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw new Error(error.message || 'Google sign-in failed');
  }
};

// Apple Sign-In (iOS only)
export const signInWithApple = async () => {
  try {
    if (Platform.OS !== 'ios') {
      throw new Error('Apple Sign-In is only available on iOS');
    }
    const isAvailable = await AppleAuthentication.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Apple Sign-In is not available on this device');
    }
    const appleCredential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    const { identityToken, nonce } = appleCredential;
    const appleAuthProvider = new auth.OAuthProvider('apple.com');
    const firebaseCredential = appleAuthProvider.credential({
      idToken: identityToken!,
      rawNonce: nonce,
    });
    const userCredential = await auth().signInWithCredential(firebaseCredential);
    const firebaseToken = await userCredential.user.getIdToken();
    await setToken(firebaseToken);
    return {
      user: {
        id: userCredential.user.uid,
        email: userCredential.user.email || appleCredential.email || '',
        name: userCredential.user.displayName || 
              (appleCredential.fullName?.givenName ? 
                `${appleCredential.fullName.givenName} ${appleCredential.fullName.familyName || ''}`.trim() : 
                'Apple User'),
        avatar: userCredential.user.photoURL || undefined,
      },
      token: firebaseToken,
    };
  } catch (error: any) {
    console.error('Apple Sign-In Error:', error);
    if (error.code === 'ERR_CANCELED') {
      throw new Error('Apple sign-in was canceled');
    }
    throw new Error(error.message || 'Apple sign-in failed');
  }
};

// Sign Out
export const signOut = async () => {
  try {
    if (await GoogleSignin.isSignedIn()) {
      await GoogleSignin.signOut();
    }
    await auth().signOut();
  } catch (error) {
    console.error('Sign Out Error:', error);
    throw error;
  }
};

// Get current user
export const getCurrentUser = () => {
  return auth().currentUser;
};

// Listen to auth state changes
export const onAuthStateChanged = (callback: (user: any) => void) => {
  return auth().onAuthStateChanged(callback);
};
