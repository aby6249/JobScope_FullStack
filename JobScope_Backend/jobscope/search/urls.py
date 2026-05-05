from django.urls import path
from .views import RAGSearchView

urlpatterns = [
    path("", RAGSearchView.as_view(), name="rag-search"),
]