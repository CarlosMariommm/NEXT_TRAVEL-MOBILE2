// El Salvador Places Data
const elsalvadorPlaces = [
    {
        id: '1',
        name: 'Caitlyn Resort',
        location: 'Comalapa, El Salvador',
        description: 'Luxury beachfront resort with stunning ocean views and world-class amenities. Experience the perfect blend of comfort and nature with our premium accommodations, world-class dining, and exclusive beach access.',
        images: [
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop'
        ],
        rating: 4.9,
        reviews: 1374,
        price: 1500,
        currency: 'USD',
        facilities: ['Bedroom', 'Living Room', 'Smart AC', 'Kitchen', 'Pool', 'Wifi'],
        coordinates: { lat: 13.7942, lng: -88.8965 },
        category: 'Resort'
    },
    {
        id: '2',
        name: 'Playa El Tunco',
        location: 'La Libertad, El Salvador',
        description: 'Famous black sand beach perfect for surfing and beach relaxation. Known for its consistent waves and vibrant surf culture, this destination offers the perfect escape for beach lovers and adventure seekers.',
        images: [
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop'
        ],
        rating: 4.7,
        reviews: 892,
        price: 80,
        currency: 'USD',
        facilities: ['Beach Access', 'Surfboard Rental', 'Restaurant', 'Parking'],
        coordinates: { lat: 13.4894, lng: -89.4103 },
        category: 'Beach'
    },
    {
        id: '3',
        name: 'Ruta de las Flores',
        location: 'Ahuachapán, El Salvador',
        description: 'Scenic mountain route through charming colonial towns and coffee plantations. Discover the rich coffee culture, colorful murals, and breathtaking mountain views along this picturesque route.',
        images: [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop'
        ],
        rating: 4.8,
        reviews: 654,
        price: 120,
        currency: 'USD',
        facilities: ['Coffee Tours', 'Hiking Trails', 'Local Markets', 'Photography'],
        coordinates: { lat: 13.8547, lng: -89.8333 },
        category: 'Mountain'
    },
    {
        id: '4',
        name: 'Joya de Cerén',
        location: 'La Libertad, El Salvador',
        description: 'UNESCO World Heritage site - the "Pompeii of the Americas". Explore this remarkable archaeological site that preserves the daily life of a Maya farming community from 1,400 years ago.',
        images: [
            'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&h=600&fit=crop'
        ],
        rating: 4.6,
        reviews: 423,
        price: 25,
        currency: 'USD',
        facilities: ['Guided Tours', 'Museum', 'Educational Center', 'Gift Shop'],
        coordinates: { lat: 13.8167, lng: -89.3667 },
        category: 'Cultural'
    },
    {
        id: '5',
        name: 'Lago de Coatepeque',
        location: 'Santa Ana, El Salvador',
        description: 'Stunning volcanic crater lake with crystal clear waters and luxury resorts. This natural wonder offers pristine waters perfect for swimming, kayaking, and relaxation in a breathtaking setting.',
        images: [
            'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=600&fit=crop'
        ],
        rating: 4.9,
        reviews: 1156,
        price: 200,
        currency: 'USD',
        facilities: ['Lake Activities', 'Boat Rental', 'Restaurants', 'Spa Services'],
        coordinates: { lat: 13.8667, lng: -89.5500 },
        category: 'Adventure'
    },
    {
        id: '6',
        name: 'San Salvador Historic Center',
        location: 'San Salvador, El Salvador',
        description: 'Colonial architecture and vibrant culture in the heart of the capital. Immerse yourself in the rich history and culture of El Salvador through its stunning colonial buildings, museums, and local markets.',
        images: [
            'https://images.unsplash.com/photo-1555880395-3f9893e27d9d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=800&h=600&fit=crop'
        ],
        rating: 4.4,
        reviews: 789,
        price: 60,
        currency: 'USD',
        facilities: ['Museums', 'Cathedral', 'Markets', 'Restaurants'],
        coordinates: { lat: 13.6929, lng: -89.2182 },
        category: 'City'
    }
];

// App State
let currentIndex = 0;
let likedPlaces = [];
let passedPlaces = [];
let selectedPlace = null;
let isDragging = false;
let startX = 0;
let startY = 0;
let currentX = 0;
let currentY = 0;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    loadPage('discovery');
});

// Navigation System
function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetPage = button.dataset.page;
            
            // Update active nav button
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Load page content
            loadPage(targetPage);
        });
    });
}

// Page Loading System
async function loadPage(pageName) {
    const contentArea = document.getElementById('content-area');
    
    try {
        const response = await fetch(`${pageName}.html`);
        const html = await response.text();
        contentArea.innerHTML = html;
        
        // Initialize page-specific functionality
        switch(pageName) {
            case 'discovery':
                initializeDiscoveryPage();
                break;
            case 'reservation':
                initializeReservationPage();
                break;
            case 'map':
                initializeMapPage();
                break;
            case 'journal':
                initializeJournalPage();
                break;
            case 'profile':
                initializeProfilePage();
                break;
        }
    } catch (error) {
        console.error('Error loading page:', error);
        contentArea.innerHTML = '<div class="text-center p-5"><i class="fas fa-exclamation-triangle text-warning fa-3x mb-3"></i><h5>Page not found</h5></div>';
    }
}

// Discovery Page Functions
function initializeDiscoveryPage() {
    renderCards();
    updateStats();
}

function renderCards() {
    const cardStack = document.getElementById('cardStack');
    if (!cardStack) return;
    
    cardStack.innerHTML = '';
    
    if (currentIndex >= elsalvadorPlaces.length) {
        showCompletionMessage();
        return;
    }
    
    // Render current and next card
    for (let i = 0; i < 2 && currentIndex + i < elsalvadorPlaces.length; i++) {
        const place = elsalvadorPlaces[currentIndex + i];
        const card = createPlaceCard(place, i === 0 ? 'current' : 'next');
        cardStack.appendChild(card);
    }
    
    // Add event listeners to current card
    const currentCard = cardStack.querySelector('.place-card.current');
    if (currentCard) {
        addCardEventListeners(currentCard);
    }
}

function createPlaceCard(place, type) {
    const card = document.createElement('div');
    card.className = `place-card ${type}`;
    card.dataset.placeId = place.id;
    
    card.innerHTML = `
        <div class="card-image">
            <img src="${place.images[0]}" alt="${place.name}">
            <div class="image-counter">1 of ${place.images.length}</div>
            <div class="card-overlay">
                <div class="card-title">${place.name}</div>
                <div class="card-location">
                    <i class="fas fa-map-marker-alt me-2"></i>
                    <span>${place.location}</span>
                </div>
                <div class="card-rating">
                    <i class="fas fa-star text-warning me-1"></i>
                    <span>${place.rating} (${place.reviews.toLocaleString()} Reviews)</span>
                </div>
            </div>
        </div>
        <div class="card-details">
            <div class="text-center py-4">
                <p class="text-muted mb-3">Swipe or tap to interact</p>
                <div class="d-flex justify-content-center gap-2">
                    <span class="badge bg-light text-dark">
                        <i class="fas fa-times me-1"></i>Pass
                    </span>
                    <span class="badge bg-light text-dark">
                        <i class="fas fa-info-circle me-1"></i>Details
                    </span>
                    <span class="badge bg-light text-dark">
                        <i class="fas fa-heart me-1"></i>Like
                    </span>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

function addCardEventListeners(card) {
    // Mouse events
    card.addEventListener('mousedown', handleStart);
    card.addEventListener('mousemove', handleMove);
    card.addEventListener('mouseup', handleEnd);
    card.addEventListener('mouseleave', handleEnd);
    
    // Touch events
    card.addEventListener('touchstart', handleTouchStart, { passive: false });
    card.addEventListener('touchmove', handleTouchMove, { passive: false });
    card.addEventListener('touchend', handleEnd);
}

function handleStart(e) {
    isDragging = true;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    
    startX = clientX;
    startY = clientY;
    currentX = clientX;
    currentY = clientY;
    
    e.target.closest('.place-card').classList.add('dragging');
}

function handleTouchStart(e) {
    e.preventDefault();
    handleStart(e);
}

function handleMove(e) {
    if (!isDragging) return;
    
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    
    currentX = clientX;
    currentY = clientY;
    
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    
    const card = e.target.closest('.place-card');
    const rotation = deltaX * 0.1;
    const scale = 1 - Math.abs(deltaX) * 0.0005;
    
    card.style.transform = `translate(${deltaX}px, ${deltaY}px) rotate(${rotation}deg) scale(${scale})`;
    
    // Show swipe indicators
    const likeIndicator = document.getElementById('likeIndicator');
    const passIndicator = document.getElementById('passIndicator');
    
    if (Math.abs(deltaX) > 50) {
        if (deltaX > 0) {
            likeIndicator?.classList.add('show');
            passIndicator?.classList.remove('show');
        } else {
            passIndicator?.classList.add('show');
            likeIndicator?.classList.remove('show');
        }
    } else {
        likeIndicator?.classList.remove('show');
        passIndicator?.classList.remove('show');
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    handleMove(e);
}

function handleEnd(e) {
    if (!isDragging) return;
    
    isDragging = false;
    const card = e.target.closest('.place-card');
    card.classList.remove('dragging');
    
    const deltaX = currentX - startX;
    const threshold = 100;
    
    // Hide indicators
    const likeIndicator = document.getElementById('likeIndicator');
    const passIndicator = document.getElementById('passIndicator');
    likeIndicator?.classList.remove('show');
    passIndicator?.classList.remove('show');
    
    if (Math.abs(deltaX) > threshold) {
        if (deltaX > 0) {
            handleLike();
        } else {
            handlePass();
        }
    } else {
        // Reset card position
        card.style.transform = '';
    }
}

function handleLike() {
    const place = elsalvadorPlaces[currentIndex];
    likedPlaces.push(place);
    animateCardExit('right');
    nextCard();
    updateStats();
}

function handlePass() {
    const place = elsalvadorPlaces[currentIndex];
    passedPlaces.push(place);
    animateCardExit('left');
    nextCard();
    updateStats();
}

function handleSelect() {
    selectedPlace = elsalvadorPlaces[currentIndex];
    loadPage('reservation');
}

function animateCardExit(direction) {
    const currentCard = document.querySelector('.place-card.current');
    if (!currentCard) return;
    
    const translateX = direction === 'right' ? '100vw' : '-100vw';
    const rotation = direction === 'right' ? '30deg' : '-30deg';
    
    currentCard.style.transform = `translateX(${translateX}) rotate(${rotation})`;
    currentCard.style.opacity = '0';
    currentCard.style.transition = 'all 0.3s ease-out';
}

function nextCard() {
    setTimeout(() => {
        currentIndex++;
        renderCards();
    }, 300);
}

function updateStats() {
    const likedCount = document.getElementById('likedCount');
    const passedCount = document.getElementById('passedCount');
    const totalCount = document.getElementById('totalCount');
    
    if (likedCount) likedCount.textContent = likedPlaces.length;
    if (passedCount) passedCount.textContent = passedPlaces.length;
    if (totalCount) totalCount.textContent = elsalvadorPlaces.length;
}

function showCompletionMessage() {
    const cardStack = document.getElementById('cardStack');
    if (!cardStack) return;
    
    cardStack.innerHTML = `
        <div class="completion-message">
            <div class="emoji">🎉</div>
            <h2>You've seen all places!</h2>
            <p>Check your liked places or explore the map</p>
            <button class="btn btn-primary" onclick="resetDiscovery()">
                <i class="fas fa-redo me-2"></i>Start Over
            </button>
        </div>
    `;
}

function resetDiscovery() {
    currentIndex = 0;
    likedPlaces = [];
    passedPlaces = [];
    renderCards();
    updateStats();
}

// Reservation Page Functions
function initializeReservationPage() {
    if (!selectedPlace) {
        loadPage('discovery');
        return;
    }
    
    loadPlaceDetails(selectedPlace);
    
    // Set default dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const checkinDate = document.getElementById('checkinDate');
    const checkoutDate = document.getElementById('checkoutDate');
    
    if (checkinDate) checkinDate.value = today.toISOString().split('T')[0];
    if (checkoutDate) checkoutDate.value = tomorrow.toISOString().split('T')[0];
}

function loadPlaceDetails(place) {
    const template = document.getElementById('placeDetailsTemplate');
    const container = document.getElementById('placeDetailsContainer');
    
    if (!template || !container) return;
    
    // Clone template content
    const content = template.cloneNode(true);
    content.style.display = 'block';
    content.id = '';
    
    // Populate place details
    content.querySelector('#detailImage').src = place.images[0];
    content.querySelector('#imageCounter').textContent = `1 of ${place.images.length}`;
    content.querySelector('#detailName').textContent = place.name;
    content.querySelector('#detailLocation').textContent = place.location;
    content.querySelector('#detailRating').textContent = place.rating;
    content.querySelector('#detailReviews').textContent = `(${place.reviews.toLocaleString()} Reviews)`;
    content.querySelector('#detailDescription').textContent = place.description;
    content.querySelector('#detailPrice').textContent = place.price;
    content.querySelector('#detailCategory').textContent = place.category;
    
    // Populate facilities
    const facilitiesGrid = content.querySelector('#facilitiesGrid');
    facilitiesGrid.innerHTML = '';
    
    place.facilities.forEach(facility => {
        const facilityElement = document.createElement('div');
        facilityElement.className = 'col-6';
        facilityElement.innerHTML = `
            <div class="d-flex align-items-center p-2 bg-light rounded">
                <i class="fas fa-check text-success me-2"></i>
                <small>${facility}</small>
            </div>
        `;
        facilitiesGrid.appendChild(facilityElement);
    });
    
    container.innerHTML = '';
    container.appendChild(content);
}

function goBackToDiscovery() {
    selectedPlace = null;
    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('[data-page="discovery"]').classList.add('active');
    loadPage('discovery');
}

function makeReservation() {
    const checkinDate = document.getElementById('checkinDate').value;
    const checkoutDate = document.getElementById('checkoutDate').value;
    const guestCount = document.getElementById('guestCount').value;
    
    if (!checkinDate || !checkoutDate) {
        alert('Please select check-in and check-out dates');
        return;
    }
    
    // Calculate nights and total price
    const checkin = new Date(checkinDate);
    const checkout = new Date(checkoutDate);
    const nights = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * selectedPlace.price;
    
    alert(`🎉 Reservation Confirmed!\n\n${selectedPlace.name}\n${checkin.toLocaleDateString()} - ${checkout.toLocaleDateString()}\n${nights} nights, ${guestCount} guest(s)\n\nTotal: $${totalPrice.toLocaleString()}`);
    
    // Add to liked places if not already there
    if (!likedPlaces.find(p => p.id === selectedPlace.id)) {
        likedPlaces.push(selectedPlace);
    }
    
    goBackToDiscovery();
}

// Map Page Functions
function initializeMapPage() {
    setupMapMarkers();
}

function setupMapMarkers() {
    const mapMarkers = document.getElementById('mapMarkers');
    if (!mapMarkers) return;
    
    mapMarkers.innerHTML = '';
    
    elsalvadorPlaces.forEach((place, index) => {
        const marker = document.createElement('div');
        marker.className = 'map-marker';
        marker.innerHTML = '<i class="fas fa-map-marker-alt"></i>';
        marker.style.left = `${20 + (index * 15) % 60}%`;
        marker.style.top = `${30 + (index * 20) % 40}%`;
        
        marker.addEventListener('click', () => showPlacePopup(place, marker));
        mapMarkers.appendChild(marker);
    });
}

function showPlacePopup(place, marker) {
    // Remove active class from all markers
    document.querySelectorAll('.map-marker').forEach(m => m.classList.remove('active'));
    marker.classList.add('active');
    
    // Update popup content
    const popup = document.getElementById('placePopup');
    if (!popup) return;
    
    document.getElementById('popupImage').src = place.images[0];
    document.getElementById('popupName').textContent = place.name;
    document.getElementById('popupRating').textContent = place.rating;
    document.getElementById('popupReviews').textContent = `(${place.reviews})`;
    document.getElementById('popupDescription').textContent = place.description;
    
    popup.style.display = 'block';
    
    // Add click handler to discover button
    popup.querySelector('.discover-btn').onclick = () => {
        selectedPlace = place;
        loadPage('reservation');
    };
}

// Journal Page Functions
function initializeJournalPage() {
    console.log('Journal page initialized');
}

// Profile Page Functions
function initializeProfilePage() {
    console.log('Profile page initialized');
}

// Keyboard Navigation
document.addEventListener('keydown', function(e) {
    const discoveryPage = document.querySelector('.discovery-page');
    if (discoveryPage && window.getComputedStyle(discoveryPage).display !== 'none') {
        if (e.key === 'ArrowLeft') {
            handlePass();
        } else if (e.key === 'ArrowRight') {
            handleLike();
        } else if (e.key === 'ArrowUp') {
            handleSelect();
        }
    }
});

// Prevent context menu on long press
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

// Handle window resize
window.addEventListener('resize', function() {
    if (isDragging) {
        isDragging = false;
        const draggingCard = document.querySelector('.place-card.dragging');
        if (draggingCard) {
            draggingCard.classList.remove('dragging');
            draggingCard.style.transform = '';
        }
    }
});

console.log('El Salvador Travel Discovery App initialized with Reservation system! 🇸🇻');