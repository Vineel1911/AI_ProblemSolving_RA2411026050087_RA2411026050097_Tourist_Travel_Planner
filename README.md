# Tourist Travel Planner

A complete UI-based web application for solving the Travelling Salesman Problem (TSP).

## Features
- **Dynamic City Addition:** Add multiple tourist destinations dynamically.
- **Interactive Distance Matrix:** Auto-generated symmetric distance matrix grid.
- **TSP Calculation:** Finds the optimal route returning to the starting point.
- **Modern UI:** Glassmorphism design with responsive elements and basic animations.

## Tech Stack
- Frontend: HTML5, CSS3, JavaScript
- Backend: Python (Flask)

## Project Structure
```
/Tourist Travel Planner
│
├── app.py                 # Flask Backend logic and TSP solver
├── requirements.txt       # Python dependencies
│
├── templates/
│   └── index.html         # Main Frontend HTML page
│
└── static/
    ├── css/
    │   └── style.css      # Custom styles and animations
    └── js/
        └── script.js      # Frontend logic, matrix rendering, and API calls
```

## Step-by-Step Instructions to Run Locally

1. **Install Python:** Ensure you have Python 3.7+ installed on your computer.
2. **Open Terminal/Command Prompt:** Navigate to this project folder.
3. **(Optional but Recommended) Create a Virtual Environment:**
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
4. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
5. **Run the Application:**
   ```bash
   python app.py
   ```
6. **Open in Browser:** Go to `http://127.0.0.1:5000/`

## Sample Test Input

**Cities to Add:**
1. Paris
2. London
3. Berlin
4. Rome

**Distance Matrix:**
|        | Paris | London | Berlin | Rome |
|--------|-------|--------|--------|------|
| Paris  |   0   |   344  |  1054  | 1105 |
| London |  344  |   0    |  932   | 1435 |
| Berlin | 1054  |  932   |   0    | 1184 |
| Rome   | 1105  | 1435   |  1184  |   0  |

*(Note: The grid is symmetric. When you enter a distance from Paris to London, the London to Paris distance will auto-fill.)*

**Expected Output:**
- Optimal Route: Paris → London → Berlin → Rome → Paris (or reverse)
- Total Minimum Distance: 3565
