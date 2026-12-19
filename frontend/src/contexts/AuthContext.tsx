import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, User } from '../services/api';

// Types
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isDemoMode: boolean;
  /** True while no login exists: this machine has full access without signing in. */
  isOpenMode: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (userData: {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) => Promise<boolean>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  clearError: () => void;
  setDemoMode: (enabled: boolean) => void;
}

// Actions
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_DEMO_MODE'; payload: boolean }
  | { type: 'OPEN_MODE' };

// Initial state
const getInitialState = (): AuthState => {
  return {
    user: null,
    isAuthenticated: false,
    isLoading: true, // Start in loading state
    error: null,
    isDemoMode: false,
    isOpenMode: false,
  };
};

const initialState: AuthState = getInitialState();

// Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'OPEN_MODE':
      return {
        ...state,
        user: {
          id: 0,
          username: 'local',
          email: 'local@localhost',
          role: 'admin',
          created_at: new Date().toISOString()
        } as User,
        isAuthenticated: true,
        isOpenMode: true,
        isLoading: false,
        error: null,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isOpenMode: false,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'SET_DEMO_MODE':
      return {
        ...state,
        isDemoMode: action.payload,
        isAuthenticated: action.payload, // Demo mode implies authenticated
        user: action.payload ? {
          id: 0,
          username: 'Demo User',
          email: 'demo@sentrytemp.studio',
          role: 'admin',
          created_at: new Date().toISOString()
        } : null
      };
    default:
      return state;
  }
}

// Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      // 1. Open mode: no admin login exists yet, so this machine is let straight in.
      const status = await authAPI.status();
      if (status.data && status.data.locked === false && status.data.open) {
        dispatch({ type: 'OPEN_MODE' });
        return;
      }

      // 2. Locked: restore the session from the cookie or stored token if there is one.
      try {
        const response = await authAPI.verifyToken();
        if (response.data) {
          dispatch({ type: 'LOGIN_SUCCESS', payload: response.data as User });
          return;
        }
      } catch {
        // fall through to signed-out
      }
      dispatch({ type: 'LOGOUT' });
    };
    initAuth();
  }, []);



  const login = async (email: string, password: string): Promise<boolean> => {
    dispatch({ type: 'LOGIN_START' });

    try {
      const response = await authAPI.login(email, password);

      if (response.data) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: response.data.user });
        return true;
      } else {
        dispatch({
          type: 'LOGIN_FAILURE',
          payload: response.error || 'Login failed'
        });
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: 'error occurred'
      });
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  };

  const register = async (userData: {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<boolean> => {
    dispatch({ type: 'LOGIN_START' });

    try {
      const response = await authAPI.register(userData);

      if (response.data) {
        // Registration successful, but user needs to login
        dispatch({ type: 'SET_LOADING', payload: false });
        return true;
      } else {
        dispatch({
          type: 'LOGIN_FAILURE',
          payload: response.error || 'Registration failed'
        });
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: 'error occurred'
      });
      return false;
    }
  };



  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await authAPI.updateProfile(data);
      if (response.data?.user) {
        dispatch({ type: 'SET_USER', payload: response.data.user });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Update profile error:', error);
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const setDemoMode = (enabled: boolean) => {
    dispatch({ type: 'SET_DEMO_MODE', payload: enabled });
  };

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    register,
    updateProfile,
    clearError,
    setDemoMode,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return <div>Please log in to access this page.</div>;
    }

    return <Component {...props} />;
  };
}

