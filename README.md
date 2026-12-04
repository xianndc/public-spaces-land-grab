# Public Spaces & Land Grabs in Washington, D.C.
### Interactive Leaflet Web Map & Editorial Side Drawer

An interactive, editorial map cataloging public land parcels, waterfront developments, and vanity project proposals across Washington, D.C., based on investigative reporting from [Sticky Comics Substack](https://stickycomics.substack.com).

---

## 🚀 Features

- **Interactive Cartography:** Powered by [Leaflet.js](https://leafletjs.com/) centered on the monumental core of Washington, D.C.
- **Multiple Basemap Styles:**
  - **CartoDB Positron:** Crisp, minimal high-contrast light map ideal for civic cartography.
  - **CartoDB Dark Matter:** High-contrast dark mode.
  - **Esri World Imagery (Satellite):** High-resolution aerial imagery to inspect actual public lawns, trees, waterlines, and parcels.
  - **OpenStreetMap Standard:** Detailed community street and building outlines.
- **Visual Marker Hierarchy:**
  - 🔴 **Crimson + Newspaper Icon + Pulsating Glow:** Sites with published investigative articles on Sticky Comics Substack.
  - 🟡 **Amber + Star Icon:** Vanity monuments & rebranding proposals (e.g. Trump Kennedy Center, Triumphal Arch, Old Post Office).
  - 🔵 **Blue + Map Pin Icon:** Public parks and national monuments (Reflecting Pool, Tidal Basin, Constitution Gardens).
  - ⚫ **Slate + Lock Icon:** Restricted federal or military installations (Fort McNair, White House Helipad).
- **Slide-Out Editorial Drawer:**
  - Clicking any pin smoothly opens the drawer from the right.
  - Features dedicated **Substack Story Cards** with direct links to the relevant investigation.
  - Displays ownership details ("Who owns it", "Who wants it"), public accessibility, address, and contextual background.
  - Includes **"Copy Address"** and **"Open in Google Maps"** shortcuts.
  - Built-in **Guided Tour controls** (`← Previous` and `Next →` buttons) allowing users to flip through sites without leaving the drawer.
- **Instant Search & Filter Tags:**
  - Real-time search by place name, project name, address, description, or owner.
  - Filter pills:
    - `All Sites`
    - `📰 Has Sticky Comics Article`
    - `🏛️ Vanity & Rebranding`
    - `🌊 Waterfront & Parks`
    - `🚫 Restricted / Closed`
- **Zero-CORS Local Viewing:** Works out-of-the-box by double-clicking `index.html` without needing a local web server (thanks to bundled fallback `data/sites.js`), while also providing clean REST JSON in `data/sites.json`.

---

## 📁 Project Structure

```text
public-spaces-land-grab/
├── data/
│   ├── sites.json         # Clean structured JSON dataset
│   └── sites.js           # Zero-CORS browser fallback (window.SITES_DATA)
├── css/
│   └── styles.css         # Modern responsive styles, drawer animations, typography
├── js/
│   └── app.js             # Leaflet initialization, search, filters, drawer logic
├── index.html             # Main entry point web page
├── serve.ps1              # Zero-dependency PowerShell static web server
└── README.md              # Documentation & publishing guide
```

---

## 🏃 How to Run Locally

### Option 1: Direct File Open (Easiest)
Simply double-click `index.html` in your file explorer or open it in any web browser. The map will load immediately without server configuration.

### Option 2: PowerShell Local Server
Open PowerShell in this folder and run:
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
Then visit `http://localhost:8080` in your web browser.

### Option 3: Python (if installed)
```sh
python -m http.server 8080
```

### Option 4: Node.js (if installed)
```sh
npx serve .
```

---

## ✏️ How to Edit or Add Sites

Data is maintained in two synchronized files: `data/sites.json` and `data/sites.js`.

Each site record follows this schema:

```json
{
  "id": "east-potomac-park",
  "place": "East Potomac Park",
  "projectName": "Waterfront Land Grab & Luxury Expansion",
  "projectStart": "2025",
  "projectStatus": "Targeted for Private Development",
  "isTrumpProject": true,
  "publicAccessibility": "Public Park & Golf Course",
  "whoOwnsIt": "National Park Service",
  "whoWantsIt": "Trump Organization / Private Developers",
  "address": "Ohio Dr SW, Washington, DC 20024",
  "lat": 38.87417842461496,
  "lng": -77.02611813163561,
  "description": "Prime public waterfront parkland featuring the historic East Potomac Golf Links and recreational walking paths, targeted for commercial privatization and high-end redevelopment.",
  "links": [
    {
      "title": "Trump’s DC Waterfront Land Grab Will Destroy Public Spaces",
      "url": "https://stickycomics.substack.com/p/trumps-dc-waterfront-land-grab-will",
      "outlet": "Sticky Comics Substack"
    }
  ],
  "category": "Waterfront & Land Grabs"
}
```

### Field Guide:
- `id`: Unique kebab-case slug (used for deep linking, e.g. `index.html#east-potomac-park`).
- `place`: Name of the landmark or parcel from the Google Sheet.
- `projectName`: Name of the vanity or proposed project (if applicable).
- `lat` / `lng`: Decimal coordinates for positioning the marker on Leaflet.
- `isTrumpProject`: Boolean `true` or `false` (controls vanity filter and star badge).
- `links`: Array of articles, including title and URL. Markers with links automatically display the red investigative pin.

---

## 🌐 How to Publish to GitHub Pages

1. **Initialize Git & Commit:**
   ```sh
   git init
   git add .
   git commit -m "Initial commit of Public Spaces Land Grab map"
   ```

2. **Push to GitHub:**
   ```sh
   git branch -M main
   git remote add origin https://github.com/xianndc/public-spaces-land-grab.git
   git push -u origin main
   ```

3. **Enable GitHub Pages:**
   - Go to your repository settings on GitHub: **Settings** &rarr; **Pages**.
   - Under **Build and deployment**, select:
     - **Source:** `Deploy from a branch`
     - **Branch:** `main` / `/ (root)`
   - Click **Save**. Within 1–2 minutes, your map will be live at `https://xianndc.github.io/public-spaces-land-grab/`.

---

## ⌨️ Keyboard Shortcuts

- `Esc`: Close the side details drawer.
- `←` (Left Arrow): Navigate to the previous site in the current filter.
- `→` (Right Arrow): Navigate to the next site in the current filter.
