"""Django admin registrations for all FitZone models."""
from django.contrib import admin
from .models import (
    BMIRecord,
    Booking,
    ClassSchedule,
    Membership,
    Plan,
    Trainer,
    UserProfile,
)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "phone", "age", "gender", "fitness_goal", "created_at")
    list_filter = ("role",)
    search_fields = ("user__username", "user__email", "phone")


@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ("name", "price", "duration_days", "duration_label", "is_popular")
    list_filter = ("is_popular",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Membership)
class MembershipAdmin(admin.ModelAdmin):
    list_display = ("user", "plan", "start_date", "expiry_date", "status")
    list_filter = ("status", "plan")
    search_fields = ("user__username", "user__email")


@admin.register(Trainer)
class TrainerAdmin(admin.ModelAdmin):
    list_display = ("name", "specialty", "experience_years", "is_available", "available_location", "is_featured")
    list_filter = ("is_available", "is_featured")
    search_fields = ("name", "specialty", "available_location")


@admin.register(ClassSchedule)
class ClassScheduleAdmin(admin.ModelAdmin):
    list_display = ("title", "day_of_week", "start_time", "end_time", "trainer", "intensity", "capacity")
    list_filter = ("day_of_week", "intensity", "trainer")
    search_fields = ("title", "trainer__name")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("user", "class_schedule", "status", "booked_at")
    list_filter = ("status",)
    search_fields = ("user__username", "class_schedule__title")


@admin.register(BMIRecord)
class BMIRecordAdmin(admin.ModelAdmin):
    list_display = ("user", "bmi_value", "category", "height_cm", "weight_kg", "recorded_at")
    list_filter = ("category",)
    search_fields = ("user__username",)
