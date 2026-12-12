"""REST API views for FitZone."""
from datetime import timedelta

from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import (
    BMIRecord,
    Booking,
    ClassSchedule,
    Membership,
    Plan,
    Trainer,
    UserProfile,
)
from .serializers import (
    BMIRecordSerializer,
    BookingSerializer,
    ClassScheduleSerializer,
    EmailOrUsernameTokenObtainPairSerializer,
    MembershipSerializer,
    PlanSerializer,
    ProfileDetailSerializer,
    RegisterSerializer,
    TrainerSerializer,
)


class CustomTokenObtainPairView(TokenObtainPairView):
    """POST /api/auth/login/ - Authenticate with either username or email."""

    serializer_class = EmailOrUsernameTokenObtainPairSerializer


def classify_bmi(bmi_value: float) -> tuple[str, str]:
    """Return (category, health_tip) for a given BMI value."""
    if bmi_value < 18.5:
        return (
            "Underweight",
            "Focus on nutrient-dense, calorie-surplus meals paired with progressive strength training.",
        )
    if bmi_value < 25.0:
        return (
            "Normal",
            "Great balance! Maintain your routine with 3-4 weekly workouts and consistent protein intake.",
        )
    if bmi_value < 30.0:
        return (
            "Overweight",
            "Combine high-intensity interval training (HIIT) with a sustainable 300-500 kcal daily deficit.",
        )
    return (
        "Obese",
        "Start with low-impact cardio (cycling, swimming, brisk walking) and guided strength sessions.",
    )


class RegisterView(APIView):
    """POST /api/auth/register/ - Register a new user and return JWT tokens."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "message": "Account created successfully.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": user.profile.role,
                },
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class PlanListView(generics.ListAPIView):
    """GET /api/plans/ - List all membership plans."""

    queryset = Plan.objects.all()
    serializer_class = PlanSerializer
    permission_classes = [permissions.AllowAny]


class TrainerListCreateView(generics.ListCreateAPIView):
    """GET /api/trainers/ (public) or POST /api/trainers/ (authenticated trainer creation)."""

    queryset = Trainer.objects.all()
    serializer_class = TrainerSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        profile, _ = UserProfile.objects.get_or_create(user=self.request.user)
        profile.role = "trainer"
        profile.save(update_fields=["role"])
        existing = Trainer.objects.filter(user=self.request.user).first()
        if existing:
            for attr, val in serializer.validated_data.items():
                setattr(existing, attr, val)
            existing.save()
            serializer.instance = existing
        else:
            serializer.save(user=self.request.user)


class TrainerMeView(APIView):
    """GET/PUT /api/trainers/me/ - Retrieve or update the logged-in trainer's profile & availability."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        trainer = Trainer.objects.filter(user=request.user).first()
        if not trainer:
            return Response({"detail": "No trainer profile found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(TrainerSerializer(trainer).data, status=status.HTTP_200_OK)

    def put(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        profile.role = "trainer"
        profile.save(update_fields=["role"])

        trainer = Trainer.objects.filter(user=request.user).first()
        if trainer:
            serializer = TrainerSerializer(trainer, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
        else:
            serializer = TrainerSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ScheduleListCreateView(generics.ListCreateAPIView):
    """GET /api/schedule/ (public) or POST /api/schedule/ (authenticated trainer creates session)."""

    serializer_class = ClassScheduleSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = ClassSchedule.objects.select_related("trainer").all()
        day = self.request.query_params.get("day")
        trainer_id = self.request.query_params.get("trainer_id")
        if day and day.lower() != "all":
            queryset = queryset.filter(day_of_week__iexact=day)
        if trainer_id:
            queryset = queryset.filter(trainer_id=trainer_id)
        return queryset

    def perform_create(self, serializer):
        trainer = serializer.validated_data.get("trainer")
        if not trainer:
            trainer = Trainer.objects.filter(user=self.request.user).first()
            if not trainer:
                full_name = f"{self.request.user.first_name} {self.request.user.last_name}".strip() or self.request.user.username
                trainer = Trainer.objects.create(
                    user=self.request.user,
                    name=full_name,
                    specialty="Personal Training",
                    experience_years=1,
                    bio="Certified FitZone coach.",
                    is_available=True,
                    available_location=serializer.validated_data.get("room", "Main Arena"),
                )
        serializer.save(trainer=trainer)


class ScheduleDeleteView(APIView):
    """DELETE /api/schedule/<id>/ - Allow a trainer to delete their own scheduled session."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            schedule = ClassSchedule.objects.get(pk=pk, trainer__user=request.user)
        except ClassSchedule.DoesNotExist:
            return Response({"detail": "Session not found or not owned by you."}, status=status.HTTP_404_NOT_FOUND)
        schedule.delete()
        return Response({"message": "Session deleted."}, status=status.HTTP_200_OK)


class TrainerBookingsView(generics.ListAPIView):
    """GET /api/trainer/bookings/ - List confirmed bookings for the logged-in trainer's sessions."""

    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Booking.objects.filter(class_schedule__trainer__user=self.request.user, status="confirmed")
            .select_related("class_schedule", "class_schedule__trainer", "user")
        )


class BookingListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/bookings/ - View or create class bookings (authenticated)."""

    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Booking.objects.filter(user=self.request.user, status="confirmed")
            .select_related("class_schedule", "class_schedule__trainer")
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, status="confirmed")


class BookingCancelView(APIView):
    """DELETE /api/bookings/<id>/ - Cancel an authenticated user's booking."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            booking = Booking.objects.get(pk=pk, user=request.user)
        except Booking.DoesNotExist:
            return Response({"detail": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)
        booking.status = "cancelled"
        booking.save(update_fields=["status"])
        return Response({"message": "Booking cancelled."}, status=status.HTTP_200_OK)


class BMIListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/bmi/ - View BMI history or save a new BMI calculation."""

    serializer_class = BMIRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BMIRecord.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        height_m = serializer.validated_data["height_cm"] / 100.0
        weight_kg = serializer.validated_data["weight_kg"]
        bmi_value = round(weight_kg / (height_m * height_m), 1)
        category, health_tip = classify_bmi(bmi_value)
        serializer.save(
            user=self.request.user,
            bmi_value=bmi_value,
            category=category,
            health_tip=health_tip,
        )


class MembershipJoinView(APIView):
    """POST /api/memberships/ - Subscribe authenticated user to a membership plan."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = MembershipSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        plan = serializer.validated_data["plan"]

        # Mark any existing active memberships as cancelled before activating new plan
        Membership.objects.filter(user=request.user, status="active").update(status="cancelled")

        today = timezone.localdate()
        membership = Membership.objects.create(
            user=request.user,
            plan=plan,
            start_date=today,
            expiry_date=today + timedelta(days=plan.duration_days),
            status="active",
        )
        return Response(MembershipSerializer(membership).data, status=status.HTTP_201_CREATED)


class ProfileView(APIView):
    """GET/PUT /api/profile/ - Retrieve or update authenticated user's profile & membership."""

    permission_classes = [permissions.IsAuthenticated]

    def _build_payload(self, user):
        profile, _ = UserProfile.objects.get_or_create(user=user)
        active_membership = (
            Membership.objects.filter(user=user, status="active")
            .select_related("plan")
            .first()
        )
        trainer_profile = Trainer.objects.filter(user=user).first()
        return {
            "id": user.id,
            "username": user.username,
            "role": profile.role,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "phone": profile.phone,
            "age": profile.age,
            "gender": profile.gender,
            "fitness_goal": profile.fitness_goal,
            "active_membership": (
                MembershipSerializer(active_membership).data if active_membership else None
            ),
            "trainer_profile": (
                TrainerSerializer(trainer_profile).data if trainer_profile else None
            ),
        }

    def get(self, request):
        return Response(self._build_payload(request.user), status=status.HTTP_200_OK)

    def put(self, request):
        serializer = ProfileDetailSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = request.user
        for field in ("email", "first_name", "last_name"):
            if field in data:
                setattr(user, field, data[field])
        user.save()

        profile, _ = UserProfile.objects.get_or_create(user=user)
        for field in ("role", "phone", "age", "gender", "fitness_goal"):
            if field in data:
                setattr(profile, field, data[field])
        profile.save()

        return Response(self._build_payload(user), status=status.HTTP_200_OK)
