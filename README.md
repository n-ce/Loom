# Loom

Loom is a high-performance, fluid music player interface prototype built with **SolidJS** and **Vite**. It features a custom-engineered navigation system and a smooth, responsive layout optimized for both mobile and desktop environments.

## Technical Highlights

- **Custom Scroll Animation Engine**: A 60fps manual animation loop using `requestAnimationFrame` with **EaseInOutQuad** easing. This provides perfect cross-browser consistency and fixes native smooth-scrolling limitations in browsers like Firefox.
- **Promise-Based Coordination**: Uses an asynchronous navigation flow (`Promise.all()`) to perfectly synchronize multi-container transitions between the vertical viewport and horizontal surface layers.
- **Metadata-Driven Architecture**: Screen behaviors, layouts, and rendering logic are defined declaratively in a central configuration, making the engine lightweight and easily extensible.
- **Adaptive Responsive Design**:
  - **Portrait**: A mobile-optimized vertical stack with a horizontal "Surface Layer" for primary navigation.
  - **Landscape**: A modern, floating UI with a centered navigation bar and content-adaptive width.
- **Zero-Latency UI**: Powered by SolidJS's fine-grained reactivity and memoization for the fastest possible UI updates.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (Latest LTS)
- NPM or PNPM

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

### Building for Production

```bash
npm run build
```
The optimized output is generated in the `docs/` folder, ready for deployment (e.g., GitHub Pages).

### Preview Production Build

```bash
npm run serve
```

## Available Screens

- **Search**: Discovery and real-time results.
- **Library**: User collections and playlists.
- **Collection View**: Detailed asset and track listings.
- **Player**: Full-screen "Now Playing" interface.
- **Queue**: Interactive "Up Next" management.

## License

MIT
