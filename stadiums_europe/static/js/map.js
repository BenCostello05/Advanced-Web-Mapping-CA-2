
//Creating map
const map = L.map('map').setView([54.5, 15.2], 4);


L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);


let markers = {};
let outlines = {};
let stadiumsData = {};
let countriesData = {};
let searchData = {};
let searchNumber = 0;
let filterCountry = [];
let outlineLayer;
let markersLayer;
let proximityLayer;
let searchMode = null;
let radiusCircle = null;
let proximityComplete = false;
let areaPoints = [];
let areaPolygon = null;
let cityCount = 0;
let distancePoints = [];
let distanceLayer;
let distanceLine = null;
let distanceComplete = false;
let setCountriesMenu = false;
let areaComplete = false;
let popUpMode = 'info';
let initial_marker_popup = true;
const isMobile = L.Browser.mobile;

console.log('Map Set up');

const togglePanel = document.getElementById('toggleMenu');
const searchPanel = document.getElementById('search-panel');

//Displays the info box menu when the button is clicked in mobile mode - toggles the display style between block and none
togglePanel.addEventListener("click", () => {
    searchPanel.classList.toggle("show");
})


//Initializes the map with all the stadium data and adds the markers to it
async function initMap() {
    showLoading(true);
    try{
        let url = 'api/stadiums';
        let response = await fetch(url);
        if(!response.ok) {
            throw new Error('HTTP ${response.status}: ${response.statusText}');
        }
        let data = await response.json();
        stadiumsData = data.features;
        searchData = stadiumsData;

        url = 'api/countries/countries_with_stadiums';
        response = await fetch(url);
        if(!response.ok) {
            throw new Error('HTTP ${response.status}: ${response.statusText}');
        }
        data = await response.json();
        countriesData = data.features; 
        outlineLayer = L.layerGroup().addTo(map);
        markersLayer = L.layerGroup().addTo(map);

        console.log('Adding Countries to Map');
        addCountriesToMap(countriesData);


    } catch (error) {
        console.error('Error initializing map: ', error);
    } finally{
        showLoading(false);
    }
}

function addCountriesToMap(countries) {
    outlineLayer.clearLayers();

    outlines = {};
    console.log(countries);
    countries.forEach(country => {
        const coords = country.geometry;

        console.log('Adding Countries to Map')
        const outline = L.geoJSON(coords, {
            opacity: 0.4,
            fillOpacity: 0.3,
            fillColor: '#57d503',
            color: '#037603',
        }).addTo(outlineLayer);


        const properties = country.properties;

        const popupcontent = createPopUpContent(properties, "Country");
        outline.bindPopup(popupcontent);
        outlines[outline.id] = outline;

        outline.on('click', (event) => {
            if(isMobile) {
                if(!distanceComplete && !areaComplete && !proximityComplete && searchMode != 'area') {
                    showStadiumsInCountry(country);
                }
            }
            if(searchMode === 'area' && !areaComplete) {
                outline.closePopup();
                mapAreaSearchPoints(event);
            }
            
        })


        outline.on('dblclick', () => {
            if(!distanceComplete && !areaComplete && !proximityComplete && searchMode != 'area') {
                outline.closePopup();
                showStadiumsInCountry(country);
            }
        })

        outline.on('mouseover', () => {
            outline.setStyle({
                weight: 8
            });
        })

        outline.on('mouseout', () => {
            outline.setStyle({
                weight: 1
            });
        })

    })
}

//Adds stadium object markers to the map
//Parameters - the stadium objects you want to display
function addMarkersToMap(stadiums) {
    initial_marker_popup = true;
    console.log("Adding markers to map");
    markersLayer.clearLayers(); //Removes all markers

    markers = {};
    cityCount = stadiums.length;
    document.getElementById('stadiumCount').textContent = cityCount;

    //Loops through all stadium objects in the data
    //ADds a marker to each, creates it;s pop-up information adn binds it to it
    stadiums.forEach(stadium => {
        const coords = stadium.geometry.coordinates;


        console.log('Adding Markers to Map')
        const marker = L.circleMarker([coords[1],coords[0]], {
            radius: 4,
            fillColor: '#00818c',
            color: '#013947',
        }).addTo(markersLayer);

        const properties = stadium.properties;

        const popupcontent = createPopUpContent(properties, "Stadium");
        marker.bindPopup(popupcontent, {
            closeOnClick: false,
        });

        markers[stadium.id] = marker;

        marker.on('click', (event) => {
            
            //Used for nearest and radius search - only runs when map has not completed one of these searches
            if(!proximityComplete) runProximitySearch(stadium)
            
            //Checks to see if the distance calculation has not already been completed and the mode is distance
            if(!distanceComplete && searchMode === 'distance') {
                marker.closePopup();
                mapDistancePoints(event);
            }
        })


        marker.on('mouseover', () => {
            marker.setStyle({
                weight: 6,
                fillcolor: '#013947',
            });
        })

        marker.on('mouseout', () => {
            marker.setStyle({
                weight: 3,
                fillColor: '#00818c',
            });
        })



        marker.on('popupopen', () => {
            //Gets the current markers popup info and button
            const popupinfo = marker.getPopup().getElement().querySelector("#popup-info");
            const infobutton = marker.getPopup().getElement().querySelector("#infobutton");

            infobutton.addEventListener('click', () => {
                if(popUpMode == 'info') {
                    infobutton.textContent = "Stadium Info"
                    popupinfo.textContent = "Loading Weather..."
                    fetchWeatherData(properties.latitude, properties.longitude).then(weather => {
                        const weathercontent = createPopUpContent(weather,"Weather");
                        popupinfo.innerHTML = `${weathercontent}`;
                        popUpMode = 'weather';
                        console.log(popUpMode);
                    })
                }
                else {
                    infobutton.textContent = "Weather"
                    popupinfo.textContent = "Loading Info..."
                    console.log("1");
                    const infocontent = createPopUpContent(properties, "Stadium");
                    console.log(infocontent)
                    popupinfo.innerHTML = `${infocontent}`

                    popUpMode = 'info';
                }
                
            })
        })

        marker.on('popupclose', () => {
            popUpMode = 'info';
        })

    });

    initial_marker_popup = false;

}


async function fetchWeatherData(lat,lng) {
    
    const weatherUrl = `/api/stadiums/weather/?lng=${lng}&lat=${lat}`;
    try {
        const response = await fetch(weatherUrl);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.error || `Request failed (HTTP ${response.status})`);
        }

        return(data)
    } catch (error) {
        console.error('Error fetching weather:', error);
    }
}

//Creates the pop-up information for each marker
//Excludes all information about a stadium that is not known
function createPopUpContent(object, mode) {
    let popup_content = "";
    if (mode=="Stadium"){
        Object.entries(object).forEach(([key,value]) => {
            //Make sure the value is known
            if(value != null && value != "Unknown" && key != "name")
            {
                popup_content += `<p><strong>${key}:</strong> ${value}</p>`;
            }
        });

        if(initial_marker_popup) {
            return `
                <div class="popup">
                    <h3>${object.name}</h3>
                    <div id="popup-info">
                        ${popup_content}
                    </div>
                    <button id="infobutton">Weather</button>
                </div>
            `
        }
        else {
            return popup_content
        }
    }
    else if(mode=="Country"){
        return `
            <div class="popup">
                <h3>${object.name}</h3>
            </div>        
        `
    }
    else if(mode=="Weather") {
        const iconUrl = `https://cdn.aerisapi.com/wxblox/icons/${encodeURIComponent(object["icon"])}`;
        popup_content += `<img id="img" src=${iconUrl} alt=${object["description"]}></img>`;
        popup_content += `<h4><strong>${object["description"]}</strong></h4>`;
        popup_content += `<p><strong>Temperature: </strong>${Number(object["temperature"]).toFixed(1)}°C</p>`;
        popup_content += `<p><strong>Wind Speed:</strong> ${Number(object["wind_speed"])} m/s</p>`;

        return popup_content
        
    }
}

function showStadiumsInCountry(country){
    console.log('Showing stadiums in country')
    outlineLayer.clearLayers();
    filterStadiums(country.properties.name);
    const outline = L.geoJSON(country.geometry, {
        opacity: 0.4,
        fillOpacity: 0.3,
        fillColor: '#57d503',
        color: '#037603',
    }).addTo(outlineLayer);

    if(!searchMode) {
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
        document.getElementById('search-info').innerHTML = `
            Click a Stadium Marker to view it's details <br>
            Filter by: ${country.properties.name}
        `;
        filterCountry = [country];
    }



}

//Sets up the search box - makes it ready for input and to show results.
function setupSearchListener() {
    const url = `api/countries/countries_with_stadiums`;
    let searchTimeout;
    searchNumber = 0;
    searchData = stadiumsData;
    filterCountry = [];
    document.getElementById('searchInput').addEventListener('input', function(e) {
        searchNumber++;
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const query = e.target.value.toLowerCase();
            const resultsDiv = document.getElementById('searchResults');

            //Make sure something is inputted - if not reset map
            if (query.length === 0) {
                resultsDiv.innerHTML = '';
                if (filterCountry.length != 0 ) {
                    console.log(searchData);
                    addCountriesToMap(filterCountry);
                    addMarkersToMap(searchData);
                }
                else {
                    addCountriesToMap(countriesData);
                    markersLayer.clearLayers();
                     document.getElementById('stadiumCount').textContent = 0;
                }
                return;
            }

            //Finds stadiums that includes the search input
            const filtered = searchData.filter(stadium => 
                stadium.properties.name.toLowerCase().includes(query)
            );

            
            //If no stadiums are found
            if (filtered.length === 0) {
                resultsDiv.innerHTML = '<p style="color: #999;">No Stadiums found</p>';
                  outlineLayer.clearLayers();
                
                Object.values(markers).forEach(marker => map.removeLayer(marker));
                 document.getElementById('stadiumCount').textContent = 0;
                markers = {};
            } else {

                countriesFilteredStadiums(filtered, searchNumber);

                resultsDiv.innerHTML = filtered.map(stadium => `
                    <div class="results" onclick="goToStadium(${stadium.id})">
                        <strong>${stadium.properties.name}</strong>
                    </div>
                `).join('');
            
            }
        }, 500)
    });
}


function getCSRFToken() {
    // Try to get from global variable first
    if (window.CSRF_TOKEN) {
        return window.CSRF_TOKEN;
    }

    // Try to get from cookie
    const name = 'csrftoken';
    let cookieValue = null;

    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }

    // Try to get from meta tag
    if (!cookieValue) {
        const csrfMeta = document.querySelector('meta[name=csrf-token]');
        if (csrfMeta) {
            cookieValue = csrfMeta.getAttribute('content');
        }
    }

    return cookieValue || '';
}

async function countriesFilteredStadiums(filteredStadiums, searchId){
    let data;
    try {
        showLoading(true);
        const response = await fetch(
            '/api/countries/countries_with_stadiums/',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json',
                    'X-CSRFToken': getCSRFToken()
                },
                body: JSON.stringify(
                    {filteredStadiums}
                )
            }
        );
        data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);
    } catch (error) {
        status.textContent = error.message;
    }


    if(searchId == searchNumber){
        addCountriesToMap(data.features)
        addMarkersToMap(filteredStadiums);
    }
    showLoading(false);
    
}

//When a stadium is clicked set the map view to that stadium - zooms in on stadium location
function goToStadium(stadiumId) {
    const stadium = stadiumsData.find(c => c.id === stadiumId);
    if (stadium) {
        map.setView([stadium.properties.latitude, stadium.properties.longitude], 20);
        if (markers[stadiumId]) {
            markers[stadiumId].openPopup();
        }
    }
}

//Sets up the reset button
function setupResetListener() {
    document.getElementById('resetBtn').addEventListener('click', resetMap);
}

//Resets the map back to default state for the mode selected
function resetMap(){
    if(searchMode){
        clearResults();
    }
    else {
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
        filterCountry = [];
        searchData = stadiumsData;
        searchNumber = 0;
    }
    map.setView([54.5, 15.2], 4);
    if(searchMode === 'country'){
        document.getElementById('country-filter').selectedIndex = 0;
    }

    const countryMenu = document.getElementById("country-selector");
    if(searchMode !== 'country' && countryMenu.style.display === "block") {
        countryMenu.style.display = "none"; //Remove the country filter selector
    }
    setInfoText();
    addCountriesToMap(countriesData);
    markersLayer.clearLayers();
    document.getElementById('stadiumCount').textContent = 0;
    map.closePopup();
}

//Sets up the web page for each search mode
function setupModeSearch() {
    proximityLayer = L.layerGroup().addTo(map);
    areaLayer = L.layerGroup().addTo(map);
    distanceLayer = L.layerGroup().addTo(map);
    const mode_display = document.getElementById('mode-display');
    const info_display = document.getElementById('show-search');

    const radius_search = document.getElementById('radius-search');
    const nearest_search = document.getElementById('nearest-search');
    const area_search = document.getElementById('area-search');
    const distance_search = document.getElementById('distance-search');

    //Explore Mode
    document.getElementById('explore-search').addEventListener('click', () => {
        if(searchMode){
            mode_display.innerHTML = `
                Mode: Explore
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = `
                <input type="text" id="searchInput" class="search-box" placeholder="Search Stadiums..." style="margin: 2px;">
                <div id="searchResults"></div>
            `;

            setSearchMode(null);
        }
    });
    if(radius_search && nearest_search && area_search && distance_search) {
        //Radius Search
        document.getElementById('radius-search').addEventListener('click', () => {
            if(searchMode != 'radius') {
                mode_display.innerHTML = `
                    Mode: Radius Search     
                `;
                document.getElementById("radius-display").innerHTML = `
                    <label id="radius-control" for="radius-input">
                        <br>Radius (km)
                    <input id="radius-input" type="number" min="1" max="20000" value="100">
                    </label>
                `;
                info_display.innerHTML = '';

                setSearchMode('radius');
            }
        });

        //Nearest Search
        document.getElementById('nearest-search').addEventListener('click', () => {
            if(searchMode != 'nearest') {
                mode_display.innerHTML = `
                    Mode: Nearest Search   
                `;
                document.getElementById("radius-display").innerHTML = '';
                info_display.innerHTML = '';

                setSearchMode('nearest');
            }
        });


        //Area Search
        document.getElementById('area-search').addEventListener('click', () => {
            if(searchMode != 'area') {
                mode_display.innerHTML = `
                    Mode: Area Search   
                `;
                document.getElementById("radius-display").innerHTML = '';
                info_display.innerHTML = '';

                setSearchMode('area');
            }
        });

        //Distance Search
        document.getElementById('distance-search').addEventListener('click', () => {
            if(searchMode != 'distance') {
                mode_display.innerHTML = `
                    Mode: Distance 
                `;
                document.getElementById("radius-display").innerHTML = '';
                info_display.innerHTML = '';

                setSearchMode('distance');
            }
        });
    }

}

//Sets up the system for each search mode
function setSearchMode(mode) {
    searchMode = mode;
    console.log("Mode set", searchMode);
    map.off('click', mapAreaSearchPoints);
    if(!searchMode){
        setupSearchListener();
    }

    if(searchMode === 'area'){
        //Allows the map to be clickable to get 4 points for area
        map.on('click', mapAreaSearchPoints);
    }

    map.getContainer().style.cursor = searchMode ? 'crosshair' : '';

    if(searchMode === 'country') {
        runSetCountryMenu();
        map.getContainer().style.cursor = '';
    }
    setInfoText();
    clearResults();
    resetMap();
}

//Sets the text in the info box depending on the search mode that is selected
function setInfoText(){
    const search_info = document.getElementById('search-info');
    switch (searchMode) {
        case 'radius':
            search_info.innerHTML = `
                Click a Stadium marker to get stadiums in the selected radius
            `;
            return;

        case 'nearest':
            search_info.innerHTML = `
                Click a Stadium marker to get the 10 nearest stadiums
            `;
            return;

        case 'area':
            search_info.innerHTML = `
                Click 4 points to create an area
            `;
            return;
        
        case 'distance':
            search_info.innerHTML = `
                Click 2 markers to get the distance between them in KM
            `;
            return;
        case 'country':
            search_info.innerHTML = `
                Select a country to filter by
            `;
            return;
        default:
            search_info.innerHTML = `
                Click a Stadium Marker to view it's details <br>
                Filter by: All Countries
            `;
            return;
            
    }
}

//Runs the nearest and radius search
//Nearest - Finds the 10 nearest stadiums to the selected stadium
//Radius - Finds all stadiums within a certain radius of the selected stadium
//API Endpoint used - api/stadiums/radius/ or api/stadiums/nearest/
//Parameters: Latitude and Longitude of selected stadium object
async function runProximitySearch(stadium) {
    if (searchMode === null || searchMode === 'area' || searchMode === 'distance' || searchMode === 'country') return;
    console.log("Running proximity mode:", searchMode);
    let radiusKm = 0;
    const lat = stadium.properties.latitude;
    const lng = stadium.properties.longitude;
    const isRadiusSearch = searchMode === 'radius';
    if(isRadiusSearch) {
        radiusKm = Number(document.getElementById('radius-input').value);
    }
    
    const status = document.getElementById('search-info');

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        status.textContent = `${stadium.properties.name} has invalid coordinates in the API response.`;
        return;
    }
    
    //Make sure radius is a valid number adn is between 0 and 20000
    if (isRadiusSearch && (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 20000)) {
        status.textContent = 'Enter a radius greater than 0 and no more than 20000 km.';
        return;
    }
    

    status.textContent = 'Searching…';
    try {

        //Creates url depending on search mode
        let url = "/api/stadiums/";
        if(isRadiusSearch) {
            url += `radius/?lat=${lat}&lng=${lng}&distance=${radiusKm}`;
        }
        else {
            url += `nearest/?lat=${lat}&lng=${lng}`;
        }

        //Makes a api call
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        const stadiums = data.stadiums.features;
        const heading = isRadiusSearch
            ? `${data.total_found - 1} stadiums within ${data.radius_km} km of ${stadium.properties.name}`
            : `10 nearest stadiums to ${stadium.properties.name}`;
        
        //Sets a marker at the selected stadium point
        const point_marker = L.circleMarker([lat, lng], {fillColor: '#5eff00', color: '#319705',}).addTo(proximityLayer);
        point_marker.on('click', () => {
            map.setView([lat, lng], Math.max(map.getZoom(), 7), { animate: false });
            markers[stadium.id].openPopup();
        });
        status.textContent = '';
        if (isRadiusSearch) {
            //If doing radius search
            //Slice data to after the first object to not include selected stadium object
            showResults(stadiums.slice(1,), heading);
            console.log("Setting radius results");

            //Maps zooms in on point selected, creates a circle marker to display radius and keeps it in view
            map.setView([lat, lng], Math.max(map.getZoom(), 6), { animate: false });
            radiusCircle = L.circle([lat, lng], {
                radius: radiusKm * 1000,
                color: '#195b87',
                fillOpacity: 0.08,
                interactive: false
            }).addTo(map);
            map.fitBounds(radiusCircle.getBounds(), {
                padding: [30, 30],
                animate: false
            });
            map.setView([lat, lng], map.getZoom(), { animate: false });
            countriesFilteredStadiums(stadiums, 0);
            markers[stadium.id].openPopup();
        } else {
            //If doing nearest search 
            //Slice data to after the first object to not include selected stadium object
            showResults(stadiums.slice(1,11), heading);
            countriesFilteredStadiums(stadiums, 0);
            //Zooms map into the selected stadium object nad displays markers above the nearest stadiums
            map.setView([lat, lng], Math.max(map.getZoom(), 8), { animate: false });
            /*
            stadiums.slice(1,11).forEach((stadium) => 
                {
                    const marker2 = L.marker([stadium.properties.latitude, stadium.properties.longitude]).addTo(proximityLayer);
                    marker2.on('click', () => {
                        map.setView([stadium.properties.latitude, stadium.properties.longitude], Math.max(map.getZoom(), 7), { animate: false });
                        markers[stadium.id].openPopup();
                    });
                }
            );
            */
        }
        proximityComplete = true; //To keep track if it has been completed or not so it does not run again
    } catch (error) {
        status.textContent = error.message;
    }
}

//Runs the area search - Finds stadiums within a certain area
//API Endpoint used - /api/stadiums/within_bounds
async function runAreaSearch(){
    if(searchMode !== 'area') return;
    console.log("Running area search:");

    let invalidPoint = false;
    const status = document.getElementById('search-info');

    //Makes sure all the points selected are valid
    areaPoints.forEach((point, index) => {
        if(!Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
            status.textContent = `Point ${index + 1} has invalid coordinates in the API response.`;
            invalidPoint = True
        }
    })

    if(invalidPoint){
        return
    }

    //Makes sure there is 4 points selected
    if(areaPoints.length !== 4) {
        status.textContent = `${areaPoints.length} points selected - 4 points required`;
        return;
    }

    status.textContent = 'Searching…';
    try {

        let url = `/api/stadiums/within_bounds/?points=${encodeURIComponent(JSON.stringify(areaPoints))}`;
        let heading;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  

        const stadiums = data.stadiums.features;
        if(stadiums.length === 0) {
            heading = `No Stadiums Found`;
        }
        else {
            heading = `Stadiums found`;
        }    
        status.textContent = '';
        showResults(stadiums,heading);
        //Adds a polygon in green connecting all 4 points to display the area searched
        //Zooms into it and makes sure it fits screen
        countriesFilteredStadiums(stadiums, 0);
        areaPolygon = L.polygon(areaPoints, {
            color: '#228719',
            fillOpacity: 0.08,
            interactive: false
        }).addTo(areaLayer);
        map.fitBounds(areaPolygon.getBounds(), {
                padding: [30, 30],
                animate: false
        });
        
    } catch (error) {
        status.textContent = error.message;
    } finally {
        areaComplete = true;
    }

}

//Runs the distance search - Finds the distance between two stadium objects
//Api Endpoint called - /api/stadiums/distance
async function runDistanceCheck() {
    if(searchMode !== 'distance') return;
    console.log("Finding distance");

    let invalidPoint = false;
    const status = document.getElementById('search-info');

    //Checks that the 2 points are valid coordinates
    distancePoints.forEach((point, index) => {
        if(!Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
            status.textContent = `Point ${index + 1} has invalid coordinates in the API response.`;
            invalidPoint = True
        }
    })

    if(invalidPoint){
        return
    }

    //Checks if 2 points have been selected
    if(distancePoints.length !== 2) {
        status.textContent = `${distancePoints.length} points selected - 2 points required`;
        return;
    }

    status.textContent = 'Calculating…';
    try {

        let url = `/api/stadiums/distance/?points=${encodeURIComponent(JSON.stringify(distancePoints))}`;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  

        const distance_km = data.distance_km;
        
        status.textContent = '';
        document.getElementById('show-results').innerHTML = `Distance is ${distance_km}km`
        
        //Creates a line between the two points and zooms into it on the map
        distanceLine = L.polyline(distancePoints, {
                color: '#ff0000',
                interactive: false
            }).addTo(distanceLayer);
        
        map.fitBounds(distanceLine.getBounds(), {
                padding: [30, 30],
                animate: false
        });
        
    } catch (error) {
        status.textContent = error.message;
    } finally {
        distanceComplete = true;
    }
}

//Sets the country filter menu with the countries that have stadiums in them
//API Endpoint used - /api/countries/countries_with_stadiums
async function runSetCountryMenu() {
    if(searchMode !== 'country') return;
    console.log("Running country filter:");

    const countryMenu = document.getElementById('country-filter');
    const status = document.getElementById('search-info');

    //Makes sure countries do not duplicate in the selector
    if(setCountriesMenu === true) return;

    //If a option is selected runs the filter
    countryMenu.addEventListener('change', function() {
        //filterStadiums(this.value);
    })


    let option;
    try {
        let url = `/api/countries/countries_with_stadiums`;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        //Adds the countries as options to the selector
        data.forEach( country => {
            option = document.createElement('option');
            option.textContent = country;
            option.value = country;
            countryMenu.append(option);
        })

        setCountriesMenu = true;
        
    } catch (error) {
        status.textContent = error.message;
    }


}

//Runs the filter - Gets all stadiums within a certain country
//API Endpoint Used - /apu/stadiums/
async function filterStadiums(country) {
    //if(searchMode !== 'country' || setCountriesMenu === false) return;
    console.log("Filtering Stadiums");

    const status = document.getElementById('search-info');

    showLoading(true);
    try {
        let url;
        //If option is all stadiums - all stadiums show up
        //If a country is selected the filter will run
        if(country === 'All')
        {
            url = `/api/stadiums/`
        } else {
            url = `/api/stadiums/?country=${country}`;
        }
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        addMarkersToMap(data.features);
        searchData = data.features;
        
    } catch (error) {
        status.textContent = error.message;
    }
    showLoading(false);

}

//Displays a marker at each selected point by the user for the area search and stores them.
function mapAreaSearchPoints(event){
    if(searchMode !== 'area') return;
    areaPoints.push([event.latlng.lat, event.latlng.lng]);
    const marker = L.circleMarker([event.latlng.lat, event.latlng.lng], {
        radius: 4,
        fillColor: '#ff2600',
        color: '#972705',
        interactive: false,
    }).addTo(areaLayer);

    //Once 4 points have been selected it will run the area search
    if(areaPoints.length === 4){
        map.off('click',mapAreaSearchPoints);
        runAreaSearch();
    }
}

//Displays a marker at each user selected stadium marker when in distance mode and stores them
function mapDistancePoints(event){
    if(searchMode !== 'distance') return;
    distancePoints.push([event.latlng.lat, event.latlng.lng]);
    const marker = L.circleMarker([event.latlng.lat, event.latlng.lng], {
        radius: 6,
        fillColor: '#ff2600',
        color: '#972705',
        interactive: false,
    }).addTo(distanceLayer);

    //Once 2 points have been selected it will run the distance check
    if(distancePoints.length === 2) {
        runDistanceCheck();
    }
}

//This displays the results found as part of the area,nearest and radius search in the info box
function showResults(stadiums, heading) {
    console.log("Displaying results");
    let text;
    const results = document.getElementById('show-results');
    results.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = heading;
    results.append(title);
    //Depending on if it is area or nearest/radius the distance will also be shown
    if(searchMode === 'area'){
        text = (stadium) => `${stadium.properties.name}`;
    }
    else {
        text = (stadium) => `${stadium.properties.name} — ${stadium.distance_km} km`;
    }
    const list = document.createElement('ol');
    //Makes the list of stadiums displayed clickable - when clicked the map will zoom and center in on the stadium
    stadiums.forEach((stadium) => {
        const item = document.createElement('li');
        item.textContent = text(stadium);
        item.onclick = function() 
            {
                map.setView([stadium.properties.latitude, stadium.properties.longitude], Math.max(map.getZoom(), 7), { animate: false });
                markers[stadium.id].openPopup();
            };
        list.append(item);
    });
    results.append(list);
}

//Clears all variables and html elements back to default
function clearResults() {
    if (radiusCircle) map.removeLayer(radiusCircle);
    areaLayer?.clearLayers();
    distanceLayer?.clearLayers();
    radiusCircle = null;
    distanceLine = null;
    areaPolygon = null;
    proximityLayer?.clearLayers();
    proximityComplete = false;
    distanceComplete = false;
    areaComplete = false;
    document.getElementById('show-results').replaceChildren();
    areaPoints = [];
    distancePoints = [];
    if(searchMode === 'area'){
        map.on('click', mapAreaSearchPoints)
    }
}

//Used to display a loading element when api calls are running
function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

//Runs the initialized map and set up functions when the map is loaded.
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing map...');
    initMap();
    console.log('Setting up Search Box');
    setupSearchListener();
    setupResetListener();
    setupModeSearch();
});
