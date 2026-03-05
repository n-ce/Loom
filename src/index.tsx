/* @refresh reload */
import { createSignal, For, type Component, Show, createMemo } from 'solid-js';
import { render } from 'solid-js/web';
import './index.css';

if (import.meta.env.DEV) {
  import('eruda').then((eruda) => eruda.default.init());
}

type ScreenId = 'search' | 'library' | 'list' | 'player' | 'queue';
const TRANSITION_MS = 300;

const SCREEN_DATA: Record<ScreenId, { title: string; label: string; base?: boolean; surface?: boolean }> = {
  search: { title: 'Search', label: 'Find Music', base: true, surface: true },
  library: { title: 'Library', label: 'Your Collections', base: true, surface: true },
  list: { title: 'Collection', label: 'Detail View', surface: true },
  player: { title: 'Now Playing', label: 'Loom Player' },
  queue: { title: 'Up Next', label: 'Your Queue' }
};

const ScreenContent: Record<ScreenId, Component<{ onNav: (id: ScreenId) => void, base: string }>> = {
  search: (p) => <><div class="ui-item" onClick={() => p.onNav('list')}>Found Album<span>Loom • 2026</span></div><div class="ui-item" onClick={() => p.onNav('list')}>Spatial Broadcast<span>Active</span></div></>,
  library: (p) => <><div class="ui-item" onClick={() => p.onNav('list')}>My Playlist<span>24 Tracks</span></div><div class="ui-item" onClick={() => p.onNav('list')}>Recently Played<span>Sessions</span></div></>,
  list: (p) => <><div class="ui-item" onClick={() => p.onNav('player')}>Track 01<span>Loom • 3:45</span></div><div class="ui-item" onClick={() => p.onNav('player')}>Track 02<span>Loom • 4:20</span></div></>,
  player: () => <div class="ui-item">Spatial Engine<span>Loom • Playing</span></div>,
  queue: () => <div class="ui-item">Next Up<span>Future Echoes • 5:10</span></div>
};

const Screen: Component<{ id: ScreenId; base: 'search' | 'library'; onBack: () => void; onNav: (id: ScreenId) => void; }> = (p) => (
  <section class={`screen ${p.id}`} id={`screen-${p.id}`}>
    {!SCREEN_DATA[p.id].base && p.id !== 'queue' && <button class="close-btn" onClick={p.onBack}>X</button>}
    <div class="content">
      <span class="label ui-label">{SCREEN_DATA[p.id].label}</span>
      <h1>{p.id === 'list' ? (p.base === 'search' ? 'Search Results' : 'Library Items') : SCREEN_DATA[p.id].title}</h1>
      <div class="list">{ScreenContent[p.id]({ onNav: p.onNav, base: p.base })}</div>
    </div>
  </section>
);

const smoothScroll = (container: HTMLElement, target: number, horizontal = false): Promise<void> => new Promise((resolve) => {
  const start = horizontal ? container.scrollLeft : container.scrollTop;
  const change = target - start;
  if (Math.abs(change) < 1) return resolve();
  let startTime: number | null = null;
  const animate = (t: number) => {
    if (!startTime) startTime = t;
    const progress = Math.min((t - startTime) / TRANSITION_MS, 1);
    const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
    if (horizontal) container.scrollLeft = start + change * ease;
    else container.scrollTop = start + change * ease;
    if (progress < 1) requestAnimationFrame(animate);
    else { resolve(); }
  };
  requestAnimationFrame(animate);
});

const App: Component = () => {
  const [base, setBase] = createSignal<'search' | 'library'>('search');
  const [extras, setExtras] = createSignal<Set<ScreenId>>(new Set());
  const [view, setView] = createSignal<ScreenId>('search');
  const [history, setHistory] = createSignal<ScreenId[]>(['search']);
  let vRef!: HTMLDivElement, sRef: HTMLDivElement | undefined;

  const visible = createMemo(() => [base(), ...['list', 'player', 'queue'].filter(id => extras().has(id as ScreenId))] as ScreenId[]);

  const navigate = async (id: ScreenId, closing = false) => {
    if (id === 'queue' && view() === 'queue' && !closing) return navigate('queue', true);
    if (vRef) vRef.style.scrollSnapType = 'none';
    if (sRef) sRef.style.scrollSnapType = 'none';

    if (closing) {
      const h = history().filter(x => x !== id);
      const target = h[h.length - 1] || base();
      setView(target); setHistory(h.length ? h : [base()]);
      await performScroll(target);
      setTimeout(() => { const n = new Set(extras()); n.delete(id); setExtras(n); }, TRANSITION_MS);
    } else {
      setView(id);
      if (SCREEN_DATA[id].base) {
        setBase(id as 'search' | 'library');
        setHistory([...history().filter(h => !SCREEN_DATA[h].base), id]);
      } else {
        setHistory([...history().filter(h => h !== id), id]);
        const n = new Set(extras()); n.add(id); setExtras(n);
      }
      performScroll(id);
    }
  };

  const performScroll = async (id: ScreenId) => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const el = document.getElementById(`screen-${id}`);
    if (!el || !vRef) return;
    const isPortrait = window.innerHeight > window.innerWidth;
    const anims = [];
    if (isPortrait) {
      if (SCREEN_DATA[id].surface) {
        anims.push(smoothScroll(vRef, 0));
        if (sRef) anims.push(smoothScroll(sRef, el.offsetLeft, true));
      } else anims.push(smoothScroll(vRef, el.offsetTop));
    } else anims.push(smoothScroll(vRef, el.offsetLeft, true));
    await Promise.all(anims);
    vRef.style.scrollSnapType = '';
    if (sRef) sRef.style.scrollSnapType = '';
  };

  return (
    <>
      <div class="loom-viewport" ref={vRef} style={{ '--count': visible().length }}>
        <div class="surface-layer" ref={sRef}>
          <For each={visible().filter(id => SCREEN_DATA[id].surface)}>
            {(id) => <Screen id={id} base={base()} onBack={() => navigate(id, true)} onNav={navigate} />}
          </For>
        </div>
        <For each={visible().filter(id => !SCREEN_DATA[id].surface)}>
          {(id) => <Screen id={id} base={base()} onBack={() => navigate(id, true)} onNav={navigate} />}
        </For>
      </div>
      <LoomBar onNav={navigate} view={view()} base={base()} isPlayerOpen={extras().has('player')} />
    </>
  );
};

const LoomBar: Component<{ onNav: (id: ScreenId) => void; view: ScreenId; base: string; isPlayerOpen: boolean }> = (p) => (
  <nav class="loom-bar">
    <Show when={!p.isPlayerOpen}><div class="player-trigger" onClick={() => p.onNav('player')}><div class="art"></div><div class="info"><span>Spatial Engine</span><span>Loom</span></div><button>PLAY</button></div></Show>
    <div class="navbar">
      <For each={['search', 'library', 'queue'] as const}>
        {(id) => <button class="nav-btn" classList={{ active: (id === 'queue' ? p.view === 'queue' : p.base === id && p.view !== 'queue') }} onClick={() => p.onNav(id)}><span>{id.toUpperCase()}</span></button>}
      </For>
    </div>
  </nav>
);

render(() => <App />, document.getElementById('root')!);
