<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/21b6575e-13c6-468e-a206-0b29fa5b6a69

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to GitHub Pages

1. Push the repository to GitHub.
2. The included GitHub Actions workflow will build and deploy the `dist/` folder to the `gh-pages` branch on every push to `main`.
3. For a project site, GitHub Pages will serve from:
   `https://<your-username>.github.io/Suspicious-file-detector/`

If you need the app to work under GitHub Pages, the workflow sets `VITE_BASE_URL` appropriately during build.
