#main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from gtts import gTTS
import os
import random
import tempfile

app = FastAPI()

# 1. Enable CORS for React
app.add_middleware(
    CORSMiddleware,
    # allow_origins=["http://localhost:5173"], # Your Vite dev server URL
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Path to your song folder (relative to this script)
# Important: Ensure this folder exists and contains .txt files!
# LYRICS_FOLDER = "../song" 
LYRICS_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'song')

@app.get("/get-snippet")
async def get_snippet():
    try:
        # Get all .txt files from the folder
        all_songs = [f for f in os.listdir(LYRICS_FOLDER) if f.endswith('.txt')]
        
        if not all_songs:
            return {"error": "No song files found in the folder!"}

        # Pick a random song
        song_file = random.choice(all_songs)
        song_path = os.path.join(LYRICS_FOLDER, song_file)

        # Read the file content
        with open(song_path, 'r', encoding='utf-8') as f:
            lines = [line.strip() for line in f.readlines() if line.strip()]

        if not lines:
            return {"error": "Selected song file is empty!"}

        # Select a random 5-line snippet
        if len(lines) <= 5:
            snippet_list = lines
        else:
            start_idx = random.randint(0, len(lines) - 5)
            snippet_list = lines[start_idx:start_idx + 5]
        
        snippet_text = " ".join(snippet_list)

        # 3. Create a temporary MP3 file
        # We use delete=False because FileResponse needs the file to exist after this function returns
        temp_mp3 = tempfile.NamedTemporaryFile(delete=False, suffix=".mp3")
        tts = gTTS(text=snippet_text, lang='en')
        tts.save(temp_mp3.name)

        # Return the song data and a URL to fetch the audio
        return {
            "songName": os.path.splitext(song_file)[0], # Remove .txt extension
            "snippet": snippet_text,
            "audioUrl": f"http://localhost:8000/audio/{os.path.basename(temp_mp3.name)}"
        }
    except Exception as e:
        return {"error": str(e)}

# 4. Endpoint to serve the generated audio file
@app.get("/audio/{file_name}")
async def get_audio(file_name: str):
    file_path = os.path.join(tempfile.gettempdir(), file_name)
    if os.path.exists(file_path):
        return FileResponse(file_path, media_type="audio/mpeg")
    return {"error": "Audio file not found"}

if __name__ == "__main__":
    import uvicorn
    # Start the server on port 8000
    uvicorn.run(app, host="0.0.0.0", port=8000)