# Visual Data Grabber

No-code visual web scraper Chrome extension with point-and-click selection, auto heuristics, presets, and CSV export.

## Features

- **Visual Point-and-Click Selector**: Hover highlighting and robust CSS selector generation for precise element picking.
- **Automatic Pattern Detection**: Intelligently identifies repeating structures (lists, grids, tables) based on your selections.
- **Heuristic Auto-Detection**: Automatically suggests column names (Price, Rating, Image, etc.) based on content analysis.
- **Template & Preset System**: Built-in presets for popular sites like Amazon, Google Maps, and LinkedIn to get you started instantly.
- **Instant Data Preview**: Live table view of extracted data within the extension popup.
- **CSV Export**: Clean and download your scraped data formatted for Excel or Google Sheets.
- **Production-Ready UI**: A modern, responsive interface built with React and Tailwind CSS.

## Tech Stack

- **Framework**: React 18
- **Styling**: Tailwind CSS v4 + Lucide Icons
- **Build Tools**: Vite + CRXJS (Manifest V3)
- **Language**: TypeScript
- **Utilities**: PapaParse (CSV Logic)

## Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Build the extension:
    ```bash
    npm run build
    ```
4.  Load into Chrome:
    - Open Chrome and navigate to `chrome://extensions/`.
    - Enable **Developer mode** (top right toggle).
    - Click **Load unpacked** and select the `dist` folder in the project directory.

## Usage Guide

1.  **Open a Website**: Navigate to any page you want to scrape data from.
2.  **Activate Selector**: Open the extension popup and click the **"Start Selecting"** button.
3.  **Pick Elements**: Click on elements you want to capture. The extension will highlight similar elements automatically.
4.  **Edit Columns**: Rename suggested column names directly in the popup for better organization.
5.  **Use Presets**: If you are on a supported site (like Amazon), go to the **Presets** tab and apply a template to auto-apply selectors.
6.  **Preview Data**: Switch to the **Data Preview** tab to verify the extracted rows.
7.  **Download**: Click **"Extract & Download CSV"** to save your structured data.

## Legal Note

Users must respect the Terms of Service (ToS) of any website they scrape. Ensure you check `robots.txt` and comply with local data privacy laws (like GDPR or CCPA). Visual Data Grabber is designed for ethical data collection; avoid scraping sensitive personal information.

---
*Ready for submission to the Chrome Web Store.*
