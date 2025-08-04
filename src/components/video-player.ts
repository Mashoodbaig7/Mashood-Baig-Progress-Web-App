import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('video-player')
export class VideoPlayer extends LitElement {
  @property({ type: String }) src = '';
  @property({ type: String }) title = '';

  static styles = css`
    :host {
      display: block;
      margin: 1rem 0;
    }
    .video-container {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
    }
    .video-title {
      font-size: 1.2rem;
      margin: 0.5rem 0;
      color: var(--app-color-primary);
    }
  `;

  render() {
    return html`
      <div class="video-container">
        <h3 class="video-title">${this.title}</h3>
        <VideoPlayer class="overflow-hidden rounded-lg border">
          <VideoPlayerContent
            crossOrigin=""
            muted
            preload="auto"
            slot="media"
            src="${this.src}"
          ></VideoPlayerContent>
          <VideoPlayerControlBar>
            <VideoPlayerPlayButton></VideoPlayerPlayButton>
            <VideoPlayerSeekBackwardButton></VideoPlayerSeekBackwardButton>
            <VideoPlayerSeekForwardButton></VideoPlayerSeekForwardButton>
            <VideoPlayerTimeRange></VideoPlayerTimeRange>
            <VideoPlayerTimeDisplay showDuration></VideoPlayerTimeDisplay>
            <VideoPlayerMuteButton></VideoPlayerMuteButton>
            <VideoPlayerVolumeRange></VideoPlayerVolumeRange>
          </VideoPlayerControlBar>
        </VideoPlayer>
      </div>
    `;
  }
}
