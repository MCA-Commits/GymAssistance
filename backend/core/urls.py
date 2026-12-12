"""URL routing for FitZone REST APIs."""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    BMIListCreateView,
    BookingCancelView,
    BookingListCreateView,
    CustomTokenObtainPairView,
    MembershipJoinView,
    PlanListView,
    ProfileView,
    RegisterView,
    ScheduleDeleteView,
    ScheduleListCreateView,
    TrainerBookingsView,
    TrainerListCreateView,
    TrainerMeView,
)

urlpatterns = [
    # Authentication (JWT)
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", CustomTokenObtainPairView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    # Public & Trainer catalog endpoints
    path("plans/", PlanListView.as_view(), name="plan-list"),
    path("trainers/", TrainerListCreateView.as_view(), name="trainer-list-create"),
    path("trainers/me/", TrainerMeView.as_view(), name="trainer-me"),
    path("schedule/", ScheduleListCreateView.as_view(), name="schedule-list-create"),
    path("schedule/<int:pk>/", ScheduleDeleteView.as_view(), name="schedule-delete"),
    path("trainer/bookings/", TrainerBookingsView.as_view(), name="trainer-bookings"),
    # Authenticated member endpoints
    path("bookings/", BookingListCreateView.as_view(), name="booking-list-create"),
    path("bookings/<int:pk>/", BookingCancelView.as_view(), name="booking-cancel"),
    path("bmi/", BMIListCreateView.as_view(), name="bmi-list-create"),
    path("memberships/", MembershipJoinView.as_view(), name="membership-join"),
    path("profile/", ProfileView.as_view(), name="profile-detail"),
]
