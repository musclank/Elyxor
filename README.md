# ELYXOR

**Enter the Unknown.**

A browser-based sci-fi mech experience set on a futuristic orbital platform above a vast space panorama. The first prototype focuses on a third-person robot, mobile MOBA-style movement controls, and a cinematic space environment.

## Run locally

This is a static site using Three.js from a CDN. Serve the repository root with any static web server (for example, `python -m http.server 8080`) and open `http://localhost:8080`.

## Controls

- Desktop: WASD / arrow keys to move; drag the right side of the scene to orbit the camera; Space to dash.
- Mobile: left virtual joystick to move; swipe the right side to rotate the camera; action buttons for dash, skill, attack, and interact.

## Deploy

Deploy the repository root as a static site on Cloudflare Pages. No build command is required; output directory is `.` (repository root).

## Tech

- Three.js (WebGL)
- Vanilla JavaScript and CSS
- Responsive touch controls

The mech is assembled from procedural geometry for this playable prototype; it is not a licensed or externally sourced 3D character model.
