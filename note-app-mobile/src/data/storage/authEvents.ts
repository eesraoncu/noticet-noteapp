type AuthListener = (isAuthenticated: boolean) => void;

const listeners = new Set<AuthListener>();

export const subscribeAuth = (listener: AuthListener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const emitAuthChange = (isAuthenticated: boolean) => {
    listeners.forEach((listener) => listener(isAuthenticated));
};
