import { Component } from 'react';
import type { ReactNode } from 'react';

export class SceneBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <p className="no-scene">
          Your browser could not start the 3D graphics. Please close other tabs and reload the page or turn on hardware acceleration in the browser settings. You can still open every element with the search on the note.
        </p>
      );
    }
    return this.props.children;
  }
}
