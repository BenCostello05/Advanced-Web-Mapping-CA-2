from django import forms
from django.contrib.auth.models import User

#This is the registration from that is displayed to the user
class UserRegistrationForm(forms.ModelForm):

    #The password and second password inputs - they will hide themselves as the user types
    password = forms.CharField(widget=forms.PasswordInput)
    password2 = forms.CharField(widget=forms.PasswordInput, label='Confirm Password')
    class Meta:
        #The fields that make up the user model
        model = User
        fields = ['username', 'email', 'password']

    #This function automatically runs when django is validating the form
    #Checks if both password inputs match
    def clean_password2(self):
        cd = self.cleaned_data #This is the data after initial django validation
        if cd['password'] != cd['password2']:
            raise forms.ValidationError('Passwords don\'t match.')
        return cd['password2']