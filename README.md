# Application: Stadium Finder <br>
This application is a web mapping application for finding stadiums in Europe. It has 5 different modes the user can use. These 5 modes are explore, nearest search, radius search, area search, distance. 

[User Guide](https://github.com/BenCostello05/Advanced-Web-Mapping-CA-2/blob/3bc56b535ad63a1bc1a9f228a14a27926b8ebb68/User%20Guide.pdf)

The data used in this application was found below: <br>
Stadium Data: https://drawonamap.com/datasets/european-football-stadiums/ <br>
Countries Data: https://ec.europa.eu/eurostat/web/gisco/geodata/administrative-units/countries

## Features/Modes: <br>
**Mode selector:** The mode selector is displayed in the top middle of the application. This is where the user can switch between modes. This is where the radius input is also displayed.

**Info box:** The info box is displayed in the top right of the application. This is where all the information/errors/results during modes will be displayed.

**Sign in/Signed In card** The card is displayed at the bottom middle of the screen. This is where the suer can sign in/register or reset password. Once signed in it will display to the user their username and allow them to sign out.

**Reset button:** In the info box a reset button can be found. This will reset the map in each mode back to it's original state with all the markers and allow the user to search again in whatever mode they have selected.

**Stadium Counter:** The stadium counter is displayed in the bottom left of the screen. It displays the amount of stadiums that are shown on the map at a time. This will not be displayed on mobile.

**Zoom in/out:** The map allows the user to zoom in or out either with the buttons in the top left or by other methods like trackpad gesture.

**Pop-up information:** Each stadium marker can be clicked to display their pop-up information.

**Responsive design:** The application will display correctly on a phone, laptop, desktop or tablet. When the screen is too small to display all elements at once the info box will shrink into a button which can be clicked to display or remove the info box and the stadium counter will not be displayed. 

**Explore:** This is the default mode when the application is loaded. In this mode all the countries with stadiums gain an outline and can be selected to see their names. If double clicked the stadiums appear that are in the country. These markers can be clicked to see a pop-up presenting information of that stadium. Alongside that there is also a search bar where the user can search for any stadium in the database and can then click the search result which will then present it to them on the map. When a country is double clicked it will filter by that country and only allowing searching of stadiums in that country. All stadiums are presented with a blue circle. As the user searches, only the stadiums found in the search results will display on the map alongside the outlines of their respective countries.

**Nearest Search:** This mode will find the 10 nearest stadiums to a stadium. In this mode the user can select a stadium marker and it will then present the 10 nearest stadiums in the info box alongside presenting them on the map. The info box will present the 10 nearest stadiums with their name and the distance they are from the stadium selected. The closest stadium will be at the start of the list with the furthest at the end. If a stadium is clicked in the info box, it will open the pop-up on the map and move the map to that stadium's location. On the map, the stadium that was selected for use in the search is marked with a green ring and stadiums found are marked with a blue marker above them. These markers can all be selected to see the pop-up information for that stadium. Only the selected stadium marker and the 10 nearest stadium markers will be displayed.

**Radius Search:** This mode will find any stadiums within an inputted radius of a stadium. In this mode the user can select a stadium marker and it will then present the stadiums found within the radius of that stadium on the map and in the info box. When the radius search mode is selected an input box appears in the mode selector to allow the user to input the radius they want to use. The radius is in kilometres. The radius inputed must be above 0 and below 20000. The info box will present all the stadiums found in the radius with their name and the distance they are from the stadium selected. The closest stadium will be at the start of the list with the furthest at the end. If a stadium is clicked in the info box, it will open the pop-up on the map and move the map to that stadium's location. On the map, the stadium that was selected to use for the search is marked with a green ring and stadiums found are marked with a blue circle marker. These markers can all be selected to see the pop up information for that stadium. A blue radius circle will also be created on the map to display what the radius covers. Only the selected stadium marker and the stadium markers found in the radius will be displayed.

**Area Search:** This mode will find all stadiums within a certain area. In this mode the user can select any four points on the map and it will then find all stadiums within that area. When the user selects a point on the map, a red circle will appear to demonstrate that point. Once 4 points have been selected, a green polygon will appear on the map connecting the points to display the area it is searching in. The search is limited to 4 points and can not be any more or less then that. The info box will present all the stadiums found in the area. If a stadium is clicked in the info box it will open the pop-up on the map and move the map to that stadium's location. The area that is being searched in is marked with green on the map and the stadiums found are marked with a blue circle marker. These markers can all be selected to see the pop-up information for that stadium. Only the points selected to make the area and the stadium markers found in the area will be displayed.

**Distance:** This mode will find the distance between two stadiums. In this mode the user can select two stadium markers and it will then calculate the distance between them. When the user selects a stadium marker a red circle will appear around that marker signifying it has been selected. Once 2 stadium markers are selected it will then calculate the distance. The map will zoom to the two points and a red line will appear between them as well. The info box will then display the distance in kilometres between the two points. All markers stay displayed in this mode and all can be clicked to get the pop-up information.

**Signed in** - Explore mode is available at all times even if your not signed in - nearest, radius, area and distance can only be used if the user is signed in.

## Setup Instructions:
**Prerequisites:**
<br>Docker Desktop configured with Docker Compose v2 <br>
Git <br>
Modern web browser

**Development Local Deployment Setup**
1. Clone or download the stadiums_europe folder.
2. Make a copy of the .env.example and name it as .env and fill in the required fields in .env.
3. Build the images and start the containers -> Open command prompt/terminal, cd into the stadiums_europe folder and run the command docker compose up --build -d.
4. Run the database migrations -> Run the command docker compose run --rm web python manage.py migrate.
5. Populate the database with the data -> Run the commands docker compose run --rm web python manage.py populate_stadiums and docker compose run --rm web python manage.py populate_countries
6. Once all of this is successfully completed you can then access the dashboard at the url http://localhost:8000/, api documentation at http://localhost:8000/api/docs/ and any of the api commands at their specific urls as below.

**Full local deployment**
1. Clone or download the stadiums_europe folder.
2. Make a copy of the .env.example and name it as .env and fill in the required fields in .env.
3. Build the images and start the containers -> Open command prompt/terminal, cd into the stadiums_europe folder and run the command docker compose -f compose.deploy.yaml up --build -d.
4. Run the database migrations -> Run the command docker compose -f compose.deploy.yaml run --rm web python manage.py migrate.
5. Populate the database with the data -> Run the commands docker compose -f compose.deploy.yaml run --rm web python manage.py populate_stadiums and docker compose -f compose.deploy.yaml run --rm web python manage.py populate_countries
6. Once all of this is successfully completed you can then access the dashboard at the url http://localhost:8080/, api documentation at http://localhost:8080/api/docs/ and any of the api commands at their specific urls as below.


## Technology Stack:
**Python** - Main programming language <br>
**Django** - Backend Web Framework <br>
**Django rest framework** - Handles the api endpoints <br>
**Django rest framework gis** - Provides GeoJson serializer <br>
**Postgresql** - Handles the relational database <br>
**Postgis** - Handles storing spatial data and performing spatial queries <br>
**drf-spectacular** - Creates documentation for the api that can be viewed in an interface <br>
**HTML** - Handles the overall layout of the web page <br>
**CSS** - Handles the design and style of the application <br>
**Booststrap** - Provides responsive web components <br>
**Javascript** - Handles frontend interactions and makes the api requests <br>
**GeoJson** - A geographical format used to represent data <br>
**Docker (Docker compose, Docker desktop)** - Containerises and manages the application <br>
**Git/Github** - Keeps track of and storing changes to the application <br>
**Pgadmin** - Provides a user interface for accessing the database <br>
**Leaflet** - Provides the map and all the interactive map features like markers <br>
**nginx** - serve static files and act as a proxy <br>

## External API Used:
**XWeather API** - Provides the weather data for stadiums

## Architectural Diagram
<img width="552" height="1285" alt="IMG_2402" src="https://github.com/user-attachments/assets/935f48d4-1e5f-44fc-a69f-7de2255c973c" />

## Database Scheme Documentation
**Stadium (stadiums_stadium) Table**<br>
<img width="567" height="279" alt="image" src="https://github.com/user-attachments/assets/fa139117-c4e5-479e-a3f8-82da273775b2" />
<br>
**Country (countries_country) Table**<br>
<img width="543" height="121" alt="image" src="https://github.com/user-attachments/assets/6f1c4ebe-631e-48f0-8eed-dec22eb976cb" />

## Screenshots of Application: <br>
**Default State:**
<img width="1440" height="813" alt="Explore 1" src="https://github.com/user-attachments/assets/6d7bd1e3-8972-40d4-b049-258e12d5def9" />

**Country Pop Up Information:**
<img width="1440" height="813" alt="Explore 2" src="https://github.com/user-attachments/assets/562ec90b-da6e-4bb5-b77c-02241a9307df" />

** Stadiums in a country **
<img width="1440" height="813" alt="Explore 3" src="https://github.com/user-attachments/assets/87574248-83d9-4ed8-aa1d-0b2b560c26b5" />

**Searching for a Stadiums:**
<img width="1440" height="813" alt="Explore 4" src="https://github.com/user-attachments/assets/f6f60aaa-77fc-44a2-a087-1fb8807e3b38" />

**Stadium Pop Up Information:**
<img width="1440" height="813" alt="Explore 7" src="https://github.com/user-attachments/assets/2c826de4-7c9f-4fd0-863e-76e1d453b64a" />

**Stadium Weather Pop Up**
<img width="1440" height="813" alt="Explore 6" src="https://github.com/user-attachments/assets/977ebd98-0e88-4c1e-93c8-5db119fac010" />

**Sign in**
<img width="1440" height="813" alt="Sign in" src="https://github.com/user-attachments/assets/b06f176e-38e0-4424-ab0b-9fc2850a843f" />

**Reset Password**
<img width="1440" height="813" alt="Reset Password" src="https://github.com/user-attachments/assets/b06da11a-c287-4351-82c8-a72214e158f2" />
<img width="1440" height="813" alt="Reset Password 2" src="https://github.com/user-attachments/assets/000b478d-128f-4177-a764-fe476311acd3" />
<img width="1440" height="813" alt="Reset Password 3" src="https://github.com/user-attachments/assets/b6d65abc-35e0-4216-9b3f-c04f359c3410" />
<img width="1440" height="813" alt="Reset Password 4" src="https://github.com/user-attachments/assets/1b4e1d98-3901-4059-9a12-fb93ea02d413" />

**Register**
<img width="1440" height="813" alt="Register" src="https://github.com/user-attachments/assets/4647c0a1-5476-4da2-9888-5f16661e1625" />
<img width="1440" height="813" alt="Register 2" src="https://github.com/user-attachments/assets/1053ea0f-dfdd-4dcc-9331-50f2f3321d59" />

**Nearest Search:**
<img width="1440" height="813" alt="Nearest" src="https://github.com/user-attachments/assets/67f4ba4e-69d2-42d8-9f28-65c913cc4d34" />

**Radius Search:**
<img width="1440" height="813" alt="Radius" src="https://github.com/user-attachments/assets/882189ad-7edd-42d2-9f2c-197225f5ffdf" />

**Area Search:**
<img width="1440" height="813" alt="Area" src="https://github.com/user-attachments/assets/dfc9e89b-6568-4119-86ea-c783640754e4" />

**Distance:**
<img width="1440" height="813" alt="Distance" src="https://github.com/user-attachments/assets/590d58ce-6f64-4842-b866-011ef06f7ba8" />

## Known Issues or limitations:
- The radius search and nearest search are limited to stadium markers. You can't click anywhere on the map to get it to work a stadium marker must be selected. 
- Area search is limited to 4 points. No more or less then 4 points can be used. Once 4 points are selected the search mode will run. In this mode stadium markers can't be selected to be used as points.

## API Documentation:
<img width="1126" height="652" alt="API Documentation" src="https://github.com/user-attachments/assets/0f43b9dd-9503-46d8-ae52-f54a2c9f6b27" />
<img width="1126" height="171" alt="API Documentation 2" src="https://github.com/user-attachments/assets/63bfc9fc-41df-4bff-83f3-785b6ab57968" />


**/api/stadiums/** -> Provides all the stadium objects in the database. Parameters: None. Returns: Stadium objects as GeoJson
<br>**GET /api/stadiums/**
<img width="1175" height="681" alt="Stadiums" src="https://github.com/user-attachments/assets/7d95039a-5af2-45c4-b0b2-6f48d2cda0d5" />

**/api/stadiums/?country={country name}** -> Provides all the stadiums in that country. Parameters: The country name. Returns: The stadium objects found in GeoJson.
<br>**Get /api/stadiums/?country=----**
<img width="1223" height="701" alt="Stadium:?country" src="https://github.com/user-attachments/assets/517fb8db-89f9-46f1-a251-408d296ffe85" />

**/api/stadiums/{id}/** -> Provides the stadium object with the chosen id. Parameters: id of a stadium. Returns: stadium object as GeoJson
<br>**GET /api/stadiums/-----**
<img width="1175" height="572" alt="Stadium:id" src="https://github.com/user-attachments/assets/b5282f76-dd8d-4813-8707-3626cfc83007" />

**/api/stadiums/distance/** -> Provides the distance in km between two stadium objects. Parameters: An array containing two stadium locations with the location in latitude and then longitude order. Returns: the distance in km between the two points.
<br>**GET /api/stadiums/distance/?points=-----**
<img width="1175" height="302" alt="Distance" src="https://github.com/user-attachments/assets/7a4a8ebb-7618-477e-ad07-e1a1b27cd34d" />

**/api/stadiums/nearest/** -> Provides the 10 nearest stadiums to a stadium object. Parameters: latitude and longitude of a stadium object (lat & lng) . Returns: total found and the Stadium objects found in GeoJson. It returns the stadium selected first and then the stadiums found after in order of closest to the selected stadium first.
<br>**GET /api/stadiums/nearest/?lat=-----&lng=-----**
<img width="1175" height="681" alt="Nearest" src="https://github.com/user-attachments/assets/2f7fc4a5-a207-4584-a406-c87eecc0d125" />

**/api/stadiums/radius/** -> Provides all the stadiums within a certain radius of a stadium object. Parameters: latitude, longitude and the radius in km (lat & long & distance_km). Returns: The distance each stadium is from the selected stadium, the total found and the stadium objects found as a GeoJson. It returns the stadium selected first and then the stadiums found after in order of closest to the selected stadium first.
<br>**GET /api/stadiums/radius/?lat=------&lng=-------&distance-----**
<img width="1175" height="681" alt="Radius" src="https://github.com/user-attachments/assets/27ad320e-61a0-4ec7-960c-554a34002ab7" />

**/api/stadiums/within_bounds/** -> Provides all stadiums within a certain area of four points. Parameters: An array containing 4 locations. Location being in latitude and then longitude order. Returns: Total found and the Stadium Objects found in GeoJson
<br>**GET /api/stadiums/within_bounds/?points=-------**
<img width="1175" height="712" alt="Within Bounds" src="https://github.com/user-attachments/assets/64a906c8-9ce0-42c8-954c-b5f3a4815d07" />

**/api/stadiums/weather/** -> Calls the xweather api and provides the weather data for a stadium location. Parameters: Latitude and Longitude coordinates. Returns the weather temperature, wind speed, description and icon in a dictionary.
<br>**GET /api/stadiums/weather/?lat=-----&lng=------**
<img width="1126" height="345" alt="Weather API" src="https://github.com/user-attachments/assets/501dfc4b-5e5f-4016-9969-877cc660b076" />

**/api/countries/** -> Provides all the Country objects in the database. Parameters: None. Returns: Country objects as GeoJson
<br>**GET /api/countries/**
<img width="1203" height="669" alt="Countries" src="https://github.com/user-attachments/assets/3b74ca91-abb7-4b52-bb2b-c7d8f1a663c1" />

**/api/countries/{id}/** -> Provides the Country object with the chosen id. Parameters: id of a Country. Returns: Country object as GeoJson
<br>**GET /api/countries/-----**
<img width="1191" height="685" alt="Countries:id" src="https://github.com/user-attachments/assets/544baebb-b96d-4bcc-88ef-33c9ad42d9de" />

** Get method - /api/countries/countries_with_stadiums/** -> Provides all the countries that have a stadium in them. Parameters: None. Returns: The Countries found in an array.
<br>**GET /api/countries/countries_with_stadiums/**
** Post method - /api/countries/countries_with_stadiums/** -> Provides all the countries certain stadiums are in. Parameters: Dictionary of stadiums. Returns: The stadium's countries found in an array.
<img width="1126" height="678" alt="Get countries_with_stadiums" src="https://github.com/user-attachments/assets/bae954d8-f027-4f8f-b3a2-0793d98a9c19" />

## References/Resources Used:
Django Documentation - https://docs.djangoproject.com/ <br>
Django Documentation GEOS API - https://docs.djangoproject.com/en/6.1/ref/contrib/gis/geos/ <br>
PostGIS Documentation: https://postgis.net/documentation/ <br>
Leaflet Documentation: https://leafletjs.com/ <br>
Stadium Data: https://drawonamap.com/datasets/european-football-stadiums/ <br>
Countries Data: https://ec.europa.eu/eurostat/web/gisco/geodata/administrative-units/countries <br>
Medium - Get longitude and latitude from a click event: https://medium.com/@nargessmi87/how-to-get-latitude-and-longitude-from-a-click-event-on-osm-3af4144b6d4b <br>
python tutorial.net - .exists() - used for checking if a country has at least one stadium - https://www.pythontutorial.net/django-tutorial/django-exists/ <br>
StackOverflow:<br>
How to reset a select element - https://stackoverflow.com/questions/12737528/reset-the-value-of-a-select-box/12738320#12738320 <br>
How to pass a array in a URL - https://stackoverflow.com/questions/40493085/how-to-pass-an-array-as-a-url-parameter/40493291#40493291
<br>How to get value of the select element - https://stackoverflow.com/questions/5416767/get-selected-value-text-from-select-on-change/38087038#38087038 <br>
Get the weather in xweather api - https://www.xweather.com/docs/weather-api/endpoints/conditions
<br>Debouncing in javascript - setting a timeout to delay the search input - https://www.geeksforgeeks.org/javascript/debouncing-in-javascript/
<br>Creating a blurred image - Used on background image of login, register and password reset https://www.w3schools.com/howto/howto_css_blurred_background.asp






