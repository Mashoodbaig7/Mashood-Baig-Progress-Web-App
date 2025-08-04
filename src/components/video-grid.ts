import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { offlineVideoService } from '../utils/offline-video-service.js';
import './video-thumbnail.js';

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

@customElement('video-grid')
export class VideoGrid extends LitElement {
  @property({ type: Array }) videos: VideoData[] = [];
  @property({ type: String }) title = 'Recommended Videos';
  @property({ type: Boolean }) showOfflineVideos = false;

  @state() private offlineVideos: VideoData[] = [];
  @state() private isOnline = navigator.onLine;

  static styles = css`
    :host {
      display: block;
      padding: 20px;
    }

    .grid-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .grid-header {
      margin-bottom: 24px;
    }

    .grid-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: #030303;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .offline-indicator {
      font-size: 0.8rem;
      background: rgba(255, 165, 0, 0.1);
      color: #ff6500;
      padding: 4px 8px;
      border-radius: 12px;
      border: 1px solid rgba(255, 165, 0, 0.3);
    }

    .video-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .loading-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }

    .loading-card {
      background: #f0f0f0;
      border-radius: 12px;
      overflow: hidden;
      animation: shimmer 1.5s infinite;
    }

    .loading-thumbnail {
      width: 100%;
      height: 157px;
      background: #e0e0e0;
    }

    .loading-info {
      padding: 12px;
    }

    .loading-title {
      height: 16px;
      background: #e0e0e0;
      border-radius: 4px;
      margin-bottom: 8px;
    }

    .loading-meta {
      height: 12px;
      background: #e0e0e0;
      border-radius: 4px;
      width: 70%;
    }

    @keyframes shimmer {
      0% { opacity: 1; }
      50% { opacity: 0.7; }
      100% { opacity: 1; }
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #606060;
    }

    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .empty-title {
      font-size: 1.2rem;
      margin-bottom: 8px;
      color: #030303;
    }

    .empty-description {
      font-size: 0.9rem;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      :host {
        padding: 16px;
      }

      .video-grid {
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 16px;
      }

      .loading-grid {
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 16px;
      }
    }

    @media (max-width: 480px) {
      .video-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .loading-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }
    }
  `;

  private generateMockVideos(): VideoData[] {
    return [
      {
        id: '1',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        title: 'Big Buck Bunny - Blender Open Movie',
        author: 'Blender Foundation',
        views: 1234567,
        publishedDate: '2024-01-15',
        duration: '9:56',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
        description: 'Big Buck Bunny tells the story of a giant rabbit with a heart bigger than himself.'
      },
      {
        id: '2',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        title: 'Elephants Dream - First Open Movie',
        author: 'Orange Open Movie Project',
        views: 876543,
        publishedDate: '2024-01-10',
        duration: '10:53',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
        description: 'The first project of the Orange Open Movie Project studios.'
      },
      {
        id: '3',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        title: 'For Bigger Blazes',
        author: 'Google',
        views: 456789,
        publishedDate: '2024-01-05',
        duration: '15:10',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
        description: 'Sample video for testing purposes.'
      },
      {
        id: '4',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        title: 'For Bigger Escapes',
        author: 'Google',
        views: 234567,
        publishedDate: '2024-01-01',
        duration: '15:10',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
        description: 'Another sample video for testing purposes.'
      },
      {
        id: '5',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        title: 'For Bigger Fun',
        author: 'Google',
        views: 345678,
        publishedDate: '2023-12-28',
        duration: '60:09',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
        description: 'Sample video showcasing fun content.'
      },
      {
        id: '6',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        title: 'For Bigger Joyrides',
        author: 'Google',
        views: 567890,
        publishedDate: '2023-12-25',
        duration: '15:10',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
        description: 'Experience bigger joyrides with this sample video.'
      }
    ];
  }

  firstUpdated() {
    // If no videos provided, use mock data
    if (this.videos.length === 0) {
      this.videos = this.generateMockVideos();
    }
  }

  async connectedCallback() {
    super.connectedCallback();

    // Listen for online/offline status changes
    window.addEventListener('online', this.handleOnlineStatus.bind(this));
    window.addEventListener('offline', this.handleOnlineStatus.bind(this));

    // Load offline videos if needed
    await this.loadOfflineVideos();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('online', this.handleOnlineStatus.bind(this));
    window.removeEventListener('offline', this.handleOnlineStatus.bind(this));
  }

  private handleOnlineStatus() {
    this.isOnline = navigator.onLine;
    this.requestUpdate();
  }

  private async loadOfflineVideos() {
    try {
      const cachedVideos = await offlineVideoService.getAvailableVideos();
      this.offlineVideos = cachedVideos.map((video: any) => ({
        id: video.id,
        src: video.src,
        title: video.title,
        author: video.author,
        views: video.views,
        publishedDate: video.publishedDate,
        duration: video.duration,
        thumbnail: video.thumbnail,
        description: video.description
      }));
      this.requestUpdate();
    } catch (error) {
      console.error('Error loading offline videos:', error);
    }
  }

  private get displayVideos(): VideoData[] {
    if (!this.isOnline && this.offlineVideos.length > 0) {
      return this.offlineVideos;
    }
    return this.videos.length > 0 ? this.videos : this.generateMockVideos();
  }

  private get displayTitle(): string {
    if (!this.isOnline && this.offlineVideos.length > 0) {
      return 'Offline Videos';
    }
    return this.title;
  }

  private handleVideoSelect(event: CustomEvent) {
    const videoData = event.detail;
    console.log('Selected video:', videoData);

    // Find the full video data
    const videosToShow = this.displayVideos;
    const fullVideoData = videosToShow.find(video =>
      video.id === videoData.videoId || video.src === videoData.src
    );

    if (fullVideoData) {
      // Dispatch event to parent component with full video data
      this.dispatchEvent(new CustomEvent('video-selected', {
        detail: fullVideoData,
        bubbles: true
      }));
    }
  }

  private renderLoadingCards() {
    return Array(6).fill(0).map(() => html`
      <div class="loading-card">
        <div class="loading-thumbnail"></div>
        <div class="loading-info">
          <div class="loading-title"></div>
          <div class="loading-meta"></div>
        </div>
      </div>
    `);
  }

  render() {
    const videosToShow = this.displayVideos;
    const titleToShow = this.displayTitle;

    if (videosToShow.length === 0) {
      return html`
        <div class="grid-container">
          <div class="grid-header">
            <h2 class="grid-title">
              ${titleToShow}
              ${!this.isOnline ? html`<span class="offline-indicator">📱 Offline</span>` : ''}
            </h2>
          </div>

          <div class="loading-grid">
            ${this.renderLoadingCards()}
          </div>
        </div>
      `;
    }

    return html`
      <div class="grid-container">
        <div class="grid-header">
          <h2 class="grid-title">
            ${titleToShow}
            ${!this.isOnline ? html`<span class="offline-indicator">📱 Offline</span>` : ''}
          </h2>
        </div>

        <div class="video-grid">
          ${videosToShow.map(video => html`
            <video-thumbnail
              .src=${video.src}
              .title=${video.title}
              .author=${video.author}
              .views=${video.views}
              .publishedDate=${video.publishedDate}
              .duration=${video.duration}
              .thumbnail=${video.thumbnail || ''}
              .videoId=${video.id}
              @video-select=${this.handleVideoSelect}>
            </video-thumbnail>
          `)}
        </div>
      </div>
    `;
  }
}
