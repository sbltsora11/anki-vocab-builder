@echo off
echo Starting Anki Vocab Builder on http://localhost:8080 ...
start http://localhost:8080
python -m http.server 8080
