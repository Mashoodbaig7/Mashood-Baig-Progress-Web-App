interface User {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface SignupCredentials {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

class AuthService {
  private apiUrl = 'http://localhost:3001/api'; // Backend server URL
  private currentUser: User | null = null;
  private authToken: string | null = null;
  private isDemo = false; // Set to true for demo mode, false for real backend

  constructor() {
    // Load user from localStorage on initialization
    this.loadUserFromStorage();
  }

  private loadUserFromStorage() {
    try {
      const token = localStorage.getItem('authToken');
      const userData = localStorage.getItem('userData');
      const isDemo = localStorage.getItem('isDemo') === 'true';

      if (token && userData) {
        this.authToken = token;
        this.currentUser = JSON.parse(userData);
        this.isDemo = isDemo;
        this.dispatchAuthStateChange(true);
      }
    } catch (error) {
      console.error('Error loading user from storage:', error);
      this.logout();
    }
  }

  private saveUserToStorage(user: User, token: string, isDemo: boolean = false) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(user));
    localStorage.setItem('isDemo', isDemo.toString());
    this.authToken = token;
    this.currentUser = user;
    this.isDemo = isDemo;
  }

  private clearUserFromStorage() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isDemo');
  }

  private dispatchAuthStateChange(isAuthenticated: boolean) {
    window.dispatchEvent(new CustomEvent('auth-state-change', {
      detail: {
        isAuthenticated,
        user: this.currentUser
      }
    }));
  }

  get isAuthenticated(): boolean {
    return !!this.currentUser && !!this.authToken;
  }

  get user(): User | null {
    return this.currentUser;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        const user: User = {
          id: data.user.id,
          email: data.user.email,
          username: data.user.username,
          createdAt: data.user.createdAt || new Date().toISOString()
        };

        this.saveUserToStorage(user, data.token, false);
        this.dispatchAuthStateChange(true);

        return {
          success: true,
          message: data.message || 'Login successful',
          user,
          token: data.token
        };
      } else {
        return {
          success: false,
          message: data.error || 'Login failed'
        };
      }
    } catch (error) {
      console.error('Login error:', error);

      // Fallback to demo mode if server is not available
      if (credentials.email === 'demo@example.com' && credentials.password === 'demo123') {
        const demoUser: User = {
          id: 'demo-user',
          email: 'demo@example.com',
          username: 'Demo User',
          createdAt: new Date().toISOString()
        };

        this.saveUserToStorage(demoUser, 'demo-token', true);
        this.dispatchAuthStateChange(true);

        return {
          success: true,
          message: 'Logged in as demo user (offline mode)',
          user: demoUser,
          token: 'demo-token'
        };
      }

      return {
        success: false,
        message: 'Network error. Try demo credentials: demo@example.com / demo123'
      };
    }
  }

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    try {
      if (credentials.password !== credentials.confirmPassword) {
        return {
          success: false,
          message: 'Passwords do not match'
        };
      }

      if (credentials.password.length < 6) {
        return {
          success: false,
          message: 'Password must be at least 6 characters long'
        };
      }

      const response = await fetch(`${this.apiUrl}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          username: credentials.username,
          password: credentials.password
        }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        const user: User = {
          id: data.user.id,
          email: data.user.email,
          username: data.user.username,
          createdAt: data.user.createdAt || new Date().toISOString()
        };

        this.saveUserToStorage(user, data.token, false);
        this.dispatchAuthStateChange(true);

        return {
          success: true,
          message: data.message || 'Account created successfully',
          user,
          token: data.token
        };
      } else {
        return {
          success: false,
          message: data.error || 'Signup failed'
        };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.'
      };
    }
  }

  logout() {
    this.currentUser = null;
    this.authToken = null;
    this.isDemo = false;
    this.clearUserFromStorage();
    this.dispatchAuthStateChange(false);
  }

  async updateProfile(updates: Partial<User>): Promise<AuthResponse> {
    if (!this.isAuthenticated) {
      return {
        success: false,
        message: 'Not authenticated'
      };
    }

    // Handle demo mode
    if (this.isDemo) {
      if (this.currentUser) {
        this.currentUser = { ...this.currentUser, ...updates };
        this.saveUserToStorage(this.currentUser, this.authToken!, true);
        this.dispatchAuthStateChange(true);
      }

      return {
        success: true,
        message: 'Profile updated (demo mode)',
        user: this.currentUser!
      };
    }

    try {
      const response = await fetch(`${this.apiUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (response.ok) {
        if (this.currentUser) {
          this.currentUser = { ...this.currentUser, ...updates };
          this.saveUserToStorage(this.currentUser, this.authToken!, false);
          this.dispatchAuthStateChange(true);
        }

        return {
          success: true,
          message: data.message || 'Profile updated successfully',
          user: this.currentUser!
        };
      } else {
        return {
          success: false,
          message: data.error || 'Profile update failed'
        };
      }
    } catch (error) {
      console.error('Profile update error:', error);
      return {
        success: false,
        message: 'Network error. Please try again.'
      };
    }
  }

  getAuthHeaders(): HeadersInit {
    return {
      'Authorization': `Bearer ${this.authToken}`,
      'Content-Type': 'application/json'
    };
  }
}

export const authService = new AuthService();
