import { elements } from './data/elements';
import { useAppStore } from './store';

const HAS_ADDRESSES = import.meta.env.BASE_URL === '/';
const HOME_TITLE = 'Periodic Visualizer - Interactive 3D periodic table'; 

function readSymbol(): string | null {
  const name = window.location.pathname.replaceAll('/', '').toLowerCase();
  return elements.find((element) => element.name.toLowerCase() === name)?.symbol ?? null;
}

function showTitle(symbol: string | null) {
  const element = elements.find((other) => other.symbol === symbol);
  document.title = element ? `${element.name} (${element.symbol}) facts and 3D model` : HOME_TITLE;
}

export function startRouter() {
  if (!HAS_ADDRESSES) {
    return;
  }
  const { select } = useAppStore.getState();
  const first = readSymbol();
  if (first) {
    select(first);
    showTitle(first);
  }

  useAppStore.subscribe((state, before) => {
    if (state.selected === before.selected) {
      return;
    }
    const element = elements.find((other) => other.symbol === state.selected);
    showTitle(state.selected);
    if (readSymbol() !== state.selected) {
      window.history.pushState(null, '', element ? `/${element.name.toLowerCase()}/` : '/');
    }
  });

  window.addEventListener('popstate', () => select(readSymbol()));
}
