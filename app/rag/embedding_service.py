import os
import hashlib
import numpy as np

# Lightweight Embedding - No torch, No transformers, No model download
# MacBook friendly

MODEL_NAME = "text-embedding-3-small"  # sirf naam ke liye, OpenAI use hoga agar key hai
DIMENSION = 384  # purane all-MiniLM-L6-v2 ke barabar, taaki vector_store na toote

_model = None

def get_embedding_model():
    """
    Purane code ko todne ke liye rakha hai.
    Ab koi heavy model load nahi hota, None return karta hai.
    """
    return None

def _hash_embedding(text: str) -> list[float]:
    """Fast local embedding - koi download nahi, koi torch nahi"""
    vec = np.zeros(DIMENSION, dtype=np.float32)
    words = text.lower().split()
    for word in words:
        h = int(hashlib.md5(word.encode()).hexdigest(), 16)
        vec[h % DIMENSION] += 1.0
        # thoda context ke liye next word bhi mix karo
        vec[(h // 997) % DIMENSION] += 0.5

    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    return vec.tolist()

def generate_embeddings(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []

    api_key = os.getenv("OPENAI_API_KEY")

    # Option 1: Agar OpenAI key hai to real embedding (best quality)
    if api_key:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=api_key)
            resp = client.embeddings.create(
                model="text-embedding-3-small",
                input=texts
            )
            # OpenAI 1536 dim deta hai, hum 384 pe trim karte hai taaki purana DB na toote
            # Agar tumhara vector_store 1536 handle karta hai to ye line hata dena
            return [d.embedding[:DIMENSION] for d in resp.data]
        except Exception as e:
            print(f"OpenAI embedding failed, using local fallback: {e}")

    # Option 2: Local fallback - instant, no internet, no heavy model
    return [_hash_embedding(t) for t in texts]

def generate_single_embedding(text: str) -> list[float]:
    return generate_embeddings([text])[0]