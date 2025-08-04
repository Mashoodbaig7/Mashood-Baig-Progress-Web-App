import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import '../../components/video-player';

@customElement('app-videos')
export class AppVideos extends LitElement {
  @state() private watchedVideos: any[] = [];
  @state() private isOnline = navigator.onLine;

  static styles = css`
    :host {
      display: block;
      padding: 1rem;
    }

    .video-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
      padding: 1rem;
    }

    .status-bar {
      padding: 0.5rem;
      text-align: center;
      background-color: var(--app-color-primary);
      color: white;
      margin-bottom: 1rem;
    }

    .offline {
      background-color: #ff4444;
    }
  `;

  constructor() {
    super();
    this.setupNetworkListeners();
    this.loadWatchedVideos();
  }

  private setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.requestUpdate();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.requestUpdate();
    });
  }

  private async loadWatchedVideos() {
    const messageChannel = new MessageChannel();

    messageChannel.port1.onmessage = (event) => {
      this.watchedVideos = event.data.videos;
      this.requestUpdate();
    };

    navigator.serviceWorker.controller?.postMessage(
      { type: 'GET_WATCHED_VIDEOS' },
      [messageChannel.port2]
    );
  }

  render() {
    return html`
      <div class="status-bar ${!this.isOnline ? 'offline' : ''}">
        ${this.isOnline ? 'Online Mode' : 'Offline Mode - Showing Cached Videos'}
      </div>

      <div class="video-grid">
        ${this.watchedVideos.map(video => html`
          <video-player
            src="${video.url}"
            title="Watched on ${new Date(video.timestamp).toLocaleString()}"
          ></video-player>
        `)}
      </div>
    `;
  }
}
