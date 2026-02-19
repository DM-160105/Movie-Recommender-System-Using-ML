import pickle
import pandas as pd
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="Movie Recommender API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Load artifacts
try:
    movies_dict = pickle.load(open('artifacts/movie_dict.pkl', 'rb'))
    movies = pd.DataFrame(movies_dict)
    similarity = pickle.load(open('artifacts/similarity.pkl', 'rb'))
except FileNotFoundError:
    raise RuntimeError("Model files not found. Please run generate_artifacts.py first.")

def fetch_poster(movie_id):
    """Fetches the movie poster URL from TMDB API."""
    url = "https://api.themoviedb.org/3/movie/{}?api_key=8265bd1679663a7ea12ac168da84d2e8&language=en-US".format(movie_id)
    try:
        data = requests.get(url)
        data.raise_for_status()
        data = data.json()
        poster_path = data.get('poster_path')
        if poster_path:
            return "https://image.tmdb.org/t/p/w500/" + poster_path
    except requests.exceptions.RequestException as e:
        print(f"Error fetching poster: {e}")
    return "https://placehold.co/500x750/333/FFFFFF?text=No+Poster"

class OnboardingRequest(BaseModel):
    name: str
    gender: str
    age: int
    industries: List[str] # ["Hollywood", "Bollywood", "Anime"]
    likes: List[str]
    dislikes: List[str]

class SelectionRequest(BaseModel):
    selected_movies: List[str]

@app.get("/")
def read_root():
    return {"message": "Welcome to the Movie Recommender API! Use /recommend?title=MovieTitle to get recommendations."}

@app.get("/movies")
def get_movies():
    """Returns a list of all available movie titles."""
    return {"movies": movies['title'].tolist()}

@app.post("/onboarding")
def onboarding_recommendations(request: OnboardingRequest):
    """
    Returns initial calibration movies based on industry and preferences.
    """
    filtered_movies = movies.copy()
    
    # 1. Industry Filtering
    industry_mask = pd.Series([False] * len(filtered_movies), index=filtered_movies.index)
    
    if "Hollywood" in request.industries:
        industry_mask |= (filtered_movies['original_language'] == 'en')
    if "Bollywood" in request.industries:
        industry_mask |= (filtered_movies['original_language'] == 'hi')
    if "Anime" in request.industries:
        # Anime is typically Japanese and Animation
        # We rely on 'ja' language as a strong signal + Animation genre query if possible
        # For simplicity in this dataset, we use language 'ja'
        industry_mask |= (filtered_movies['original_language'] == 'ja')
        
    if request.industries:
        filtered_movies = filtered_movies[industry_mask]
    
    # 2. Dislikes Filtering (Exclude movies containing disliked genres)
    if request.dislikes:
        def has_dislike(genres):
            return any(genre in request.dislikes for genre in genres)
        filtered_movies = filtered_movies[~filtered_movies['genres_list'].apply(has_dislike)]
        
    # 3. Likes Boosting (Sort by number of matching liked genres + popularity/rating)
    if request.likes:
        def count_likes(genres):
            return sum(1 for genre in genres if genre in request.likes)
        
        filtered_movies['like_score'] = filtered_movies['genres_list'].apply(count_likes)
        # Sort by match score (desc), then vote_average (desc)
        candidates = filtered_movies.sort_values(by=['like_score', 'vote_average'], ascending=[False, False])
    else:
        candidates = filtered_movies.sort_values(by='vote_average', ascending=False)
        
    # Return top 12 candidates for the user to pick from
    top_candidates = candidates.head(12)
    
    response = []
    for _, row in top_candidates.iterrows():
        response.append({
            "title": row.title,
            "poster": fetch_poster(row.movie_id),
            "year": int(row.year) if pd.notna(row.year) else None,
            "rating": float(row.vote_average),
            "genres": row.genres_list
        })
        
    return {"candidates": response}

@app.post("/recommend_selection")
def recommend_from_selection(request: SelectionRequest):
    """
    Aggregates recommendations from multiple selected movies.
    """
    if not request.selected_movies:
        raise HTTPException(status_code=400, detail="No movies selected")

    # Get indices of selected movies
    indices = []
    for title in request.selected_movies:
        if title in movies['title'].values:
            idx = movies[movies['title'] == title].index[0]
            indices.append(idx)
            
    if not indices:
        raise HTTPException(status_code=404, detail="Selected movies not found")

    # Aggregate similarity scores: Sum the similarity vectors of selected movies
    combined_scores = sum(similarity[idx] for idx in indices)
    
    # Sort by aggregate score
    distances = sorted(list(enumerate(combined_scores)), reverse=True, key=lambda x: x[1])
    
    recommendations = []
    # Skip the selected movies themselves (they will be at the top)
    count = 0
    for i in distances:
        if count >= 10: break
        movie_idx = i[0]
        
        # Don't recommend the movies the user just picked
        if movie_idx in indices:
            continue
            
        movie_id = movies.iloc[movie_idx].movie_id
        rec = {
            "title": movies.iloc[movie_idx].title,
            "poster": fetch_poster(movie_id),
            "year": int(movies.iloc[movie_idx].year) if pd.notna(movies.iloc[movie_idx].year) else None,
            "rating": float(movies.iloc[movie_idx].vote_average),
             "genres": movies.iloc[movie_idx].genres_list
        }
        recommendations.append(rec)
        count += 1
            
    return {"recommendations": recommendations}

@app.get("/recommend")
def recommend_movie(title: str):
    """Recommends 5 similar movies based on the provided title."""
    try:
        if title not in movies['title'].values:
            raise HTTPException(status_code=404, detail="Movie not found in the dataset.")
            
        index = movies[movies['title'] == title].index[0]
        distances = sorted(list(enumerate(similarity[index])), reverse=True, key=lambda x: x[1])
        
        recommendations = []
        for i in distances[1:6]:
            movie_idx = i[0]
            movie_id = movies.iloc[movie_idx].movie_id
            
            rec = {
                "title": movies.iloc[movie_idx].title,
                "poster": fetch_poster(movie_id),
                "year": int(movies.iloc[movie_idx].year) if pd.notna(movies.iloc[movie_idx].year) else None,
                "rating": float(movies.iloc[movie_idx].vote_average)
            }
            recommendations.append(rec)
            
        return {"input_movie": title, "recommendations": recommendations}
        
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
