
# Notion to SEO Blog Generator

Transform your Notion pages into SEO-ready blog posts with AI. This tool takes your raw Notion content and transforms it into polished, publication-ready blog posts optimized for search engines.

## Features

- 🤖 **AI-Powered Transformation**: Uses OpenAI GPT-4o to transform raw content into polished blog posts
- 📝 **Smart Formatting**: Automatically structures content with proper headings, lists, and formatting
- 🎯 **SEO Optimization**: Generates meta descriptions, optimizes keyword density, and provides SEO tips
- 🎨 **Multiple Tones**: Choose from Professional, Casual, or Friendly writing styles
- 📏 **Length Control**: Generate short (~650 words), medium (~1000 words), or long (~1500 words) posts
- 💾 **Export Options**: Download as Markdown (.md) or HTML (.html)
- 🚀 **One-Click Demo**: Test the tool instantly with demo content

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure OpenAI API Key

You have two options:

**Option A: Environment Variable (Recommended for Development)**
Create a `.env` file in the root directory:
```
VITE_OPENAI_API_KEY=sk-your-api-key-here
```

**Option B: Enter in App**
You can enter your API key directly in the app UI. It will be stored in your browser's localStorage.

Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)

### 3. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the port shown in the terminal).

## Usage

1. **Enter Notion URL**: Paste a publicly shared Notion page URL
   - Note: Due to CORS restrictions, some Notion pages may not be fetchable directly
   - If fetching fails, you can copy-paste your Notion content directly (coming soon)

2. **Configure Options**:
   - **Tone**: Choose Professional, Casual, or Friendly
   - **Length**: Select Short, Medium, or Long
   - **Target Keyword**: (Optional) Enter a keyword to optimize for

3. **Generate**: Click "Generate Blog Post" and wait for AI to transform your content

4. **Export**: Copy to clipboard or download as Markdown/HTML

## Demo

Click "Try with demo Notion page" to test the tool without needing your own content.

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Tech Stack

- **React** + **TypeScript**
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **OpenAI API** for content generation
- **Sonner** for toast notifications
- **React Markdown** for rendering

## Notes

- This is a frontend-only application - no backend or database required
- API keys are stored locally in your browser (localStorage) or in environment variables
- All API calls are made directly from the browser to OpenAI
- Notion page fetching may be limited by CORS policies - use the demo or paste content directly if needed

## License

This project is available for use as specified in the original Figma design bundle.
  