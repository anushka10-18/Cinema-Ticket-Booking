from flask import Flask, request, jsonify
from flask_cors import CORS
from db_config import get_db_connection, execute_query
import uuid

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

@app.route('/api/movies', methods=['GET'])
def get_movies():
    """Get all movies"""
    query = "SELECT movie_id, title, genre, duration, rating, language FROM Movies"
    movies = execute_query(query, fetch_all=True)
    return jsonify({'success': True, 'data': movies})

@app.route('/api/shows', methods=['GET'])
def get_shows():
    """Get available shows (can filter by movie_id)"""
    movie_id = request.args.get('movie_id')
    
    query = """
        SELECT 
            s.show_id, 
            m.title as movie_title, 
            m.movie_id, 
            t.name as theatre_name, 
            t.location, 
            DATE(s.show_date) as show_date,
            TIME(s.show_time) as show_time,
            s.price_per_seat,
            (SELECT COUNT(*) FROM Seats WHERE show_id = s.show_id AND is_booked = 0) as available_seats
        FROM Shows s
        JOIN Movies m ON s.movie_id = m.movie_id
        JOIN Theatres t ON s.theatre_id = t.theatre_id
        WHERE s.show_date >= CURDATE()
    """
    
    if movie_id:
        query += f" AND s.movie_id = {int(movie_id)}"
    
    query += " ORDER BY s.show_date, s.show_time"
    
    shows = execute_query(query, fetch_all=True)
    
    # Convert date and time objects to strings for JSON serialization
    if shows:
        for show in shows:
            if show.get('show_date'):
                show['show_date'] = str(show['show_date'])
            if show.get('show_time'):
                show['show_time'] = str(show['show_time'])
    
    return jsonify({'success': True, 'data': shows})

@app.route('/api/seats/<int:show_id>', methods=['GET'])
def get_seats(show_id):
    """Get seat layout for a specific show"""
    query = """
        SELECT seat_number, is_booked 
        FROM Seats 
        WHERE show_id = %s 
        ORDER BY seat_number
    """
    seats = execute_query(query, (show_id,), fetch_all=True)
    
    show_query = """
        SELECT 
            s.show_id, 
            m.title, 
            t.name, 
            t.location, 
            DATE(s.show_date) as show_date,
            TIME(s.show_time) as show_time, 
            s.price_per_seat
        FROM Shows s
        JOIN Movies m ON s.movie_id = m.movie_id
        JOIN Theatres t ON s.theatre_id = t.theatre_id
        WHERE s.show_id = %s
    """
    show_details = execute_query(show_query, (show_id,), fetch_one=True)
    
    # Convert date and time objects to strings for JSON serialization
    if show_details:
        if show_details.get('show_date'):
            show_details['show_date'] = str(show_details['show_date'])
        if show_details.get('show_time'):
            show_details['show_time'] = str(show_details['show_time'])
    
    return jsonify({
        'success': True, 
        'seats': seats,
        'show_details': show_details
    })

@app.route('/api/book', methods=['POST'])
def book_tickets():
    """Book tickets"""
    data = request.json
    
    show_id = data.get('show_id')
    customer_name = data.get('customer_name')
    customer_email = data.get('customer_email')
    customer_phone = data.get('customer_phone')
    seat_list = data.get('seat_list')
    total_amount = data.get('total_amount')
    
    connection = get_db_connection()
    cursor = connection.cursor()
    
    try:
        connection.start_transaction()
        
        seat_list_array = seat_list.split(',')
        placeholders = ','.join(['%s'] * len(seat_list_array))
        
        check_query = f"""
            SELECT COUNT(*) as booked_count 
            FROM Seats 
            WHERE show_id = %s AND seat_number IN ({placeholders}) AND is_booked = 1
        """
        cursor.execute(check_query, [show_id] + seat_list_array)
        result = cursor.fetchone()
        
        if result[0] > 0:
            connection.rollback()
            return jsonify({'status': 'error', 'message': 'Some seats are already booked!'})
        
        update_query = f"""
            UPDATE Seats SET is_booked = 1 
            WHERE show_id = %s AND seat_number IN ({placeholders})
        """
        cursor.execute(update_query, [show_id] + seat_list_array)
        
        booking_number = f"BKG{uuid.uuid4().hex[:8].upper()}"
        num_seats = len(seat_list_array)
        
        insert_query = """
            INSERT INTO Bookings (booking_number, show_id, customer_name, customer_email, 
                                  customer_phone, seat_numbers, num_seats, total_price, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'CONFIRMED')
        """
        cursor.execute(insert_query, (booking_number, show_id, customer_name, customer_email,
                                       customer_phone, seat_list, num_seats, total_amount))
        
        connection.commit()
        
        return jsonify({
            'status': 'success', 
            'message': 'Booking confirmed successfully!',
            'booking_number': booking_number,
            'booking_id': cursor.lastrowid
        })
        
    except Exception as e:
        connection.rollback()
        return jsonify({'status': 'error', 'message': str(e)})
    finally:
        cursor.close()
        connection.close()

@app.route('/api/bookings/<string:email>', methods=['GET'])
def get_bookings(email):
    """Get booking history for a customer"""
    query = """
        SELECT b.booking_number, m.title, t.name, t.location, DATE(s.show_date) as show_date, 
               TIME(s.show_time) as show_time, b.seat_numbers, b.num_seats, b.total_price, 
               b.booking_time, b.status
        FROM Bookings b
        JOIN Shows s ON b.show_id = s.show_id
        JOIN Movies m ON s.movie_id = m.movie_id
        JOIN Theatres t ON s.theatre_id = t.theatre_id
        WHERE b.customer_email = %s
        ORDER BY b.booking_time DESC
    """
    bookings = execute_query(query, (email,), fetch_all=True)
    
    # Convert date and time objects to strings for JSON serialization
    if bookings:
        for booking in bookings:
            if booking.get('show_date'):
                booking['show_date'] = str(booking['show_date'])
            if booking.get('show_time'):
                booking['show_time'] = str(booking['show_time'])
            if booking.get('booking_time'):
                booking['booking_time'] = str(booking['booking_time'])
    
    return jsonify({'success': True, 'data': bookings})

if __name__ == '__main__':
    print("🚀 Starting Movie Ticket Booking System Backend...")
    print("📡 Server running at http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)