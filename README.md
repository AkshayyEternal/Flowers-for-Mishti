# Flowers for Mishti ♡

A standalone 3D New Year 2027 bouquet, built with Three.js. All flower shapes, lavender florets, ribbon, butterflies, wrapping and drifting petals are generated in the browser — no external image or model files. Three.js is included locally under its MIT license, so the page makes no CDN requests.

## Publish on GitHub Pages
1. Extract the ZIP.
2. Open your Dear-Mishtii GitHub repository. Create a folder named `flowers` (or use a new repository).
3. Upload the **contents** of this project folder, preserving the `vendor/` directory.
4. In a new repository, enable Settings → Pages → Deploy from a branch → main / (root). For your existing published repository, no additional Pages setup is usually needed.
5. Visit `https://akshayyeternal.github.io/Dear-Mishtii/flowers/` after GitHub Pages finishes building. A new repository will have its own repository name in the URL.

## Preview on a computer
From inside the extracted folder, run:
```bash
python -m http.server 8000
```
Open http://localhost:8000. Do not double-click index.html; browser module security often prevents local-file imports.

## Interaction
- Tap Make them bloom to reveal the flowers. Tap Bloom again to replay the reveal.
- Drag left/right to rotate the bouquet, and up/down to tilt.
- Pinch to zoom on touchscreens; use Ctrl + scroll on desktop.
- Use the arrow buttons to rotate, the home button to reset, and pause/play to control the drifting motion.
- Users with reduced-motion preferences start with motion paused.
- The handwritten card is editable in index.html. Change the signature, date or letter link there.

## Requirements
Modern browsers with WebGL and JavaScript. If WebGL cannot start, the page still shows the gift message and a retry button. No background music is included; this gift is intentionally quiet.

## Assets
Three.js r160.1 (see vendor/LICENSE). All floral geometry and page design are original procedural artwork. This is a stylized 3D rendering, not a photographic scan of real flowers.
