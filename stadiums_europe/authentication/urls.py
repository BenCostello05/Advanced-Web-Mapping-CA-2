from django.urls import path
from . import views
from django.contrib.auth import views as auth_views

#These are all the urls that make up the authentication of the stadium finder - login, register and password reset
#Some have their own templates they follow so the pages are visually the same
urlpatterns = [
    path('register/', views.register, name='register'),
    path("login/", auth_views.LoginView.as_view(
        template_name="authentication/login.html"
    ), name="login"),
    path("logout/", auth_views.LogoutView.as_view(), name="logout"),
    path('password_reset/', auth_views.PasswordResetView.as_view(template_name="authentication/password_reset.html"), name='password_reset'),
    path('password_reset/done/',auth_views.PasswordResetDoneView.as_view(template_name="authentication/password_reset_done.html"), name='password_reset_done'),  
    path('reset/<uidb64>/<token>/',auth_views.PasswordResetConfirmView.as_view(template_name="authentication/password_reset_confirm.html"), name='password_reset_confirm'), 
    path('reset/done/', auth_views.PasswordResetCompleteView.as_view(template_name="authentication/password_reset_complete.html"), name='password_reset_complete'),

]