<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/6479ee0a-e397-462f-a2bb-315e17b1487e

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env` and enter your IBM Cloud App ID web-application credentials. In the App ID console, register `http://localhost:3000/api/auth/callback` (or your deployed callback URL) under **Manage Authentications > Authentication Settings > Web redirect URIs**.
3. Run the app:
   `npm run dev`
