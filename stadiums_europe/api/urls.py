from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import StadiumViewSet, CountryViewSet

router = DefaultRouter()

#Sets the url path and view set for stadiums and countries
router.register(r'stadiums', StadiumViewSet) 
router.register(r'countries', CountryViewSet)

urlpatterns = [
    path('', include(router.urls)) #It will route to which ever is included in the url
]


