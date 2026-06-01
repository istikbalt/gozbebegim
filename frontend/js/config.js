(function() {
  // Detect if running inside a native mobile/desktop wrapper or local mobile emulator
  const isApp = window.location.protocol === 'file:' || 
                window.location.hostname === 'localhost' || 
                window.location.hostname.startsWith('192.168.') ||
                window.location.protocol.startsWith('capacitor:') ||
                window.location.protocol.startsWith('chrome-extension:');
  
  const API_BASE_URL = isApp ? 'https://gozbebegim.com' : '';

  // Intercept and wrap global fetch requests to automatically prepend API base URL for mobile/desktop apps
  const originalFetch = window.fetch;
  window.fetch = function(input, init) {
    let url = typeof input === 'string' ? input : (input instanceof Request ? input.url : '');
    
    // Check if it's a relative API request
    if (url && (url.startsWith('/api/') || url.startsWith('api/'))) {
      const normalizedPath = url.startsWith('/') ? url : '/' + url;
      const targetUrl = API_BASE_URL + normalizedPath;
      
      if (typeof input === 'string') {
        input = targetUrl;
      } else if (input instanceof Request) {
        // Clone the request with the new absolute target URL
        input = new Request(targetUrl, input);
      }
    }
    
    return originalFetch(input, init);
  };

  // Export helper to resolve dynamic routing for mobile and desktop apps versus pretty web URLs
  window.getProfileLink = function(parentSlug, orgSlug) {
    if (isApp) {
      return `/profil.html?parent=${parentSlug}&org=${orgSlug}`;
    }
    return `/${parentSlug}/${orgSlug}`;
  };

  // Export base URL info globally for debugging if needed
  window.GozbebegimAppConfig = {
    isApp: isApp,
    apiBase: API_BASE_URL
  };
})();
