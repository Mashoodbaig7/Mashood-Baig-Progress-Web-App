import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

// Direct React Icons usage - we'll create simple icon functions
function createReactIcon(iconName: string, size: number = 20): any {
  const icons: { [key: string]: string } = {
    'menu': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/></svg>`,
    'search': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/></svg>`,
    'microphone': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"/></svg>`,
    'video': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z"/></svg>`,
    'bell': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"/></svg>`,
    'youtube': `<svg width="${size}" height="${size}" viewBox="0 0 576 512" fill="currentColor"><path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z"/></svg>`
  };

  return html`${unsafeHTML(icons[iconName] || '')}`;
}

@customElement('youtube-header')
export class YouTubeHeader extends LitElement {
  @property({ type: String }) searchQuery = '';
  @property({ type: Boolean }) isAuthenticated = false;
  @property({ type: Object }) currentUser: any = null;
  @state() private isMenuOpen = false;

  static styles = css`
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 1000;
      background: white;
      border-bottom: 1px solid #e5e5e5;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      height: 56px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .left-section {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 0 0 auto;
    }

    .menu-button {
      background: none;
      border: none;
      padding: 8px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
    }

    .menu-button:hover {
      background: #f0f0f0;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: #030303;
      font-size: 1.2rem;
      font-weight: bold;
    }

    .logo-icon {
      width: 32px;
      height: 32px;
      background: #ff0000;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 16px;
    }

    .center-section {
      flex: 1;
      max-width: 600px;
      margin: 0 40px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .search-container {
      display: flex;
      align-items: center;
      background: #f8f8f8;
      border: 1px solid #d3d3d3;
      border-radius: 20px;
      overflow: hidden;
      flex: 1;
    }

    .search-input {
      flex: 1;
      padding: 10px 16px;
      border: none;
      background: transparent;
      font-size: 16px;
      outline: none;
    }

    .search-input::placeholder {
      color: #909090;
    }

    .search-button {
      background: #f8f8f8;
      border: none;
      border-left: 1px solid #d3d3d3;
      padding: 10px 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
    }

    .search-button:hover {
      background: #f0f0f0;
    }

    .voice-search {
      background: none;
      border: none;
      padding: 8px;
      border-radius: 50%;
      cursor: pointer;
      transition: background-color 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .voice-search:hover {
      background: #f0f0f0;
    }

    .right-section {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 0 0 auto;
    }

    .icon-button {
      background: none;
      border: none;
      padding: 8px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
      color: #030303;
    }

    .icon-button:hover {
      background: #f0f0f0;
    }

    .profile-button {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #ff0000;
      color: white;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
    }

    .signin-button {
      background: transparent;
      border: 1px solid #065fd4;
      color: #065fd4;
      padding: 8px 16px;
      border-radius: 18px;
      cursor: pointer;
      font-weight: 500;
      font-size: 14px;
      transition: all 0.2s ease;
    }

    .signin-button:hover {
      background: rgba(6, 95, 212, 0.1);
    }

    .user-menu {
      position: relative;
    }

    .user-dropdown {
      display: none;
      position: absolute;
      top: 40px;
      right: 0;
      background: white;
      border: 1px solid #e5e5e5;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      min-width: 200px;
      z-index: 1000;
    }

    .user-info {
      padding: 12px 16px;
      border-bottom: 1px solid #e5e5e5;
    }

    .username {
      display: block;
      font-weight: 500;
      color: #030303;
    }

    .email {
      display: block;
      font-size: 12px;
      color: #606060;
      margin-top: 2px;
    }

    .dropdown-item {
      width: 100%;
      background: none;
      border: none;
      padding: 12px 16px;
      text-align: left;
      cursor: pointer;
      color: #030303;
      font-size: 14px;
    }

    .dropdown-item:hover {
      background: #f8f8f8;
    }

    .mobile-search {
      display: none;
    }

    @media (max-width: 768px) {
      .center-section {
        display: none;
      }

      .mobile-search {
        display: block;
      }

      .right-section {
        gap: 4px;
      }

      .header {
        padding: 0 12px;
      }
    }

    @media (max-width: 480px) {
      .logo span {
        display: none;
      }

      .right-section .icon-button:not(.profile-button) {
        display: none;
      }
    }
  `;

  private handleSearch() {
    const input = this.shadowRoot?.querySelector('.search-input') as HTMLInputElement;
    if (input?.value.trim()) {
      this.dispatchEvent(new CustomEvent('search', {
        detail: { query: input.value.trim() },
        bubbles: true
      }));
    }
  }

  private handleKeyPress(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      this.handleSearch();
    }
  }

  private toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    this.dispatchEvent(new CustomEvent('menu-toggle', {
      detail: { isOpen: this.isMenuOpen },
      bubbles: true
    }));
  }

  private handleVoiceSearch() {
    // Voice search functionality would go here
    console.log('Voice search clicked');

    // Check if speech recognition is available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        const input = this.shadowRoot?.querySelector('.search-input') as HTMLInputElement;
        if (input) {
          input.value = transcript;
          this.handleSearch();
        }
      };

      recognition.start();
    } else {
      alert('Speech recognition not supported in your browser');
    }
  }

  // Icon helper methods using React Icons
  private getMenuIcon() {
    return createReactIcon('menu', 20);
  }

  private getSearchIcon() {
    return createReactIcon('search', 16);
  }

  private getMicrophoneIcon() {
    return createReactIcon('microphone', 16);
  }

  private getVideoIcon() {
    return createReactIcon('video', 18);
  }

  private getBellIcon() {
    return createReactIcon('bell', 18);
  }

  private getYouTubeIcon() {
    return createReactIcon('youtube', 20);
  }

  private handleSignIn() {
    this.dispatchEvent(new CustomEvent('signin-click', {
      bubbles: true
    }));
  }

  private handleProfileClick() {
    // Toggle user dropdown
    const dropdown = this.shadowRoot?.querySelector('.user-dropdown') as HTMLElement;
    if (dropdown) {
      dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
  }

  private handleLogout() {
    this.dispatchEvent(new CustomEvent('logout-click', {
      bubbles: true
    }));
  }

  render() {
    return html`
      <header class="header">
        <div class="left-section">
          <button class="menu-button" @click=${this.toggleMenu}>
            ${this.getMenuIcon()}
          </button>

          <a href="#" class="logo">
            <div class="logo-icon">
              ${this.getYouTubeIcon()}
            </div>
            <span>YouTube</span>
          </a>
        </div>

        <div class="center-section">
          <div class="search-container">
            <input
              type="text"
              class="search-input"
              placeholder="Search"
              @keypress=${this.handleKeyPress}
              .value=${this.searchQuery}
            />
            <button class="search-button" @click=${this.handleSearch}>
              ${this.getSearchIcon()}
            </button>
          </div>
          <button class="voice-search" @click=${this.handleVoiceSearch}>
            ${this.getMicrophoneIcon()}
          </button>
        </div>

        <div class="right-section">
          <button class="icon-button mobile-search" @click=${() => {}}>
            ${this.getSearchIcon()}
          </button>

          ${this.isAuthenticated ? html`
            <button class="icon-button" @click=${() => {}}>
              ${this.getVideoIcon()}
            </button>

            <button class="icon-button" @click=${() => {}}>
              ${this.getBellIcon()}
            </button>

            <div class="user-menu">
              <button class="profile-button" @click=${this.handleProfileClick}>
                ${this.currentUser?.username?.charAt(0).toUpperCase() || 'U'}
              </button>
              <div class="user-dropdown">
                <div class="user-info">
                  <span class="username">${this.currentUser?.username || 'User'}</span>
                  <span class="email">${this.currentUser?.email || ''}</span>
                </div>
                <hr>
                <button class="dropdown-item" @click=${this.handleLogout}>
                  Sign out
                </button>
              </div>
            </div>
          ` : html`
            <button class="signin-button" @click=${this.handleSignIn}>
              Sign in
            </button>
          `}
        </div>
      </header>
    `;
  }
}
