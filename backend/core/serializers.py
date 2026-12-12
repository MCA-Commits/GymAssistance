"""DRF serializers for FitZone models and authentication."""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import (
    BMIRecord,
    Booking,
    ClassSchedule,
    Membership,
    Plan,
    Trainer,
    UserProfile,
)

User = get_user_model()


class EmailOrUsernameTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Allow logging in with either username or email address."""

    def validate(self, attrs):
        identifier = attrs.get(self.username_field, "").strip()
        if identifier and not User.objects.filter(username=identifier).exists():
            matched_user = User.objects.filter(email__iexact=identifier).first()
            if matched_user:
                attrs[self.username_field] = matched_user.username
        return super().validate(attrs)


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for extended user profile fields."""

    class Meta:
        model = UserProfile
        fields = ["role", "phone", "age", "gender", "fitness_goal", "created_at"]
        read_only_fields = ["created_at"]


class RegisterSerializer(serializers.ModelSerializer):
    """Handles new user registration with role selection, password validation, and profile creation."""

    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, default="trainee", write_only=True)
    fitness_goal = serializers.CharField(write_only=True, required=False, allow_blank=True)
    specialty = serializers.CharField(write_only=True, required=False, allow_blank=True)
    available_location = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "password2",
            "role",
            "fitness_goal",
            "specialty",
            "available_location",
        ]
        extra_kwargs = {
            "email": {"required": True},
            "first_name": {"required": False},
            "last_name": {"required": False},
        }

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password2": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        role = validated_data.pop("role", "trainee")
        fitness_goal = validated_data.pop("fitness_goal", "")
        specialty = validated_data.pop("specialty", "")
        available_location = validated_data.pop("available_location", "")
        validated_data.pop("password2")
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            password=validated_data["password"],
        )
        UserProfile.objects.create(user=user, role=role, fitness_goal=fitness_goal)
        if role == "trainer":
            full_name = f"{user.first_name} {user.last_name}".strip() or user.username
            Trainer.objects.create(
                user=user,
                name=full_name,
                specialty=specialty or "Personal Training & Conditioning",
                experience_years=1,
                bio="Certified FitZone coach ready to help you reach your goals.",
                is_available=True,
                available_location=available_location or "Main Arena",
                is_featured=True,
            )
        return user


class PlanSerializer(serializers.ModelSerializer):
    """Serializer for gym membership plans."""

    class Meta:
        model = Plan
        fields = [
            "id",
            "name",
            "slug",
            "price",
            "duration_days",
            "duration_label",
            "description",
            "features",
            "is_popular",
        ]


class MembershipSerializer(serializers.ModelSerializer):
    """Serializer for user membership records."""

    plan = PlanSerializer(read_only=True)
    plan_id = serializers.PrimaryKeyRelatedField(
        queryset=Plan.objects.all(), source="plan", write_only=True
    )

    class Meta:
        model = Membership
        fields = ["id", "plan", "plan_id", "start_date", "expiry_date", "status", "created_at"]
        read_only_fields = ["id", "start_date", "expiry_date", "status", "created_at"]


class TrainerSerializer(serializers.ModelSerializer):
    """Serializer for FitZone trainers."""

    class Meta:
        model = Trainer
        fields = [
            "id",
            "user",
            "name",
            "specialty",
            "experience_years",
            "bio",
            "photo_url",
            "certifications",
            "is_available",
            "available_location",
            "is_featured",
        ]
        read_only_fields = ["id", "user"]


class ClassScheduleSerializer(serializers.ModelSerializer):
    """Serializer for weekly fitness classes with nested trainer summary."""

    trainer_name = serializers.CharField(source="trainer.name", read_only=True)
    trainer_specialty = serializers.CharField(source="trainer.specialty", read_only=True)
    trainer_available = serializers.BooleanField(source="trainer.is_available", read_only=True)
    trainer_location = serializers.CharField(source="trainer.available_location", read_only=True)
    booked_count = serializers.SerializerMethodField()
    spots_left = serializers.SerializerMethodField()

    class Meta:
        model = ClassSchedule
        fields = [
            "id",
            "title",
            "day_of_week",
            "start_time",
            "end_time",
            "trainer",
            "trainer_name",
            "trainer_specialty",
            "trainer_available",
            "trainer_location",
            "capacity",
            "booked_count",
            "spots_left",
            "intensity",
            "room",
        ]
        extra_kwargs = {
            "trainer": {"required": False},
        }

    def get_booked_count(self, obj):
        return obj.bookings.filter(status="confirmed").count()

    def get_spots_left(self, obj):
        return max(0, obj.capacity - self.get_booked_count(obj))


class BookingSerializer(serializers.ModelSerializer):
    """Serializer for class bookings."""

    class_details = ClassScheduleSerializer(source="class_schedule", read_only=True)
    trainee_username = serializers.CharField(source="user.username", read_only=True)
    trainee_email = serializers.EmailField(source="user.email", read_only=True)
    trainee_name = serializers.SerializerMethodField()
    trainee_phone = serializers.SerializerMethodField()
    trainee_fitness_goal = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "id",
            "class_schedule",
            "class_details",
            "trainee_username",
            "trainee_name",
            "trainee_email",
            "trainee_phone",
            "trainee_fitness_goal",
            "booked_at",
            "status",
        ]
        read_only_fields = ["id", "booked_at", "status"]

    def get_trainee_name(self, obj):
        full = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full or obj.user.username

    def get_trainee_phone(self, obj):
        profile = getattr(obj.user, "profile", None)
        return profile.phone if profile else ""

    def get_trainee_fitness_goal(self, obj):
        profile = getattr(obj.user, "profile", None)
        return profile.fitness_goal if profile else ""

    def validate(self, attrs):
        user = self.context["request"].user
        schedule = attrs["class_schedule"]
        if Booking.objects.filter(user=user, class_schedule=schedule, status="confirmed").exists():
            raise serializers.ValidationError("You have already booked this class.")
        if schedule.bookings.filter(status="confirmed").count() >= schedule.capacity:
            raise serializers.ValidationError("This class is already at full capacity.")
        return attrs


class BMIRecordSerializer(serializers.ModelSerializer):
    """Serializer for BMI calculation history."""

    class Meta:
        model = BMIRecord
        fields = [
            "id",
            "height_cm",
            "weight_kg",
            "age",
            "gender",
            "bmi_value",
            "category",
            "health_tip",
            "recorded_at",
        ]
        read_only_fields = ["id", "bmi_value", "category", "health_tip", "recorded_at"]

    def validate_height_cm(self, value):
        if value <= 40 or value > 280:
            raise serializers.ValidationError("Height must be between 40 cm and 280 cm.")
        return value

    def validate_weight_kg(self, value):
        if value <= 15 or value > 350:
            raise serializers.ValidationError("Weight must be between 15 kg and 350 kg.")
        return value


class ProfileDetailSerializer(serializers.Serializer):
    """Combined user + profile + active membership serializer for GET/PUT /api/profile/."""

    id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(read_only=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, required=False)
    email = serializers.EmailField(required=False)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    age = serializers.IntegerField(required=False, allow_null=True, min_value=10, max_value=120)
    gender = serializers.ChoiceField(
        choices=UserProfile.GENDER_CHOICES, required=False, allow_blank=True
    )
    fitness_goal = serializers.CharField(required=False, allow_blank=True)
    active_membership = MembershipSerializer(read_only=True)
    trainer_profile = TrainerSerializer(read_only=True)
