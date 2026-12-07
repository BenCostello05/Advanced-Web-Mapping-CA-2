"""
URL configuration for stadiums_mapping project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from django.contrib.auth import views as auth_views
from .health import ready

#These are the urls for the main application
urlpatterns = [
    path("health/ready/", ready, name="ready"), #The health ready check for the database
    path('admin/', admin.site.urls), #Admin page
    path('api/', include('api.urls')), #Api urls
    path('', include('dashboard.urls')), #Main url - dashboard home page
    path('accounts/', include('authentication.urls')), #Authentication url - login,register,password reset

    #Api documentation urls
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),

]
