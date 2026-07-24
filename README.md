# Page Pulse - Website Auditor

Page Pulse is a robust web tool built for auditing any given URL and extracting vital SEO and performance metrics instantly. It provides insights into HTTP status, response time, heading counts, missing alt tags, and more.

Built for the Digital Heroes Training Task.

## Live Demo

**Deployed Application:** [Page Pulse Live](https://digital-heroes-lemon.vercel.app/)

## Setup Instructions

1. **Prerequisites**: Ensure you have Node.js (v18+) installed.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Run the Application**:
   ```bash
   npm start
   ```
   The application will be accessible at `http://localhost:3000`.

4. **Run Tests**:
   ```bash
   npm test
   ```

## API Contract

**Endpoint**: `POST /api/audit`

**Request Body**:
```json
{
  "url": "https://example.com"
}
```

**Successful Response (200 OK)**:
```json
{
  "url": "https://example.com",
  "status": 200,
  "responseTimeMs": 145,
  "title": "Example Domain",
  "metaDescription": "An example domain description.",
  "h1Count": 1,
  "imagesMissingAlt": 0,
  "wordCount": 120
}
```

**Error Response (400 Bad Request)**:
```json
{
  "error": "Failed to fetch URL: Network Error"
}
```

## Design Decisions

1. **Separation of Concerns (Frontend vs Backend):**
   * **Decision**: I built a lightweight Node.js/Express API acting as a proxy rather than performing the audit directly from the browser client.
   * **Reasoning**: Browsers enforce strict CORS policies which would prevent a client-side only app from fetching arbitrary URLs. An API proxy circumvents this securely. By separating the logic, we create a reusable API that can be consumed by multiple clients (e.g., a CLI tool or another app) while maintaining a clean, isolated frontend.

2. **Using Native Fetch and Cheerio over Headless Browsers (e.g., Puppeteer):**
   * **Decision**: I opted for standard HTTP requests (`fetch`) and lightweight HTML parsing (`cheerio`) instead of spinning up a full headless browser.
   * **Reasoning**: Performance and reliability. Headless browsers are resource-intensive, slow, and prone to crashes on simple server environments. For the required metrics (HTTP status, title, meta, H1s, raw word count), the static HTML response provides all necessary data. This approach is much faster, consumes far less memory, and satisfies the "never a crash" requirement seamlessly.

3. **Custom CSS Architecture (Glassmorphism & Gradients):**
   * **Decision**: Instead of relying on a CSS framework like Bootstrap or generic utility classes, I crafted a custom Vanilla CSS solution employing CSS variables, glassmorphism (`backdrop-filter`), and subtle animated gradients.
   * **Reasoning**: To deliver a "world-class" and premium user experience out of the box without the bloat of external libraries. Vanilla CSS variables allow for easy theme scaling, while specific design choices like blurs and dark mode afford a modern, visually striking aesthetic that immediately captures user attention.

## AI Usage Statement

While the core architecture, parsing logic, and custom styling were designed and hand-coded from scratch to ensure complete control over the application's performance, AI (Cursor/ChatGPT) was used sparingly as a development aid. Specifically, it was utilized to quickly generate standard boilerplate code (like the `package.json` setup), scaffold the Jest test structures, understand the best practices for using `cheerio` to parse HTML content efficiently, and proofread this documentation for clarity.