@echo off
powershell.exe -NoProfile -File "%~dp0tools\ExamUploader.ps1"
if errorlevel 1 pause
