(function() {
  // Detect if running inside a native mobile/desktop wrapper or local mobile emulator
  const isApp = window.location.protocol === 'file:' || 
                window.location.hostname === 'localhost' || 
                window.location.hostname.startsWith('192.168.') ||
                window.location.protocol.startsWith('capacitor:') ||
                window.location.protocol.startsWith('chrome-extension:');
  
  const API_BASE_URL = isApp ? 'https://gozbebegim.com' : '';

  function getSessionToken() {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      return user && user.token;
    } catch (e) {
      return null;
    }
  }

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

      // Attach the session token so the backend can verify ownership
      const token = getSessionToken();
      if (token) {
        const headers = new Headers((init && init.headers) || (input instanceof Request ? input.headers : undefined));
        headers.set("Authorization", `Bearer ${token}`);
        init = { ...init, headers };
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

  // Paylaşılan linkler uygulamada da her zaman sitenin gerçek adresini göstermeli
  window.getShareLink = function(parentSlug, orgSlug) {
    return `${isApp ? API_BASE_URL : window.location.origin}/${parentSlug}/${orgSlug}`;
  };

  // Export helper to map clean routes to .html files for native apps
  window.getRouteLink = function(path) {
    if (isApp) {
      // ?type=... gibi ekleri koru, /tr /en /de önekini at
      const [, pathname, suffix] = path.match(/^([^?#]*)(.*)$/);
      const parts = pathname.split("/").filter(Boolean);
      if (["tr", "en", "de"].includes(parts[0])) parts.shift();
      if (parts.length === 0) {
        return `/index.html${suffix}`;
      }
      if (parts.length === 1 && !parts[0].includes(".")) {
        return `/${parts[0]}.html${suffix}`;
      }
      // /ayse-demir/zeynep-dogum-2027 gibi liste adresleri
      if (parts.length === 2 && parts.every(part => /^[a-z0-9-]+$/i.test(part))) {
        return window.getProfileLink(parts[0], parts[1]);
      }
    }
    return path;
  };

  // Export base URL info globally for debugging if needed
  window.GozbebegimAppConfig = {
    isApp: isApp,
    apiBase: API_BASE_URL
  };

  // Intercept all link clicks globally to translate clean routes on the fly for native mobile/desktop apps
  document.addEventListener("click", function(e) {
    if (isApp) {
      const anchor = e.target.closest("a");
      if (anchor) {
        const href = anchor.getAttribute("href");
        // Only intercept clean relative route paths
        if (href && (href.startsWith("/") || href === "")) {
          e.preventDefault();
          window.location.href = window.getRouteLink(href);
        }
      }
    }
  }, true);
})();
