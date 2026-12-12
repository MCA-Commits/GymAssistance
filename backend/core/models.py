"""Database models for FitZone."""
from django.conf import settings
from django.db import models
from django.utils import timezone


class UserProfile(models.Model):
    """Extended profile details for a registered FitZone member or trainer."""

    ROLE_CHOICES = [
        ("trainee", "Trainee"),
        ("trainer", "Trainer"),
    ]

    GENDER_CHOICES = [
        ("male", "Male"),
        ("female", "Female"),
        ("other", "Other"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    role = models.CharField(max_length=15, choices=ROLE_CHOICES, default="trainee")
    phone = models.CharField(max_length=20, blank=True)
    age = models.PositiveIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    fitness_goal = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} Profile"


class Plan(models.Model):
    """Gym membership plan (e.g., Basic, Standard, Premium)."""

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=80, unique=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    duration_days = models.PositiveIntegerField(default=30)
    duration_label = models.CharField(max_length=40, default="per month")
    description = models.TextField(blank=True)
    features = models.JSONField(default=list)
    is_popular = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["price"]

    def __str__(self):
        return f"{self.name} (${self.price})"


class Membership(models.Model):
    """Tracks a user's active or past gym membership plan."""

    STATUS_CHOICES = [
        ("active", "Active"),
        ("expired", "Expired"),
        ("cancelled", "Cancelled"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    plan = models.ForeignKey(
        Plan,
        on_delete=models.PROTECT,
        related_name="memberships",
    )
    start_date = models.DateField(default=timezone.localdate)
    expiry_date = models.DateField()
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default="active")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} - {self.plan.name} ({self.status})"


class Trainer(models.Model):
    """Certified FitZone personal trainer."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="trainer_profile",
    )
    name = models.CharField(max_length=100)
    specialty = models.CharField(max_length=120)
    experience_years = models.PositiveIntegerField(default=1)
    bio = models.TextField()
    photo_url = models.URLField(blank=True)
    certifications = models.CharField(max_length=200, blank=True)
    is_available = models.BooleanField(default=True)
    available_location = models.CharField(max_length=120, default="Main Arena", blank=True)
    is_featured = models.BooleanField(default=True)

    class Meta:
        ordering = ["-experience_years", "name"]

    def __str__(self):
        return f"{self.name} ({self.specialty})"


class ClassSchedule(models.Model):
    """Weekly recurring fitness class timetable entry."""

    DAY_CHOICES = [
        ("Monday", "Monday"),
        ("Tuesday", "Tuesday"),
        ("Wednesday", "Wednesday"),
        ("Thursday", "Thursday"),
        ("Friday", "Friday"),
        ("Saturday", "Saturday"),
        ("Sunday", "Sunday"),
    ]

    INTENSITY_CHOICES = [
        ("Low", "Low"),
        ("Medium", "Medium"),
        ("High", "High"),
    ]

    title = models.CharField(max_length=120)
    day_of_week = models.CharField(max_length=15, choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    trainer = models.ForeignKey(
        Trainer,
        on_delete=models.CASCADE,
        related_name="classes",
    )
    capacity = models.PositiveIntegerField(default=20)
    intensity = models.CharField(max_length=10, choices=INTENSITY_CHOICES, default="Medium")
    room = models.CharField(max_length=80, default="Main Arena")

    class Meta:
        ordering = ["day_of_week", "start_time"]

    def __str__(self):
        return f"{self.title} - {self.day_of_week} {self.start_time:%H:%M}"


class Booking(models.Model):
    """Member booking for a scheduled fitness class."""

    STATUS_CHOICES = [
        ("confirmed", "Confirmed"),
        ("cancelled", "Cancelled"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    class_schedule = models.ForeignKey(
        ClassSchedule,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    booked_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default="confirmed")

    class Meta:
        ordering = ["-booked_at"]

    def __str__(self):
        return f"{self.user.username} -> {self.class_schedule.title} ({self.status})"


class BMIRecord(models.Model):
    """Saved BMI calculation history for an authenticated user."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bmi_records",
    )
    height_cm = models.FloatField()
    weight_kg = models.FloatField()
    age = models.PositiveIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=10, blank=True)
    bmi_value = models.FloatField()
    category = models.CharField(max_length=30)
    health_tip = models.TextField(blank=True)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]

    def __str__(self):
        return f"{self.user.username}: {self.bmi_value} ({self.category})"
