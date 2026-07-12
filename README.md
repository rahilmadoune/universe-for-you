# A Universe For You

A beautiful, cinematic, and interactive digital memory book generator and birthday celebration website. Experience a starlight canvas, custom Web Audio synthesis sound effects, animated typewriter narrative prologue, a milestone timeline, responsive polaroid scrapbooks with gyroscope-driven parallax tilts, letters in bottles, a candle-blowing simulation, and a voice-note player with a dynamic canvas waveform visualizer.

> [!TIP]
> **This is a template.** All of the photos and audio in `/assets` are generic placeholders — they, along with the name, letters, and timeline, are meant to be swapped out for your own. See [Customizing the Website](#customizing-the-website-personalization) below for exactly which files and values to change.

## Tech Stack
* **Canvas API**: Handles the starry backdrop physics, sparkles, bursts, and audio waveform animations.
* **Web Audio API**: Synthesizes the ambient vinyl crackle, warm triangle hum, chime triggers, and handles analysis of music files.
* **Vanilla CSS**: Designed with modern glassmorphism, responsive grids, dark/neon ambient aesthetics, and transitions.
* **Vanilla JavaScript (ES5/ES6 compatible)**: Manages timeline generation, animations, scroll-triggered events, and easter eggs.
* No frameworks, build steps, or dependencies required!

---

## Getting Started

### Local Running (`file://` protocol)
To view the site locally, simply double-click the `index.html` file or drag it into any web browser.

> [!NOTE]  
> **Autoplay & Audio Policies**: Modern browsers (especially Google Chrome) have strict autoplay policies that block audio playback and Web Audio context creation unless initiated by a user interaction, or when run directly from local files (`file://` protocol). 
> 
> Because of this, the project features a **Cosmic Audio Engine** that:
> 1. Restricts initialization until the user taps **"Tap to Enter Universe"**.
> 2. Detects local browser loading restrictions and automatically falls back to **Starry Synthesis Mode** if the browser blocks loading of local `.mp3` or `.m4a` files. The starlight visuals will still pulse to a simulated wave, and all sound effects (chimes, blowing out candles) will be dynamically synthesized in real-time. This is an intentional safety feature so the project never breaks.
> 
> To experience the site with real background music locally without browser blocks, host it via a local development server (e.g., using VS Code Live Server, or running `npx serve` in your terminal).

---

## Customizing the Website (Personalization)

You can easily adapt this website for anyone's birthday or anniversary! All personal details, letters, timeline events, and photos are isolated in a single configuration file.

Open [js/config.js](js/config.js) in your editor and customize the `CONFIG` object:

```javascript
const CONFIG = {
  sisterName: "Koro",          // The name displayed in headers, toasts, and letters
  sisterNickname: "Koto",           // Nickname used in the typewriter intro
  birthDate: "June 9th",        // The celebration date
  
  musicUrl: "assets/bg-music.mp3",   // Path to the background music file
  voiceNoteUrl: "assets/voice-note.mp3", // Path to a voice recording file
  
  // Letters inside the envelopes
  letters: [
    {
      id: "letter-1",
      title: "Title of Letter",
      excerpt: "Short sneak peek text...",
      content: "The full letter body..."
    },
    ...
  ],
  
  // Milestones on the scrolling timeline
  memories: [
    {
      title: "The Spark of Us",
      date: "2020",
      desc: "Timeline card description..."
    },
    ...
  ],
  
  // Her polaroid gallery photos (4 items)
  galleryHer: [
    {
      caption: "Photo caption text",
      src: "assets/photo-1.png",
      date: "Photo subtitle or date"
    },
    ...
  ],
  
  // Our polaroid gallery photos (4 items)
  galleryUs: [
    {
      caption: "Photo caption text",
      src: "assets/photo-5.png",
      date: "Photo subtitle or date"
    },
    ...
  ],
  
  endingQuote: "Your custom climax quote displayed at the very end."
};
```

### Swapping Photos and Audio
Every photo and audio file shipped in `/assets/` is a placeholder — replace them with your own:

**Photos**
1. Drop your own images (PNG or JPG) into the `/assets/` folder — any filename works.
2. In `js/config.js`, update the `src` field for each entry in `galleryHer` and `galleryUs` to point at your new filenames (e.g. `src: "assets/my-photo.jpg"`).
3. You can also add or remove entries from those arrays entirely — the gallery grid generates itself from whatever's in the list, it isn't hardcoded to 4 photos per section.
4. The vinyl cover image on the voice-note section is set separately in `index.html` — search for `assets/comfort-cover.png` and swap the path.

**Audio**
1. Drop your own background music and voice-note files (MP3, WAV, or M4A) into `/assets/`.
2. In `js/config.js`, update `musicUrl` and `voiceNoteUrl` to point at your new filenames.
3. If you don't want a voice note at all, set `voiceNoteUrl: ""` and that section will gracefully skip it.
4. No files? Leave the placeholders in — the site is designed to fall back to a synthesized ambient soundtrack automatically if music files are missing or blocked by the browser (see the note above).

---

## Keyboard Accessibility & Reduced Motion

* **Keyboard Navigation**: Use `Tab` to navigate through interactive elements (Entry Orb, music controller, timeline indicators, polaroid cards, letters, cake candles, and voice notes). Use `Enter` or `Space` to activate them, and use the `Escape` key to close open image zoom viewers or letter panels.
* **Prefers Reduced Motion**: The site automatically detects operating system settings for reduced motion (`prefers-reduced-motion`). If active:
  * The scrolling starfield particles are completely disabled.
  * Clicking ripples and birthday sparkles are skipped.
  * Transitions and blur animations are resolved immediately to prevent dizziness.

---


## License

This project is licensed under the terms of the [MIT License](LICENSE).
