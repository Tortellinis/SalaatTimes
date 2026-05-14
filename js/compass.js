
let targetBearing = 0;
let isCompassActive = false;
let lastArrowRotation = 0;
// Kaaba coordinates (Mecca)
const kaabaCoords = { lat: 21.4225, lng: 39.8262 };

function calculateBearing(lat1, lng1, lat2, lng2) {
    const phi1 = lat1 * Math.PI / 180;
    const phi2 = lat2 * Math.PI / 180;
    const deltaLambda = (lng2 - lng1) * Math.PI / 180;
    const y = Math.sin(deltaLambda) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
    const bearing = Math.atan2(y, x) * 180 / Math.PI;
    return (bearing + 360) % 360;
}

function handleOrientation(event) {
    if (!isCompassActive) return;
    
    // Use only the compass heading which is independent of device tilt
    // This ignores tilting backward/forward and focuses only on rotation
    let heading;
    
    if (event.webkitCompassHeading !== undefined) {
        heading = event.webkitCompassHeading;
    } else if (event.absolute === true || event.alpha !== null) {
        heading = (360 - event.alpha) % 360;
    }

    if (heading !== undefined) {
        // Calculate the difference between North and Qibla
        // targetBearing is the fixed angle from North to Mecca
        let arrowRotation = targetBearing - heading;

        // Smoothing the rotation to prevent jumping when crossing 360 degrees
        let diff = arrowRotation - lastArrowRotation;
        
        // Normalize the difference to be between -180 and +180
        diff = ((diff + 540) % 360) - 180;
        
        const smoothingFactor = 0.2; // Lower = smoother/slower
        lastArrowRotation += diff * smoothingFactor;

        const arrowBox = document.getElementById('arrow-box');
        if (arrowBox) {
            arrowBox.style.transform = `rotate(${lastArrowRotation}deg)`;
        }
    }
}

async function initCompass() {
    const button = document.getElementById('get-location');
    
    // Check if DeviceOrientationEvent is supported
    if (typeof DeviceOrientationEvent === 'undefined') {
        alert('Device orientation is not supported by your browser.');
        return;
    }
    
    // Check for permission API (iOS 13+)
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
            const permission = await DeviceOrientationEvent.requestPermission();
            if (permission !== 'granted') {
                alert('Permission to access device orientation was denied.');
                return;
            }
        } catch (error) {
            alert('Error requesting device orientation permission: ' + error.message);
            return;
        }
    }
    
    // Add event listener for device orientation
    if ('ondeviceorientationabsolute' in window) {
        window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    } else {
        window.addEventListener('deviceorientation', handleOrientation, true);
    }
    isCompassActive = true;
    
    // Update button text to indicate active state
    button.textContent = 'Compass Active';
    button.style.backgroundColor = '#27ae60';
    
    // Get user location for Qibla calculation
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function (position) {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;
                targetBearing = calculateBearing(userLat, userLng, kaabaCoords.lat, kaabaCoords.lng);
            },
            function (error) {
                alert('Error getting location: ' + error.message);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 30000
            }
        );
    } else {
        alert('Geolocation is not supported by your browser.');
    }
}

// Initialize the compass when the page loads
document.addEventListener('DOMContentLoaded', function() {
    const button = document.getElementById('get-location');
    if (button) {
        button.addEventListener('click', initCompass);
    }
});

// Menu toggle functionality

document.addEventListener("DOMContentLoaded", function () {
    const menuButton = document.getElementById("menu");
    const sideMenu = document.getElementById("side-menu");

    // Toggle side menu visibility
    menuButton.addEventListener("click", function () {
        sideMenu.classList.toggle("visible");
    });

    // Close side menu when clicking outside
    document.addEventListener("click", function (event) {
        const isClickInsideMenu = sideMenu.contains(event.target);
        const isClickInsideButton = menuButton.contains(event.target);

        if (!isClickInsideMenu && !isClickInsideButton && sideMenu.classList.contains("visible")) {
            sideMenu.classList.remove("visible");
        }
    });
});

// Night mode

const localTime = new Date().getHours();
if (localTime >= 18 || localTime < 6) {
    document.body.classList.add('night-mode');
    document.getElementById('menu').src = "../images/menu1.png";
    document.getElementById('kaaba-icon').src = "../images/kaaba2.png";
    document.getElementById('arrow-icon').src = "../images/arrow2.png";
    document.getElementById('arrow2-icon').src = "../images/arrow2.png";
} else {
    document.body.classList.remove('night-mode');
    document.getElementById('menu').src = "../images/menu.png";
    document.getElementById('kaaba-icon').src = "../images/kaaba.png";
    document.getElementById('arrow-icon').src = "../images/arrow.png";
    document.getElementById('arrow2-icon').src = "../images/arrow.png";
}
