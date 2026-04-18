FROM python:3.11

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV PYTHONPATH=/app/jobscope
ENV DJANGO_SETTINGS_MODULE=jobscope.settings

CMD ["daphne", "-b", "0.0.0.0", "-p", "8000", "jobscope.asgi:application"]