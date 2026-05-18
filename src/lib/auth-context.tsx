import { createContext, useContext, createSignal, onMount, type ParentComponent } from 'solid-js';
import type { User, AuthState } from '~/lib/auth';

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>();

export const AuthProvider: ParentComponent = (props) => {
  const [user, setUser] = createSignal<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = createSignal(false);
  const [isLoading, setIsLoading] = createSignal(true);

  // Fetch session on mount
  onMount(async () => {
    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'same-origin',
      });
      if (response.ok) {
        const data = (await response.json()) as { user: User | null; isAuthenticated: boolean };
        setUser(data.user);
        setIsAuthenticated(data.isAuthenticated);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  });

  const login = async (
    username: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password }),
      });

      const data = (await response.json()) as {
        success: boolean;
        user?: User;
        error?: string;
      };

      if (data.success && data.user) {
        setUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, error: data.error || 'Login failed' };
    } catch {
      return { success: false, error: 'Network error' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value: AuthContextValue = {
    get user() {
      return user();
    },
    get isAuthenticated() {
      return isAuthenticated();
    },
    get isLoading() {
      return isLoading();
    },
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {props.children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
