// Driver Map and logic
let map, driverMarker, tripRoutingLine, clientMarker, destinationMarker;
let driverLat = 36.75, driverLng = 3.04; // Driver start pos
let clientLat = 36.755, clientLng = 3.03; // Mock client pickup
let destLat = 36.71, destLng = 3.12; // Mock client dropoff

let totalEarnings = 0;
let adminDebt = 0;

document.addEventListener('DOMContentLoaded', () => {
    initDriverMap();
    initMobileMenu();
});

function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    if (btn && sidebar) {
        btn.addEventListener('click', () => {
            sidebar.classList.toggle('translate-x-full');
        });
    }
}

function initDriverMap() {
    map = L.map('map').setView([driverLat, driverLng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Driver Marker
    const driverIcon = L.divIcon({
        className: 'marker-driver',
        html: '<div class="w-10 h-10 rounded-full bg-orange border-4 border-white shadow-lg flex items-center justify-center"><i class="fa-solid fa-truck text-white text-lg"></i></div>',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
    driverMarker = L.marker([driverLat, driverLng], { icon: driverIcon }).addTo(map);

    // Add Client Pickup Location Marker to show incoming request on map
    const pickupIcon = L.divIcon({
        className: 'marker-pickup',
        html: '<div class="w-8 h-8 rounded-full bg-blue-500 border-4 border-white shadow-lg flex items-center justify-center animate-pulse"><i class="fa-solid fa-user text-white text-xs"></i></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
    clientMarker = L.marker([clientLat, clientLng], { icon: pickupIcon }).addTo(map);
}

function acceptRequest() {
    // Hide Request Card
    document.getElementById('request-card').classList.add('hidden');
    document.getElementById('request-badge').classList.add('hidden');

    // Show active trip banner
    const banner = document.getElementById('active-trip-banner');
    banner.classList.remove('hidden');
    banner.classList.add('flex');

    // Draw route from driver to client then to destination
    const dropoffIcon = L.divIcon({
        className: 'marker-dropoff',
        html: '<div class="w-8 h-8 rounded-full bg-green-500 border-4 border-white shadow-lg flex items-center justify-center"><i class="fa-solid fa-flag-checkered text-white text-xs"></i></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 32]
    });
    destinationMarker = L.marker([destLat, destLng], { icon: dropoffIcon }).addTo(map);

    tripRoutingLine = L.polyline([
        [driverLat, driverLng],
        [clientLat, clientLng],
        [destLat, destLng]
    ], { color: '#1a2e4c', weight: 5, dashArray: '5, 10' }).addTo(map);

    map.fitBounds(tripRoutingLine.getBounds(), { padding: [50, 50] });
}

function rejectRequest() {
    document.getElementById('request-card').classList.add('hidden');
    document.getElementById('request-badge').classList.add('hidden');
    document.getElementById('no-requests').classList.remove('hidden');
    document.getElementById('no-requests').classList.add('block');

    if (clientMarker) map.removeLayer(clientMarker);
}

function finishTrip() {
    const tripPrice = 1500;

    // Calculate Commission (10%)
    const commission = tripPrice * 0.10;

    // Update Totals
    totalEarnings += tripPrice;
    adminDebt += commission;

    // Update DOM
    document.getElementById('total-earnings').innerText = `${totalEarnings.toLocaleString()} DA`;
    document.getElementById('admin-commission').innerText = `${adminDebt.toLocaleString()} DA`;

    // Reset UI
    document.getElementById('active-trip-banner').classList.add('hidden');
    document.getElementById('active-trip-banner').classList.remove('flex');
    document.getElementById('no-requests').classList.remove('hidden');
    document.getElementById('no-requests').classList.add('block');

    // Clean Map
    if (tripRoutingLine) map.removeLayer(tripRoutingLine);
    if (clientMarker) map.removeLayer(clientMarker);
    if (destinationMarker) map.removeLayer(destinationMarker);

    // Move driver to destination mock
    driverLat = destLat;
    driverLng = destLng;
    driverMarker.setLatLng([driverLat, driverLng]);
    map.setView([driverLat, driverLng], 14);
}

function sendOfferToClient() {
    const btn = document.getElementById('btn-send-offer');
    btn.innerText = 'بانتظار موافقة العميل...';
    btn.disabled = true;
    btn.classList.add('opacity-70');

    // Simulate client accepting offer after 3 seconds
    setTimeout(() => {
        btn.innerText = 'العميل وافق! جاري التأكيد...';
        btn.classList.remove('bg-navy');
        btn.classList.add('bg-green-500');
        setTimeout(() => {
            openMiniChat();
            acceptRequest();
        }, 1000);
    }, 3000);
}

// Chat
function openMiniChat() {
    const chat = document.getElementById('mini-chat');
    if (!chat) return;
    chat.classList.remove('hidden');
    chat.classList.add('flex');
    setTimeout(() => {
        chat.classList.remove('translate-y-4');
        chat.classList.add('translate-y-0');
    }, 10);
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
