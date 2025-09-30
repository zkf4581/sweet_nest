# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SweetNest (甜品店) is a static single-page website for a dessert shop. Built with vanilla HTML, CSS, and JavaScript—no build system, no frameworks.

## Running the Site

The site is served via VS Code Live Server (logs indicate port 5500). Open `index.html` with:
- VS Code Live Server extension
- Any static file server (e.g., `python -m http.server 8000`)
- Directly in browser (limited localStorage functionality on `file://`)

## Architecture

### File Structure
- `index.html` - Main page with all sections (hero, seasonal, menu, story, voices, visit)
- `script.js` - All JavaScript functionality
- `styles.css` - All styling (暖色系 warm color palette)
- `index.v1.html` - Legacy/backup version

### Key Features

**Wishlist System** (`script.js:54-259`)
- Stored in `localStorage` under key `'sweetnest:wishlist'`
- Each item: `{ name, price, img }`
- Functions: `addWish()`, `removeWish()`, `clearWishlist()`, `renderWishlist()`
- Modal panel opens with wishlist items
- Count badge pulses on add/remove

**Scroll Animations** (`script.js:29-43`)
- IntersectionObserver reveals `.reveal` elements on scroll
- Threshold: 22%, rootMargin: `-60px` bottom
- Fallback: immediately show all if IntersectionObserver unavailable

**Navigation** (`script.js:6-27`)
- Smooth scroll to anchor links
- Hero scroll indicator targets `#seasonal`

**Toast Notifications** (`script.js:45-52`)
- 2-second auto-dismiss
- Shows feedback for wishlist actions

**Email Subscription** (`script.js:262-274`)
- Mock form submission (no backend)
- Shows toast confirmation

## Code Conventions

- **Chinese comments and UI text** throughout
- **Pure vanilla JS** - no jQuery, React, Vue
- **No external dependencies** except Google Fonts
- **BEM-like class naming** (e.g., `.wishlist-item-thumb`)
- **Accessibility attributes** - ARIA labels, roles, live regions
- **Images from Unsplash** - placeholder URLs in HTML

## Common Modifications

**Adding menu items**: Update `index.html:114-220` with new `.card` article, add `data-item`, `data-price`, `data-img` attributes to button

**Changing colors/theme**: Edit `styles.css` - warmth palette uses oranges, creams, browns

**Adjusting animations**: Modify IntersectionObserver options in `script.js:32-39` or CSS transitions

## Notes

- No build, lint, or test commands (static site)
- Not a git repository
- LocalStorage persists wishlist across sessions
- Site is fully functional offline once loaded