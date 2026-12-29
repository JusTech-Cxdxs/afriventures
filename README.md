# Afri Ventures website

Corporate website for Afri Ventures. The build brief is in docs/BRIEF.md, the design in docs/DESIGN.md and the source content and pictures are in material/.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Every word on the site is in `src/content/en.ts`. Search engines are kept out until `ALLOW_INDEXING=1` is set, and `SITE_URL` is the site's public address.
