from django.urls import path
from . import views

#Setting base url so application knows what to load
urlpatterns = [
    path('', views.home, name='dashboard_home') 
]