const cheerio = require('cheerio');

/**
 * Audits a given URL and extracts SEO/page metrics.
 * @param {string} targetUrl - The URL to audit.
 * @returns {Promise<Object>} The audit report.
 */
async function auditUrl(targetUrl) {
    // 1. Validate URL
    let parsedUrl;
    try {
        parsedUrl = new URL(targetUrl);
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new Error('Only HTTP and HTTPS protocols are supported.');
        }
    } catch (e) {
        throw new Error(`Invalid URL format: ${targetUrl}`);
    }

    const startTime = performance.now();
    let response;

    // 2. Fetch the page with a timeout
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

        response = await fetch(targetUrl, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'PagePulse-Auditor/1.0',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            }
        });
        clearTimeout(timeoutId);
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Request timed out after 10 seconds.');
        }
        throw new Error(`Failed to fetch URL: ${error.message}`);
    }

    const endTime = performance.now();
    const responseTimeMs = Math.round(endTime - startTime);

    // 3. Check for valid response types
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
        throw new Error(`Non-HTML response received. Content-Type: ${contentType}`);
    }

    // Read response text
    const html = await response.text();
    
    // 4. Parse with Cheerio
    const $ = cheerio.load(html);

    // Extract metrics
    const title = $('title').text().trim() || null;
    const metaDescription = $('meta[name="description"]').attr('content')?.trim() || null;
    
    const h1Count = $('h1').length;
    
    let imagesMissingAlt = 0;
    $('img').each((_, el) => {
        const alt = $(el).attr('alt');
        // If alt attribute is completely missing, or if it's explicitly empty string?
        // Usually, missing alt means the attribute is not there. Empty alt="" is valid for decorative images.
        // But for strict auditing, we might count missing as undefined.
        if (typeof alt === 'undefined') {
            imagesMissingAlt++;
        }
    });

    // Approximate word count (strip scripts, styles, get text, split by whitespace)
    $('script, style, noscript, iframe').remove();
    const rawText = $('body').text();
    // Match word characters (rudimentary but effective for approximate count)
    const words = rawText.trim().split(/\s+/).filter(word => word.length > 0);
    const wordCount = words.length;

    return {
        url: targetUrl,
        status: response.status,
        responseTimeMs,
        title,
        metaDescription,
        h1Count,
        imagesMissingAlt,
        wordCount
    };
}

module.exports = { auditUrl };
