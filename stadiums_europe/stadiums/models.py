from django.contrib.gis.db import models


'''
Stadium Model - id will also be automatically created as a primary key.
name - Char - The name of the stadium
website - Char - The website of the stadium
capacity - Integer - The capacity of the stadium
wheelchair_access - Char - If the stadium has wheelchair access
location - PointField - The location of the stadium
latitude - Float - The latitude coordinate for the stadium
Longitude - Float - The longitude coordinate for the stadium
'''
class Stadium(models.Model):

    name = models.CharField(max_length=200)
    website = models.CharField(max_length=300, null=True, blank=True)
    capacity = models.IntegerField(null=True, blank=True)
    operator = models.CharField(max_length=200, null=True, blank=True)
    wheelchair_access = models.CharField(max_length=50, null=True, blank=True)
    location = models.PointField(srid=4326, spatial_index=True)
    latitude =  models.FloatField()
    longitude = models.FloatField()

    def __str__(self):
        return f"{self.name}"

    class Meta:
        db_table = 'stadiums_stadium'

