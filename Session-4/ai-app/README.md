# Daylight AI chat

A responsive Gemini chat app built with Express, EJS, MongoDB, and the Vercel AI SDK. It supports a configurable system prompt, Gemini model selection, and conversation memory stored in MongoDB.

## Run locally

1. Install Node.js 20 or newer and npm.
2. From this directory, run `npm install`.
3. Copy `.env.example` to `.env` and fill in your own values:

   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_google_ai_studio_key
   MONGO_URI=your_mongodb_connection_string
   PORT=3000
   ```

   Create a key in [Google AI Studio](https://aistudio.google.com/app/apikey) and a database connection string in MongoDB Atlas or from a local MongoDB server. Keep `.env` private and never commit it.

4. Start the app with `npm run dev` and open [http://localhost:3000](http://localhost:3000).

## Features

- Change the assistant role and response style in the **System prompt** field.
- Choose Gemini 2.5 Flash, Flash Lite, or Pro for the next response.
- Previous user and assistant turns are included in the next Gemini request.
- Conversation turns are stored in MongoDB. Use **New chat** in the conversation view to clear the current history.
- Choose a starter idea, submit with Enter, or press Shift+Enter for a new line.

The browser loads Manrope and DM Sans from Google Fonts and Marked plus DOMPurify from jsDelivr. The app still works without the fonts; markdown formatting requires the two CDN scripts.
