import { Component, h, type ComponentChildren, type ComponentType, type FunctionComponent } from 'preact';

/**
 * Wraps a component so it's drawn again only when one of its props changes. The interface refreshes three times
 * a second, and a picture with thousands of shapes in it doesn't need to. Pass plain values, not new objects.
 *
 * For a picture of something that grows in place, such as a list of prices, name the one prop to go by.
 */
export function still<P extends object>(draw: FunctionComponent<P>, by?: keyof P): ComponentType<P> {
  return class Still extends Component<P> {
    override shouldComponentUpdate(next: P): boolean {
      const now = this.props as P;
      if (by) return now[by] !== next[by];
      return (Object.keys({ ...now, ...next }) as (keyof P)[]).some((k) => now[k] !== next[k]);
    }

    override render(): ComponentChildren {
      return h(draw, this.props);
    }
  };
}

interface PausedProps {
  when: boolean;
  /** It's seen to each time this changes, all the same. */
  but?: number;
  children?: ComponentChildren;
}

/** Leaves whatever is inside it alone for as long as `when` holds. */
export class Paused extends Component<PausedProps> {
  override shouldComponentUpdate(next: PausedProps): boolean {
    return !(this.props.when && next.when) || this.props.but !== next.but;
  }

  override render(): ComponentChildren {
    return this.props.children;
  }
}
