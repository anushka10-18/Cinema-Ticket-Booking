const API_URL = 'http://localhost:5000/api';

let selectedMovie = null;
let selectedShow = null;
let selectedSeats = [];
let currentShowDetails = null;

document.addEventListener('DOMContentLoaded', () => {
    loadMovies();
    setupEventListeners();
});

function setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            switchPage(page);
        });
    });
    
    document.getElementById('search-bookings')?.addEventListener('click', () => {
        const email = document.getElementById('email-search').value;
        if (email) loadBookings(email);
        else showToast('Please enter email', 'error');
    });
    
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
        });
    });
    
    document.getElementById('booking-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        confirmBooking();
    });
}

function switchPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`${page}-page`).classList.add('active');
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) item.classList.add('active');
    });
}

async function loadMovies() {
    try {
        const response = await fetch(`${API_URL}/movies`);
        const data = await response.json();
        if (data.success) displayMovies(data.data);
    } catch (error) {
        showToast('Failed to load movies', 'error');
    }
}

function displayMovies(movies) {
    const container = document.getElementById('movies-container');
    if (!movies || movies.length === 0) {
        container.innerHTML = '<div class="loading">No movies available</div>';
        return;
    }
    
    container.innerHTML = movies.map(movie => `
        <div class="movie-card">
            <div class="movie-poster">
                <i class="fas fa-film"></i>
            </div>
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <div class="movie-meta">
                    <span>${movie.genre}</span>
                    <span>${movie.duration} min</span>
                    <span>${movie.rating}</span>
                </div>
                <p>${movie.language || 'Hindi'}</p>
                <button class="book-btn" onclick="selectMovie(${movie.movie_id})">
                    <i class="fas fa-ticket-alt"></i> Book Now
                </button>
            </div>
        </div>
    `).join('');
}

async function selectMovie(movieId) {
    try {
        const response = await fetch(`${API_URL}/shows?movie_id=${movieId}`);
        const data = await response.json();
        if (data.success && data.data.length > 0) {
            selectedMovie = { movie_id: movieId };
            showShowsModal(data.data);
        } else {
            showToast('No shows available for this movie', 'error');
        }
    } catch (error) {
        showToast('Failed to load shows', 'error');
    }
}

function showShowsModal(shows) {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class="shows-list">
            <h3>Select Show</h3>
            ${shows.map(show => `
                <div class="show-card" onclick="selectShow(${show.show_id})">
                    <div>
                        <div class="show-theatre">${show.theatre_name}</div>
                        <div class="show-datetime">${show.show_date} | ${show.show_time}</div>
                    </div>
                    <div>
                        <div class="show-price">₹${show.price_per_seat}</div>
                        <div class="show-seats">${show.available_seats} seats left</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    document.getElementById('seat-modal').style.display = 'block';
}

async function selectShow(showId) {
    document.getElementById('seat-modal').style.display = 'none';
    try {
        const response = await fetch(`${API_URL}/seats/${showId}`);
        const data = await response.json();
        if (data.success) {
            selectedShow = data.show_details;
            selectedShow.show_id = showId;
            showSeatLayout(data.seats);
        }
    } catch (error) {
        showToast('Failed to load seats', 'error');
    }
}

function showSeatLayout(seats) {
    const modalBody = document.getElementById('modal-body');
    selectedSeats = [];
    
    let seatHtml = '<div class="seat-layout">';
    seatHtml += '<div class="screen"><i class="fas fa-tv"></i> SCREEN</div>';
    seatHtml += '<div class="seat-grid">';
    
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    rows.forEach(row => {
        for (let i = 1; i <= 10; i++) {
            const seatNumber = `${row}${i}`;
            const seat = seats.find(s => s.seat_number === seatNumber);
            const isBooked = seat ? seat.is_booked : false;
            seatHtml += `<div class="seat ${isBooked ? 'booked' : ''}" data-seat="${seatNumber}" onclick="${!isBooked ? `toggleSeat('${seatNumber}')` : ''}">${seatNumber}</div>`;
        }
    });
    
    seatHtml += '</div>';
    seatHtml += `<div class="seat-legend">
        <div class="legend-item"><div class="legend-color" style="background: #28a745;"></div> Available</div>
        <div class="legend-item"><div class="legend-color" style="background: #ffc107;"></div> Selected</div>
        <div class="legend-item"><div class="legend-color" style="background: #dc3545;"></div> Booked</div>
    </div>
    <button class="btn-primary btn-block" onclick="proceedToBooking()">Proceed to Booking (0 seats selected)</button>`;
    seatHtml += '</div>';
    
    modalBody.innerHTML = seatHtml;
    document.getElementById('seat-modal').style.display = 'block';
}

function toggleSeat(seatNumber) {
    const index = selectedSeats.indexOf(seatNumber);
    const seatElement = document.querySelector(`.seat[data-seat="${seatNumber}"]`);
    
    if (index === -1) {
        selectedSeats.push(seatNumber);
        seatElement.classList.add('selected');
    } else {
        selectedSeats.splice(index, 1);
        seatElement.classList.remove('selected');
    }
    
    const proceedBtn = document.querySelector('.seat-layout .btn-block');
    if (proceedBtn) {
        proceedBtn.innerHTML = `Proceed to Booking (${selectedSeats.length} seat${selectedSeats.length !== 1 ? 's' : ''} selected)`;
    }
}

function proceedToBooking() {
    if (selectedSeats.length === 0) {
        showToast('Please select at least one seat', 'error');
        return;
    }
    
    document.getElementById('seat-modal').style.display = 'none';
    
    document.getElementById('summary-movie').textContent = selectedShow?.title || '';
    document.getElementById('summary-theatre').textContent = selectedShow?.name || '';
    document.getElementById('summary-datetime').textContent = `${selectedShow?.show_date} | ${selectedShow?.show_time}`;
    document.getElementById('summary-seats').textContent = selectedSeats.join(', ');
    document.getElementById('summary-total').textContent = `₹${selectedSeats.length * (selectedShow?.price_per_seat || 250)}`;
    
    document.getElementById('booking-modal').style.display = 'block';
}

async function confirmBooking() {
    const customerName = document.getElementById('customer-name').value;
    const customerEmail = document.getElementById('customer-email').value;
    const customerPhone = document.getElementById('customer-phone').value;
    
    if (!customerName || !customerEmail || !customerPhone) {
        showToast('Please fill all fields', 'error');
        return;
    }
    
    if (!customerPhone.match(/^\d{10}$/)) {
        showToast('Please enter valid 10-digit phone number', 'error');
        return;
    }
    
    const bookingData = {
        show_id: selectedShow.show_id,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        seat_list: selectedSeats.join(','),
        total_amount: selectedSeats.length * selectedShow.price_per_seat
    };
    
    try {
        const response = await fetch(`${API_URL}/book`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            showToast(`Booking Confirmed! ID: ${result.booking_number}`, 'success');
            document.getElementById('booking-modal').style.display = 'none';
            document.getElementById('booking-form').reset();
            selectedSeats = [];
        } else {
            showToast(result.message || 'Booking failed', 'error');
        }
    } catch (error) {
        showToast('Booking failed. Please try again.', 'error');
    }
}

async function loadBookings(email) {
    try {
        const response = await fetch(`${API_URL}/bookings/${email}`);
        const data = await response.json();
        const container = document.getElementById('bookings-container');
        
        if (data.success && data.data.length > 0) {
            container.innerHTML = data.data.map(booking => `
                <div class="booking-card">
                    <h3><i class="fas fa-ticket-alt"></i> Booking #${booking.booking_number}</h3>
                    <div class="booking-details">
                        <p><strong>Movie:</strong> ${booking.title}</p>
                        <p><strong>Theatre:</strong> ${booking.name}</p>
                        <p><strong>Date:</strong> ${booking.show_date} | ${booking.show_time}</p>
                        <p><strong>Seats:</strong> ${booking.seat_numbers}</p>
                        <p><strong>Tickets:</strong> ${booking.num_seats}</p>
                        <p><strong>Total:</strong> ₹${booking.total_price}</p>
                    </div>
                    <span class="booking-status status-confirmed">${booking.status}</span>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="loading">No bookings found for this email</div>';
        }
    } catch (error) {
        showToast('Failed to load bookings', 'error');
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}