from django.db import models
from django.conf import settings
from pgvector.django import VectorField


User = settings.AUTH_USER_MODEL


class JobPlatform(models.Model):

    name = models.CharField(max_length=200)

    website_url = models.URLField()

    description = models.TextField(blank=True)

    logo = models.ImageField(upload_to="platforms/", null=True, blank=True)

    embedding = VectorField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class PlatformReview(models.Model):

    RATING_CHOICES = [
        (1, "1 Star"),
        (2, "2 Stars"),
        (3, "3 Stars"),
        (4, "4 Stars"),
        (5, "5 Stars"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)

    platform = models.ForeignKey(JobPlatform, on_delete=models.CASCADE, related_name="reviews")

    rating = models.IntegerField(choices=RATING_CHOICES)

    comment = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user} - {self.platform}"


class PlatformReaction(models.Model):

    REACTION_CHOICES = [
        ("good", "Good"),
        ("bad", "Bad"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)

    platform = models.ForeignKey(
        JobPlatform,
        on_delete=models.CASCADE,
        related_name="reactions"
    )

    reaction = models.CharField(max_length=10, choices=REACTION_CHOICES)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "platform")

