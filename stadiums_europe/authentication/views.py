
from django.shortcuts import render, redirect
from .forms import UserRegistrationForm

#The register function is used to check the registration form submitted alongside populating the form if it is only being opened
#Post for user submitting - Get for the suer opening registration
def register(request):
    if request.method == 'POST': #User submits registration form
        form = UserRegistrationForm(request.POST) #Gets registration from and populates it with user's answers
        if form.is_valid(): #Checks if the form is valid through django validation
            new_user = form.save(commit=False) #Creates a new user object but does not save it
            new_user.set_password(form.cleaned_data['password']) #Gets the submitted password, hashes it and stores that hashed password
            new_user.save() #Saves the new user object
            return render(request, 'authentication/register_complete.html') #Returns user to registration complete page
    else:
        #If it is a get method - user opening registration page
        form = UserRegistrationForm() #Creates user form
    return render(request, 'authentication/register.html', {'form': form}) #Sends user to the register page and passes the form to the page