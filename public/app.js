document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('auditForm');
    const urlInput = document.getElementById('urlInput');
    const submitBtn = document.getElementById('submitBtn');
    const errorMessage = document.getElementById('errorMessage');
    const resultsContainer = document.getElementById('resultsContainer');

    // Result elements
    const targetUrlDisplay = document.getElementById('targetUrlDisplay');
    const metricStatus = document.getElementById('metricStatus');
    const metricTime = document.getElementById('metricTime');
    const metricH1 = document.getElementById('metricH1');
    const metricImg = document.getElementById('metricImg');
    const metricWords = document.getElementById('metricWords');
    const metricTitle = document.getElementById('metricTitle');
    const metricDesc = document.getElementById('metricDesc');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const url = urlInput.value.trim();
        if (!url) return;

        // Reset state
        errorMessage.classList.add('hidden');
        resultsContainer.classList.add('hidden');
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/audit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch audit report.');
            }

            renderResults(data);
        } catch (error) {
            showError(error.message);
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    });

    function renderResults(data) {
        targetUrlDisplay.textContent = data.url;
        targetUrlDisplay.title = data.url;

        // HTTP Status styling
        metricStatus.textContent = data.status;
        metricStatus.className = 'metric-value';
        if (data.status >= 200 && data.status < 300) {
            metricStatus.classList.add('status-ok');
        } else if (data.status >= 300 && data.status < 400) {
            metricStatus.classList.add('status-warn');
        } else {
            metricStatus.classList.add('status-err');
        }

        // Response Time
        metricTime.textContent = `${data.responseTimeMs}ms`;
        if (data.responseTimeMs < 500) metricTime.classList.add('status-ok');
        else if (data.responseTimeMs < 2000) metricTime.classList.add('status-warn');
        else metricTime.classList.add('status-err');

        // Other metrics
        metricH1.textContent = data.h1Count;
        metricImg.textContent = data.imagesMissingAlt;
        if (data.imagesMissingAlt > 0) metricImg.classList.add('status-warn');
        else metricImg.classList.add('status-ok');

        metricWords.textContent = data.wordCount.toLocaleString();

        // Meta
        metricTitle.textContent = data.title || '--';
        metricDesc.textContent = data.metaDescription || '--';

        // Show results
        resultsContainer.classList.remove('hidden');
        
        // Scroll to results slightly
        setTimeout(() => {
            resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }
});
