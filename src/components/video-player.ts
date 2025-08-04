import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { offlineVideoService } from '../utils/offline-video-service.js';
import 'media-chrome';

@customElement('youtube-video-player')
export class YouTubeVideoPlayer extends LitElement {
  @property({ type: String }) src = '';
  @property({ type: String }) title = '';
  @property({ type: String }) description = '';
  @property({ type: String }) thumbnail = '';
  @property({ type: Number }) views = 0;
  @property({ type: String }) author = '';
  @property({ type: String }) publishedDate = '';
  @property({ type: String }) videoId = '';

  @state() private actualSrc = '';
  @state() private isOffline = false;
  @state() private isLoading = true;

  static styles = css`
    :host {
      display: block;
      margin: 1rem 0;
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    media-controller {
      width: 100%;
      --media-primary-color: #ff0000;
      --media-text-color: #ffffff;
      --media-background-color: rgba(0, 0, 0, 0.7);
      --media-control-hover-background: transparent;
      --media-range-track-background: rgba(255, 255, 255, 0.3);
      border-radius: 8px 8px 0 0;
      position: relative;
      display: block;
    }

    media-control-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 100;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
      padding: 8px;
      opacity: 0;
      transition: opacity 0.3s ease;
      display: flex;
      align-items: center;
    }

    media-controller:hover media-control-bar,
    media-controller:focus-within media-control-bar,
    media-control-bar:hover {
      opacity: 1;
    }

    media-time-range {
      flex: 1;
      margin: 0 8px;
      --media-range-track-background: rgba(255, 255, 255, 0.3);
      --media-range-bar-color: #ff0000;
      --media-range-thumb-background: #ff0000;
      --media-range-thumb-border: 2px solid #ffffff;
    }

    /* Ensure controls are always functional */
    media-play-button,
    media-seek-backward-button,
    media-seek-forward-button,
    media-mute-button,
    media-fullscreen-button {
      color: white !important;
      background: transparent !important;
      border: none;
      padding: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    media-play-button:hover,
    media-seek-backward-button:hover,
    media-seek-forward-button:hover,
    media-mute-button:hover,
    media-fullscreen-button:hover {
      background: rgba(255, 255, 255, 0.1) !important;
      color: white !important;
      border-radius: 4px;
    }

    media-volume-range {
      width: 100px;
    }

    media-time-display {
      color: white;
      font-size: 14px;
      padding: 0 8px;
    }

    video {
      width: 100%;
      height: auto;
      max-height: 70vh;
      display: block;
      border-radius: 8px 8px 0 0;
      background: #000;
      aspect-ratio: 16/9;
      object-fit: contain;
    }

    .video-info {
      padding: 16px;
      background: #fff;
    }

    .video-title {
      font-size: 1.3rem;
      font-weight: 600;
      margin: 0 0 8px 0;
      color: #030303;
      line-height: 1.4;
      cursor: pointer;
    }

    .video-title:hover {
      color: #ff0000;
    }

    .video-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 0.9rem;
      color: #606060;
      margin-bottom: 12px;
    }

    .author {
      font-weight: 500;
      color: #030303;
      cursor: pointer;
      text-decoration: none;
    }

    .author:hover {
      color: #ff0000;
    }

    .video-description {
      color: #606060;
      line-height: 1.5;
      font-size: 0.9rem;
      max-height: 60px;
      overflow: hidden;
      position: relative;
    }

    .video-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-top: 1px solid #e5e5e5;
      background: #f9f9f9;
    }

    .action-buttons {
      display: flex;
      gap: 16px;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      background: none;
      border: none;
      color: #606060;
      cursor: pointer;
      padding: 8px 12px;
      border-radius: 18px;
      font-size: 0.9rem;
      transition: all 0.2s;
    }

    .action-btn:hover {
      background: #e5e5e5;
      color: #030303;
    }

    .action-btn.liked {
      color: #ff0000;
    }

    .no-video {
      padding: 40px 20px;
      text-align: center;
      color: #606060;
      background: #f9f9f9;
    }

    /* Fix for small screens */
    @media (max-width: 768px) {
      media-controller {
        border-radius: 0;
      }

      video {
        border-radius: 0;
        max-height: 50vh;
      }

      media-control-bar {
        padding: 4px;
      }

      media-volume-range {
        display: none;
      }
    }

    .offline-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 0.8rem;
      z-index: 10;
    }

    .loading-container {
      display: block;
      margin: 1rem 0;
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .loading-placeholder {
      animation: shimmer 1.5s infinite;
    }

    .loading-video {
      width: 100%;
      height: 300px;
      background: #f0f0f0;
    }

    .loading-info {
      padding: 16px;
    }

    .loading-title {
      height: 20px;
      background: #e0e0e0;
      border-radius: 4px;
      margin-bottom: 12px;
      width: 70%;
    }

    .loading-meta {
      height: 14px;
      background: #e0e0e0;
      border-radius: 4px;
      width: 40%;
    }

    @keyframes shimmer {
      0% { opacity: 1; }
      50% { opacity: 0.7; }
      100% { opacity: 1; }
    }
  `;

  private formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

  async connectedCallback() {
    super.connectedCallback();
    await this.loadVideoSource();
  }

  async updated(changedProperties: Map<string, any>) {
    if (changedProperties.has('src') || changedProperties.has('videoId')) {
      await this.loadVideoSource();
    }
  }

  private async loadVideoSource() {
    if (!this.src && !this.videoId) return;

    this.isLoading = true;

    try {      const videoSource = await offlineVideoService.getVideoSource(
        this.videoId || this.src,
        this.src,
        {
          title: this.title,
          author: this.author,
          thumbnail: this.thumbnail,
          duration: '0:00',
          views: this.views,
          publishedDate: this.publishedDate
        }
      );

      this.actualSrc = videoSource.src;
      this.isOffline = videoSource.isOffline;

      // Cache the video for offline viewing if we're online
      if (!videoSource.isOffline && this.src) {
        offlineVideoService.cacheVideo(this.videoId || this.src, this.src, {
          title: this.title,
          author: this.author,
          thumbnail: this.thumbnail,
          duration: '0:00',
          views: this.views,
          publishedDate: this.publishedDate
        });
      }
    } catch (error) {
      console.error('Error loading video source:', error);
      this.actualSrc = this.src; // Fallback to original source
    } finally {
      this.isLoading = false;
    }
  }

  render() {
    if (!this.src && !this.actualSrc) {
      return html`
        <div class="no-video">
          <h3>No video source provided</h3>
          <p>Please provide a valid video URL to display the player.</p>
        </div>
      `;
    }

    if (this.isLoading) {
      return html`
        <div class="loading-container">
          <div class="loading-placeholder">
            <div class="loading-video"></div>
            <div class="loading-info">
              <div class="loading-title"></div>
              <div class="loading-meta"></div>
            </div>
          </div>
        </div>
      `;
    }

    return html`
      ${this.isOffline ? html`
        <div class="offline-badge">
          <span>📱 Playing offline</span>
        </div>
      ` : ''}

      <media-controller>
        <video
          slot="media"
          src="${this.actualSrc || this.src}"
          preload="metadata"
          crossorigin="anonymous">
          Your browser does not support the video tag.
        </video>

        <media-control-bar slot="centered-chrome">
          <media-play-button></media-play-button>
          <media-seek-backward-button seekoffset="10"></media-seek-backward-button>
          <media-seek-forward-button seekoffset="10"></media-seek-forward-button>
          <media-time-range></media-time-range>
          <media-time-display showduration></media-time-display>
          <media-mute-button></media-mute-button>
          <media-volume-range></media-volume-range>
          <media-fullscreen-button></media-fullscreen-button>
        </media-control-bar>
      </media-controller>

      <div class="video-info">
        <h2 class="video-title">${this.title || 'Untitled Video'}</h2>

        <div class="video-meta">
          ${this.author ? html`<a href="#" class="author">${this.author}</a>` : ''}
          ${this.author && (this.views > 0 || this.publishedDate) ? html`<span>•</span>` : ''}
          ${this.views > 0 ? html`<span>${this.formatViews(this.views)}</span>` : ''}
          ${this.views > 0 && this.publishedDate ? html`<span>•</span>` : ''}
          ${this.publishedDate ? html`<span>${this.formatDate(this.publishedDate)}</span>` : ''}
        </div>

        ${this.description ? html`
          <p class="video-description">${this.description}</p>
        ` : ''}
      </div>

      <div class="video-actions">
        <div class="action-buttons">
          <button class="action-btn" @click=${this._handleLike}>
            <span>Like</span>
          </button>
          <button class="action-btn" @click=${this._handleDislike}>
            <span>Dislike</span>
          </button>
          <button class="action-btn" @click=${this._handleShare}>
            <span>Share</span>
          </button>
          <button class="action-btn" @click=${this._handleSave}>
            <span>Save</span>
          </button>
        </div>
      </div>
    `;
  }

  private _handleLike() {
    console.log('Video liked');
    // Implement like functionality
  }

  private _handleDislike() {
    console.log('Video disliked');
    // Implement dislike functionality
  }

  private _handleShare() {
    console.log('Share video');
    // Implement share functionality
    if (navigator.share) {
      navigator.share({
        title: this.title,
        text: this.description,
        url: window.location.href,
      });
    }
  }

  private _handleSave() {
    console.log('Save video');
    // Implement save functionality
  }
}
