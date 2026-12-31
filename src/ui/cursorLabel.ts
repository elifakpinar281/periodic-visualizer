type Listener = (label: string) => void;

let listener: Listener | null = null;

export function setCursorLabel(label: string) {
  listener?.(label);
}

export function onCursorLabel(newListener: Listener | null) {
  listener = newListener;
}
