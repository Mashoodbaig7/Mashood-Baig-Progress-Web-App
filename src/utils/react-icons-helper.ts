import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

// Import React Icons
import { HiOutlineBars3, HiMagnifyingGlass, HiMicrophone, HiVideoCamera, HiBell } from 'react-icons/hi2';
import { FaYoutube } from 'react-icons/fa';

// Helper function to convert React Icon to HTML string
export function renderReactIcon(IconComponent: any, size: number = 24, className?: string) {
  // Create a temporary div to render the React component
  const tempDiv = document.createElement('div');

  // Create the icon props
  const iconProps = {
    size,
    className: className || '',
  };

  try {
    // Get the icon element
    const iconElement = IconComponent(iconProps);

    if (iconElement && iconElement.props) {
      const { children, viewBox = "0 0 24 24", fill = "currentColor", ...otherProps } = iconElement.props;

      // Build the SVG
      const svgAttributes = Object.entries(otherProps)
        .filter(([key]) => key !== 'children')
        .map(([key, value]) => `${key}="${value}"`)
        .join(' ');

      let svgContent = '';

      // Process children
      const processChild = (child: any): string => {
        if (typeof child === 'string') return child;
        if (!child || !child.props) return '';

        const { children: childChildren, ...childProps } = child.props;
        const tagName = child.type || 'path';

        const childAttrs = Object.entries(childProps)
          .map(([key, value]) => `${key}="${value}"`)
          .join(' ');

        if (childChildren) {
          const childContent = Array.isArray(childChildren)
            ? childChildren.map(processChild).join('')
            : processChild(childChildren);
          return `<${tagName} ${childAttrs}>${childContent}</${tagName}>`;
        } else {
          return `<${tagName} ${childAttrs}/>`;
        }
      };

      if (Array.isArray(children)) {
        svgContent = children.map(processChild).join('');
      } else if (children) {
        svgContent = processChild(children);
      }

      const svgString = `<svg width="${size}" height="${size}" viewBox="${viewBox}" fill="${fill}" ${svgAttributes}>${svgContent}</svg>`;

      return html`${unsafeHTML(svgString)}`;
    }
  } catch (error) {
    console.error('Error rendering React icon:', error);
  }

  return html``;
}

// Export specific icon functions
export const MenuIcon = (size = 20) => renderReactIcon(HiOutlineBars3, size);
export const SearchIcon = (size = 16) => renderReactIcon(HiMagnifyingGlass, size);
export const MicrophoneIcon = (size = 16) => renderReactIcon(HiMicrophone, size);
export const VideoIcon = (size = 18) => renderReactIcon(HiVideoCamera, size);
export const BellIcon = (size = 18) => renderReactIcon(HiBell, size);
export const YouTubeIcon = (size = 20) => renderReactIcon(FaYoutube, size);
