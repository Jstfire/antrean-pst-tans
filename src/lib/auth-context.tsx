import { createContext, useContext, createSignal, onMount, type ParentComponent } from 'solid-js';
import type { User, AuthState } from '~/lib/auth';
import { loginAction, logoutAction, getSessionAction } from '~/server/api/auth';

const ACCESS_TOKEN_MAX_AGE_SECONDS = 15 * 60;
const REFRESH_TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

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
      const result = await getSessionAction();
      if (result.success && result.data?.user) {
        setUser(result.data.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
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
      const result = await loginAction(username, password);

      if (result.success && result.data?.user) {
        if ('accessToken' in result.data && typeof result.data.accessToken === 'string') {
          document.cookie = `access_token=${result.data.accessToken}; Path=/; Max-Age=${ACCESS_TOKEN_MAX_AGE_SECONDS}; Secure; SameSite=Lax`;
        }
        if ('refreshToken' in result.data && typeof result.data.refreshToken === 'string') {
          document.cookie = `refresh_token=${result.data.refreshToken}; Path=/; Max-Age=${REFRESH_TOKEN_MAX_AGE_SECONDS}; Secure; SameSite=Lax`;
        }

        try {
          const sessionResult = await getSessionAction();
          if (sessionResult.success && sessionResult.data?.user) {
            setUser(sessionResult.data.user);
            setIsAuthenticated(true);
          } else {
            setUser(result.data.user);
            setIsAuthenticated(true);
          }
        } catch {
          setUser(result.data.user);
          setIsAuthenticated(true);
        }

        return { success: true };
      }

      const errorMsg = !result.success
        ? result.error.message
        : 'Login failed';
      return { success: false, error: errorMsg };
    } catch {
      return { success: false, error: 'Network error' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await logoutAction();
    } finally {
      document.cookie = 'access_token=; Path=/; Max-Age=0; Secure; SameSite=Lax';
      document.cookie = 'refresh_token=; Path=/; Max-Age=0; Secure; SameSite=Lax';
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
