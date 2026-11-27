from rest_framework import serializers
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from stadiums.models import Stadium
from countries.models import Country

#Stadium Serializer - GeoFeatureModelSerializer means it will return a GeoJson
#It will return the location and all fields below in a GeoJson
class StadiumSeralizer(GeoFeatureModelSerializer):
    class Meta:
        model = Stadium
        geo_field = "location"
        fields = [
            'id','name','website','operator','capacity', 'wheelchair_access','location',
            'latitude','longitude'
        ]

#Country Serializer - GeoFeatureModelSerializer means it will return a GeoJson
#It will return th geometry, id and name in a GeoJson
class CountrySeralizer(GeoFeatureModelSerializer):
    class Meta:
        model = Country
        geo_field = "geometry"
        fields = ['id','name']
