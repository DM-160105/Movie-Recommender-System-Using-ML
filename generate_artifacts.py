import pandas as pd
import numpy as np
import ast
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import nltk
from nltk.stem.porter import PorterStemmer

# Download nltk resources if not present
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

def convert(obj):
    L = []
    for i in ast.literal_eval(obj):
        L.append(i['name'])
    return L

def convert3(obj):
    L = []
    counter = 0
    for i in ast.literal_eval(obj):
        if counter != 3:
            L.append(i['name'])
            counter+=1
        else:
            break
    return L

def fetch_director(obj):
    L = []
    for i in ast.literal_eval(obj):
        if i['job'] == 'Director':
            L.append(i['name'])
            break
    return L

def collapse(L):
    L1 = []
    for i in L:
        L1.append(i.replace(" ",""))
    return L1

def main():
    print("Loading data...")
    movies = pd.read_csv('data/tmdb_5000_movies.csv')
    credits = pd.read_csv('data/tmdb_5000_credits.csv')

    print("Merging data...")
    movies = movies.merge(credits, on='title')
    
    # Keeping important columns
    print("Processing columns...")
    movies = movies[['movie_id','title','overview','genres','keywords','cast','crew', 'release_date', 'vote_average', 'original_language', 'production_countries']]
    movies.dropna(inplace=True)

    # Extracting year
    print("Extracting year...")
    movies['year'] = pd.to_datetime(movies['release_date'], errors='coerce').dt.year

    # Applying transformations
    print("Parsing JSON columns...")
    # Keep a copy of structured genres for filtering BEFORE collapsing
    movies['genres_list'] = movies['genres'].apply(convert)
    
    movies['genres'] = movies['genres'].apply(convert)
    movies['keywords'] = movies['keywords'].apply(convert)
    movies['cast'] = movies['cast'].apply(convert3)
    movies['crew'] = movies['crew'].apply(fetch_director)
    movies['production_countries'] = movies['production_countries'].apply(convert)

    print("Collapsing lists...")
    movies['cast'] = movies['cast'].apply(collapse)
    movies['crew'] = movies['crew'].apply(collapse)
    movies['genres'] = movies['genres'].apply(collapse)
    movies['keywords'] = movies['keywords'].apply(collapse)

    print("Processing overview...")
    movies['overview'] = movies['overview'].apply(lambda x:x.split())

    print("Creating tags...")
    movies['tags'] = movies['overview'] + movies['genres'] + movies['keywords'] + movies['cast'] + movies['crew']
    
    # Save extra columns for API filtering
    new_df = movies[['movie_id','title','tags', 'year', 'vote_average', 'original_language', 'production_countries', 'genres_list']]
    new_df['tags'] = new_df['tags'].apply(lambda x:" ".join(x))
    new_df['tags'] = new_df['tags'].apply(lambda x:x.lower())

    # Stemming
    print("Stemming tags...")
    ps = PorterStemmer()
    def stem(text):
        y = []
        for i in text.split():
            y.append(ps.stem(i))
        return " ".join(y)
    
    new_df['tags'] = new_df['tags'].apply(stem)

    # Vectorization
    print("Vectorizing...")
    cv = CountVectorizer(max_features=5000, stop_words='english')
    vectors = cv.fit_transform(new_df['tags']).toarray()

    # Similarity
    print("Calculating similarity matrix...")
    similarity = cosine_similarity(vectors)

    # Saving artifacts
    print("Saving artifacts to artifacts/...")
    pickle.dump(new_df.to_dict(), open('artifacts/movie_dict.pkl', 'wb'))
    pickle.dump(similarity, open('artifacts/similarity.pkl', 'wb'))
    
    print("Done!")

if __name__ == "__main__":
    main()
