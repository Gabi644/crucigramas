import requests
from django.core.files.base import ContentFile
from django.dispatch import receiver
from allauth.account.signals import user_logged_in
from django.contrib.auth import get_user_model

User = get_user_model()

@receiver(user_logged_in)
def download_social_avatar(sender, request, user, **kwargs):
    social_account = user.socialaccount_set.filter(provider='google').first()
    if social_account:
        picture_url = social_account.extra_data.get('picture')
        
        if picture_url and not user.avatar:
            try:
                response = requests.get(picture_url, timeout=5)
                if response.status_code == 200:
                    filename = f"avatar_{user.pk}.jpg"
                    user.avatar.save(filename, ContentFile(response.content), save=True)
            except Exception as e:
                print(f"Error downloading avatar: {e}")
