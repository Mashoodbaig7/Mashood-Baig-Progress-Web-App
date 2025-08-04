import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { authService } from '../utils/auth-service.js';

@customElement('auth-login')
export class AuthLogin extends LitElement {
  @state() private email = '';
  @state() private password = '';
  @state() private isLoading = false;
  @state() private errorMessage = '';
  @state() private showSignup = false;

  static styles = css`
    :host {
      display: block;
      max-width: 400px;
      margin: 0 auto;
      padding: 20px;
    }

    .auth-container {
      background: white;
      border-radius: 12px;
      padding: 32px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .logo {
      text-align: center;
      margin-bottom: 32px;
    }

    .logo-icon {
      width: 48px;
      height: 48px;
      background: #ff0000;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 12px;
    }

    .logo-text {
      font-size: 1.5rem;
      font-weight: bold;
      color: #030303;
    }

    .auth-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: #030303;
      margin-bottom: 8px;
      text-align: center;
    }

    .auth-subtitle {
      color: #606060;
      text-align: center;
      margin-bottom: 32px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-label {
      display: block;
      font-size: 0.9rem;
      font-weight: 500;
      color: #030303;
      margin-bottom: 6px;
    }

    .form-input {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #d3d3d3;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }

    .form-input:focus {
      outline: none;
      border-color: #ff0000;
      box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.1);
    }

    .form-input.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 0.85rem;
      margin-top: 4px;
      margin-bottom: 16px;
      padding: 8px 12px;
      background: #ffe6e6;
      border-radius: 6px;
      border-left: 3px solid #dc3545;
    }

    .demo-info {
      background: #e3f2fd;
      border: 1px solid #2196f3;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 20px;
    }

    .demo-info h4 {
      margin: 0 0 8px 0;
      color: #1976d2;
      font-size: 0.9rem;
    }

    .demo-info p {
      margin: 0;
      font-size: 0.85rem;
      color: #1976d2;
    }

    .auth-button {
      width: 100%;
      padding: 12px;
      background: #ff0000;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;
      margin-bottom: 16px;
    }

    .auth-button:hover:not(:disabled) {
      background: #e60000;
    }

    .auth-button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .auth-switch {
      text-align: center;
      color: #606060;
      font-size: 0.9rem;
    }

    .auth-switch button {
      background: none;
      border: none;
      color: #ff0000;
      cursor: pointer;
      text-decoration: underline;
      font-size: inherit;
    }

    .loading-spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid #ffffff;
      border-radius: 50%;
      border-top-color: transparent;
      animation: spin 1s ease-in-out infinite;
      margin-right: 8px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;

  private async handleLogin(e: Event) {
    e.preventDefault();

    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const result = await authService.login({
        email: this.email,
        password: this.password
      });

      if (result.success) {
        // Login successful - the auth service will dispatch the state change
        this.dispatchEvent(new CustomEvent('auth-success', {
          detail: { user: result.user },
          bubbles: true
        }));
      } else {
        this.errorMessage = result.message;
      }
    } catch (error) {
      this.errorMessage = 'An unexpected error occurred';
      console.error('Login error:', error);
    } finally {
      this.isLoading = false;
    }
  }

  private handleDemoLogin() {
    this.email = 'demo@example.com';
    this.password = 'demo123';
    this.handleLogin(new Event('submit'));
  }

  private toggleAuthMode() {
    this.showSignup = !this.showSignup;
    this.errorMessage = '';
    this.email = '';
    this.password = '';
  }

  render() {
    if (this.showSignup) {
      return html`
        <div class="auth-container">
          <div class="logo">
            <div class="logo-icon">YT</div>
            <div class="logo-text">YouTube PWA</div>
          </div>

          <h2 class="auth-title">Create Account</h2>
          <p class="auth-subtitle">Join YouTube PWA today</p>

          <auth-signup @auth-success=${this.handleAuthSuccess}></auth-signup>

          <div class="auth-switch">
            Already have an account?
            <button @click=${this.toggleAuthMode}>Sign in</button>
          </div>
        </div>
      `;
    }

    return html`
      <div class="auth-container">
        <div class="logo">
          <div class="logo-icon">YT</div>
          <div class="logo-text">YouTube PWA</div>
        </div>

        <h2 class="auth-title">Welcome Back</h2>
        <p class="auth-subtitle">Sign in to your account</p>

        <div class="demo-info">
          <h4>Demo Credentials</h4>
          <p>Email: demo@example.com | Password: demo123</p>
          <button class="auth-button" @click=${this.handleDemoLogin} style="margin-top: 8px; padding: 6px 12px; font-size: 0.85rem;">
            Quick Demo Login
          </button>
        </div>

        ${this.errorMessage ? html`
          <div class="error-message">${this.errorMessage}</div>
        ` : ''}

        <form @submit=${this.handleLogin}>
          <div class="form-group">
            <label class="form-label" for="email">Email</label>
            <input
              id="email"
              type="email"
              class="form-input ${this.errorMessage ? 'error' : ''}"
              .value=${this.email}
              @input=${(e: Event) => this.email = (e.target as HTMLInputElement).value}
              placeholder="Enter your email"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Password</label>
            <input
              id="password"
              type="password"
              class="form-input ${this.errorMessage ? 'error' : ''}"
              .value=${this.password}
              @input=${(e: Event) => this.password = (e.target as HTMLInputElement).value}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            class="auth-button"
            ?disabled=${this.isLoading}
          >
            ${this.isLoading ? html`<span class="loading-spinner"></span>` : ''}
            Sign In
          </button>
        </form>

        <div class="auth-switch">
          Don't have an account?
          <button @click=${this.toggleAuthMode}>Sign up</button>
        </div>
      </div>
    `;
  }

  private handleAuthSuccess(e: CustomEvent) {
    this.dispatchEvent(new CustomEvent('auth-success', {
      detail: e.detail,
      bubbles: true
    }));
  }
}
