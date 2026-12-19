-- =============================================
-- MOVIE TICKET BOOKING SYSTEM
-- =============================================

USE movie_booking_db;

DROP TABLE IF EXISTS Bookings;
DROP TABLE IF EXISTS Seats;
DROP TABLE IF EXISTS Shows;
DROP TABLE IF EXISTS Movies;
DROP TABLE IF EXISTS Theatres;

-- Table: Movies
CREATE TABLE Movies (
    movie_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    genre VARCHAR(50),
    duration INT,
    rating VARCHAR(10),
    language VARCHAR(30)
);

-- Table: Theatres
CREATE TABLE Theatres (
    theatre_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(100),
    city VARCHAR(50)
);

-- Table: Shows
CREATE TABLE Shows (
    show_id INT PRIMARY KEY AUTO_INCREMENT,
    movie_id INT,
    theatre_id INT,
    show_date DATE,
    show_time TIME,
    total_seats INT DEFAULT 100,
    price_per_seat DECIMAL(10,2) DEFAULT 250,
    FOREIGN KEY (movie_id) REFERENCES Movies(movie_id),
    FOREIGN KEY (theatre_id) REFERENCES Theatres(theatre_id)
);

-- Table: Seats
CREATE TABLE Seats (
    seat_id INT PRIMARY KEY AUTO_INCREMENT,
    show_id INT,
    seat_number VARCHAR(5),
    is_booked BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (show_id) REFERENCES Shows(show_id)
);

-- Table: Bookings
CREATE TABLE Bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    booking_number VARCHAR(20),
    show_id INT,
    customer_name VARCHAR(100),
    customer_email VARCHAR(100),
    customer_phone VARCHAR(15),
    seat_numbers VARCHAR(200),
    num_seats INT,
    total_price DECIMAL(10,2),
    booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'CONFIRMED',
    FOREIGN KEY (show_id) REFERENCES Shows(show_id)
);

-- Insert Movies
INSERT INTO Movies (movie_id, title, genre, duration, rating, language) VALUES
(1, 'Deadpool 3', 'Action', 127, 'Adult', 'English'),
(2, 'Kalki 2898 AD', 'Sci-Fi', 180, 'U/A', 'Telugu'),
(3, 'Inside Out 2', 'Animation', 96, 'U', 'Hindi'),
(4, 'Stree 2', 'Comedy', 145, 'U/A', 'Hindi'),
(5, 'The Garfield Movie', 'Animation', 101, 'U', 'English');

-- Insert Theatres
INSERT INTO Theatres (theatre_id, name, location, city) VALUES
(1, 'PVR Phoenix Mall', 'Viman Nagar', 'Pune'),
(2, 'INOX Amanora Mall', 'Hadapsar', 'Pune'),
(3, 'Cinepolis Seasons Mall', 'Magarpatta', 'Pune');

-- Insert Shows
INSERT INTO Shows (show_id, movie_id, theatre_id, show_date, show_time, price_per_seat) VALUES
(1, 1, 1, CURDATE(), '18:30:00', 320),
(2, 1, 1, CURDATE(), '21:00:00', 320),
(3, 2, 1, CURDATE(), '15:00:00', 280),
(4, 2, 2, CURDATE(), '19:00:00', 280),
(5, 3, 2, CURDATE(), '11:00:00', 200),
(6, 1, 3, CURDATE() + 1, '18:30:00', 320),
(7, 2, 3, CURDATE() + 1, '21:00:00', 280),
(8, 4, 1, CURDATE() + 2, '20:00:00', 250),
(9, 5, 2, CURDATE() + 2, '10:30:00', 180);

-- Insert seats for show 1 (A1 to J10)
INSERT INTO Seats (show_id, seat_number, is_booked) VALUES
(1, 'A1', 0), (1, 'A2', 0), (1, 'A3', 0), (1, 'A4', 0), (1, 'A5', 0),
(1, 'A6', 0), (1, 'A7', 0), (1, 'A8', 0), (1, 'A9', 0), (1, 'A10', 0),
(1, 'B1', 0), (1, 'B2', 0), (1, 'B3', 0), (1, 'B4', 0), (1, 'B5', 0),
(1, 'B6', 0), (1, 'B7', 0), (1, 'B8', 0), (1, 'B9', 0), (1, 'B10', 0),
(1, 'C1', 0), (1, 'C2', 0), (1, 'C3', 0), (1, 'C4', 0), (1, 'C5', 0),
(1, 'C6', 0), (1, 'C7', 0), (1, 'C8', 0), (1, 'C9', 0), (1, 'C10', 0),
(1, 'D1', 0), (1, 'D2', 0), (1, 'D3', 0), (1, 'D4', 0), (1, 'D5', 0),
(1, 'D6', 0), (1, 'D7', 0), (1, 'D8', 0), (1, 'D9', 0), (1, 'D10', 0),
(1, 'E1', 0), (1, 'E2', 0), (1, 'E3', 0), (1, 'E4', 0), (1, 'E5', 0),
(1, 'E6', 0), (1, 'E7', 0), (1, 'E8', 0), (1, 'E9', 0), (1, 'E10', 0),
(1, 'F1', 0), (1, 'F2', 0), (1, 'F3', 0), (1, 'F4', 0), (1, 'F5', 0),
(1, 'F6', 0), (1, 'F7', 0), (1, 'F8', 0), (1, 'F9', 0), (1, 'F10', 0),
(1, 'G1', 0), (1, 'G2', 0), (1, 'G3', 0), (1, 'G4', 0), (1, 'G5', 0),
(1, 'G6', 0), (1, 'G7', 0), (1, 'G8', 0), (1, 'G9', 0), (1, 'G10', 0),
(1, 'H1', 0), (1, 'H2', 0), (1, 'H3', 0), (1, 'H4', 0), (1, 'H5', 0),
(1, 'H6', 0), (1, 'H7', 0), (1, 'H8', 0), (1, 'H9', 0), (1, 'H10', 0),
(1, 'I1', 0), (1, 'I2', 0), (1, 'I3', 0), (1, 'I4', 0), (1, 'I5', 0),
(1, 'I6', 0), (1, 'I7', 0), (1, 'I8', 0), (1, 'I9', 0), (1, 'I10', 0),
(1, 'J1', 0), (1, 'J2', 0), (1, 'J3', 0), (1, 'J4', 0), (1, 'J5', 0),
(1, 'J6', 0), (1, 'J7', 0), (1, 'J8', 0), (1, 'J9', 0), (1, 'J10', 0);

-- Copy seats to other shows
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 2, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 3, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 4, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 5, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 6, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 7, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 8, seat_number, 0 FROM Seats WHERE show_id = 1;
INSERT INTO Seats (show_id, seat_number, is_booked) SELECT 9, seat_number, 0 FROM Seats WHERE show_id = 1;

-- Show final counts
SELECT 'Movies' AS TableName, COUNT(*) AS Total FROM Movies
UNION SELECT 'Theatres', COUNT(*) FROM Theatres
UNION SELECT 'Shows', COUNT(*) FROM Shows
UNION SELECT 'Seats', COUNT(*) FROM Seats
UNION SELECT 'Bookings', COUNT(*) FROM Bookings;