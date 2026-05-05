from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")


def get_embedding(text):
    """
    Convert text → embedding vector (list of floats)
    """
    if not text:
        return None

    embedding = model.encode(text)

    return embedding.tolist()


def cosine_similarity(a, b):
    """
    Compute similarity between two vectors
    """
    if not a or not b:
        return 0

    a = np.array(a)
    b = np.array(b)

    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))