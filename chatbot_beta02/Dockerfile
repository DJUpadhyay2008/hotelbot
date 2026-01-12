# 1. Base image
FROM python:3.11-slim

# 2. Set working directory
WORKDIR /app

# 3. System dependencies for audio (for gTTS, PyAudio etc.)
RUN apt-get update && \
    apt-get install -y gcc libasound-dev libportaudio2 libportaudiocpp0 portaudio19-dev ffmpeg && \
    rm -rf /var/lib/apt/lists/*

# 4. Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copy your code
COPY . .

# 6. Expose FastAPI port
EXPOSE 8000

# 7. Run with uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]