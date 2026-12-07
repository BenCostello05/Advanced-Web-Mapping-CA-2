from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.gis.geos import Point, Polygon
from django.contrib.gis.db.models.functions import Distance
from django.contrib.gis.measure import D
from django.conf import settings
import requests
import json
from django.views.decorators.http import require_safe
from authentication.security import api_login_required


from stadiums.models import Stadium
from countries.models import Country
from .serializers import StadiumSeralizer, CountrySeralizer

#The view set for the stadium model/data
class StadiumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Stadium.objects.all()
    serializer_class = StadiumSeralizer #Gets stadium seralizer
    pagination_class = None

    def get_queryset(self):
        queryset = Stadium.objects.all() #Gets all stadium objects

        country = self.request.query_params.get('country') #Checks if the country filter has been set as a parameter

        #If it has been set - filters stadiums objects to only stadiums in that country
        if country:
            country_filter = Country.objects.get(name=country)
            queryset = queryset.filter(
                location__within=country_filter.geometry
            )
        return queryset

    #To call function api/stadiums/radius - Get Method
    #Requires user to be logged in to work
    @action(detail=False, methods=['get'])
    @api_login_required
    def radius(self,request):
        """Get all stadiums within a certain radius"""
        #Gets the latitude,longitude and distance from the parameters
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')
        distance_km = request.query_params.get('distance')

        #Makes sure the longitude, latitude and distance is set
        if not lat or not lng or not distance_km:
            return Response(
                {'error': 'lat, lng and distance parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point = Point(float(lng), float(lat), srid=4326)

            #Gets all stadiums that have a distance that is less than the radius chose
            #Stores the stadium's distance and order's them by closest first
            nearby_Stadiums = Stadium.objects.filter(
                location__distance_lte=(point, D(km=distance_km))
            ).annotate(
                distance=Distance('location', point)
            ).order_by('distance')

            #Passes the data through the serializer
            serializer = self.get_serializer(nearby_Stadiums, many=True)

            #Adding each stadium's distance into the serialized data
            for data, stadium in zip(serializer.data["features"], nearby_Stadiums):
                data['distance_km'] = round(stadium.distance.km, 2)

            #Returns the radius, total found and stadium objects found
            return Response({
                "radius_km": distance_km,
                "total_found": len(serializer.data["features"]),
                "stadiums": serializer.data,
            })
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates or distance'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    #To call function api/stadiums/nearest - Get Method
    #Requires user to be logged in to work
    @action(detail=False, methods=['get'])
    @api_login_required
    def nearest(self,request):
        """Get the 10 nearest stadiums to a certain stadium"""
        #Gets the latitude and longitude from the parameters
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')

        #Makes sure the longitude and latitude is set
        if not lat or not lng:
            return Response(
                {'error': 'lat, lng and distance parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point = Point(float(lng), float(lat), srid=4326)

            #Gets all stadiums distances from the selected stadium point
            #Stores the stadium's distance and only gives the first 11 which will be the selected stadium object and the 10 nearest stadiums
            #They are order by closest first - the stadium object selected will be first
            nearest_Stadiums = Stadium.objects.annotate(
                distance=Distance('location', point)
            ).order_by('distance')[0:11]

            #Passes the data through the serializer
            serializer = self.get_serializer(nearest_Stadiums, many=True)

            #Adding each stadium's distance and their position in the distance order to the serialized data
            for index, (data, stadium) in enumerate(zip(serializer.data["features"], nearest_Stadiums), 0):
                data['distance_km'] = round(stadium.distance.km, 2)
                data["rank"] = index;

            #Returns the total found and stadium objects found
            return Response({
                "total_found": len(serializer.data["features"]),
                "stadiums": serializer.data,
            })
        
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates'},
                status=status.HTTP_400_BAD_REQUEST
            )

    #To call function api/stadiums/within_bounds - Get Method
    #Requires user to be logged in to work
    @api_login_required
    @action(detail=False, methods=['get'])
    def within_bounds(self, request):
        """Gets all stadiums within a certain area - Requires a points array with 4 points"""

        #Gets the points json containing the 4 boundary points from the parameters
        #Converts the json to a python object
        points = json.loads(request.query_params.get('points'))

        #Checks to see if there is 4 points in the array
        if len(points) != 4:
            return Response(
                {'error : 4 points are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        #Swaps latitude and longitude around so they can be used as polygon points and creates a polygon with points
        polygon_points = [(point[1], point[0]) for point in points]
        polygon_points.append(polygon_points[0])
        containment_boundary = Polygon(polygon_points,srid=4326)

        try:
            #Gets all stadiums within the Polygon object.
            stadiums_in_bounds = Stadium.objects.filter(
                location__within=containment_boundary
            )

            #Passes the data through the serializer
            serializer = self.get_serializer(stadiums_in_bounds, many=True)

            #Returns the total stadiums found and the stadium objects found
            return Response({
                "total_found": len(serializer.data["features"]),
                "stadiums": serializer.data,
            })

        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid bounding box coordinates'},
                status=status.HTTP_400_BAD_REQUEST
            )

    #To call function api/stadiums/distance - Get Method
    #Requires user to be logged in to work
    @action(detail=False, methods=['get'])
    @api_login_required
    def distance(self, request):
        """Gets the distance between two stadium points"""

        #Gets the points json containing the 2 stadiums locations
        #Converts the json to a python object
        points = json.loads(request.query_params.get('points'))

        #Checks to see that there is 2 points 
        if len(points) != 2:
            return Response(
                {'error : 2 points are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point1 = Point(float(points[0][1]), float(points[0][0]), srid=4326)
            point2 = Point(float(points[1][1]), float(points[1][0]), srid=4326)

            #Finds the second stadium object and then gets the distance from it to the first stadium object
            distance_stadiums = Stadium.objects.filter(
                location=point2
            ).annotate(
                distance=Distance('location', point1)
            )

            #Rounds the distance to 2 decimal places and stores it
            distance_km = round(distance_stadiums[0].distance.km,2)

            #Returns the distance between the stadium objects
            return Response({
                "distance_km": distance_km,
            })
        
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    #To call function api/stadiums/weather - Get Method
    @action(detail=False, methods=['get'])
    def weather(self, request):

        #Xweather url
        xweather_url  = "https://data.api.xweather.com/conditions/closest"

        #Gets the latitude and longitiude points passed into api endpoint
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')

        #Make sure the latitude and longitude are set
        if not lat or not lng:
            return Response(
                {'error': 'lat, lng and distance parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        #Gets the Xweather client id and secret stored in settings
        client_id = getattr(settings, 'XWEATHER_CLIENT_ID', None)
        client_secret = getattr(settings, 'XWEATHER_CLIENT_SECRET', None)

        #Makes sure that they are configured
        if not client_id or not client_secret:
            return Response({'error': 'XWeather API credentials (XWEATHER_CLIENT_ID and XWEATHER_CLIENT_SECRET) are not configured'}, status=503)

        #sets up the parameters for the xweather api endpoint url
        params = {
            'p': f"{lat},{lng}",
            'client_id': client_id,
            'client_secret': client_secret,
            'units': 'metric',  # Metric units for Celsius, m/s, etc.
        }

        try:

            response = requests.get(xweather_url, params=params, timeout=5)
            response.raise_for_status()
            weather_data = response.json() #Stores the weather data returned

            # XWeather returns data nested inside response -> periods
            period = weather_data['response'][0]['periods'][0]

            #Creates a dictionary result of the resulting weather data
            result = {
                'temperature': period.get('tempC'),
                'wind_speed': period.get('windSpeedMPS'),
                'description': period.get('weather'),
                'icon': period.get('icon'),
            }
            return Response(result)

        except requests.exceptions.HTTPError as e:
            status = e.response.status_code
            if status == 401:
                message = 'XWeather rejected the API credentials'
            else:
                message = f'XWeather returned HTTP {status}'
            return Response({'error': message}, status=502)
        except requests.exceptions.RequestException:
            return Response({'error': 'Could not get a response from XWeather'}, status=502)
        except (KeyError, IndexError):
            return Response({'error': 'Unexpected response format from XWeather'}, status=502)




#The view set for the Country model/data
class CountryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Country.objects.all()
    serializer_class = CountrySeralizer #Gets Country seralizer
    pagination_class = None

    def get_queryset(self):
        queryset = Country.objects.all() #Gets all Country objects

        return queryset

    
    #To call function api/countries/countries_within_stadium - Get & POST Method
    #Get method used when setting up country outlines on map - get is for all stadiums and getting the countries that these stadiums are in
    #Post method used for only showing certain countries that have a certain set fo stadiums - post gets a list of filtered stadiums that
    #will then provide the countries that these stadiums are in.
    @action(detail=False, methods=['get', 'post'])
    def countries_with_stadiums(self, request):
        """Gets all the countries names with stadiums in them"""
        stadiumData = StadiumViewSet().queryset #If it is a get method it will use the normal stadium queryset

        #If it is a POST method used
        if request.method == 'POST':
            try: 
                #Will get the filtered stadiums data that is passed in the url method
                parameter = request.data['filteredStadiums']
            except (KeyError):
                return None, Response(
                {"error": "Stadiums object must be given"},
                status=status.HTTP_400_BAD_REQUEST,
            )
            stadiums = parameter
            stadium_ids = [stadium['id'] for stadium in stadiums] #get all stadium ids in a list

            #Filter the stadiums data to only the stadiums passed in as filteredstadiums - this allows filters to be used as it only works on querysets
            stadiumData = Stadium.objects.filter(
                id__in=stadium_ids
            )

        results = []

        #Loops through all countries in the database
        for country in self.queryset:
            #Checks to see if a stadium is in the country
            #.exists() returns true if one is found and false if none
            has_stadiums = stadiumData.filter(
                location__within=country.geometry
            ).exists()

            if has_stadiums: #If a stadium is found the country is added to results
                results.append(country)

        serializer = self.get_serializer(results, many=True)



    
        #Returns the countries found
        return Response(serializer.data)
    
        






        