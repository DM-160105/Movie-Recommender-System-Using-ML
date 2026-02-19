# Movie Recommender System - API & Model Overview

## 🎬 Model Overview

The recommendation engine uses **Content-Based Filtering** with **Cosine Similarity**.

### How It Works

1. **Feature Extraction**: Combines movie metadata into "tags":
   - Overview (plot description)
   - Genres
   - Keywords
   - Top 3 Cast members
   - Director

2. **Text Processing**:
   - Tokenization & lowercase conversion
   - Porter Stemming (e.g., "running" → "run")
   - Stop words removal

3. **Vectorization**: Uses `CountVectorizer` with 5000 max features to convert tags into numerical vectors.

4. **Similarity Calculation**: Computes **Cosine Similarity** between all movie vectors to create a similarity matrix.

### Artifacts Generated

| File             | Description                                            |
| ---------------- | ------------------------------------------------------ |
| `movie_dict.pkl` | Movie metadata (title, year, rating, genres, language) |
| `similarity.pkl` | Precomputed similarity matrix                          |

---

## 🚀 API Endpoints

Built with **FastAPI** and serves recommendations via REST endpoints.

### Base URL

```
http://localhost:8000
```

### Endpoints

| Method | Endpoint                        | Description                                       |
| ------ | ------------------------------- | ------------------------------------------------- |
| `GET`  | `/`                             | Welcome message                                   |
| `GET`  | `/movies`                       | Returns all available movie titles                |
| `GET`  | `/recommend?title={MovieTitle}` | Get 5 similar movies for a specific title         |
| `POST` | `/onboarding`                   | Get calibration movies based on preferences       |
| `POST` | `/recommend_selection`          | Get recommendations from multiple selected movies |

---

### `GET /recommend`

**Query Parameter**: `title` (required) - Movie title to get recommendations for

**Response**:

```json
{
  "input_movie": "Avatar",
  "recommendations": [
    {
      "title": "Guardians of the Galaxy",
      "poster": "https://image.tmdb.org/t/p/w500/...",
      "year": 2014,
      "rating": 7.9
    }
  ]
}
```

---

### `POST /onboarding`

Get initial movies based on user preferences for calibration.

**Request Body**:

```json
{
  "name": "John",
  "gender": "Male",
  "age": 25,
  "industries": ["Hollywood", "Bollywood", "Anime"],
  "likes": ["Action", "Sci-Fi"],
  "dislikes": ["Horror"]
}
```

**Returns**: Top 12 candidate movies filtered by industry, boosted by liked genres, excluding disliked genres.

---

### `POST /recommend_selection`

Get aggregated recommendations from multiple favorite movies.

**Request Body**:

```json
{
  "selected_movies": ["Avatar", "Inception", "The Dark Knight"]
}
```

**Returns**: Top 10 recommendations based on combined similarity scores.

---

## 🛠️ Quick Start

```bash
# Generate model artifacts
python generate_artifacts.py

# Run API server
python api.py
# or
uvicorn api:app --reload
```

API will be available at `http://localhost:8000`. Interactive docs at `/docs`.
