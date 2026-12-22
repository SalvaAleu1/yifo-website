# YIFO website

The website of Young Innovative Farmers Organization, South Sudan: https://yifoss.org

**To post an activity or change text, read [CONTENT_GUIDE.md](CONTENT_GUIDE.md).**

## Run it on your computer

Needs Node.js 20 or later.

```bash
npm install
npm start     # builds the site and opens it at http://localhost:5000
```

`npm run build` writes the finished site to `dist/`. Do not edit `dist/`; it is rebuilt every time.

## How it is organized

| Folder | Contents |
|---|---|
| `content/` | Activities, stories and their photos |
| `body/` | The text of each page |
| `partials/` | Shared head, menu and footer |
| `css/`, `js/`, `assets/` | Styles, scripts, fonts and images |
| `build.mjs` | Puts everything together |

Vercel builds and publishes the site from `main`. The contact form opens the visitor's own email app; the website itself stores no messages.
