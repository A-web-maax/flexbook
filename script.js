// 1. Core State & Mock Data
const initialResources = [
    { id: 'res-1', name: 'Main Seminar Hall', type: 'hall', capacity: 120, info: 'Projector, surround sound audio system.' },
    { id: 'res-2', name: 'Advanced Coding Lab', type: 'lab', capacity: 60, info: '60 High-end setups, gigabit internet, smart-board.' },
    { id: 'res-3', name: 'Executive Boardroom', type: 'room', capacity: 15, info: 'Video conferencing equipment, air-conditioned.' },
    { id: 'res-4', name: 'Mini Auditorium', type: 'hall', capacity: 75, info: 'Staged lighting, perfect for guest lectures.' },
    { id: 'res-5', name: 'IoT & Electronics Lab', type: 'lab', capacity: 40, info: 'Development boards, oscilloscopes available.' }
];

const availableTimeSlots = [
    "09:00 AM - 11:00 AM",
    "11:00 AM - 01:00 PM",
    "01:00 PM - 03:00 PM",
    "03:00 PM - 05:00 PM"
];

// Load bookings from LocalStorage, or start fresh
let bookings = JSON.parse(localStorage.getItem('flexbook_bookings')) || [];
let selectedSlotElement = null;
let activeCategoryFilter = 'all';

// 2. DOM Elements Mapping
const resourceContainer = document.getElementById('resource-container');
const filterButtons = document.querySelectorAll('.filter-btn');
const bookingModal = document.getElementById('booking-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-booking-btn');
const bookingForm = document.getElementById('booking-form');
const slotsPickerGrid = document.getElementById('slots-picker-grid');
const alertContainer = document.getElementById('alert-container');
const myBookingsCountElement = document.getElementById('my-bookings-count');

// 3. UI Rendering Engine
function renderResources() {
    resourceContainer.innerHTML = '';
    
    // Filter logic
    const filtered = initialResources.filter(res => {
        return activeCategoryFilter === 'all' || res.type === activeCategoryFilter;
    });

    filtered.forEach(res => {
        const card = document.createElement('div');
        card.className = 'resource-card';
        
        card.innerHTML = `
            <div class="card-header">
                <h3>${res.name}</h3>
                <span class="type-tag">${res.type}</span>
            </div>
            <p>${res.info}</p>
            <div class="meta-info">Capacity: ${res.capacity} people</div>
            <button class="btn-pri open-booking-btn" data-id="${res.id}">Check Availability</button>
        `;
        
        resourceContainer.appendChild(card);
    });

    // Wire up dynamic click listener inside cards
    document.querySelectorAll('.open-booking-btn').forEach(btn => {
        btn.addEventListener('click', () => openBookingModal(btn.getAttribute('data-id')));
    });

    // Update Counter badge
    myBookingsCountElement.innerText = `${bookings.length} Active`;
}

// 4. Booking Logic & Time slot processing
function openBookingModal(resourceId) {
    const resource = initialResources.find(r => r.id === resourceId);
    if (!resource) return;

    document.getElementById('target-resource-id').value = resource.id;
    document.getElementById('modal-title').innerText = `Reserve: ${resource.name}`;
    document.getElementById('modal-desc').innerText = `Select one of our standard two-hour blocks below.`;
    
    // Reset selections
    selectedSlotElement = null;
    slotsPickerGrid.innerHTML = '';

    // Generate dynamic slot items
    availableTimeSlots.forEach(slot => {
        const slotDiv = document.createElement('div');
        slotDiv.className = 'slot-option';
        slotDiv.innerText = slot;

        // Check if conflict exists in state array
        const isAlreadyBooked = bookings.some(b => b.resourceId === resourceId && b.timeSlot === slot);

        if (isAlreadyBooked) {
            slotDiv.classList.add('booked');
            slotDiv.innerText += " (Reserved)";
        } else {
            slotDiv.classList.add('available');
            slotDiv.addEventListener('click', () => {
                // Toggle active selected classes
                if (selectedSlotElement) selectedSlotElement.classList.remove('selected');
                slotDiv.classList.add('selected');
                selectedSlotElement = slotDiv;
            });
        }
        slotsPickerGrid.appendChild(slotDiv);
    });

    bookingModal.style.display = 'flex';
}

// Close Modal functions
function closeModal() {
    bookingModal.style.display = 'none';
    bookingForm.reset();
}
closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

// 5. Handling Form Submissions & Conflict Verification
bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const resourceId = document.getElementById('target-resource-id').value;
    const userName = document.getElementById('booking-user').value.trim();
    
    // Validate slot picker selection
    if (!selectedSlotElement) {
        showAlert('Please select an available time slot before submitting.', 'danger');
        return;
    }

    const chosenTimeSlot = selectedSlotElement.innerText;

    // Double Check Engine (Fail-safe architecture check)
    const deepConflictCheck = bookings.some(b => b.resourceId === resourceId && b.timeSlot === chosenTimeSlot);
    if (deepConflictCheck) {
        showAlert('Conflict Detected! This time slot was just taken.', 'danger');
        closeModal();
        return;
    }

    // Success State mapping
    const newBooking = {
        id: 'book-' + Date.now(),
        resourceId: resourceId,
        userName: userName,
        timeSlot: chosenTimeSlot
    };

    bookings.push(newBooking);
    localStorage.setItem('flexbook_bookings', JSON.stringify(bookings));
    
    closeModal();
    renderResources();
    showAlert(`Success! ${chosenTimeSlot} has been reserved.`, 'success');
});

// Utilities: Dynamic Alert notifications
function showAlert(msg, type) {
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.innerText = msg;
    
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alert);

    setTimeout(() => alert.remove(), 4000);
}

// 6. Category Filter Setup
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector('.filter-btn.active').classList.remove('active');
        btn.classList.add('active');
        activeCategoryFilter = btn.getAttribute('data-category');
        renderResources();
    });
});

// App Startup
renderResources();