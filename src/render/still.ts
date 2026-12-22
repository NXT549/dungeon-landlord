import { Component, h, type ComponentChildren, type ComponentType, type FunctionComponent } from 'preact';

/**
 * Wraps a component so it's drawn again only when one of its props changes. The interface refreshes ten times
 * a second, and a picture with thousands of shapes in it doesn't need to. Pass plain values, not new objects.
 */
export function still<P extends object>(draw: FunctionComponent<P>): ComponentType<P> {
  return class Still extends Component<P> {
    override shouldComponentUpdate(next: P): boolean {
      const now = this.props as Record<string, unknown>;
      const then = next as Record<string, unknown>;
      return Object.keys({ ...now, ...then }).some((k) => now[k] !== then[k]);
    }

    override render(): ComponentChildren {
      return h(draw, this.props);
    }
  };
}

/** Leaves whatever is inside it alone for as long as `when` holds. */
export class Paused extends Component<{ when: boolean; children?: ComponentChildren }> {
  override shouldComponentUpdate(next: { when: boolean }): boolean {
    return !(this.props.when && next.when);
  }

  override render(): ComponentChildren {
    return this.props.children;
  }
}
