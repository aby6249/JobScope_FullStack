import requests

AWS_NOTIFY_URL = "https://0uwcx4tetf.execute-api.ap-southeast-2.amazonaws.com/prod/notify"

def send_email_notification(title, message):

    try:

        requests.post(
            AWS_NOTIFY_URL,
            json={
                "title": title,
                "message": message
            },
            timeout=5
        )

        print("Email notification sent")

    except Exception as e:

        print("Email notification error:", str(e))