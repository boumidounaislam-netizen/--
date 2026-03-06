// Map Initialization
let map, myLocationMarker, dropoffMarker, routingLine;
let currentLat = 36.7525, currentLng = 3.04197; // Algiers default
let dropoffLat = null, dropoffLng = null;
let currentDistance = 0; // in km

const rates = { small: 50, medium: 100, large: 150, depannage: 200 };

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initTruckSelectors();
    initOrderButton();
    initMobileMenu();
    initNegotiation();
});

function initMap() {
    map = L.map('map').setView([currentLat, currentLng], 13);

    // OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // My Location Marker
    const myIcon = L.divIcon({
        className: 'marker-my-location',
        html: '<div class="w-8 h-8 rounded-full bg-blue-500 border-4 border-white shadow-lg flex items-center justify-center animate-pulse"><i class="fa-solid fa-user text-white text-xs"></i></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
    myLocationMarker = L.marker([currentLat, currentLng], { icon: myIcon }).addTo(map);

    // Add some random nearby trucks
    addNearbyTrucks();

    // Map Click to Set Destination
    map.on('click', function (e) {
        dropoffLat = e.latlng.lat;
        dropoffLng = e.latlng.lng;

        if (dropoffMarker) {
            map.removeLayer(dropoffMarker);
        }

        const dropIcon = L.divIcon({
            className: 'marker-dropoff-location',
            html: '<div class="w-8 h-8 rounded-full bg-orange border-4 border-white shadow-lg flex items-center justify-center"><i class="fa-solid fa-flag-checkered text-white text-xs"></i></div>',
            iconSize: [32, 32],
            iconAnchor: [16, 32]
        });

        dropoffMarker = L.marker([dropoffLat, dropoffLng], { icon: dropIcon }).addTo(map);

        // Draw Line
        if (routingLine) map.removeLayer(routingLine);
        routingLine = L.polyline([
            [currentLat, currentLng],
            [dropoffLat, dropoffLng]
        ], { color: '#f28b00', weight: 4, dashArray: '10, 10' }).addTo(map);

        // Calculate Distance
        currentDistance = map.distance([currentLat, currentLng], [dropoffLat, dropoffLng]) / 1000;

        updateEstimates();

        document.getElementById('dropoff-input').value = `موقع محدد (${currentDistance.toFixed(1)} كم)`;

        const btnOrder = document.getElementById('btn-order');
        btnOrder.disabled = false;
        btnOrder.classList.remove('opacity-50', 'cursor-not-allowed');
    });
}

function addNearbyTrucks() {
    const truckIcon = L.divIcon({
        className: 'marker-nearby-truck',
        html: '<div class="w-6 h-6 rounded-full bg-orange border-2 border-white shadow flex items-center justify-center"><i class="fa-solid fa-truck text-white" style="font-size: 8px;"></i></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    // Generate 3-5 random trucks nearby
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
        const lat = currentLat + (Math.random() - 0.5) * 0.05;
        const lng = currentLng + (Math.random() - 0.5) * 0.05;
        L.marker([lat, lng], { icon: truckIcon }).addTo(map);
    }
}

function initTruckSelectors() {
    const radios = document.querySelectorAll('input[name="truck-size"]');
    radios.forEach(radio => {
        radio.addEventListener('change', updateEstimates);
    });
}

function updateEstimates() {
    if (!dropoffLat) return;

    const estimateBox = document.getElementById('estimate-box');
    estimateBox.classList.remove('hidden');

    const selectedTruck = document.querySelector('input[name="truck-size"]:checked').value;
    const rate = rates[selectedTruck];
    const price = Math.max(200, Math.ceil(currentDistance * rate)); // minimum 200 DA

    const eta = Math.max(5, Math.ceil(currentDistance * 2)); // rough ETA logic (2 mins per km)

    document.getElementById('distance-val').innerText = `${currentDistance.toFixed(1)} km`;
    document.getElementById('eta-val').innerText = `~${eta} min`;
    document.getElementById('price-val').innerText = `${price} DA`;
}

function initOrderButton() {
    const btnOrder = document.getElementById('btn-order');
    btnOrder.addEventListener('click', () => {
        if (btnOrder.disabled) return;

        // Show searching modal
        document.getElementById('searching-modal').classList.remove('hidden');
        document.getElementById('searching-modal').classList.add('flex');

        // Simulate waiting for driver
        setTimeout(() => {
            document.getElementById('searching-modal').classList.add('hidden');
            document.getElementById('searching-modal').classList.remove('flex');
            showDriverFound();
        }, 3500);
    });
}

function showDriverFound() {
    const selectedTruck = document.querySelector('input[name="truck-size"]:checked').value;
    const price = document.getElementById('price-val').innerText.replace(' DA', '');

    const txtMap = { small: 'صغيرة', medium: 'متوسطة', large: 'كبيرة', depannage: 'مساعدة على الطريق (ديباناج)' };
    document.getElementById('modal-truck-type').innerText = txtMap[selectedTruck];
    document.getElementById('negotiation-price').value = Math.ceil(parseInt(price) * 1.1); // Driver asks for 10% more initially

    document.getElementById('driver-found-modal').classList.remove('hidden');
    document.getElementById('driver-found-modal').classList.add('flex');
}

function cancelSearch() {
    document.getElementById('searching-modal').classList.add('hidden');
    document.getElementById('searching-modal').classList.remove('flex');
}

// Mobile Menu
function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    if (btn && sidebar) {
        btn.addEventListener('click', () => {
            sidebar.classList.toggle('translate-x-full');
        });
    }
}

// Negotiation UI
function initNegotiation() {
    const priceInput = document.getElementById('negotiation-price');
    const btnInc = document.getElementById('btn-increase-price');
    const btnDec = document.getElementById('btn-decrease-price');

    if (btnInc && btnDec && priceInput) {
        btnInc.addEventListener('click', () => {
            let val = parseInt(priceInput.value);
            priceInput.value = val + 100;
        });
        btnDec.addEventListener('click', () => {
            let val = parseInt(priceInput.value);
            if (val > 100) priceInput.value = val - 100;
        });
    }
}

function sendCounterOffer() {
    const btn = document.getElementById('btn-counter-offer');
    const origText = btn.innerText;
    btn.innerText = 'جاري الإرسال...';
    btn.disabled = true;

    // Simulate driver accepting counter offer
    setTimeout(() => {
        btn.innerText = 'تم قبول السعر من السائق!';
        btn.classList.add('bg-green-100', 'text-green-700', 'border-green-300');
        btn.classList.remove('bg-white', 'text-orange', 'border-orange');
    }, 1500);
}

function acceptOffer() {
    document.getElementById('driver-found-modal').classList.add('hidden');
    document.getElementById('driver-found-modal').classList.remove('flex');

    // Simulate Trip ended -> Rating
    setTimeout(() => {
        document.getElementById('rating-modal').classList.remove('hidden');
        document.getElementById('rating-modal').classList.add('flex');
    }, 5000);
}

function rejectOffer() {
    window.location.reload();
}

// Rating
const stars = document.querySelectorAll('#star-rating i');
stars.forEach(star => {
    star.addEventListener('click', (e) => {
        const val = parseInt(e.target.getAttribute('data-val'));
        stars.forEach((s, idx) => {
            if (idx < val) s.classList.add('text-orange');
            else s.classList.remove('text-orange');
        });
    });
});
function closeRating() {
    document.getElementById('rating-modal').classList.add('hidden');
    document.getElementById('rating-modal').classList.remove('flex');
}

// Chat
function openMiniChat() {
    const chat = document.getElementById('mini-chat');
    chat.classList.remove('hidden');
    chat.classList.add('flex');
    setTimeout(() => {
        chat.classList.remove('translate-y-4');
        chat.classList.add('translate-y-0');
    }, 10);

    // Add initial message
    const msgs = document.getElementById('chat-messages');
    if (msgs.children.length === 0) {
        msgs.innerHTML = '<div class="bg-gray-200 rounded-lg p-2 text-xs text-right self-start rounded-tr-none max-w-[80%] shadow-sm">مرحباً الطولية نتاعي في الطريق، وين راك بالضبط؟</div>';
    }
}

function closeMiniChat(e) {
    if (e) e.stopPropagation();
    const chat = document.getElementById('mini-chat');
    chat.classList.remove('translate-y-0');
    chat.classList.add('translate-y-4');
    setTimeout(() => {
        chat.classList.add('hidden');
        chat.classList.remove('flex');
    }, 300);
}

function toggleMiniChat() {
    const chat = document.getElementById('mini-chat');
    const msgs = document.getElementById('chat-messages');
    const inputArea = chat.querySelector('.p-3.bg-white'); // the input area

    if (msgs.style.display === 'none') {
        msgs.style.display = 'flex';
        inputArea.style.display = 'flex';
    } else {
        msgs.style.display = 'none';
        inputArea.style.display = 'none';
    }
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (msg) {
        const msgs = document.getElementById('chat-messages');
        const div = document.createElement('div');
        div.className = 'bg-orange/20 text-navy rounded-lg p-2 text-xs text-left self-end rounded-tl-none max-w-[80%] shadow-sm font-semibold';
        div.innerText = msg;
        msgs.appendChild(div);
        input.value = '';
        msgs.scrollTop = msgs.scrollHeight;
    }
}
