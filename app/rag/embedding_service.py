import hashlib
import numpy as np

# Halka keyword-style embedding: koi torch nahi, koi download nahi.
# Ye semantic nahi hai: sirf mile-jule shabdon par match karta hai.
DIMENSION = 384


def _hash_embedding(text: str) -> list[float]:
    vec = np.zeros(DIMENSION, dtype=np.float32)
    for word in text.lower().split():
        h = int(hashlib.md5(word.encode()).hexdigest(), 16)
        vec[h % DIMENSION] += 1.0
        vec[(h // 997) % DIMENSION] += 0.5

    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    return vec.tolist()


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    return [_hash_embedding(t) for t in texts] if texts else []


def generate_single_embedding(text: str) -> list[float]:
    return generate_embeddings([text])[0]