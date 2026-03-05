/* @refresh reload */
import { createSignal, For, type Component, Show } from 'solid-js';
import { render } from 'solid-js/web';

import './index.css';

if (import.meta.env.DEV) {
  import('eruda').then((eruda) => eruda.default.init());
}

type ScreenId = 'search' | 'library' | 'list' | 'player' | 'queue';

const SCREEN_DATA = {
  search: { title: 'Search', label: 'Find Music', base: true },
  library: { title: 'Library', label: 'Your Collections', base: true },
  list: { title: 'Collection', label: 'Detail View' },
  player: { title: 'Now Playing', label: 'Loom Player' },
  queue: { title: 'Up Next', label: 'Your Queue' }
} as const;

const Screen: Component<{ 
  id: ScreenId; 
  base: 'search' | 'library'; 
  onBack: () => void; 
  onNav: (id: ScreenId) => void;
}> = (props) => {
  const isBase = () => 'base' in SCREEN_DATA[props.id];
  const title = () => props.id === 'list' 
    ? (props.base === 'search' ? 'Search Results' : 'Library Items') 
    : SCREEN_DATA[props.id].title;

  return (
    <section class={`screen ${props.id}`} id={`screen-${props.id}`} data-screen={props.id}>
      {!isBase() && props.id !== 'queue' && <button class="close-btn" onClick={props.onBack}>X</button>}
      <div class="content">
        <span class="label ui-label">{SCREEN_DATA[props.id].label}</span>
        <h1>{title()}</h1>
        
        <div class="list">
          <Show when={props.id === 'search'}>
            <div class="ui-item" onClick={() => props.onNav('list')}>
              Found Album
              <span>Loom • 2026</span>
            </div>
            <div class="ui-item" onClick={() => props.onNav('list')}>
              Spatial Broadcast
              <span>Live Engine • Active</span>
            </div>
          </Show>
          <Show when={props.id === 'library'}>
            <div class="ui-item" onClick={() => props.onNav('list')}>
              My Playlist
              <span>24 Tracks • Updated Today</span>
            </div>
            <div class="ui-item" onClick={() => props.onNav('list')}>
              Recently Played
              <span>Ambient Sessions</span>
            </div>
          </Show>
          <Show when={props.id === 'list'}>
            <div class="ui-item" onClick={() => props.onNav('player')}>
              Track 01
              <span>Loom • 3:45</span>
            </div>
            <div class="ui-item" onClick={() => props.onNav('player')}>
              Track 02
              <span>Loom • 4:20</span>
            </div>
          </Show>
          <Show when={props.id === 'queue'}>
            <div class="ui-item">
              Next Up
              <span>Future Echoes • 5:10</span>
            </div>
          </Show>
        </div>
      </div>
    </section>
  );
};

const LoomBar: Component<{ 
  onNav: (id: ScreenId) => void; 
  view: ScreenId; 
  base: string; 
  isPlayerOpen: boolean 
}> = (props) => (
  <nav class="loom-bar">
    <Show when={!props.isPlayerOpen}>
      <div class="player-trigger" onClick={() => props.onNav('player')}>
        <div class="art"></div>
        <div class="info">
          <span>Spatial Engine</span>
          <span>Loom</span>
        </div>
        <button>PLAY</button>
      </div>
    </Show>
    <div class="navbar">
      <For each={['search', 'library', 'queue'] as const}>
        {(id) => (
          <button 
            class="nav-btn"
            classList={{ active: (id === 'queue' ? props.view === 'queue' : props.base === id && props.view !== 'queue') }}
            onClick={() => props.onNav(id)}
          >
            <span>{id.toUpperCase()}</span>
          </button>
        )}
      </For>
    </div>
  </nav>
);

const App: Component = () => {
  const [base, setBase] = createSignal<'search' | 'library'>('search');
  const [extras, setExtras] = createSignal<Set<ScreenId>>(new Set());
  const [history, setHistory] = createSignal<ScreenId[]>(['search']);
  const [view, setView] = createSignal<ScreenId>('search');
  let vRef: HTMLDivElement | undefined;

  const scroll = (id: ScreenId) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(`screen-${id}`);
      const viewport = document.querySelector('.loom-viewport');
      if (!el || !viewport) return;
      const isSurface = ['search', 'library', 'list'].includes(id);
      const isPortrait = window.innerHeight > window.innerWidth;
      if (isPortrait) {
        if (isSurface) {
          viewport.scrollTo({ top: 0, behavior: 'smooth' });
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
        }
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      }
    });
  };

  const nav = (id: ScreenId) => {
    if (id === 'queue' && view() === 'queue') return deactivate('queue');
    setView(id);
    if ('base' in SCREEN_DATA[id]) {
      setBase(id as 'search' | 'library');
      setHistory([...history().filter(h => !('base' in SCREEN_DATA[h])), id]);
      return scroll(id);
    }
    setHistory([...history().filter(h => h !== id), id]);
    const next = new Set(extras()); next.add(id); setExtras(next);
    setTimeout(() => scroll(id), 16);
  };

  const deactivate = (id: ScreenId) => {
    const h = history().filter(x => x !== id);
    const target = h[h.length - 1] || base();
    setView(target);
    setHistory(h.length ? h : [base()]);
    scroll(target);
    setTimeout(() => { 
      const next = new Set(extras()); 
      next.delete(id); 
      setExtras(next); 
    }, 300); 
  };

  const visible = () => [base(), ...(extras().has('list') ? ['list'] : []), ...(extras().has('player') ? ['player'] : []), ...(extras().has('queue') ? ['queue'] : [])] as ScreenId[];

  return (
    <>
      <div 
        class="loom-viewport" 
        ref={vRef}
        style={{ '--count': visible().length }}
      >
        <div class="surface-layer">
          <For each={visible().filter(id => id === base() || id === 'list')}>
            {(id) => <Screen id={id} base={base()} onBack={() => deactivate(id)} onNav={nav} />}
          </For>
        </div>
        <For each={visible().filter(id => id === 'player' || id === 'queue')}>
          {(id) => <Screen id={id} base={base()} onBack={() => deactivate(id)} onNav={nav} />}
        </For>
      </div>
      <LoomBar onNav={nav} view={view()} base={base()} isPlayerOpen={extras().has('player')} />
    </>
  );
};

const root = document.getElementById('root');
if (import.meta.env.DEV && !(root instanceof HTMLElement)) {
  throw new Error('Root element not found.');
}
render(() => <App />, root!);
