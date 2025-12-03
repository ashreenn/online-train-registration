// Sample train data
const trains = [
    { id: 1, name: "Express 101", from: "New York", to: "Boston", departure: "08:00 AM", arrival: "11:30 AM", seatsAvailable: 50, price: 50 },
    { id: 2, name: "Superliner 202", from: "Los Angeles", to: "San Francisco", departure: "09:15 AM", arrival: "12:45 PM", seatsAvailable: 30, price: 75 },
    { id: 3, name: "Metro 303", from: "Chicago", to: "Detroit", departure: "07:30 AM", arrival: "10:15 AM", seatsAvailable: 40, price: 45 },
    { id: 4, name: "Coastline 404", from: "Miami", to: "Orlando", departure: "06:45 AM", arrival: "08:30 AM", seatsAvailable: 25, price: 35 }
];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadUser();
    loadBookings();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('loginBtn').addEventListener('click', () => {
        document.getElementById('loginModal').style.display = 'block';
    });

    document.getElementById('logoutBtn').addEventListener('click', logoutUser);

    document.getElementById('bookForm').addEventListener('submit', bookTicket);

    document.querySelector('.close').addEventListener('click', () => {
        document.getElementById('loginModal').style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        const modal = document.getElementById('loginModal');
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function loginUser() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username && password) {
        localStorage.setItem('currentUser', username);
        localStorage.setItem('userPassword', password);
        loadUser();
        document.getElementById('loginModal').style.display = 'none';
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    } else {
        alert('Please enter username and password');
    }
}

function loadUser() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        document.getElementById('userName').textContent = `Welcome, ${user}!`;
        document.getElementById('loginBtn').classList.add('hidden');
        document.getElementById('logoutBtn').classList.remove('hidden');
    }
}

function logoutUser() {
    localStorage.removeItem('currentUser');
    document.getElementById('userName').textContent = 'Welcome Guest';
    document.getElementById('loginBtn').classList.remove('hidden');
    document.getElementById('logoutBtn').classList.add('hidden');
    loadBookings();
}

function searchTrains() {
    const from = document.getElementById('fromCity').value.toLowerCase();
    const to = document.getElementById('toCity').value.toLowerCase();
    
    if (!from || !to) {
        alert('Please enter both From and To cities');
        return;
    }

    const filteredTrains = trains.filter(train => 
        train.from.toLowerCase().includes(from) && train.to.toLowerCase().includes(to)
    );

    displayTrains(filteredTrains);
}

function displayTrains(trainsList) {
    const trainList = document.getElementById('trainList');
    const resultsSection = document.getElementById('trainResults');
    
    if (trainsList.length === 0) {
        trainList.innerHTML = '<p>No trains found for this route.</p>';
    } else {
        trainList.innerHTML = trainsList.map(train => `
            <div class="train-card">
                <h3>${train.name}</h3>
                <div class="train-info">
                    <div><strong>From:</strong> ${train.from}</div>
                    <div><strong>To:</strong> ${train.to}</div>
                    <div><strong>Dep:</strong> ${train.departure}</div>
                    <div><strong>Arr:</strong> ${train.arrival}</div>
                    <div><strong>Seats:</strong> ${train.seatsAvailable}</div>
                </div>
                <button class="btn book-btn" onclick="selectTrain(${train.id}, '${train.name}', '${train.from} ${train.departure}', '${train.to} ${train.arrival}')">
                    Book Now - $${train.price}/seat
                </button>
            </div>
        `).join('');
    }
    
    resultsSection.classList.remove('hidden');
    document.getElementById('bookingForm').classList.add('hidden');
}

function selectTrain(id, name, departure, arrival) {
    document.getElementById('selectedTrainId').value = id;
    document.getElementById('trainName').value = name;
    document.getElementById('departure').value = departure;
    document.getElementById('arrival').value = arrival;
    
    document.getElementById('trainResults').classList.add('hidden');
    document.getElementById('bookingForm').classList.remove('hidden');
}

function bookTicket(e) {
    e.preventDefault();
    
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        alert('Please login first!');
        return;
    }

    const booking = {
        id: Date.now(),
        trainId: document.getElementById('selectedTrainId').value,
        trainName: document.getElementById('trainName').value,
        departure: document.getElementById('departure').value,
        arrival: document.getElementById('arrival').value,
        seats: document.getElementById('seats').value,
        passengerName: document.getElementById('passengerName').value,
        status: 'confirmed',
        bookingDate: new Date().toLocaleDateString()
    };

    // Save booking
    let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    alert(`Booking confirmed! Ticket ID: ${booking.id}`);
    document.getElementById('bookForm').reset();
    document.getElementById('bookingForm').classList.add('hidden');
    loadBookings();
}

function loadBookings() {
    const currentUser = localStorage.getItem('currentUser');
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    
    let userBookings = bookings;
    if (currentUser) {
        userBookings = bookings.filter(booking => true); // In real app, filter by user
    }

    const bookingList = document.getElementById('bookingList');
    if (userBookings.length === 0) {
        bookingList.innerHTML = '<p>No bookings found.</p>';
    } else {
        bookingList.innerHTML = userBookings.map(booking => `
            <div class="booking-item">
                <h4>${booking.trainName}</h4>
                <p><strong>${booking.departure}</strong> → <strong>${booking.arrival}</strong></p>
                <p>Passenger: ${booking.passengerName} | Seats: ${booking.seats}</p>
                <p>Booked: ${booking.bookingDate} | Status: <span class="status-${booking.status}">${booking.status.toUpperCase()}</span></p>
                <button class="btn cancel-btn" onclick="cancelBooking(${booking.id})">Cancel</button>
            </div>
        `).join('');
    }
}

function cancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings = bookings.filter(booking => booking.id != bookingId);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        loadBookings();
        alert('Booking cancelled successfully!');
    }
}
