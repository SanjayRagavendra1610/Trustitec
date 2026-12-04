export interface LenisScrollState {
  scroll: number;
  limit: number;
  velocity: number;
  progress: number;
  direction: number;
}

export type LenisScrollListener = (state: LenisScrollState) => void;

const listeners = new Set<LenisScrollListener>();

let currentState: LenisScrollState = {
  scroll: 0,
  limit: 1,
  velocity: 0,
  progress: 0,
  direction: 0,
};

export function getLenisScrollState(): LenisScrollState {
  return currentState;
}

export function emitLenisScroll(next: LenisScrollState): void {
  currentState = next;
  listeners.forEach((fn) => fn(next));
}

export function subscribeLenisScroll(listener: LenisScrollListener): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}
