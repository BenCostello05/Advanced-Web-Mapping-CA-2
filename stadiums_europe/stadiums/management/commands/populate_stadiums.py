from django.core.management.base import BaseCommand
from stadiums.models import Stadium
from django.contrib.gis.geos import Point
from pathlib import Path
import json
#The stadiums data was found at https://drawonamap.com/datasets/european-football-stadiums/

class Command(BaseCommand):

    def handle(self, *args, **options):

        Stadium.objects.all().delete(); #Deletes all Stadium Objects in the database

        #Opens the european-football-stadiums.geojson file
        with open(Path(__file__).resolve().parent/"european-football-stadiums.geojson") as file:
            data = json.load(file) #Turns json into a python object

            created_count = 0
            updated_count = 0

            #Loops through all the Stadiums
            for feature in data["features"]:
                properties = feature["properties"]
                name = properties["name"]

                #Removes any stadiums that do not have a name
                if "Football stadium way/" in name or "Football stadium relation/" in name or "Football stadium node/" in name:
                    continue

                geometry = feature["geometry"]

                capacity = properties.get("capacity", None)

                #Removes ',' from inputs and converts decimals to whole integers
                if capacity is not None:
                    capacity = int(float(str(capacity).replace(',','')))

                longitude = geometry["coordinates"][0]
                latitude = geometry["coordinates"][1]

                try:
                    #Creates a Stadium object
                    stadium,created = Stadium.objects.get_or_create(
                        name=name,
                        location=Point(longitude, latitude, srid=4326),
                        defaults={
                            'website': properties.get("website", "Unknown"),
                            'capacity': capacity,
                            'operator': properties.get("operator", "Unknown"),
                            'wheelchair_access': properties.get("wheelchair", "Unknown"),
                            'latitude': latitude,
                            'longitude': longitude,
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
                f'\nTotal cities in database: {Stadium.objects.count()}'
            )
        )