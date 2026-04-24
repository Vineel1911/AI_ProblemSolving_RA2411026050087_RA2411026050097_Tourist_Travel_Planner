document.addEventListener('DOMContentLoaded', () => {
    let cities = []; // Now stores objects: { name: 'City', lat: 12.3, lon: 45.6 }

    const cityInput = document.getElementById('city-name');
    const addCityBtn = document.getElementById('add-city-btn');
    const cityTags = document.getElementById('city-tags');
    const matrixSection = document.getElementById('matrix-section');
    const tableHeaderRow = document.getElementById('table-header-row');
    const tableBody = document.getElementById('table-body');
    const calculateBtn = document.getElementById('calculate-btn');
    const resetBtn = document.getElementById('reset-btn');
    const resultSection = document.getElementById('result-section');
    const routeDisplay = document.getElementById('route-display');
    const distanceValue = document.getElementById('distance-value');

    // Add City
    addCityBtn.addEventListener('click', addCity);
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addCity();
    });

    async function addCity() {
        const cityName = cityInput.value.trim();
        if (!cityName) return;

        if (cities.some(c => c.name.toLowerCase() === cityName.toLowerCase())) {
            alert('City already added!');
            return;
        }

        // Set loading state
        const originalBtnText = addCityBtn.textContent;
        addCityBtn.textContent = 'Searching...';
        addCityBtn.disabled = true;
        cityInput.disabled = true;

        try {
            // Geocode the city using Nominatim (OpenStreetMap)
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`);
            const data = await response.json();

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                // Use the returned display name for better formatting, or keep the user's input
                const formattedName = data[0].name || cityName;

                cities.push({ name: formattedName, lat: lat, lon: lon });
                cityInput.value = '';
                
                renderCityTags();
                renderMatrix();
                
                if (cities.length >= 2) {
                    await fetchDistances();
                }
            } else {
                alert(`Could not find coordinates for "${cityName}". Please try a more specific name.`);
            }
        } catch (error) {
            console.error('Error fetching city coordinates:', error);
            alert('Failed to connect to geocoding service. Please check your internet connection.');
        } finally {
            addCityBtn.textContent = originalBtnText;
            addCityBtn.disabled = false;
            cityInput.disabled = false;
            cityInput.focus();
        }
    }

    window.removeCity = function(index) {
        cities.splice(index, 1);
        renderCityTags();
        renderMatrix();
        resultSection.style.display = 'none';
        if (cities.length >= 2) {
            fetchDistances(); // Re-fetch or re-fill based on remaining cities
        }
    };

    function renderCityTags() {
        cityTags.innerHTML = '';
        cities.forEach((city, index) => {
            const tag = document.createElement('div');
            tag.className = 'city-tag';
            tag.innerHTML = `
                ${city.name}
                <span class="remove-city" onclick="removeCity(${index})">&times;</span>
            `;
            cityTags.appendChild(tag);
        });

        if (cities.length >= 2) {
            matrixSection.style.display = 'block';
        } else {
            matrixSection.style.display = 'none';
            resultSection.style.display = 'none';
        }
    }

    function renderMatrix() {
        if (cities.length < 2) return;

        // Header
        tableHeaderRow.innerHTML = '<th></th>';
        cities.forEach(city => {
            const th = document.createElement('th');
            th.textContent = city.name;
            tableHeaderRow.appendChild(th);
        });

        // Body
        tableBody.innerHTML = '';
        cities.forEach((cityRow, i) => {
            const tr = document.createElement('tr');
            const th = document.createElement('th');
            th.textContent = cityRow.name;
            tr.appendChild(th);

            cities.forEach((cityCol, j) => {
                const td = document.createElement('td');
                if (i === j) {
                    td.className = 'disabled';
                    td.textContent = '0';
                } else {
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.min = '0';
                    input.step = '0.1'; // Allow decimals for km
                    input.dataset.row = i;
                    input.dataset.col = j;
                    input.placeholder = 'Loading...';
                    
                    // Keep symmetry if user types manually
                    input.addEventListener('input', (e) => {
                        const val = e.target.value;
                        const symmetricInput = document.querySelector(`input[data-row="${j}"][data-col="${i}"]`);
                        if (symmetricInput && !symmetricInput.dataset.manual) {
                            symmetricInput.value = val;
                        }
                    });
                    
                    input.addEventListener('change', (e) => {
                        e.target.dataset.manual = 'true';
                    });
                    
                    td.appendChild(input);
                }
                tr.appendChild(td);
            });
            tableBody.appendChild(tr);
        });
    }

    async function fetchDistances() {
        if (cities.length < 2) return;

        // OSRM requires coordinates in format: lon,lat;lon,lat;...
        const coords = cities.map(c => `${c.lon},${c.lat}`).join(';');
        
        try {
            // Call OSRM Table API
            const url = `https://router.project-osrm.org/table/v1/driving/${coords}?annotations=distance`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.code === 'Ok' && data.distances) {
                const distances = data.distances; // 2D array of distances in meters
                
                for (let i = 0; i < cities.length; i++) {
                    for (let j = 0; j < cities.length; j++) {
                        if (i !== j) {
                            const input = document.querySelector(`input[data-row="${i}"][data-col="${j}"]`);
                            if (input && !input.dataset.manual) {
                                // Convert meters to kilometers and round to 1 decimal place
                                const km = (distances[i][j] / 1000).toFixed(1);
                                input.value = km;
                                input.placeholder = '';
                            }
                        }
                    }
                }
            } else {
                console.error('OSRM API Error:', data);
            }
        } catch (error) {
            console.error('Error fetching distance matrix:', error);
            // Replace placeholders if failed
            const inputs = document.querySelectorAll('#distance-table input');
            inputs.forEach(input => {
                if(input.placeholder === 'Loading...') input.placeholder = 'Failed';
            });
        }
    }

    // Calculate
    calculateBtn.addEventListener('click', async () => {
        const matrix = [];
        let isValid = true;

        for (let i = 0; i < cities.length; i++) {
            const row = [];
            for (let j = 0; j < cities.length; j++) {
                if (i === j) {
                    row.push(0);
                } else {
                    const input = document.querySelector(`input[data-row="${i}"][data-col="${j}"]`);
                    const val = parseFloat(input.value);
                    if (isNaN(val) || val < 0 || input.value.trim() === '') {
                        isValid = false;
                        input.style.borderColor = 'var(--danger)';
                    } else {
                        input.style.borderColor = 'var(--border-color)';
                        row.push(val);
                    }
                }
            }
            matrix.push(row);
        }

        if (!isValid) {
            alert('Please ensure all distances are fully loaded or entered as valid positive numbers.');
            return;
        }

        try {
            calculateBtn.textContent = 'Calculating...';
            calculateBtn.disabled = true;

            const cityNames = cities.map(c => c.name);

            const response = await fetch('/calculate_route', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    cities: cityNames,
                    distances: matrix
                })
            });

            const data = await response.json();

            if (response.ok) {
                displayResult(data.route, data.distance);
            } else {
                alert(data.error || 'An error occurred.');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to the server.');
        } finally {
            calculateBtn.textContent = 'Calculate Optimal Route';
            calculateBtn.disabled = false;
        }
    });

    function displayResult(route, distance) {
        resultSection.style.display = 'block';
        resultSection.style.animation = 'none';
        setTimeout(() => resultSection.style.animation = '', 10); 

        routeDisplay.innerHTML = '';
        route.forEach((city, index) => {
            const node = document.createElement('div');
            node.className = 'route-node';
            node.textContent = city;
            routeDisplay.appendChild(node);

            if (index < route.length - 1) {
                const arrow = document.createElement('div');
                arrow.className = 'route-arrow';
                arrow.innerHTML = '&#8594;';
                routeDisplay.appendChild(arrow);
            }
        });

        // Add 'km' to the distance display
        distanceValue.textContent = distance.toFixed(1) + ' km';
        
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }

    // Reset
    resetBtn.addEventListener('click', () => {
        if(confirm('Are you sure you want to reset all inputs?')) {
            cities = [];
            cityTags.innerHTML = '';
            matrixSection.style.display = 'none';
            resultSection.style.display = 'none';
            cityInput.value = '';
        }
    });
});
