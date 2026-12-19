<p align="center">
  <img src="docs/banner.svg" alt="CineBook Banner" width="100%" />
</p>

<h1 align="center">CineBook — Movie Ticket Booking System</h1>

<p align="center">
  A full-stack movie ticket booking web application featuring a Flask REST API, MySQL relational schema, interactive seat selection, transactional bookings, and booking history lookup.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License" />
  <img src="https://img.shields.io/badge/Backend-Flask-000000?logo=flask&logoColor=white" alt="Flask" />
  <img src="https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JS-F7DF1E?logo=javascript&logoColor=black" alt="HTML CSS JS" />
</p>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement & Solution](#problem-statement--solution)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Installation & Setup](#installation--setup)
- [Running Locally](#running-locally)
- [Project Structure](#project-structure)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

**CineBook** is a lightweight full-stack movie ticket booking system. The frontend renders movies, showtimes, a seat selection modal, a booking confirmation form, and email-based booking history. The backend runs on **Python Flask** and manages bookings transactionally in **MySQL** (`movie_booking_db`) to help prevent double-booking of seats.

---

## Problem Statement & Solution

| Problem | Proposed Solution |
| --- | --- |
| Manual or non-transactional ticket booking can lead to conflicting seat assignments. | Check and mark seats inside a MySQL transaction (`start_transaction()` / `commit()` / `rollback()`) before inserting a booking record. |
| Users need a simple way to view available shows, seats, and past tickets. | Expose clean JSON REST endpoints paired with a responsive single-page frontend (`index.html`, `script.js`, `style.css`). |

---

## Key Features

- **Now Showing Catalogue** — Fetches movies and metadata (title, genre, duration, rating, language) from MySQL.
- **Showtimes & Availability** — Lists upcoming shows (`show_date >= CURDATE()`) with theatre details, ticket price, and real-time count of unbooked seats.
- **Interactive Seat Selection Modal** — Displays the 100-seat layout (`A1`–`J10`) per show and prevents selecting already-booked seats.
- **Transactional Ticket Booking** — Verifies seat availability, marks selected seats as booked, generates a unique booking reference (`BKGXXXXXXXX`), and inserts the confirmed booking atomically.
- **Booking History Lookup** — Search past bookings by customer email (`GET /api/bookings/<email>`).
- **Seeded Sample Data** — Includes `database/setup.sql` with 5 movies, 3 Pune theatres, 9 shows, and 100 seats per show.

---

## Technology Stack

Verified from `backend/app.py`, `backend/db_config.py`, `database/setup.sql`, and `frontend/index.html`:

- **Backend:** Python, Flask, Flask-CORS, `mysql-connector-python`, `uuid`
- **Database:** MySQL (`movie_booking_db`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Font Awesome 6.4.0, Google Fonts (`Poppins`)

---

## How It Works

1. The browser loads `frontend/index.html`, calling the Flask backend at `http://localhost:5000`.
2. Users browse available movies and upcoming shows fetched from MySQL.
3. Selecting a show opens the seat modal (`GET /api/seats/<show_id>`), showing booked vs. available seats (`A1`–`J10`).
4. Submitting the booking form sends `POST /api/book`; Flask starts a MySQL transaction, verifies none of the requested seats are booked, updates `Seats.is_booked = 1`, inserts a row into `Bookings` with a `BKG` UUID code, and commits.
5. Returning customers can look up bookings by entering their email on the **My Bookings** page.

---

## Architecture

```mermaid
flowchart LR
    U[Customer Browser] --> FE[Frontend: HTML / CSS / JS]
    FE -->|REST JSON| API[Flask API - backend/app.py]
    API --> DB[(MySQL: movie_booking_db)]
    subgraph Tables
      M[Movies]
      T[Theatres]
      S[Shows]
      ST[Seats]
      B[Bookings]
    end
    DB --- M & T & S & ST & B
```

---

## API Endpoints

Verified from `backend/app.py`:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/movies` | Fetch all movies (`movie_id`, `title`, `genre`, `duration`, `rating`, `language`). |
| `GET` | `/api/shows` | Fetch upcoming shows with available seat count (optional `?movie_id=` filter). |
| `GET` | `/api/seats/<show_id>` | Fetch seat map (`A1`–`J10`) and show details for a specific show. |
| `POST` | `/api/book` | Book selected seats transactionally and return a `booking_number`. |
| `GET` | `/api/bookings/<email>` | Fetch booking history ordered by most recent for the given email. |

---

## Database Schema

Defined in `database/setup.sql`:

- **`Movies`** — `movie_id`, `title`, `genre`, `duration`, `rating`, `language`
- **`Theatres`** — `theatre_id`, `name`, `location`, `city`
- **`Shows`** — `show_id`, `movie_id`, `theatre_id`, `show_date`, `show_time`, `total_seats`, `price_per_seat`
- **`Seats`** — `seat_id`, `show_id`, `seat_number`, `is_booked`
- **`Bookings`** — `booking_id`, `booking_number`, `show_id`, `customer_name`, `customer_email`, `customer_phone`, `seat_numbers`, `num_seats`, `total_price`, `booking_time`, `status`

---

## Installation & Setup

**Prerequisites:** Python 3.x and MySQL Server.

1. Clone the repository:
   ```bash
   git clone https://github.com/anushka10-18/Cinema-Ticket-Booking.git
   cd Cinema-Ticket-Booking
   ```

2. Create the database and load the schema + sample data:
   ```sql
   CREATE DATABASE movie_booking_db;
   ```
   Then run `database/setup.sql` in MySQL Workbench or CLI:
   ```bash
   mysql -u root -p movie_booking_db < database/setup.sql
   ```

3. Update `backend/db_config.py` with your local MySQL credentials (`host`, `user`, `password`, `database`).

4. Install Python dependencies (note: `backend/requirements.txt` is currently empty in this repo):
   ```bash
   pip install flask flask-cors mysql-connector-python
   ```

---

## Running Locally

1. Start the Flask backend server:
   ```bash
   cd backend
   python app.py
   ```
   The API runs at `http://localhost:5000`.

2. Open `frontend/index.html` in your browser (or serve `frontend/` using VS Code Live Server / `python -m http.server 8000`).

---

## Project Structure

```text
Cinema-Ticket-Booking/
├── LICENSE                 # MIT License
├── README.md               # Project documentation
├── docs/
│   └── banner.svg          # Repository banner
├── backend/
│   ├── app.py              # Flask REST API routes & booking transaction logic
│   ├── db_config.py        # MySQL connection configuration & query helper
│   └── requirements.txt    # Empty placeholder (see Installation section)
├── database/
│   └── setup.sql           # Schema creation & sample data seed script
└── frontend/
    ├── index.html          # Main UI, seat modal & booking form
    ├── script.js           # Frontend API calls & modal interactions
    └── style.css           # Responsive UI styling
```

---

## Future Improvements

- Move database credentials from `backend/db_config.py` into environment variables (`.env`) and populate `backend/requirements.txt`.
- Use parameterized queries consistently across all routes and validate seat totals on the server.
- Add user authentication, seat-row locking (`SELECT ... FOR UPDATE`), ticket cancellation, and online payment integration.
- Add email confirmation and downloadable PDF/QR tickets.

---

## Contributing

Contributions are welcome! Fork the repo, create a branch (`git checkout -b feature/your-feature`), commit your changes, and open a Pull Request.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
