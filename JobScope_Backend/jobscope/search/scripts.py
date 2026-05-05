from search.utils import get_embedding
from platforms.models import JobPlatform
from resume_tools.models import ResumeTool
from communities.models import Community


def generate_all_embeddings():

    print("Generating embeddings...")

    for p in JobPlatform.objects.all():
        try:
            text = f"{p.name} {p.description}"
            p.embedding = get_embedding(text)
            p.save()
        except Exception as e:
            print(f"Skipped platform {p.name}: {e}")

    for t in ResumeTool.objects.all():
        try:
            text = f"{t.name} {t.description}"
            t.embedding = get_embedding(text)
            t.save()
        except Exception as e:
            print(f"Skipped tool {t.name}: {e}")

    for c in Community.objects.all():
        try:
            text = f"{c.name} {c.bio} {c.reason}"
            c.embedding = get_embedding(text)
            c.save()
        except Exception as e:
            print(f"Skipped community {c.name}: {e}")

    print("Done!")