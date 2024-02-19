from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models


class User(models.Model):
    USER_ROLE_CHOICES = [
        ('USER', 'User', 'user'),
        ('ADMIN', 'Admin', 'admin'),
    ]

    user_id = models.AutoField(primary_key=True, unique=True, auto_created=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    role = models.CharField(max_length=10, choices=USER_ROLE_CHOICES, default='USER')


class Location(models.Model):
    location_id = models.AutoField(primary_key=True, unique=True, auto_created=True)
    country = models.CharField(max_length=255)
    city = models.CharField(max_length=255)
    state = models.CharField(max_length=255, blank=True)  # Wouldn't make sense for it to be null, took that out
    timezone_choices = [
        ('PST', 'Pacific Standard Time'),
        ('EST', 'Eastern Standard Time'),
        ('CST', 'Central Standard Time'),
        # Add more timezones as needed
    ]
    timezone = models.CharField(max_length=10, choices=timezone_choices)


class Weather(models.Model):
    # Didn't really make sense to have a weather_id, weather data can be accessed via location
    location = models.ForeignKey(Location, on_delete=models.CASCADE)
    date_time = models.DateTimeField()
    temperature = models.FloatField() # not sure if we want the default as Fahrenheit or Celsius yet

    # validators to keep precp chance between 0% and 100%
    precipitation_chance = models.FloatField(validators=[MinValueValidator(0), MaxValueValidator(100)])

    uv_index_choices = [
        (1, '1 - Low'),
        (2, '2'),
        (3, '3'),
        (4, '4'),
        (5, '5 - Moderate'),
        (6, '6'),
        (7, '7 - High'),
        (8, '8'),
        (9, '9'),
        (10, '10 - Very High'),
        (11, '11+ - Extreme'),
    ]

    uv_index = models.IntegerField(choices=uv_index_choices)


class UserLocation(models.Model):
    # Didn't make sense to have a userlocation_id, relationship can be accessed by either the user or location

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    location = models.ForeignKey(Location, on_delete=models.CASCADE)
