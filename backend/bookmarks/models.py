from django.db import models
from django.conf import settings


class Bookmark(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookmarks"
    )

    title = models.CharField(max_length=500)
    description = models.TextField(blank=True)
    url = models.URLField()
    image = models.URLField(blank=True)
    published_at = models.DateTimeField(null=True, blank=True)
    source = models.CharField(max_length=255, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    

# Create your models here.
