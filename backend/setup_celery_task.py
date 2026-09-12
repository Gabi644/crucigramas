import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django_celery_beat.models import PeriodicTask, CrontabSchedule

def setup_periodic_tasks():
    # 00:01 AM everyday
    schedule, _ = CrontabSchedule.objects.get_or_create(
        minute='1',
        hour='0',
        day_of_week='*',
        day_of_month='*',
        month_of_year='*'
    )

    task_name = 'Generar juegos diarios a las 00:01'
    if not PeriodicTask.objects.filter(name=task_name).exists():
        PeriodicTask.objects.create(
            crontab=schedule,
            name=task_name,
            task='api.tasks.generate_daily_games',
        )
        print(f"Tarea periódica '{task_name}' configurada.")
    else:
        print(f"La tarea periódica '{task_name}' ya existía.")

if __name__ == '__main__':
    setup_periodic_tasks()
