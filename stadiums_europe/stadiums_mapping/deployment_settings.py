from .settings import *

#These are the deployment settings for when the application is being deployed.
DEBUG = False
ALLOWED_HOSTS = ["9.205.251.16", "localhost", "127.0.0.1"]
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "static_collected"