from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Avg, Count, Q

from platforms.models import JobPlatform
from resume_tools.models import ResumeTool
from communities.models import Community

from .utils import get_embedding, cosine_similarity


class RAGSearchView(APIView):

    def get(self, request):
        query = request.GET.get("q", "").lower()
        search_type = request.GET.get("type")  

        if not query:
            return Response({"results": []})

        is_best = any(word in query for word in ["best", "top", "highest"])
        is_liked = any(word in query for word in ["liked", "popular"])

        try:
            query_embedding = get_embedding(query)
        except Exception:
            query_embedding = None

        results = []

        if search_type == "platform":

            platforms = JobPlatform.objects.annotate(
                avg_rating=Avg("reviews__rating"),
                good_count=Count("reactions", filter=Q(reactions__reaction="good"))
            )

            for p in platforms:
                similarity = 0
                if query_embedding and p.embedding:
                    similarity = cosine_similarity(query_embedding, p.embedding)

                score = similarity

                if is_best:
                    score += (p.avg_rating or 0) * 0.5

                if is_liked:
                    score += p.good_count * 0.3

                results.append({
                    "id": p.id,
                    "name": p.name,
                    "type": "platform",
                    "score": round(score, 3),
                    "rating": p.avg_rating,
                    "likes": p.good_count
                })

        elif search_type == "tool":

            tools = ResumeTool.objects.annotate(
                avg_rating=Avg("reviews__rating"),
                good_count=Count("reactions", filter=Q(reactions__reaction="good"))
            )

            for t in tools:
                similarity = 0
                if query_embedding and t.embedding:
                    similarity = cosine_similarity(query_embedding, t.embedding)

                score = similarity

                if is_best:
                    score += (t.avg_rating or 0) * 0.5

                if is_liked:
                    score += t.good_count * 0.3

                results.append({
                    "id": t.id,
                    "name": t.name,
                    "type": "resume_tool",
                    "score": round(score, 3),
                    "rating": t.avg_rating,
                    "likes": t.good_count
                })


        elif search_type == "community":

            communities = Community.objects.filter(
                is_approved=True,
                is_deleted=False
            ).annotate(
                members_count=Count("membership")
            )

            for c in communities:
                similarity = 0
                if query_embedding and c.embedding:
                    similarity = cosine_similarity(query_embedding, c.embedding)

                score = similarity + (c.members_count * 0.4)

                results.append({
                    "id": c.id,
                    "name": c.name,
                    "type": "community",
                    "score": round(score, 3),
                    "members": c.members_count
                })


        elif search_type == "all":

           
            platforms = JobPlatform.objects.annotate(
                avg_rating=Avg("reviews__rating"),
                good_count=Count("reactions", filter=Q(reactions__reaction="good"))
            )

            for p in platforms:
                similarity = 0
                if query_embedding and p.embedding:
                    similarity = cosine_similarity(query_embedding, p.embedding)

                score = similarity
                if is_best:
                    score += (p.avg_rating or 0) * 0.5
                if is_liked:
                    score += p.good_count * 0.3

                results.append({
                    "id": f"platform-{p.id}", 
                    "name": p.name,
                    "type": "platform",
                    "score": round(score, 3),
                })

            tools = ResumeTool.objects.annotate(
                avg_rating=Avg("reviews__rating"),
                good_count=Count("reactions", filter=Q(reactions__reaction="good"))
            )

            for t in tools:
                similarity = 0
                if query_embedding and t.embedding:
                    similarity = cosine_similarity(query_embedding, t.embedding)

                score = similarity
                if is_best:
                    score += (t.avg_rating or 0) * 0.5
                if is_liked:
                    score += t.good_count * 0.3

                results.append({
                    "id": f"tool-{t.id}", 
                    "name": t.name,
                    "type": "resume_tool",
                    "score": round(score, 3),
                })

            communities = Community.objects.filter(
                is_approved=True,
                is_deleted=False
            ).annotate(
                members_count=Count("membership")
            )

            for c in communities:
                similarity = 0
                if query_embedding and c.embedding:
                    similarity = cosine_similarity(query_embedding, c.embedding)

                score = similarity + (c.members_count * 0.4)

                results.append({
                    "id": f"community-{c.id}",
                    "name": c.name,
                    "type": "community",
                    "score": round(score, 3),
                })

        else:
            return Response({"error": "Invalid type"}, status=400)

        results = sorted(results, key=lambda x: x["score"], reverse=True)

        return Response({
            "query": query,
            "results": results[:10]
        })