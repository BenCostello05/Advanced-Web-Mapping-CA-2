from django.shortcuts import render


#Tells application to render the home.html page
def home(request):
    return render(request, 'dashboard/home.html')
