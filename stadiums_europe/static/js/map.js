
//Creating map
const map = L.map('map').setView([54.5, 15.2], 4);


L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

//Stores the stadiums markers and outlines
let markers = {};
let outlines = {};

//Stores the original stadiums and countries data
let stadiumsData = {};
let countriesData = {};

//Stores the stadium data used for searching
let searchData = {};
let searchNumber = 0; //what search number we are at so no previous searches run
let filterCountry = []; //What country the search is filtered by

//The different layers to store the leaflet elements for that mode 
let outlineLayer;
let markersLayer;
let proximityLayer;
let distanceLayer;

let searchMode = null; //Keep track of search mode

//Stores the radius circle , distance line and area polygon created in their respective modes
let radiusCircle = null;
let distanceLine = null;
let areaPolygon = null;

//Stores if the proximity,distance and area modes have completed so certain functions do not run
let proximityComplete = false;
let distanceComplete = false;
let areaComplete = false;

//Lists for storing the area and distance points selected
let areaPoints = [];
let distancePoints = [];

let stadiumCount = 0; //Keeps track of the amount of stadiums found at a time

//Keeps track of what popup mode the application is in and if the popup is being created initially
let popUpMode = 'info';
let initial_marker_popup = true;

const isMobile = L.Browser.mobile; //Checks to see if browser is mobile

console.log('Map Set up');

const togglePanel = document.getElementById('toggleMenu');
const searchPanel = document.getElementById('search-panel');

//Displays the info box menu when the button is clicked in mobile mode - toggles the search panel between te different css styles so it appears and disappears from screen
togglePanel.addEventListener("click", () => {
    searchPanel.classList.toggle("show");
})


//Initializes the map with all the countries outline and get all stadiums data
async function initMap() {
    showLoading(true);
    try{
        //Gets all stadiums data
        let url = 'api/stadiums';
        let response = await fetch(url);
        if(!response.ok) {
            throw new Error('HTTP ${response.status}: ${response.statusText}');
        }
        let data = await response.json();
        stadiumsData = data.features; //Stores the stadiums data
        searchData = stadiumsData; //Sets the search data to all stadiums data to begin with
        
        //Gets all countries that have stadiums 
        url = 'api/countries/countries_with_stadiums';
        response = await fetch(url);
        if(!response.ok) {
            throw new Error('HTTP ${response.status}: ${response.statusText}');
        }
        data = await response.json();
        countriesData = data.features; //Stores the countries' data

        //Creates layers for country outlines and stadium markers
        outlineLayer = L.layerGroup().addTo(map);
        markersLayer = L.layerGroup().addTo(map);

        console.log('Adding Countries to Map');
        addCountriesToMap(countriesData); //Adds country outlines to map - passes the countries data to it


    } catch (error) {
        console.error('Error initializing map: ', error);
    } finally{
        showLoading(false);
    }
}

//Adds outlines on the map to the dictionary of countries passed into the function
function addCountriesToMap(countries) {
    //Clears all outlines 
    outlineLayer.clearLayers(); 
    outlines = {};

    //Loops through each country 
    countries.forEach(country => {
        const coords = country.geometry; //Gets the multi polygon geometry

        console.log('Adding Countries to Map')

        //Creates a outline from the geometry
        const outline = L.geoJSON(coords, {
            opacity: 0.4,
            fillOpacity: 0.3,
            fillColor: '#57d503',
            color: '#037603',
        }).addTo(outlineLayer);

        const properties = country.properties;
        
        //Creates the country outlines popup
        const popupcontent = createPopUpContent(properties, "Country");
        outline.bindPopup(popupcontent);
        outlines[outline.id] = outline;

        //If the outline is clicked 
        outline.on('click', (event) => {
            //If it is a mobile view - required for mobile view as double click does not work
            if(isMobile) {
                //If no other modes have completed and we are not in area - displays stadiums in that country on the map
                if(!distanceComplete && !areaComplete && !proximityComplete && searchMode != 'area') {
                    showStadiumsInCountry(country);
                }
            }
            //If search mode is area and has not already completed
            //Used fow allowing area markers to show up on outline otherwise user can't click a outline to put a area marker
            if(searchMode === 'area' && !areaComplete) {
                //Closes the popup and maps the area points to the map
                outline.closePopup();
                mapAreaSearchPoints(event);
            }
            
        })

        //If the outline is double clicked - only works for desktop
        outline.on('dblclick', () => {
             //If no other modes have completed and we are not in area - displays stadiums in that country on the map
            if(!distanceComplete && !areaComplete && !proximityComplete && searchMode != 'area') {
                outline.closePopup();
                showStadiumsInCountry(country);
            }
        })
        
        //If distance,area or proximity has completed mouse over/out should not run
        if(!distanceComplete && !areaComplete && !proximityComplete && filterCountry.length == 0) {
            //When the mouse hovers over a outline it creates a stronger outline around it so the user knows what country they are on
            outline.on('mouseover', () => {
                outline.setStyle({
                    weight: 8
                });
            })

            //When the user stops hovering over that outline it goes back to normal
            outline.on('mouseout', () => {
                outline.setStyle({
                    weight: 1
                });
            })
        
        }

    })
}

//Adds stadium object markers to the map
//Parameters - the stadium objects you want to display
function addMarkersToMap(stadiums) {
    initial_marker_popup = true;
    console.log("Adding markers to map");
    markersLayer.clearLayers(); //Removes all markers

    markers = {};
    stadiumCount = stadiums.length;
    document.getElementById('stadiumCount').textContent = stadiumCount;

    //Loops through all stadium objects in the data
    //Adds a marker to each, creates it;s pop-up information adn binds it to it
    stadiums.forEach(stadium => {
        const coords = stadium.geometry.coordinates; //Gets the stadium coordinates


        console.log('Adding Markers to Map')

        //Creates a stadium marker at the coordinates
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

        //When the marker is clicked
        marker.on('click', (event) => {
            
            //Runs nearest or radius search depending on what search mode the user is in - only runs when map has not completed one of these searches
            if(!proximityComplete) runProximitySearch(stadium)
            
            //Checks to see if the distance calculation has not already been completed and the mode is distance
            //Runs the distance calculation
            if(!distanceComplete && searchMode === 'distance') {
                marker.closePopup();
                mapDistancePoints(event);
            }
        })

        //If the mouse is hovering over the marker 
        //Creates stronger outline around marker so the user knows what marker they are about to select
        marker.on('mouseover', () => {
            marker.setStyle({
                weight: 6,
                fillcolor: '#013947',
            });
        })

        //When the user stops hovering over the marker - goes back to normal
        marker.on('mouseout', () => {
            marker.setStyle({
                weight: 3,
                fillColor: '#00818c',
            });
        })


        //When the markers popup opens
        marker.on('popupopen', () => {
            //Gets the current markers popup info and button
            const popupinfo = marker.getPopup().getElement().querySelector("#popup-info");
            const infobutton = marker.getPopup().getElement().querySelector("#infobutton");

            //Adds a event listener to the info button in the popup for when it is clicked
            //Popup can have two modes info or weather
            //info button changes text and functionality depending on mode
            infobutton.addEventListener('click', () => {
                //Checks to see what mode the popup is in
                if(popUpMode == 'info') { //Popup is in stadium info mode - infobutton switches to weather mode
                    infobutton.textContent = "Stadium Info"
                    popupinfo.textContent = "Loading Weather..."
                    //Gets the wether data and waits until it displays the information - so it does not display nothing
                    fetchWeatherData(properties.latitude, properties.longitude).then(weather => {
                        const weathercontent = createPopUpContent(weather,"Weather"); //Creates the weather popup
                        popupinfo.innerHTML = `${weathercontent}`; //Changes the popup to the weather info
                        popUpMode = 'weather';
                    })
                }
                else { // Popup is in weather info mode - infobutton switches to stadium info mode
                    infobutton.textContent = "Weather"
                    popupinfo.textContent = "Loading Info..."
                    console.log("1");
                    const infocontent = createPopUpContent(properties, "Stadium"); //Creates the stadium info popup
                    popupinfo.innerHTML = `${infocontent}`; //Changes the popup to stadium info

                    popUpMode = 'info';
                }
                
            })
        })

        //When the popup closes it resets popup back to info so when it is open again it opens to stadium info
        marker.on('popupclose', () => {
            popUpMode = 'info';
        })

    });

    initial_marker_popup = false; //Sets the initial check to false so createPopUpContent knows if it creates popup content from now on for stadium it is for changing info not setting up popup

}

//This function gets the weather data for a stadium - the latitude and longitude points of a stadium are passed into it
async function fetchWeatherData(lat,lng) {
    
    //Calls the weather api 
    const weatherUrl = `/api/stadiums/weather/?lng=${lng}&lat=${lat}`;
    try {
        const response = await fetch(weatherUrl);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.error || `Request failed (HTTP ${response.status})`);
        }

        return(data) //Returns the weather data back
    } catch (error) {
        console.error('Error fetching weather:', error);
    }
}

//Creates the pop-up information for each marker
//Excludes all information about a stadium that is not known
//Pop up creates popup information for countries and stadiums info and weather popup
//It will create a initial popup with the div tags if the initial marker popup variable is set otherwise just return the new popup info
function createPopUpContent(object, mode) {
    let popup_content = "";
    if (mode=="Stadium"){ //If it is a stadium popup
        //Look through the info
        Object.entries(object).forEach(([key,value]) => {
            //Make sure the value is known
            if(value != null && value != "Unknown" && key != "name")
            {
                popup_content += `<p><strong>${key}:</strong> ${value}</p>`;
            }
        });
        //Check if it sia. initial marker popup being created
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
            return popup_content //Otherwise just return the popup content
        }
    }
    //If it is a country popup being created
    else if(mode=="Country"){
        return `
            <div class="popup">
                <h3>${object.name}</h3>
            </div>        
        `
    }
    //If it is a weather popup
    else if(mode=="Weather") {
        const iconUrl = `https://cdn.aerisapi.com/wxblox/icons/${encodeURIComponent(object["icon"])}`; //Gets the weather icon
        popup_content += `<img id="img" src=${iconUrl} alt=${object["description"]}></img>`;
        popup_content += `<h4><strong>${object["description"]}</strong></h4>`;
        popup_content += `<p><strong>Temperature: </strong>${Number(object["temperature"]).toFixed(1)}°C</p>`;
        popup_content += `<p><strong>Wind Speed:</strong> ${Number(object["wind_speed"])} m/s</p>`;

        return popup_content //Returns the weather popup info back
        
    }
}

//This functions prepares the map to show the stadiums in a specific country
//It will remove outlines, outline that country and add the markers to the map
function showStadiumsInCountry(country){
    console.log('Showing stadiums in country')
    outlineLayer.clearLayers();
    filterStadiums(country.properties.name); //Gets all the stadiums for that specific country
    //Creates a outline around the country
    const outline = L.geoJSON(country.geometry, {
        opacity: 0.4,
        fillOpacity: 0.3,
        fillColor: '#57d503',
        color: '#037603',
    }).addTo(outlineLayer);

    //Checks to see if it is in explore mode
    if(!searchMode) {
        //Resets the search box back to normal and filters it to that stadium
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
    let searchTimeout;
    searchNumber = 0;
    searchData = stadiumsData;
    filterCountry = [];
    
    //adds a event listener to the search input box that will run the function if anything is inputted
    document.getElementById('searchInput').addEventListener('input', function(e) {
        searchNumber++;
        clearTimeout(searchTimeout); //Sets a timeout so it delays searching until the user stops for a few seconds so it does not run for ever single input if multiple inputs occur.
        searchTimeout = setTimeout(() => {
            const query = e.target.value.toLowerCase();
            const resultsDiv = document.getElementById('searchResults');

            //Checks to see that there is something inputted
            if (query.length === 0) {
                resultsDiv.innerHTML = '';
                //If the search has been filtered to a single country resets it back to that country
                if (filterCountry.length != 0 ) {
                    addCountriesToMap(filterCountry);
                    addMarkersToMap(searchData);
                }
                else { //If it is a normal search with all countries resets map back to normal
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
                //Removes outlines and markers on map
                outlineLayer.clearLayers();
                Object.values(markers).forEach(marker => map.removeLayer(marker));
                document.getElementById('stadiumCount').textContent = 0;
                markers = {};
            } else {

                //If stadiums are found - puts outlines around countries the found stadiums are in
                countriesFilteredStadiums(filtered, searchNumber);

                //Sets the search results to the stadiums found
                resultsDiv.innerHTML = filtered.map(stadium => `
                    <div class="results" onclick="goToStadium(${stadium.id})">
                        <strong>${stadium.properties.name}</strong>
                    </div>
                `).join('');
            
            }
        }, 500)
    });
}

//This gets the csrftoken for any post requests that require it 
function getCSRFToken() {
    // Checks to see if it is in a global variable
    if (window.CSRF_TOKEN) {
        return window.CSRF_TOKEN;
    }

    // Checks to see if it is in a cookie
    const name = 'csrftoken';
    let cookieValue = null;

    //Looks through the browsers cookies to see if it is there
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';'); //Splits all the browser's cookies into a list
        for (let i = 0; i < cookies.length; i++) { //Loops through all the cookies
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) { //Checks to see if it is the csrftoken and if it is decodes it
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }

    // Checks to see if it is in a meta tag
    if (!cookieValue) {
        const csrfMeta = document.querySelector('meta[name=csrf-token]');
        if (csrfMeta) {
            cookieValue = csrfMeta.getAttribute('content');
        }
    }

    return cookieValue || '';
}

//This function gets the countries that contain a certain dictionary of stadiums
//Has arguments of a filtered stadiums dictionary and the search id for the search listener to make sure a new search hasn't begun
async function countriesFilteredStadiums(filteredStadiums, searchId){
    let data;
    try {
        showLoading(true);
        //Makes the api call to get the countries the stadiums are in 
        //Post method - requires the csrftoken and the filtered stadiums dictionary.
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

    //This makes sure that the searchId that was passed in when it was called is still the same search now
    //This check makes sure that if this function gets called and then another search begins and it gets called again the previous does not appear only the correct search.
    if(searchId == searchNumber){
        //Adds the countries outlines and stadiums markers to the map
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
    //Checks to see what the search mode is
    if(searchMode){ //Any other mode
        clearResults();
    }
    else {
        //Explore/search mode - resets the search info box, and resets the filter and search data
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
        filterCountry = [];
        searchData = stadiumsData;
        searchNumber = 0;
    }
    map.setView([54.5, 15.2], 4);

    //Resets the information text and adds countries outlines back to map
    setInfoText();
    addCountriesToMap(countriesData);
    markersLayer.clearLayers();
    document.getElementById('stadiumCount').textContent = 0;
    map.closePopup();
}

//Sets up the web page for each search mode
function setupModeSearch() {
    //Creates the different layers groups for each search mode
    proximityLayer = L.layerGroup().addTo(map);
    areaLayer = L.layerGroup().addTo(map);
    distanceLayer = L.layerGroup().addTo(map);
    //Getting the mode display and show search html elements 
    // mode display - element in middle of screen for selecting and showing what mode you are in
    // show search for showing the information for searching and that mode
    const mode_display = document.getElementById('mode-display');
    const info_display = document.getElementById('show-search');

    //Getting all the buttons for each search mode
    const radius_search = document.getElementById('radius-search');
    const nearest_search = document.getElementById('nearest-search');
    const area_search = document.getElementById('area-search');
    const distance_search = document.getElementById('distance-search');

    //Explore Mode - will always be displayed on screen even if user is not signed in
    //When the mode is selected
    document.getElementById('explore-search').addEventListener('click', () => {
        if(searchMode){
            //the mode display shows explore, removes radius-display, sets the information to explore mode info
            mode_display.innerHTML = `
                Mode: Explore
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = `
                <input type="text" id="searchInput" class="search-box" placeholder="Search Stadiums..." style="margin: 2px;">
                <div id="searchResults"></div>
            `;

            setSearchMode(null); //Sets the search mode
        }
    });

    //Checks to see if the user is signed in 
    //If user is signed in all elements buttons will return true otherwise this code will not run
    if(radius_search && nearest_search && area_search && distance_search) {
        //Radius Search
        document.getElementById('radius-search').addEventListener('click', () => {
            if(searchMode != 'radius') {
                //Sets the mode to radius search, inserts the radius display on to the screen and sets the search mode to radius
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
                //Sets the mode display to nearest search, removes radius display and sets search mode to nearest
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
                //Sets the mode display to area search, removes radius display and sets search mode to area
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
                //Sets the mode display to distance search, removes radius display and sets search mode to distance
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
//The search mode is passed into the function
function setSearchMode(mode) {
    searchMode = mode;
    console.log("Mode set", searchMode);
    //Turns off the area search map clicks
    map.off('click', mapAreaSearchPoints);
    if(!searchMode){ //If search mode is going to be explore
        setupSearchListener(); //Sets up the search box
    }

    //If search mode will be area
    if(searchMode === 'area'){
        //Allows the map to be clickable to get 4 points for area
        map.on('click', mapAreaSearchPoints);
    }

    //Changes cursor to a crosshair for any mode expect for explore which the cursor will be normal
    map.getContainer().style.cursor = searchMode ? 'crosshair' : '';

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
                Click to create 4 points for an area to search for stadiums in
            `;
            return;
        
        case 'distance':
            search_info.innerHTML = `
                Click 2 markers to get the distance between them in KM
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
    //Make sure the correct search mode is selected so it does not incorrectly run
    if (searchMode === null || searchMode === 'area' || searchMode === 'distance') return;
    console.log("Running proximity mode:", searchMode);
    let radiusKm = 0;
    const lat = stadium.properties.latitude;
    const lng = stadium.properties.longitude;
    //Checks to see if radius search is radius if it is sets it to true
    //Allows the function to know if it should run radius or nearest search
    const isRadiusSearch = searchMode === 'radius';

    //If it is radius search gets the value from the radius input
    if(isRadiusSearch) {
        radiusKm = Number(document.getElementById('radius-input').value);
    }
    
    const status = document.getElementById('search-info');

    //Make sure the latitude and longitude values of the stadium are valid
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

        //Makes a radius or nearest search api call depending on the url
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        const stadiums = data.stadiums.features; //Gets the stadiums from the data returned
        //Sets the header based on the mode selected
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
        }
        proximityComplete = true; //To keep track if it has been completed or not so it does not run again
    } catch (error) {
        status.textContent = error.message;
    }
}

//Runs the area search - Finds stadiums within a certain area
//API Endpoint used - /api/stadiums/within_bounds
async function runAreaSearch(){
    //Makes sure that function only runs when search mode is area
    if(searchMode !== 'area') return;
    console.log("Running area search:");

    let invalidPoint = false;
    const status = document.getElementById('search-info'); //Gets the search info html element so it can output the status of the area search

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
        //Creates the area search api endpoint url - passed in the area points list 
        //Converts areapoints into a string which is then encoded so it can then safely sent in the url
        let url = `/api/stadiums/within_bounds/?points=${encodeURIComponent(JSON.stringify(areaPoints))}`;
        let heading;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  

        const stadiums = data.stadiums.features; //Gets all the stadiums returned
        //Checks to see if any stadiums were found
        if(stadiums.length === 0) {
            heading = `No Stadiums Found`;
        }
        else {
            heading = `Stadiums found`;
        }    
        status.textContent = '';
        //Displays the stadiums results 
        showResults(stadiums,heading);
        countriesFilteredStadiums(stadiums, 0); //Gets the countries that the stadiums are in adn displays a outline around them
        //Adds a polygon in green connecting all 4 points to display the area searched
        //Zooms into it and makes sure it fits screen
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
    //Makes sure it only runs when the search mode is distance
    if(searchMode !== 'distance') return;
    console.log("Finding distance");

    let invalidPoint = false;
    const status = document.getElementById('search-info'); //Gets the search info html element so it can output the status of the distance search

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
        //Creates the distance search api endpoint url - passed in the distance points list 
        //Converts distancepoints into a string which is then encoded so it can then safely sent in the url
        let url = `/api/stadiums/distance/?points=${encodeURIComponent(JSON.stringify(distancePoints))}`;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  

        const distance_km = data.distance_km; //Gets the distance in km calculated
        
        status.textContent = '';
        //Outputs the distance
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

//Gets all stadiums that are in a certain country
//API Endpoint Used - /apu/stadiums/
async function filterStadiums(country) {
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
        addMarkersToMap(data.features); //Adds markers to the stadiums found on the map
        searchData = data.features; //Sets the search data to only the stadiums found - filtered to the country
        
    } catch (error) {
        status.textContent = error.message;
    }
    showLoading(false);

}

//Displays a marker at each selected point by the user for the area search and stores them.
function mapAreaSearchPoints(event){
    //Makes sure it only runs when the search mode is area
    if(searchMode !== 'area') return;
    //Inserts the selected point's latitude and longitude into the list
    areaPoints.push([event.latlng.lat, event.latlng.lng]);
    //Creates a marker at the point selected
    const marker = L.circleMarker([event.latlng.lat, event.latlng.lng], {
        radius: 4,
        fillColor: '#ff2600',
        color: '#972705',
        interactive: false,
    }).addTo(areaLayer);

    //Once 4 points have been selected it will run the area search
    if(areaPoints.length === 4){
        map.off('click',mapAreaSearchPoints); //Turns the clickable map markers off
        runAreaSearch();
    }
}

//Displays a marker at each user selected stadium marker when in distance mode and stores them
function mapDistancePoints(event){
    //Makes sure it only runs when the search mode is distance
    if(searchMode !== 'distance') return;
    //Saves the distance points in the list
    distancePoints.push([event.latlng.lat, event.latlng.lng]);
    //Adds a marker at the point selected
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
    results.replaceChildren(); //clears any previous results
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

    //Clears the layers
    if (radiusCircle) map.removeLayer(radiusCircle);
    areaLayer?.clearLayers();
    distanceLayer?.clearLayers();
    proximityLayer?.clearLayers();

    //Resets the radius circle, distance line and area polygon 
    radiusCircle = null;
    distanceLine = null;
    areaPolygon = null;

    //Resets completion variables back to incomplete
    proximityComplete = false;
    distanceComplete = false;
    areaComplete = false;

    //Removes any results
    document.getElementById('show-results').replaceChildren();

    //Resets lists of points back to empty
    areaPoints = [];
    distancePoints = [];

    //If the search mode is area turns on clickable map markers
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
    initMap(); //Initializes map
    console.log('Setting up Search Box');
    setupSearchListener(); //Sets up search box
    setupResetListener(); //Sets up reset
    setupModeSearch(); //Sets up the modes
});
