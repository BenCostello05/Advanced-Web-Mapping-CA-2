from django.db import DatabaseError, connection
from django.http import JsonResponse
from django.views.decorators.http import require_GET

#This checks if the database is working and accepting queries
@require_GET
def ready(request):
    try:
        with connection.cursor() as cursor: #Opens a database connection
            cursor.execute("SELECT 1") #Checks if it can execute the sql
            cursor.fetchone()
    except DatabaseError: #If there is a error database is not ready
        return JsonResponse({"status": "not ready"}, status=503)
    return JsonResponse({"status": "ready"})