from django.contrib.gis.db import models

#Country model - id will be automatically created as a primary key.
#name - char - The name of the country
#geometry - MultiPolygon - The coordinates for the country’s boundary
class Country(models.Model):
    name =  models.CharField(max_length=200)
    geometry = models.MultiPolygonField(srid=4326, spatial_index=True)

    def __str__(self):
        return f"{self.name}"

    class Meta:
        db_table = 'countries_country'
