# Messengers of Peace Awards Studio

A browser studio for making awardee announcements: add a photo, the background is removed, edit the name, country and category, pick one of three designs and two sizes, then download a PNG or MP4.

**Confidential until the agreed launch. Keep this repository private.**

## Run
Open `index.html` in the latest Chrome or Edge on a computer. There is no build step and nothing to install.

## Files
| File | What it does |
|---|---|
| `index.html`, `style.css` | Page and styling |
| `js/app.js` | Interface, projects, CSV import, downloads |
| `js/render.js` | Draws the designs and the animation |
| `js/assets.js` | Fonts, logos and artwork, embedded |
| `js/flags.js` | Country flags |
| `js/engine-1.js`, `js/model-*.js` | Background removal, runs on the user's computer |
| `js/mp4-muxer.js`, `js/fflate.js` | MP4 and ZIP export |
| `Sample_List.csv` | Example import list |

## Privacy
Photos and names stay in the user's browser. This repository holds no awardee names or photos. Do not commit any.

## Licences
Scouts GT Planar is World Scouting's licensed typeface, for World Scouting use only, and is embedded in `js/assets.js`. Other credits are in `START HERE.txt`.
