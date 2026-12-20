# AINORX web (React + Vite)

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # output in dist/

Deploy: push to GitHub, then Cloudflare Pages -> build command `npm run build`, output directory `dist`.

## Live data (3D threat globe)
The home page globe (`src/components/sections/Globe.jsx`) is a rotating 3D globe (drag to rotate) with landmarks and Madurai as home marker.

- **Attack arcs** = real aggregated DDoS (layer 3/4) origin -> target routes from Cloudflare Radar, last 24 h, coloured by protocol
  (TCP / UDP / ICMP / GRE). They come through `functions/api/attacks.js` (Cloudflare Pages Function) so the token stays secret.
  Setup: Cloudflare dashboard -> Pages project -> Settings -> Variables and Secrets -> add secret `CF_RADAR_TOKEN`
  (API token with Radar read access), then redeploy. Data refreshes about every 15 minutes (cached); arcs replay routes in proportion to their share.
  It is aggregated data, not a packet-by-packet stream. Check Cloudflare Radar's terms of use for showing the data on a commercial site and keep the attribution.
  Without the secret the globe shows a "feed not connected" label and no arcs (nothing is faked).
- **Pulsing beacons / list** = CISA Known Exploited Vulnerabilities (CC0), loaded from the CISA GitHub mirror on every visit,
  each entry tagged by type (RCE, privilege escalation, injection...) from its public name/description.
- Local test of the function: `npx wrangler pages dev dist --binding CF_RADAR_TOKEN=...` after `npm run build`.
- Land dots: `src/data/landDots.json` (generated from Natural Earth 110m land, public domain).

## Placeholders to replace with client content
Services, products, articles, research and careers texts live in `src/data/content.js` (English, Tamil, Arabic).

## Content source
Services, products, Hive Intelligence, industries and the consultation topics follow the live ainorx.io site (December 2026). Edit them in `src/data/content.js`.

## Globe: simulation vs live
Until `CF_RADAR_TOKEN` is set, the globe plays an illustrative country-to-country attack animation labelled SIMULATION (sample pairs in `src/utils/feeds.js`). When the token is set, real Cloudflare Radar routes replace it automatically.
