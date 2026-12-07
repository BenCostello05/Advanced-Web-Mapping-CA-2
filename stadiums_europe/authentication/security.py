from functools import wraps

from django.http import JsonResponse

#This function makes sure that the user is logged in so they can use the api endpoint - otherwise they can not
def api_login_required(view):
    @wraps(view) #Preserves original view's name and metadata
    #The wrapped function will run before every call to a api endpoint with api_login_required
    def wrapped(self, request, *args, **kwargs):
        if not request.user.is_authenticated: #Checks if the user is authenticated
            return JsonResponse({"error": "Sign in required."}, status=401) #Stops the api endpoint call and returns a sing in required error
        return view(self, request, *args, **kwargs) #Otherwise the api endpoint will continue and provide it's response
    return wrapped