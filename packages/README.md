# Catalyst SDK Packages

This directory contains the publishable SDK packages for Catalyst:

## 📦 Packages

### NPM Package (`npm/`)
TypeScript/JavaScript SDK for Node.js and browser environments.

```bash
npm install catalyst-sdk
```

### Python Package (`python/`)
Python SDK with async support.

```bash
pip install catalyst-sdk
```

---

## Publishing

### NPM (npmjs.com)

```bash
cd packages/npm

# Install dependencies
npm install

# Build the package
npm run build

# Login to npm (first time only)
npm login

# Publish!
npm publish
```

### PyPI (pypi.org)

```bash
cd packages/python

# Install build tools
pip install build twine

# Build the package
python -m build

# Upload to PyPI (you'll need your API token)
twine upload dist/*
```

---

## Features

Both packages provide:

- 🎯 **AI-Powered Search Strategy** - Automatically picks the best platform for your query
- 🔍 **Google Dork Generation** - Sophisticated search queries via Gemini AI
- 👤 **Profile Extraction** - Parse search results into structured profiles
- ✉️ **Email Discovery** - Find emails via Hunter.io
- 💬 **Hyper-Personalized Messages** - Generate outreach that doesn't sound like AI
- 🐦 **Twitter Utilities** - DM deep links, username extraction

## Supported Platforms

- LinkedIn
- Twitter/X
- GitHub  
- Instagram
- Dribbble
- Behance
- Medium
- Product Hunt
- Peerlist
- Threads
- Bluesky

## Required API Keys

| Service | Required | Get Key |
|---------|----------|---------|
| Google Gemini | ✅ Yes | [ai.google.dev](https://ai.google.dev/) |
| SerpAPI | Optional | [serpapi.com](https://serpapi.com/) |
| Hunter.io | Optional | [hunter.io](https://hunter.io/) |
