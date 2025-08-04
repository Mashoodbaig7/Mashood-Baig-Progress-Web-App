import { LitElement, css, html } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import '../components/youtube-app.js';

@customElement('app-home')
export class AppHome extends LitElement {
  @property() message = 'YouTube Clone PWA';

  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100vh;
      overflow: hidden;
      margin: 0;
      padding: 0;
    }

    youtube-app {
      width: 100%;
      height: 100%;
      display: block;
    }
  `;

  render() {
    return html`
      <youtube-app></youtube-app>
    `;
  }
}
