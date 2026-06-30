from django.urls import path
from . import views

urlpatterns = [
    path('run-campaign/', views.run_campaign, name='run_campaign'),
]