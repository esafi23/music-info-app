# Music Info App

A small web app that shows an artist's albums with cover art, using the iTunes Search API. Built with vanilla JavaScript and the Fetch API.

Live demo: https://esafi23.github.io/music-info-app/

## Features

- Pick an artist from the dropdown (Coldplay, Adele, Drake, Eminem)
- Live request to the iTunes Search API, no API key needed
- Albums sorted newest first, with cover art, title and release year
- Loading, empty and error states shown in the UI
- API data rendered with `textContent`, never parsed as HTML

## What it demonstrates

- Calling a REST API with `fetch()` and `async`/`await`
- Filtering and sorting JSON data before rendering
- Building the UI from API data with DOM methods
- Handling loading, error and empty states

## Run locally

```bash
git clone https://github.com/esafi23/music-info-app.git
cd music-info-app
open index.html     # or double-click the file
```

No build step and no API key. The iTunes Search API is public and allows requests from the browser.

## Files

```
index.html   # artist dropdown and album container
style.css    # album grid styling
script.js    # API call and rendering
```

## Author

Eshaq Safi, Full-Stack Developer (frontend focus) · [GitHub](https://github.com/esafi23) · [LinkedIn](https://www.linkedin.com/in/eshaq-safi)
