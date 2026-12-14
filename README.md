# Durga Prasad Yadav: Portfolio

A static, dynamic-feeling portfolio. No build step, no dependencies.

## Put it on GitHub Pages
1. Create a repo named `cloudurga.github.io` (or any name, if you're fine with a project URL).
2. Upload everything in this folder to the repo root (`index.html` must be at the top level).
3. Repo Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Wait a minute. The site appears at `https://cloudurga.github.io`.

## Editing
All content lives in `js/data.js`. Change text there and the page rebuilds itself.
- `contact.email` and `contact.linkedin` are empty. Fill them in and the buttons appear.
- Add project links in `work[].link`.
- Swap `assets/profile.jpg` for a higher-resolution photo (600x600 or more) for a sharper look.

## Files
- `index.html`: page structure, hero and about text
- `css/style.css`: design, light and dark themes
- `js/data.js`: your content
- `js/main.js`: rendering and interactions
