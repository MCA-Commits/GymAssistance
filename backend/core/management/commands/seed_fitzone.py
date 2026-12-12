"""Management command to seed FitZone plans, trainers, and weekly class schedules."""
from datetime import time
from django.core.management.base import BaseCommand
from core.models import ClassSchedule, Plan, Trainer


class Command(BaseCommand):
    help = "Seed sample FitZone membership plans, trainers, and weekly classes."

    def handle(self, *args, **options):
        self.stdout.write("Seeding FitZone database...")

        plans_data = [
            {
                "name": "Basic",
                "slug": "basic",
                "price": "29.00",
                "duration_days": 30,
                "duration_label": "per month",
                "description": "Essential access to our strength floor, cardio zone, and locker rooms.",
                "features": [
                    "Full gym floor & cardio access",
                    "Locker room & shower facilities",
                    "Free initial fitness assessment",
                    "Mobile app BMI & progress tracking",
                ],
                "is_popular": False,
            },
            {
                "name": "Standard",
                "slug": "standard",
                "price": "59.00",
                "duration_days": 30,
                "duration_label": "per month",
                "description": "Our most popular tier with unlimited group classes and recovery zone.",
                "features": [
                    "Everything in Basic",
                    "Unlimited HIIT, Yoga & Spin classes",
                    "Sauna & steam recovery lounge",
                    "2 guest passes per month",
                    "Monthly body composition check-in",
                ],
                "is_popular": True,
            },
            {
                "name": "Premium",
                "slug": "premium",
                "price": "99.00",
                "duration_days": 30,
                "duration_label": "per month",
                "description": "All-access elite coaching, personalized nutrition, and priority booking.",
                "features": [
                    "Everything in Standard",
                    "4x 1-on-1 Personal Training sessions/mo",
                    "Custom macro & nutrition blueprint",
                    "Priority class & studio booking",
                    "Unlimited guest passes & towel service",
                ],
                "is_popular": False,
            },
        ]

        for p in plans_data:
            Plan.objects.update_or_create(slug=p["slug"], defaults=p)

        trainers_data = [
            {
                "name": "Marcus Vance",
                "specialty": "Strength & Conditioning",
                "experience_years": 9,
                "bio": "Former collegiate powerlifter specializing in hypertrophy, barbell mechanics, and athletic power.",
                "photo_url": "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=700&q=80",
                "certifications": "CSCS, USAW-L2",
                "is_available": True,
                "available_location": "Iron Pit",
                "is_featured": True,
            },
            {
                "name": "Elena Rostova",
                "specialty": "HIIT & Metabolic Conditioning",
                "experience_years": 7,
                "bio": "High-energy conditioning specialist who blends kettlebell complexes with anaerobic intervals.",
                "photo_url": "https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=700&q=80",
                "certifications": "NASM-CPT, CrossFit L2",
                "is_available": True,
                "available_location": "Turf Zone",
                "is_featured": True,
            },
            {
                "name": "Devon Brooks",
                "specialty": "Boxing & Combat Fitness",
                "experience_years": 8,
                "bio": "Amateur boxing coach delivering technical bag work, footwork drills, and relentless core conditioning.",
                "photo_url": "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=700&q=80",
                "certifications": "ACE-CPT, USA Boxing Coach",
                "is_available": True,
                "available_location": "Boxing Ring",
                "is_featured": True,
            },
            {
                "name": "Maya Lin",
                "specialty": "Mobility & Power Yoga",
                "experience_years": 6,
                "bio": "Helps athletes unlock joint range of motion, breath control, and injury-proof core stability.",
                "photo_url": "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80",
                "certifications": "RYT-500, FRCms",
                "is_available": True,
                "available_location": "Zen Studio",
                "is_featured": True,
            },
        ]

        trainers = {}
        for t in trainers_data:
            obj, _ = Trainer.objects.update_or_create(name=t["name"], defaults=t)
            trainers[t["name"]] = obj

        schedule_data = [
            ("Power Barbell Club", "Monday", time(6, 30), time(7, 30), "Marcus Vance", 18, "High", "Iron Pit"),
            ("Inferno HIIT 45", "Monday", time(18, 0), time(18, 45), "Elena Rostova", 24, "High", "Turf Zone"),
            ("Combat Conditioning", "Tuesday", time(7, 0), time(8, 0), "Devon Brooks", 20, "High", "Boxing Ring"),
            ("Athletic Mobility Flow", "Tuesday", time(18, 30), time(19, 30), "Maya Lin", 22, "Low", "Zen Studio"),
            ("MetCon Express", "Wednesday", time(6, 30), time(7, 15), "Elena Rostova", 24, "High", "Turf Zone"),
            ("Olympic Lift Foundations", "Wednesday", time(17, 30), time(18, 30), "Marcus Vance", 16, "Medium", "Iron Pit"),
            ("Heavy Bag & Core", "Thursday", time(18, 0), time(19, 0), "Devon Brooks", 20, "High", "Boxing Ring"),
            ("Vinyasa Recovery", "Friday", time(7, 30), time(8, 30), "Maya Lin", 22, "Low", "Zen Studio"),
            ("Friday Night Sweat", "Friday", time(17, 30), time(18, 30), "Elena Rostova", 25, "High", "Main Arena"),
            ("Saturday Strength & Sled", "Saturday", time(9, 0), time(10, 15), "Marcus Vance", 20, "High", "Turf Zone"),
            ("Sunday Restore & Stretch", "Sunday", time(10, 0), time(11, 0), "Maya Lin", 25, "Low", "Zen Studio"),
        ]

        for title, day, start, end, trainer_name, cap, intensity, room in schedule_data:
            ClassSchedule.objects.update_or_create(
                title=title,
                day_of_week=day,
                start_time=start,
                defaults={
                    "end_time": end,
                    "trainer": trainers[trainer_name],
                    "capacity": cap,
                    "intensity": intensity,
                    "room": room,
                },
            )

        self.stdout.write(self.style.SUCCESS("FitZone seed complete: 3 plans, 4 trainers, 11 classes."))
