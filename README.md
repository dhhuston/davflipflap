# davflipflap

`davflipflap` is a Vite + React split-flap display editor with a separate player view and a lightweight WebSocket sync server.

## What It Does

- Edits ASCII-style split-flap scenes in a grid-based board
- Supports multiple scenes, scene rotation, and scene duplication
- Includes text mode and pixel-art mode for block-character artwork
- Lets you customize theme colors, palettes, character sets, and flip intensity
- Opens a separate player screen at `/player`
- Syncs editor state to the player over WebSockets

## Requirements

- Node.js 18 or newer
- npm

## Install

```bash
npm install
```

## Run In Development

```bash
npm run dev
```

This starts:

- the Vite dev server for the React app
- the WebSocket server in [`server/ws-server.js`](/C:/dev/davflipflap/server/ws-server.js)

By default, the WebSocket server listens on `ws://localhost:8787`.

## Build

```bash
npm run build
```

## App Routes

- `/` opens the editor
- `/player` opens the display/player view

## How It Works

The editor stores app state locally in the browser and sends state updates to the WebSocket server. The player subscribes to those updates and renders the active or rotating scene set in near real time.

## Main Files

- [`src/routes/EditorPage.jsx`](/C:/dev/davflipflap/src/routes/EditorPage.jsx) contains the editing workflow
- [`src/routes/PlayerPage.jsx`](/C:/dev/davflipflap/src/routes/PlayerPage.jsx) renders the presentation view
- [`server/ws-server.js`](/C:/dev/davflipflap/server/ws-server.js) handles live state sync

## Notes

- The dev script expects the frontend and WebSocket server to run together
- The player is designed to be opened in a separate window from the editor
- The app is private by default in [`package.json`](/C:/dev/davflipflap/package.json)
