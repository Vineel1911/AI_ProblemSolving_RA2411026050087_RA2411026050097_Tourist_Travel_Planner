import itertools
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

def solve_tsp(cities, distance_matrix):
    n = len(cities)
    if n == 0:
        return [], 0
    if n == 1:
        return [cities[0], cities[0]], 0

    # Since it's a TSP, we need to return to the starting city.
    # We can fix the first city as the start/end point to reduce permutations.
    start_city_index = 0
    other_cities_indices = list(range(1, n))
    
    min_distance = float('inf')
    best_path_indices = []

    # Generate all permutations of the other cities
    for perm in itertools.permutations(other_cities_indices):
        current_distance = 0
        current_path_indices = [start_city_index] + list(perm) + [start_city_index]
        
        # Calculate the total distance for this path
        valid_path = True
        for i in range(len(current_path_indices) - 1):
            from_idx = current_path_indices[i]
            to_idx = current_path_indices[i+1]
            dist = distance_matrix[from_idx][to_idx]
            
            if dist is None or dist < 0:
                valid_path = False
                break
                
            current_distance += dist
            
        if valid_path and current_distance < min_distance:
            min_distance = current_distance
            best_path_indices = current_path_indices

    if min_distance == float('inf'):
        return [], -1 # No valid path found
        
    best_path_cities = [cities[idx] for idx in best_path_indices]
    return best_path_cities, min_distance

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calculate_route', methods=['POST'])
def calculate_route():
    try:
        data = request.get_json()
        cities = data.get('cities', [])
        distance_matrix = data.get('distances', [])
        
        if not cities or not distance_matrix:
            return jsonify({'error': 'Invalid input data'}), 400
            
        if len(cities) != len(distance_matrix):
            return jsonify({'error': 'Matrix size does not match number of cities'}), 400
            
        best_path, min_distance = solve_tsp(cities, distance_matrix)
        
        if min_distance == -1:
            return jsonify({'error': 'No valid path found (check distances)'}), 400
            
        return jsonify({
            'route': best_path,
            'distance': min_distance
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
