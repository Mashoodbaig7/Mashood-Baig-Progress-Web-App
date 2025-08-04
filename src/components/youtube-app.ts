import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { authService } from '../utils/auth-service.js';
import './youtube-header.js';
import './video-player.js';
import './video-grid.js';
import './youtube-icons.js';
import './auth-login.js';

// React Icons helper function
function createReactIcon(iconName: string, size: number = 20): any {
  const icons: { [key: string]: string } = {
    'home': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>`,
    'trending': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22,7 13.5,15.5 8.5,10.5 2,17"/><polyline points="16,7 22,7 22,13"/></svg>`,
    'subscriptions': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m22 21-3-3"/></svg>`,
    'library': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    'history': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
    'your-videos': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>`,
    'watch-later': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>`,
    'liked': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12l5-3 5 3V10"/><path d="M5 6h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/></svg>`,
    'settings': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"/></svg>`,
    'help': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    'feedback': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    'report': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`
  };

  return html`${unsafeHTML(icons[iconName] || '')}`;
}

interface VideoData {
  id: string;
  src: string;
  title: string;
  author: string;
  views: number;
  publishedDate: string;
  duration: string;
  thumbnail?: string;
  description?: string;
}

@customElement('youtube-app')
export class YouTubeApp extends LitElement {
  @state() private currentVideo: VideoData | null = null;
  @state() private isMenuOpen = false;
  @state() private searchQuery = '';
  @state() private isAuthenticated = false;
  @state() private showLoginModal = false;
  @state() private currentUser: any = null;

  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: #f9f9f9;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      overflow-y: auto;
    }

    /* Custom scrollbar styles */
    :host::-webkit-scrollbar {
      width: 8px;
    }

    :host::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    :host::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 4px;
    }

    :host::-webkit-scrollbar-thumb:hover {
      background: #a8a8a8;
    }

    .app-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .main-content {
      flex: 1;
      width: 100%;
      margin-left: 72px; /* Account for mini-sidebar */
      transition: margin-left 0.3s ease;
    }

    .main-content.sidebar-open {
      margin-left: 0;
    }

    .sidebar {
      width: 240px;
      background: white;
      border-right: 1px solid #e5e5e5;
      padding: 12px 0;
      transform: translateX(-100%);
      transition: transform 0.3s ease;
      position: fixed;
      top: 56px;
      left: 0;
      height: calc(100vh - 56px);
      z-index: 999;
      overflow-y: auto;
    }

    .sidebar.open {
      transform: translateX(0);
    }

    .mini-sidebar {
      width: 72px;
      background: white;
      border-right: 1px solid #e5e5e5;
      padding: 12px 0;
      position: fixed;
      top: 56px;
      left: 0;
      height: calc(100vh - 56px);
      z-index: 998;
      overflow-y: auto;
      transition: transform 0.3s ease;
    }

    .mini-sidebar.hidden {
      transform: translateX(-100%);
    }

    .mini-sidebar-section {
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;
    }

    .mini-sidebar-item {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px 0;
      color: #030303;
      text-decoration: none;
      transition: background-color 0.2s;
      cursor: pointer;
      border: none;
      background: none;
      width: 100%;
      position: relative;
    }

    .mini-sidebar-item:hover {
      background: #f0f0f0;
    }

    .mini-sidebar-item.active {
      background: #f0f0f0;
    }

    .mini-sidebar-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 24px;
      background: #ff0000;
      border-radius: 0 2px 2px 0;
    }

    .content-area {
      width: 100%;
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
      overflow-y: auto;
      max-height: calc(100vh - 56px);
    }

    .content-area::-webkit-scrollbar {
      width: 8px;
    }

    .content-area::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    .content-area::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 4px;
    }

    .content-area::-webkit-scrollbar-thumb:hover {
      background: #a8a8a8;
    }

    .sidebar-overlay {
      position: fixed;
      top: 56px;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 998;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
    }

    .sidebar-overlay.visible {
      opacity: 1;
      visibility: visible;
    }

    .sidebar-section {
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;
    }

    .sidebar-item {
      display: flex;
      align-items: center;
      padding: 10px 24px;
      color: #030303;
      text-decoration: none;
      transition: background-color 0.2s;
      cursor: pointer;
      border: none;
      background: none;
      width: 100%;
      text-align: left;
    }

    .sidebar-item:hover {
      background: #f0f0f0;
    }

    .sidebar-item.active {
      background: #f0f0f0;
      font-weight: 500;
    }

    .video-player-container {
      background: white;
      margin-bottom: 20px;
    }

    .video-details {
      padding: 20px;
      background: white;
      margin-bottom: 20px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .back-button {
      background: none;
      border: 1px solid #d3d3d3;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #030303;
      transition: background-color 0.2s;
    }

    .back-button:hover {
      background: #f0f0f0;
    }

    .video-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: #030303;
      margin: 0 0 12px 0;
      line-height: 1.3;
    }

    .video-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 0.9rem;
      color: #606060;
      margin-bottom: 16px;
    }

    .author {
      font-weight: 500;
      color: #030303;
    }

    .video-description {
      color: #606060;
      line-height: 1.6;
      font-size: 0.95rem;
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 280px;
      }

      .mini-sidebar {
        transform: translateX(-100%);
      }

      .main-content {
        margin-left: 0;
      }

      .content-area,
      .content-area.sidebar-open {
        margin-left: 0;
      }

      .main-content {
        flex-direction: column;
      }
    }

    @media (max-width: 480px) {
      .video-details {
        margin: 0;
        border-radius: 0;
      }
    }

    /* Authentication Modal Styles */
    auth-login {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 2000;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `;

  connectedCallback() {
    super.connectedCallback();

    // Initialize authentication state
    this.isAuthenticated = authService.isAuthenticated;
    this.currentUser = authService.user;

    // Listen for authentication state changes
    window.addEventListener('auth-state-change', this.handleAuthStateChange.bind(this) as EventListener);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('auth-state-change', this.handleAuthStateChange.bind(this) as EventListener);
  }

  private handleAuthStateChange(event: Event) {
    const customEvent = event as CustomEvent;
    this.isAuthenticated = customEvent.detail.isAuthenticated;
    this.currentUser = customEvent.detail.user;
    this.requestUpdate();
  }

  private handleLoginClick() {
    this.showLoginModal = true;
  }

  private handleLoginModalClose() {
    this.showLoginModal = false;
  }

  private handleAuthSuccess(event: CustomEvent) {
    console.log('Authentication successful:', event.detail);
    this.showLoginModal = false;
    this.isAuthenticated = true;
    this.currentUser = event.detail.user;
  }

  private handleLogout() {
    authService.logout();
    this.isAuthenticated = false;
    this.currentUser = null;
  }

  private handleMenuToggle(e: CustomEvent) {
    this.isMenuOpen = e.detail.isOpen;
  }

  private handleVideoSelected(e: CustomEvent) {
    this.currentVideo = e.detail;
  }

  private handleSearch(e: CustomEvent) {
    this.searchQuery = e.detail.query;
    console.log('Searching for:', this.searchQuery);
    // Implement search functionality here
  }

  private goBackToGrid() {
    this.currentVideo = null;
  }

  private closeSidebar() {
    this.isMenuOpen = false;
  }

  private formatViews(views: number): string {
    if (views >= 1000000000) {
      return `${(views / 1000000000).toFixed(1)}B views`;
    } else if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K views`;
    }
    return `${views} views`;
  }

  private formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) return '1 day ago';
      if (diffDays < 30) return `${diffDays} days ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    } catch {
      return dateString;
    }
  }

  render() {
    return html`
      <div class="app-container">
        <youtube-header
          .isAuthenticated=${this.isAuthenticated}
          .currentUser=${this.currentUser}
          @menu-toggle=${this.handleMenuToggle}
          @search=${this.handleSearch}
          @signin-click=${this.handleLoginClick}
          @logout-click=${this.handleLogout}>
        </youtube-header>

        ${this.showLoginModal ? html`
          <auth-login
            @close=${this.handleLoginModalClose}
            @auth-success=${this.handleAuthSuccess}>
          </auth-login>
        ` : ''}

        <div class="sidebar-overlay ${this.isMenuOpen ? 'visible' : ''}" @click=${this.closeSidebar}></div>

        <!-- Mini Sidebar (icons only) -->
        <div class="mini-sidebar ${this.isMenuOpen ? 'hidden' : ''}">
          <div class="mini-sidebar-section">
            <button class="mini-sidebar-item active" title="Home">
              ${createReactIcon('home', 24)}
            </button>
            <button class="mini-sidebar-item" title="Trending">
              ${createReactIcon('trending', 24)}
            </button>
            <button class="mini-sidebar-item" title="Subscriptions">
              ${createReactIcon('subscriptions', 24)}
            </button>
          </div>

          <div class="mini-sidebar-section">
            <button class="mini-sidebar-item" title="Library">
              ${createReactIcon('library', 24)}
            </button>
            <button class="mini-sidebar-item" title="History">
              ${createReactIcon('history', 24)}
            </button>
            <button class="mini-sidebar-item" title="Your videos">
              ${createReactIcon('your-videos', 24)}
            </button>
            <button class="mini-sidebar-item" title="Watch later">
              ${createReactIcon('watch-later', 24)}
            </button>
            <button class="mini-sidebar-item" title="Liked videos">
              ${createReactIcon('liked', 24)}
            </button>
          </div>

          <div class="mini-sidebar-section">
            <button class="mini-sidebar-item" title="Settings">
              ${createReactIcon('settings', 24)}
            </button>
            <button class="mini-sidebar-item" title="Help">
              ${createReactIcon('help', 24)}
            </button>
            <button class="mini-sidebar-item" title="Send feedback">
              ${createReactIcon('feedback', 24)}
            </button>
          </div>
        </div>

        <!-- Full Sidebar (text only) -->
        <div class="sidebar ${this.isMenuOpen ? 'open' : ''}">
          <div class="sidebar-section">
            <button class="sidebar-item active">
              <span>Home</span>
            </button>
            <button class="sidebar-item">
              <span>Trending</span>
            </button>
            <button class="sidebar-item">
              <span>Subscriptions</span>
            </button>
          </div>

          <div class="sidebar-section">
            <button class="sidebar-item">
              <span>Library</span>
            </button>
            <button class="sidebar-item">
              <span>History</span>
            </button>
            <button class="sidebar-item">
              <span>Your videos</span>
            </button>
            <button class="sidebar-item">
              <span>Watch later</span>
            </button>
            <button class="sidebar-item">
              <span>Liked videos</span>
            </button>
          </div>

          <div class="sidebar-section">
            <button class="sidebar-item">
              <span>Settings</span>
            </button>
            <button class="sidebar-item">
              <span>Report history</span>
            </button>
            <button class="sidebar-item">
              <span>Help</span>
            </button>
            <button class="sidebar-item">
              <span>Send feedback</span>
            </button>
          </div>
        </div>

        <div class="main-content ${this.isMenuOpen ? 'sidebar-open' : ''}">
          <div class="content-area">
            ${this.currentVideo ? html`
              <div class="video-player-container">
                <youtube-video-player
                  .src=${this.currentVideo.src}
                  .videoId=${this.currentVideo.id}
                  .title=${this.currentVideo.title}
                  .author=${this.currentVideo.author}
                  .views=${this.currentVideo.views}
                  .publishedDate=${this.currentVideo.publishedDate}
                  .thumbnail=${this.currentVideo.thumbnail || ''}
                  .description=${this.currentVideo.description || ''}>
                </youtube-video-player>
              </div>

              <div class="video-details">
                <button class="back-button" @click=${this.goBackToGrid}>
                  <span>← Back to videos</span>
                </button>

                <h1 class="video-title">${this.currentVideo.title}</h1>

                <div class="video-meta">
                  <span class="author">${this.currentVideo.author}</span>
                  <span>•</span>
                  <span>${this.formatViews(this.currentVideo.views)}</span>
                  <span>•</span>
                  <span>${this.formatDate(this.currentVideo.publishedDate)}</span>
                </div>

                ${this.currentVideo.description ? html`
                  <p class="video-description">${this.currentVideo.description}</p>
                ` : ''}
              </div>

              <video-grid
                title="Recommended Videos"
                @video-selected=${this.handleVideoSelected}>
              </video-grid>
            ` : html`
              <video-grid
                title="Trending Videos"
                @video-selected=${this.handleVideoSelected}>
              </video-grid>
            `}
          </div>
        </div>
      </div>
    `;
  }
}
