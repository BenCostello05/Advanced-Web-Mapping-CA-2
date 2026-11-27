# Application: Stadium Finder <br>
This application is a web mapping application for finding stadiums in Europe. It has 6 different modes the user can use. These 6 modes are explore, nearest search, radius search, area search, distance and filter by country. 

[User Guide](https://github.com/BenCostello05/Advanced-Web-Mapping-CA/blob/5bd3fc44912667437445282459b0a5fd2b85f484/User%20Guide.pdf)

The data used in this application was found below: <br>
Stadium Data: https://drawonamap.com/datasets/european-football-stadiums/ <br>
Countries Data: https://ec.europa.eu/eurostat/web/gisco/geodata/administrative-units/countries

## Features/Modes: <br>
**Mode selector:** The mode selector is displayed in the top middle of the application. This is where the user can switch between modes. This is where the radius input and country filter selector is also displayed.

**Info box:** The info box is displayed in the top right of the application. This is where all the information/errors/results during modes will be displayed.

**Reset button:** In the info box a reset button can be found. This will reset the map in each mode back to it's original state with all the markers and allow the user to search again in whatever mode they have selected.

**Stadium Counter:** The stadium counter is displayed in the bottom left of the screen. It displays the amount of stadiums that are shown on the map at a time.

**Zoom in/out:** The map allows the user to zoom in or out either with the buttons in the top left or by other methods like trackpad gesture.

**Pop-up information:** Each stadium marker can be clicked to display their pop-up information.

**Responsive design:** The application will display correctly on a phone, laptop, desktop or tablet. When the screen is too small to display all elements at once the info box will shrink into a button which can be clicked to display or remove the info box. 

**Explore:** This is the default mode when the application is loaded. In this mode the map can be explored and markers can be clicked to see a pop-up presenting information of that stadium. Alongside that there is also a search bar where the user can search for any stadium in the database and can then click the search result which will then present it to them on the map. All stadiums are presented with a blue circle. As the user searches, only the stadiums found in the search results will display on the map.

**Nearest Search:** This mode will find the 10 nearest stadiums to a stadium. In this mode the user can select a stadium marker and it will then present the 10 nearest stadiums in the info box alongside presenting them on the map. The info box will present the 10 nearest stadiums with their name and the distance they are from the stadium selected. The closest stadium will be at the start of the list with the furthest at the end. If a stadium is clicked in the info box, it will open the pop-up on the map and move the map to that stadium's location. On the map, the stadium that was selected for use in the search is marked with a green ring and stadiums found are marked with a blue marker above them. These markers can all be selected to see the pop-up information for that stadium. Only the selected stadium marker and the 10 nearest stadium markers will be displayed.

**Radius Search:** This mode will find any stadiums within an inputted radius of a stadium. In this mode the user can select a stadium marker and it will then present the stadiums found within the radius of that stadium on the map and in the info box. When the radius search mode is selected an input box appears in the mode selector to allow the user to input the radius they want to use. The radius is in kilometres. The radius inputed must be above 0 and below 20000. The info box will present all the stadiums found in the radius with their name and the distance they are from the stadium selected. The closest stadium will be at the start of the list with the furthest at the end. If a stadium is clicked in the info box, it will open the pop-up on the map and move the map to that stadium's location. On the map, the stadium that was selected to use for the search is marked with a green ring and stadiums found are marked with a blue circle marker. These markers can all be selected to see the pop up information for that stadium. A blue radius circle will also be created on the map to display what the radius covers. Only the selected stadium marker and the stadium markers found in the radius will be displayed.

**Area Search:** This mode will find all stadiums within a certain area. In this mode the user can select any four points on the map and it will then find all stadiums within that area. When the user selects a point on the map, a red circle will appear to demonstrate that point. Once 4 points have been selected, a green polygon will appear on the map connecting the points to display the area it is searching in. The search is limited to 4 points and can not be any more or less then that. The info box will present all the stadiums found in the area. If a stadium is clicked in the info box it will open the pop-up on the map and move the map to that stadium's location. The area that is being searched in is marked with green on the map and the stadiums found are marked with a blue circle marker. These markers can all be selected to see the pop-up information for that stadium. Only the points selected to make the area and the stadium markers found in the area will be displayed.

**Distance:** This mode will find the distance between two stadiums. In this mode the user can select two stadium markers and it will then calculate the distance between them. When the user selects a stadium marker a red circle will appear around that marker signifying it has been selected. Once 2 stadium markers are selected it will then calculate the distance. The map will zoom to the two points and a red line will appear between them as well. The info box will then display the distance in kilometres between the two points. All markers stay displayed in this mode and all can be clicked to get the pop-up information.

**Filter By Country** This mode will allow the user to filter stadiums by country. In this mode the user can select a country from the country filter selector and it will display only the stadiums in that country. All stadiums are presented with a blue circle. These markers can all be selected to see the pop-up information for that stadium.

## Setup Instructions:
**Prerequisites:**
<br>Docker Desktop configured with Docker Compose v2 <br>
Git <br>
Modern web browser

**Local Deployment Setup**
1. Clone or download the stadiums_europe folder.
2. Make a copy of the .env.example and name it as .env and fill in the required fields in .env.
3. Build the images and start the containers -> Open command prompt/terminal, cd into the stadiums_europe folder and run the command docker compose up --build -d.
4. Run the database migrations -> Run the command docker compose run --rm web python manage.py migrate.
5. Populate the database with the data -> Run the commands docker compose run --rm web python manage.py populate_stadiums and docker compose run --rm web python manage.py populate_countries
6. Once all of this is successfully completed you can then access the dashboard at the url http://localhost:8000/, api documentation at http://localhost:8000/api/docs/ and any of the api commands at their specific urls as below.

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

## Architectural Diagram
<img width="585" height="1085" alt="6CE9A350-FB48-42DF-B60F-10195E0D11BD_1_201_a" src="https://github.com/user-attachments/assets/e7c31509-13b1-430f-83e4-4e0977968c8f" />

## Database Scheme Documentation
**Stadium (stadiums_stadium) Table**<br>
<img width="567" height="279" alt="image" src="https://github.com/user-attachments/assets/fa139117-c4e5-479e-a3f8-82da273775b2" />
<br>
**Country (countries_country) Table**<br>
<img width="543" height="121" alt="image" src="https://github.com/user-attachments/assets/6f1c4ebe-631e-48f0-8eed-dec22eb976cb" />

## Screenshots of Application: <br>
**Default State:**
<img width="1438" height="810" alt="Explore 1" src="https://github.com/user-attachments/assets/c6dce203-f813-4e3d-a0e9-aa059d238091" />

**Searching for a Stadium:**
<img width="1438" height="810" alt="Explore 2" src="https://github.com/user-attachments/assets/8218f975-5d89-464a-a188-caa9db9a0663" />

**Pop Up Information:**
<img width="1438" height="810" alt="Explore 3" src="https://github.com/user-attachments/assets/c2b207ba-2101-47a8-af96-3404105589e2" />

**Clicking a search result:**
<img width="1438" height="810" alt="Explore 4" src="https://github.com/user-attachments/assets/938748e8-3a5b-48b5-9141-d6cd44f3fcd4" />

**Nearest Search:**
<img width="1438" height="810" alt="Nearest 1" src="https://github.com/user-attachments/assets/5edc1bb9-3125-4817-b4ca-4fdde4364976" />

**Results after selecting stadium marker:**
<img width="1438" height="810" alt="Nearest 2" src="https://github.com/user-attachments/assets/9e23292d-a775-4238-a9f5-3543caff6251" />

**Radius Search:**
<img width="1438" height="810" alt="Radius 1" src="https://github.com/user-attachments/assets/0f7ca0ac-750f-44ca-ae37-8c6298de185d" />

**Results after selecting stadium marker:**
<img width="1438" height="810" alt="Radius 2" src="https://github.com/user-attachments/assets/e3cc8b0f-0bca-4492-ae6c-bec9d7994a8e" />

**Area Search with how selected points look:**
<img width="1438" height="810" alt="Area 1" src="https://github.com/user-attachments/assets/c8ce9fae-c70b-44de-abda-371aeb09d68a" />

**Results after selecting 4 points:**
<img width="1438" height="810" alt="Area 2" src="https://github.com/user-attachments/assets/e753779d-26a3-48ca-88d2-aaec68472218" />

**Distance:**
<img width="1438" height="810" alt="Distance 1" src="https://github.com/user-attachments/assets/a4627f5e-a9c6-4e5f-abc0-c4533f70bad7" />

**Result after selecting 2 stadiums:**
<img width="1438" height="810" alt="Distance 2" src="https://github.com/user-attachments/assets/43c697d5-3b74-4858-934f-c6594b47ea2c" />

**Filter By Country**
<img width="1434" height="812" alt="Filter By Country" src="https://github.com/user-attachments/assets/d00391d7-c903-45a1-a309-ee78ba5a9036" />

**Result after selecting a country**
<img width="1434" height="812" alt="Filter By Country 2" src="https://github.com/user-attachments/assets/7ec415f7-d172-40ad-938c-ac21993b27c9" />


## Known Issues or limitations:
- The radius search and nearest search are limited to stadium markers. You can't click anywhere on the map to get it to work a stadium marker must be selected. 
- Area search is limited to 4 points. No more or less then 4 points can be used. Once 4 points are selected the search mode will run. In this mode stadium markers can't be selected to be used as points.

## API Documentation:
<img width="1430" height="720" alt="API Documentation" src="https://github.com/user-attachments/assets/3a03c8bd-bce9-4137-bcb4-26ead9033156" />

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

**/api/countries/** -> Provides all the Country objects in the database. Parameters: None. Returns: Country objects as GeoJson
<br>**GET /api/countries/**
<img width="1203" height="669" alt="Countries" src="https://github.com/user-attachments/assets/3b74ca91-abb7-4b52-bb2b-c7d8f1a663c1" />

**/api/countries/{id}/** -> Provides the Country object with the chosen id. Parameters: id of a Country. Returns: Country object as GeoJson
<br>**GET /api/countries/-----**
<img width="1191" height="685" alt="Countries:id" src="https://github.com/user-attachments/assets/544baebb-b96d-4bcc-88ef-33c9ad42d9de" />

**/api/countries/countries_with_stadiums/** -> Provides all the countries names that have a stadium in them. Parameters: None. Returns: The names of the Countries found in an array.
<br>**GET /api/countries/countries_with_stadiums/**
<img width="1203" height="669" alt="Countries Within Stadiums" src="https://github.com/user-attachments/assets/740f10f4-43a3-4cdf-89d0-f0e4d8437aab" />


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







