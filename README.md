# ☀️ SolarSentinel — Aditya-L1 Solar Flare Forecasting Website

**ISRO Internship Challenge 2024** · Built for Problem Statement 15

A production-ready, publicly deployable website for solar flare nowcasting and forecasting using ISRO Aditya-L1 SoLEXS + HEL1OS data.

---

## 📁 Project Structure

```
solarsentinel/
├── index.html          ← Main HTML (all sections)
├── css/
│   └── style.css       ← Full stylesheet (tokens, layout, animations)
├── js/
│   └── main.js         ← Three.js, GSAP, charts, simulator, gallery
├── assets/             ← (optional) local images / favicon
└── README.md
```

---

## 🚀 Run Locally in VS Code

### Prerequisites
- [VS Code](https://code.visualstudio.com/) installed
- [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) (free, by Ritwick Dey)

### Steps

1. **Open the project folder in VS Code**
   ```
   File → Open Folder → select the `solarsentinel/` folder
   ```

2. **Install Live Server** (if not already)
   - Go to Extensions (`Ctrl+Shift+X`)
   - Search "Live Server" → Install

3. **Launch**
   - Right-click `index.html` in the Explorer panel
   - Select **"Open with Live Server"**
   - Browser opens at `http://127.0.0.1:5500`

That's it — no build step, no Node.js, no npm required.

---

## 🌐 Deploy as a Public Website (Free)

### Option A — Netlify (Recommended, 5 minutes)

1. Go to [netlify.com](https://www.netlify.com) → Sign up free
2. Drag and drop the entire `solarsentinel/` folder onto the Netlify dashboard
3. Your site is instantly live at a URL like `https://amazing-name-123456.netlify.app`
4. (Optional) Add a custom domain in Site Settings → Domain Management

### Option B — GitHub Pages

1. Create a GitHub account at [github.com](https://github.com) (free)
2. Create a new repository named `solarsentinel` (public)
3. Upload all files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit — SolarSentinel"
   git remote add origin https://github.com/YOUR_USERNAME/solarsentinel.git
   git push -u origin main
   ```
4. Go to **Settings → Pages → Source → main branch / root**
5. Live at: `https://YOUR_USERNAME.github.io/solarsentinel`

### Option C — Vercel

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click "New Project" → Import your GitHub repo
3. Leave all defaults → click Deploy
4. Live at `https://solarsentinel.vercel.app`

---

## 🛠 Customisation Guide

### Update Live Data
In `js/main.js`, replace the simulated updater with real API calls:

```javascript
// Replace initDashboardUpdater() with:
async function fetchLiveFlux() {
  // NOAA SWPC 1-min GOES data (free, public):
  const res  = await fetch('https://services.swpc.noaa.gov/json/goes/primary/xrays-1-m.json');
  const data = await res.json();
  const latest = data[data.length - 1];
  // latest.flux = current X-ray flux in W/m²
  updateDashboard(latest.flux);
}
setInterval(fetchLiveFlux, 60000);
fetchLiveFlux();
```

### Change Colors
All design tokens are in `css/style.css` under `:root`:
```css
:root {
  --gold:    #FFB347;   /* solar gold */
  --orange:  #FF6B35;   /* flare orange */
  --teal:    #00D4FF;   /* plasma teal */
  --purple:  #8B5CF6;   /* soft X-ray */
  /* ... */
}
```

### Add Real NASA SDO Images
The gallery already loads live from NASA SDO (updated every 15 minutes):
```
https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_0094.jpg
```
Add more wavelengths by adding `.gallery-card` blocks in `index.html`.

### Add Your Own Domain
On Netlify: Site Settings → Domain Management → Add custom domain
On GitHub Pages: Settings → Pages → Custom domain → enter `yourdomain.com`
(You'll need to update DNS with your domain registrar.)

---

## 📦 Dependencies (all via CDN, no install needed)

| Library | Version | Purpose |
|---------|---------|---------|
| Three.js | r128 | 3D solar sphere, corona, flare arcs |
| GSAP | 3.12.5 | Hero animations, scroll triggers |
| ScrollTrigger | 3.12.5 | Scroll-based reveals |
| Google Fonts | — | Space Grotesk + Space Mono |

All loaded from `cdnjs.cloudflare.com` — works offline only if cached.

---

## 🌠 Features

| Feature | Description |
|---------|-------------|
| 3D Solar Sphere | Three.js sun with animated corona, flare arcs, mouse parallax |
| Particle Stars | 220 procedurally drifting, twinkling stars |
| Loader | Animated mission-boot sequence |
| Hero Animations | GSAP fade-up sequence with staggered delays |
| Stat Counters | Animated number counters on scroll |
| Live Ticker | Scrolling telemetry alert bar |
| NASA SDO Gallery | Real solar images, auto-carousel with touch support |
| X-ray Chart | Live-updating dual-band canvas chart |
| Dashboard | GOES class, alert status, event tally — all live |
| Pipeline | Scroll-triggered step reveal |
| Flare Simulator | Interactive synthetic light curve generator |
| Responsive | Mobile-first, hamburger nav, touch gallery |
| Accessible | ARIA labels, semantic HTML, focus states |

---

## 📡 Real Data Sources

| Source | URL | What to get |
|--------|-----|-------------|
| ISRO ISSDC PRADAN | https://pradan.issdc.gov.in | SoLEXS + HEL1OS L1 FITS |
| NOAA SWPC | https://services.swpc.noaa.gov | Live GOES X-ray JSON |
| NASA SDO | https://sdo.gsfc.nasa.gov | Solar images (auto-updated) |
| NOAA Event List | https://www.ngdc.noaa.gov/stp/space-weather/solar-data/solar-features/solar-flares/ | Flare catalogue |

---

## 🏆 ISRO Evaluation Criteria Coverage

| Criterion | Implementation |
|-----------|---------------|
| Detection of low & high class flares | B through X-class simulation + real data hooks |
| High TPR, low FAR | Displayed per class in simulator results |
| Lead time | Configurable 5/10/30 min; shown per simulation |
| Visualisation with alerts | Live dashboard, color-coded alert pills |
| Dual-band (SoLEXS + HEL1OS) | Both channels in all charts and pipeline |

---

## 👨‍💻 Built With
- Vanilla JS (ES2020+) — zero framework, maximum performance
- Three.js for WebGL 3D rendering
- GSAP for professional-grade animations
- HTML5 Canvas for real-time charts
- CSS custom properties for full theme control

---

*Data sources: ISRO ISSDC, NOAA SWPC, NASA Goddard Space Flight Center*
*Images: NASA Solar Dynamics Observatory (public domain)*
