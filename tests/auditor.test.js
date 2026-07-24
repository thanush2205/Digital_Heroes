const { auditUrl } = require('../lib/auditor');

// Mocking the global fetch
global.fetch = jest.fn();

describe('auditUrl', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should successfully parse a valid HTML page (Happy Path)', async () => {
        const mockHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Test Page</title>
                <meta name="description" content="A simple test page.">
            </head>
            <body>
                <h1>Hello World</h1>
                <h1>Another H1</h1>
                <img src="test1.jpg" alt="A test image">
                <img src="test2.jpg"> <!-- missing alt -->
                <p>This is some sample text for word count.</p>
            </body>
            </html>
        `;

        fetch.mockResolvedValueOnce({
            status: 200,
            headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
            text: async () => mockHtml,
        });

        const report = await auditUrl('https://example.com');
        
        expect(report.url).toBe('https://example.com');
        expect(report.status).toBe(200);
        expect(report.title).toBe('Test Page');
        expect(report.metaDescription).toBe('A simple test page.');
        expect(report.h1Count).toBe(2);
        expect(report.imagesMissingAlt).toBe(1);
        expect(report.wordCount).toBeGreaterThan(0);
        // Expect response time to be a number
        expect(typeof report.responseTimeMs).toBe('number');
    });

    it('should throw an error for non-HTML responses (Failure Case 1)', async () => {
        fetch.mockResolvedValueOnce({
            status: 200,
            headers: new Headers({ 'content-type': 'application/json' }),
            text: async () => JSON.stringify({ key: 'value' }),
        });

        await expect(auditUrl('https://example.com/api/data'))
            .rejects
            .toThrow(/Non-HTML response received/);
    });

    it('should throw an error for invalid URL format (Failure Case 2)', async () => {
        // Validation happens before fetch, so fetch won't even be called
        await expect(auditUrl('not-a-valid-url'))
            .rejects
            .toThrow(/Invalid URL format/);
            
        expect(fetch).not.toHaveBeenCalled();
    });

    it('should throw an error on fetch failure / timeout (Failure Case 3)', async () => {
        fetch.mockRejectedValueOnce(new Error('Network Error'));

        await expect(auditUrl('https://example.com'))
            .rejects
            .toThrow(/Failed to fetch URL: Network Error/);
    });
});
