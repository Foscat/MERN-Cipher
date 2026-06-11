# MERN Cipher App

A futuristic full-stack cipher application built with the MERN stack. Enigma pairs a polished React cipher-wheel interface with an Express API that owns the cipher transform logic, alphabet sets, validation, rate limiting, and production hardening.

> **Important security note:** Enigma is a custom cipher/demo application. Moving the cipher logic to the server hides implementation details from the browser, but it does **not** make the algorithm cryptographically secure. Do not use this project to protect sensitive, regulated, or mission-critical data.

## Table of Contents

- [Enigma App](#enigma-app)
  - [Table of Contents](#table-of-contents)
  - [Overview](#overview)
  - [Features](#features)
    - [Client](#client)
    - [API](#api)
  - [Tech Stack](#tech-stack)
  - [Architecture](#architecture)
  - [Production and Security Notes](#production-and-security-notes)
    - [Cryptography Disclaimer](#cryptography-disclaimer)

## Overview

Enigma was rebuilt from a static browser-based cipher into a MERN application with a stricter separation of concerns:

```txt
React client  -> UI, interaction, animation, clipboard, sound effects
Express API   -> cipher transforms, validation, tags, alphabets, rate limits
MongoDB       -> database readiness and future persistence layer
```

The client is intentionally designed as a presentation layer. It does not contain the production cipher alphabets or transform algorithm. Encryption and decryption requests are sent to the backend through `/api/cipher/transform`.

## Features

### Client

- Futuristic dark UI inspired by a cipher console/HUD interface.
- Animated cipher-wheel visualization with encrypt/decrypt direction changes.
- Input and output message panels with character counts.
- Auto mode behavior that switches between encrypt and decrypt based on Enigma tags.
- Clipboard paste/copy controls.
- Short cipher activation sound effect with a persistent `SFX ON/OFF` preference.
- Responsive layout for desktop and mobile screens.
- Vite production build.

### API

- Server-owned cipher alphabets and transform logic.
- `encrypt`, `decrypt`, and `auto` transform modes.
- Enigma tag parsing for decrypt workflows.
- Request validation for text length, shift range, mode, and alphabet ID.
- Health check endpoint with database connection status.
- Helmet security headers.
- CORS allowlist support.
- API and cipher-specific rate limiting.
- Request logging that avoids plaintext and ciphertext contents.
- Production static serving for the built React app.

## Tech Stack

| Layer      | Technology                                         |
| ---------- | -------------------------------------------------- |
| Frontend   | React 18, Vite, RSuite                             |
| Styling    | CSS, `ui-style-kit-css`, `interactive-surface-css` |
| Backend    | Node.js, Express                                   |
| Database   | MongoDB, Mongoose                                  |
| Security   | Helmet, CORS, Express Rate Limit                   |
| Testing    | Vitest, React Testing Library, Supertest           |
| Deployment | Render-ready Node web service                      |

## Architecture

```txt
enigma-mern-overhaul/
  app/                         # Express application source
    config/                    # Environment parsing and validation
    controllers/               # Route controllers
    features/cipher/           # Cipher service, tags, validators, alphabets
    middleware/                # Security, logging, errors, 404 handling
    models/                    # Mongoose models
    routes/                    # API route registration

  client/                      # React/Vite application
    public/                    # Static assets, favicon, audio files
    src/
      app/                     # App shell and providers
      features/cipher/         # Cipher UI, hooks, reducer, API client
      styles/                  # Enigma theme, layout, wheel styles

  scripts/                     # Health, security, and API check scripts
  server.js                    # Server entry point
  render.yaml                  # Render deployment blueprint
```

## Production and Security Notes

Enigma includes several production-minded safeguards:

- Cipher alphabets are kept server-side.
- Client bundle does not include the production transform algorithm.
- API responses expose safe metadata, not raw mapping tables.
- Request logger avoids plaintext and ciphertext contents.
- Helmet applies security headers.
- CORS is allowlist-based in production.
- API requests are rate-limited.
- Transform requests receive stricter rate limits.
- Request body sizes are capped.
- Production requires explicit `MONGODB_URI` and `CORS_ORIGIN` values.

### Cryptography Disclaimer

This project is useful as a portfolio-grade full-stack application, cipher experiment, and UI/API architecture example. It is not a replacement for standard cryptographic tools such as AES-GCM, libsodium, or the Web Crypto API.

Use established cryptographic primitives for real confidentiality requirements.
