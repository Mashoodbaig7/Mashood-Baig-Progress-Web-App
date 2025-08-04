import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

// React Icons helper function
function createPlayIcon(size: number = 24): any {
  const playIcon = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  return html`${unsafeHTML(playIcon)}`;
}

@customElement('video-thumbnail')
export class VideoThumbnail extends LitElement {
  @property({ type: String }) src = '';
  @property({ type: String }) title = '';
  @property({ type: String }) author = '';
  @property({ type: String }) duration = '';
  @property({ type: Number }) views = 0;
  @property({ type: String }) publishedDate = '';
  @property({ type: String }) thumbnail = '';
  @property({ type: String }) videoId = '';

  static styles = css`
    :host {
      display: block;
      cursor: pointer;
      transition: transform 0.2s ease;
    }

    :host(:hover) {
      transform: translateY(-2px);
    }

    .video-card {
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: box-shadow 0.2s ease;
    }

    .video-card:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .thumbnail-container {
      position: relative;
      width: 100%;
      padding-bottom: 56.25%; /* 16:9 aspect ratio */
      background: #f0f0f0;
      overflow: hidden;
    }

    .thumbnail {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.2s ease;
    }

    .video-card:hover .thumbnail {
      transform: scale(1.05);
    }

    .duration-badge {
      position: absolute;
      bottom: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 4px 6px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .play-overlay {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 60px;
      height: 60px;
      background: rgba(0, 0, 0, 0.7);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s ease;
      color: white;
    }

    .video-card:hover .play-overlay {
      opacity: 1;
    }

    .video-info {
      padding: 12px;
    }

    .video-title {
      font-size: 0.95rem;
      font-weight: 600;
      color: #030303;
      margin: 0 0 6px 0;
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .video-meta {
      font-size: 0.8rem;
      color: #606060;
      line-height: 1.4;
    }

    .author {
      color: #606060;
      margin-bottom: 2px;
    }

    .stats {
      display: flex;
      gap: 4px;
    }

    .placeholder-thumbnail {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 48px;
    }
  `;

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

  private handleClick() {
    this.dispatchEvent(new CustomEvent('video-select', {
      detail: {
        videoId: this.videoId,
        src: this.src,
        title: this.title,
        author: this.author,
        views: this.views,
        publishedDate: this.publishedDate
      },
      bubbles: true
    }));
  }

  render() {
    return html`
      <div class="video-card" @click=${this.handleClick}>
        <div class="thumbnail-container">
          ${this.thumbnail ? html`
            <img
              class="thumbnail"
              src="${this.thumbnail}"
              alt="${this.title}"
              loading="lazy"
            />
          ` : html`
            <div class="placeholder-thumbnail">
              🎬
            </div>
          `}

          <div class="play-overlay">
            ${createPlayIcon(24)}
          </div>

          ${this.duration ? html`
            <div class="duration-badge">${this.duration}</div>
          ` : ''}
        </div>

        <div class="video-info">
          <h3 class="video-title">${this.title || 'Untitled Video'}</h3>

          <div class="video-meta">
            <div class="author">${this.author || 'Unknown Author'}</div>
            <div class="stats">
              <span>${this.formatViews(this.views)}</span>
              ${this.views > 0 && this.publishedDate ? html`<span>•</span>` : ''}
              <span>${this.formatDate(this.publishedDate)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
