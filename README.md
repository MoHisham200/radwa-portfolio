# Radwa Broadcast

Portfolio website for Radwa, Social Media Specialist, Content Creator and Team Leader.
Built with Vite, vanilla JavaScript and plain CSS.

## Run it (PowerShell)

```powershell
npm install       # first time only
npm run dev       # local preview while working
npm run build     # production build into dist/
npm run preview   # view the production build
```

`npm run lint` checks the code and the site rules.

## Publish on GitHub Pages

Pushing to the `main` branch builds and publishes the site (`.github/workflows/deploy.yml`).
In the repository on GitHub, set **Settings -> Pages -> Source** to **GitHub Actions** once.
The workflow reads the site's address itself, so any repository name works.

To try the sub-folder build on this computer:

```powershell
$env:BASE_PATH = "/radwa-portfolio/"
npm run build
npm run preview     # open http://localhost:4173/radwa-portfolio/
Remove-Item Env:BASE_PATH
```

## Photos, videos and logo

Originals stay in `content/`. These scripts make the web copies:

```powershell
.\tools\prepare-media.ps1        # after adding or changing media (needs: winget install Gyan.FFmpeg)
.\tools\make-logo.ps1            # only if content/brand/logo.jpg changes
.\tools\make-share-images.ps1    # browser icons and link preview
```

## Editing content

All texts, numbers and links live in `src/data/`.

## Not stored in git

`content/` (raw client media) and `reference/` (third-party inspiration) exist only
on this computer. Keep a separate backup of `content/`.
