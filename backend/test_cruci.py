import os
import django
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from api.utils.crucigrama import CrucigramaGridGenerator

words = [
    {"palabra": "HELLO", "pista": "Hi"},
    {"palabra": "WORLD", "pista": "Earth"},
    {"palabra": "HEART", "pista": "Organ"},
    {"palabra": "ART", "pista": "Paint"},
    {"palabra": "TO", "pista": "Prep"},
    {"palabra": "OWL", "pista": "Bird"},
    {"palabra": "DOG", "pista": "Animal"}
]

gen = CrucigramaGridGenerator()
res = gen.generate(words, target_total=64)

if not res:
    print("No grid generated.")
    sys.exit(1)

grid = res['grid']
print("Generated Grid:")
for row in grid:
    print("".join([str(c) if c != 0 else '.' for c in row]))
