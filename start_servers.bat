@echo off
echo Starting Blogify Backend Server on port 5000...
start "Blogify Backend" cmd /k "cd /d "%~dp0server" && npm run dev"

echo Starting Blogify Frontend Client on port 5173...
start "Blogify Frontend" cmd /k "cd /d "%~dp0client" && npm run dev"

echo Both Blogify Backend and Frontend have been launched!
