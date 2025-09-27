import {
    getPlaces,
    getPlacesByType,
    getPlaceById,
    createPlace,
    updatePlace,
    deletePlace,
    savePlaceToFavorites,
    removePlaceFromFavorites,
    getSavedPlaces,
    searchPlaces,
    getPlacesWithMedia,
    getPlaceMedia,
    addPlaceMedia,
    ratePlaceByClient,
    getPlaceRatings,
    getPlaceAverageRating,
    getPlacesByLocation,
    getRecommendedPlaces
} from "../services/discoverService.js";

import { uploadImageToFolder } from "../services/imageService.js";

// Variables for pagination and app state
let currentPage = 0;
let currentSize = 6; // Show 6 places at a time for discovery
let currentClientDui = '12345678-9'; // Default client DUI - should come from authentication
let currentIndex = 0;
let placesData = [];
let savedPlaces = [];
let passedPlaces = [];

document.addEventListener("DOMContentLoaded", () => {
    const cardStack = document.getElementById("cardStack");
    const likedCount = document.getElementById("likedCount");
    const passedCount = document.getElementById("passedCount");
    const totalCount = document.getElementById("totalCount");
    
    // Action buttons
    const btnPass = document.querySelector('[onclick="handlePass()"]');
    const btnSelect = document.querySelector('[onclick="handleSelect()"]');
    const btnLike = document.querySelector('[onclick="handleLike()"]');
    
    // Swipe indicators
    const likeIndicator = document.getElementById("likeIndicator");
    const passIndicator = document.getElementById("passIndicator");

    init(); // Initialize the discover page

    // Event listeners for action buttons
    if (btnPass) {
        btnPass.addEventListener("click", handlePass);
    }
    if (btnSelect) {
        btnSelect.addEventListener("click", handleSelect);
    }
    if (btnLike) {
        btnLike.addEventListener("click", handleLike);
    }

    // Initialize discovery functionality
    async function init() {
        try {
            await loadPlaces();
            await loadUserPreferences();
            renderCards();
            updateStats();
        } catch (err) {
            console.error("Error initializing discover:", err);
            showErrorMessage("Error loading places. Please try again.");
        }
    }

    // Load places from API with media
    async function loadPlaces() {
        try {
            const data = await getPlacesWithMedia(currentPage, currentSize);
            placesData = data.content || data || [];
            
            if (placesData.length === 0) {
                showCompletionMessage();
                return;
            }

            // Load additional data for each place (ratings, media)
            for (let place of placesData) {
                try {
                    // Get average rating
                    const ratingData = await getPlaceAverageRating(place.idLugar);
                    place.averageRating = ratingData.averageRating || 4.5;
                    place.totalReviews = ratingData.totalReviews || 0;

                    // Get place media
                    const mediaData = await getPlaceMedia(place.idLugar);
                    place.media = mediaData || [];
                    
                    // Set primary image
                    const primaryMedia = place.media.find(m => m.is_primary === 'S');
                    place.primaryImage = primaryMedia ? primaryMedia.url : 
                                       (place.media.length > 0 ? place.media[0].url : 
                                        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop');
                } catch (mediaErr) {
                    console.warn(`Error loading additional data for place ${place.idLugar}:`, mediaErr);
                    // Set defaults if API calls fail
                    place.averageRating = 4.5;
                    place.totalReviews = 0;
                    place.media = [];
                    place.primaryImage = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop';
                }
            }
        } catch (err) {
            console.error("Error loading places:", err);
            throw err;
        }
    }

    // Load user's saved places (favorites)
    async function loadUserPreferences() {
        try {
            const saved = await getSavedPlaces(currentClientDui);
            savedPlaces = saved || [];
        } catch (err) {
            console.error("Error loading user preferences:", err);
            // Continue without preferences if API fails
        }
    }

    // Render place cards in the stack
    function renderCards() {
        if (!cardStack) return;
        
        cardStack.innerHTML = '';
        
        if (currentIndex >= placesData.length) {
            showCompletionMessage();
            return;
        }
        
        // Render current and next card
        for (let i = 0; i < 2 && currentIndex + i < placesData.length; i++) {
            const place = placesData[currentIndex + i];
            const card = createPlaceCard(place, i === 0 ? 'current' : 'next');
            cardStack.appendChild(card);
        }
        
        // Add event listeners to current card
        const currentCard = cardStack.querySelector('.place-card.current');
        if (currentCard) {
            addCardEventListeners(currentCard);
        }
    }

    // Create individual place card element
    function createPlaceCard(place, type) {
        const card = document.createElement('div');
        card.className = `place-card ${type}`;
        card.dataset.placeId = place.idLugar;
        
        card.innerHTML = `
            <div class="card-image">
                <img src="${place.primaryImage}" 
                     alt="${place.nombreLugar}">
                <div class="image-counter">1 of ${place.media.length || 1}</div>
                <div class="card-overlay">
                    <div class="card-title">${place.nombreLugar}</div>
                    <div class="card-location">
                        <i class="fas fa-map-marker-alt me-2"></i>
                        <span>${place.ubicacion}</span>
                    </div>
                    <div class="card-rating">
                        <i class="fas fa-star text-warning me-1"></i>
                        <span>${place.averageRating} (${place.totalReviews} Reviews)</span>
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

    // Add swipe event listeners to card
    function addCardEventListeners(card) {
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let currentX = 0;
        let currentY = 0;

        // Mouse events
        card.addEventListener('mousedown', handleStart);
        card.addEventListener('mousemove', handleMove);
        card.addEventListener('mouseup', handleEnd);
        card.addEventListener('mouseleave', handleEnd);
        
        // Touch events
        card.addEventListener('touchstart', handleTouchStart, { passive: false });
        card.addEventListener('touchmove', handleTouchMove, { passive: false });
        card.addEventListener('touchend', handleEnd);

        function handleStart(e) {
            isDragging = true;
            const clientX = e.clientX || (e.touches && e.touches[0].clientX);
            const clientY = e.clientY || (e.touches && e.touches[0].clientY);
            
            startX = clientX;
            startY = clientY;
            currentX = clientX;
            currentY = clientY;
            
            card.classList.add('dragging');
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
            
            const rotation = deltaX * 0.1;
            const scale = 1 - Math.abs(deltaX) * 0.0005;
            
            card.style.transform = `translate(${deltaX}px, ${deltaY}px) rotate(${rotation}deg) scale(${scale})`;
            
            // Show swipe indicators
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
            card.classList.remove('dragging');
            
            const deltaX = currentX - startX;
            const threshold = 100;
            
            // Hide indicators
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
    }

    // Handle like action (save to favorites)
    async function handleLike() {
        const place = placesData[currentIndex];
        if (!place) return;

        try {
            await savePlaceToFavorites(place.idLugar, currentClientDui);
            savedPlaces.push(place);
            animateCardExit('right');
            nextCard();
            updateStats();
        } catch (err) {
            console.error("Error saving place to favorites:", err);
            // Continue with animation even if API fails
            animateCardExit('right');
            nextCard();
            updateStats();
        }
    }

    // Handle pass action
    async function handlePass() {
        const place = placesData[currentIndex];
        if (!place) return;

        // Just add to local passed array (no API call needed for pass)
        passedPlaces.push(place);
        animateCardExit('left');
        nextCard();
        updateStats();
    }

    // Handle select action (go to reservation)
    function handleSelect() {
        const place = placesData[currentIndex];
        if (!place) return;

        // Set selected place globally and navigate to reservation
        window.selectedPlace = {
            id: place.idLugar,
            name: place.nombreLugar,
            location: place.ubicacion,
            description: place.descripcion,
            type: place.tipo,
            images: place.media.map(m => m.url),
            rating: place.averageRating,
            reviews: place.totalReviews,
            price: 150, // Default price - should come from database
            facilities: ['WiFi', 'Parking', 'Restaurant', 'Guide'] // Default facilities
        };
        
        // Trigger navigation to reservation page
        const reservationBtn = document.querySelector('[data-page="reservation"]');
        if (reservationBtn) {
            reservationBtn.click();
        } else {
            // Fallback: load reservation page directly
            if (typeof loadPage === 'function') {
                loadPage('reservation');
            }
        }
    }

    // Animate card exit
    function animateCardExit(direction) {
        const currentCard = document.querySelector('.place-card.current');
        if (!currentCard) return;
        
        const translateX = direction === 'right' ? '100vw' : '-100vw';
        const rotation = direction === 'right' ? '30deg' : '-30deg';
        
        currentCard.style.transform = `translateX(${translateX}) rotate(${rotation})`;
        currentCard.style.opacity = '0';
        currentCard.style.transition = 'all 0.3s ease-out';
    }

    // Move to next card
    function nextCard() {
        setTimeout(() => {
            currentIndex++;
            renderCards();
        }, 300);
    }

    // Update statistics display
    function updateStats() {
        if (likedCount) likedCount.textContent = savedPlaces.length;
        if (passedCount) passedCount.textContent = passedPlaces.length;
        if (totalCount) totalCount.textContent = placesData.length;
    }

    // Show completion message when all cards are done
    function showCompletionMessage() {
        if (!cardStack) return;
        
        cardStack.innerHTML = `
            <div class="completion-message">
                <div class="emoji">🎉</div>
                <h2>You've seen all places!</h2>
                <p>Check your saved places or explore the map</p>
                <button class="btn btn-primary" onclick="resetDiscovery()">
                    <i class="fas fa-redo me-2"></i>Start Over
                </button>
            </div>
        `;
    }

    // Show error message
    function showErrorMessage(message) {
        if (!cardStack) return;
        
        cardStack.innerHTML = `
            <div class="completion-message">
                <div class="emoji">⚠️</div>
                <h2>Oops! Something went wrong</h2>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="location.reload()">
                    <i class="fas fa-refresh me-2"></i>Try Again
                </button>
            </div>
        `;
    }

    // Reset discovery (start over)
    window.resetDiscovery = function() {
        currentIndex = 0;
        currentPage = 0;
        savedPlaces = [];
        passedPlaces = [];
        init();
    };

    // Search functionality
    window.searchPlaces = async function(query) {
        try {
            const data = await searchPlaces(query, 0, currentSize);
            placesData = data.content || data || [];
            currentIndex = 0;
            renderCards();
            updateStats();
        } catch (err) {
            console.error("Error searching places:", err);
            showErrorMessage("Error searching places. Please try again.");
        }
    };

    // Filter by type
    window.filterByType = async function(tipo) {
        try {
            const data = await getPlacesByType(tipo, 0, currentSize);
            placesData = data.content || data || [];
            currentIndex = 0;
            renderCards();
            updateStats();
        } catch (err) {
            console.error("Error filtering places:", err);
            showErrorMessage("Error filtering places. Please try again.");
        }
    };

    // Filter by location
    window.filterByLocation = async function(ubicacion) {
        try {
            const data = await getPlacesByLocation(ubicacion, 0, currentSize);
            placesData = data.content || data || [];
            currentIndex = 0;
            renderCards();
            updateStats();
        } catch (err) {
            console.error("Error filtering places by location:", err);
            showErrorMessage("Error filtering places. Please try again.");
        }
    };

    // Get saved places
    window.loadSavedPlaces = async function() {
        try {
            const data = await getSavedPlaces(currentClientDui);
            return data || [];
        } catch (err) {
            console.error("Error loading saved places:", err);
            return [];
        }
    };

    // Rate a place
    window.ratePlace = async function(idLugar, puntuacion, comentario) {
        try {
            await ratePlaceByClient({
                idLugar: idLugar,
                duiCliente: currentClientDui,
                puntuacion: puntuacion,
                comentario: comentario
            });
            return true;
        } catch (err) {
            console.error("Error rating place:", err);
            return false;
        }
    };

    // Make global functions available
    window.handleLike = handleLike;
    window.handlePass = handlePass;
    window.handleSelect = handleSelect;
});