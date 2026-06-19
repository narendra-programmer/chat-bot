# 🌟 AuraAI - Premium AI Writing & Chat Companion

AuraAI is a stunning, high-performance, client-side AI assistant designed with a modern glassmorphic look. It works out of the box in Sandbox Mode, or connects directly to the official **Google Gemini API** when configured with an API key.

---

## ✨ Features

- **Double-Agent Engine:** Works instantly in **Sandbox Mode (Mock API)** for immediate zero-config testing, or toggle to **Live Google Gemini API** for actual AI generations.
- **Visual Excellence:** Sleek modern interface using translucent dark card paneling, backdrop filters, pulsing neon indicators, and smooth floating UI components.
- **Customizable Themes:** Switch dynamically between Indigo Violet, Emerald Mint, Rose Quartz, and Amber Glow.
- **Preset Quick Actions:** Instant shortcuts for text tasks:
  - *Summarize Text*
  - *Make Casual*
  - *Make Professional*
  - *Fix Grammar / Proofread*
- **Rich Media & Copy Tools:** Text responses support headers, bullet structures, bold highlight syntax, and dynamic coding containers with click-to-copy code snippets.
- **Fully Responsive:** Beautiful collapsible sliding drawer sidebar layout optimized for desktop, tablets, and mobile screens.
- **Local Cache Persistence:** Your API keys, theme choice, active session, and chat conversation history are securely saved locally inside your browser's `localStorage` and never sent to external servers other than official Google API endpoints.

---

## 🚀 How to Run Locally

Since AuraAI is built entirely with vanilla client-side technologies (HTML5, CSS3, and ES6 Javascript), there are **zero builds or install steps required**.

### Method 1: Instant Start (Double Click)
1. Go to the project folder `simple-ai-project`.
2. Double-click `index.html` to launch it immediately in your default browser.

### Method 2: Local Server (Recommended)
Running through a local server handles browser environment standards cleanly. Open your terminal in the `simple-ai-project` directory and run one of the following commands:

- **Using Node.js:**
  ```bash
  npx serve
  ```
- **Using Python:**
  ```bash
  python3 -m http.server 8000
  ```
Then open `http://localhost:3000` (for Node) or `http://localhost:8000` (for Python) in your web browser.

---

## 🚢 Deploying to Production (Deploy Ready)

AuraAI is fully deploy-ready. It can be hosted for **free** on any static web hosting platform in under a minute:

### 1. Netlify (Easiest - Drag & Drop)
1. Log in to [Netlify](https://www.netlify.com/).
2. Navigate to the **Sites** tab.
3. Drag and drop the entire `simple-ai-project` folder from your desktop into the upload box labeled **"Want to deploy a new site without Git? Drag and drop your site folder here"**.
4. Within seconds, your app will be live with a public URL!

### 2. Vercel (Fast CLI or Git Integration)
- **Via Vercel CLI:**
  1. Open terminal inside the project folder.
  2. Run `npx vercel` and follow the prompts (press Enter to accept defaults).
  3. Your site is deployed!
- **Via GitHub:**
  1. Push this folder to a new repository on your GitHub account.
  2. Log in to [Vercel](https://vercel.com/) and click **Add New** > **Project**.
  3. Import your repository and click **Deploy**.

### 3. GitHub Pages
1. Create a new repository on GitHub (e.g. `aura-ai`).
2. Push your code to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```
3. Go to the repository's **Settings** tab on GitHub.
4. Scroll down to **Pages** in the left sidebar menu.
5. Under **Build and deployment** > **Source**, select **Deploy from a branch**.
6. Select your branch (e.g., `main`) and folder (root `/`), then click **Save**.
7. Wait 1-2 minutes, and your site will be hosted at `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`.

---

## 🔑 Getting a Free Gemini API Key
To get real-time AI responses instead of sandbox answers:
1. Visit the [Google AI Studio Console](https://aistudio.google.com/).
2. Log in with a Google account.
3. Click **Get API Key** on the top-left menu.
4. Create a key in a new or existing Google Cloud project.
5. Copy the key and paste it inside AuraAI's sidebar configuration pane. Click **Save API Key**!
