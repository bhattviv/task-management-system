from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse
from users.views import LogoutView


def home(request):
    return HttpResponse("Django Backend is running successfully!")


urlpatterns = [
    path('', home, name='home'),  
    path('api/v1/', include('tasks.urls')),
    path('api/v1/', include('users.urls')),
    path('api/v1/auth/', include('djoser.urls')),
    path('api/v1/auth/', include('djoser.urls.jwt')),
    path('api/v1/auth/logout/', LogoutView.as_view(), name='logout'),
    path('admin/', admin.site.urls),
]

from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi

schema_view = get_schema_view(
   openapi.Info(
      title="Task Management API",
      default_version='v1',
      description="API documentation for your Task Management System",
   ),
   public=True,
   permission_classes=(permissions.AllowAny,),
)

urlpatterns += [
   path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
]

