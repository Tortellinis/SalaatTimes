// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Determine the correct path to sw.js based on current directory
        const isHtmlDir = window.location.pathname.includes('/html/') || window.location.pathname.endsWith('html.html');
        const swPath = isHtmlDir ? '../sw.js' : 'sw.js';
        
        navigator.serviceWorker.register(swPath).then(registration => {
            console.log('ServiceWorker registration successful');
        }).catch(err => {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}

// Dynamic App Logo / Favicon
function updateAppLogo() {
    const currentHour = new Date().getHours();
    const isDark = currentHour >= 18 || currentHour < 6;
    const logoName = isDark ? 'main_logo_dark.png' : 'main_logo.png';
    
    // Determine the correct path to the images directory
    const isHtmlDir = window.location.pathname.includes('/html/');
    const basePath = isHtmlDir ? '../images/' : 'images/';
    
    // Add or update favicon
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
    }
    link.href = basePath + logoName;
    
    // Also update an on-page logo if the user adds one with id "app-logo"
    const appLogo = document.getElementById('app-logo');
    if (appLogo) {
        appLogo.src = basePath + logoName;
    }
}

updateAppLogo();
