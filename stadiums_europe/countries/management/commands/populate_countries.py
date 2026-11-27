from django.core.management.base import BaseCommand
from countries.models import Country
from django.contrib.gis.geos import Point, GEOSGeometry
from pathlib import Path
import json
#The countries data was found at https://ec.europa.eu/eurostat/web/gisco/geodata/administrative-units/countries

class Command(BaseCommand):

    def handle(self, *args, **options):

        Country.objects.all().delete(); #Deletes all Country objects in the database

        #Opens the europe-countries.geojson file
        with open(Path(__file__).resolve().parent/"europe_countries.geojson") as file:
            data = json.load(file) #Turns json into a python object

            created_count = 0
            updated_count = 0

            #Loops through all the countries
            for feature in data["features"]: 

                properties = feature["properties"]
                name = properties["NAME_ENGL"]

                #Converts the GeoJson to a Geometry type, a multiPolygon.
                geometry = GEOSGeometry(json.dumps(feature["geometry"]))
                
                try:
                    #Creates a Country object
                    country,created = Country.objects.get_or_create(
                        name=name,
                        defaults={
                            "geometry": geometry,
                        }
                    )

                    #If it was created
                    if created:
                        created_count += 1
                        self.stdout.write(
                            self.style.SUCCESS(f" Created: {name}")
                        )
                    else: #If it wasn't created it means it was updated
                        updated_count += 1
                        self.stdout.write(
                            self.style.WARNING(f"  Already exists: {name}")
                        )
                except Exception as e:
                    self.stdout.write(
                        self.style.ERROR(f" Error creating {name}: {e}")
                    )

        self.stdout.write(
            self.style.SUCCESS(
                f'Completed process'
                f'\nCreated: {created_count}'
                f'\nExisting: {updated_count}'
                f'\nTotal cities in database: {Country.objects.count()}'
            )
        )