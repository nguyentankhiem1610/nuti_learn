@echo off
rem Chay mo hinh dich va may chu Nuti. Dat tep GGUF vao server\models truoc khi chay.
setlocal
cd /d "%~dp0"
rem Vite tu chuyen sang cong 5174 khi 5173 dang ban, nen cho phep ca hai.
if not defined NUTI_ORIGINS set "NUTI_ORIGINS=https://nutilearn.vercel.app,http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174"

rem Driver NVIDIA tren may nay chua dang ky Vulkan, nen chi thang toi tep cua no de mo hinh chay bang card roi.
if not defined VK_DRIVER_FILES for /d %%D in ("%SystemRoot%\System32\DriverStore\FileRepository\nv*") do if exist "%%D\nv-vk64.json" set "VK_DRIVER_FILES=%%D\nv-vk64.json"

set "LLAMA=llama-server"
where llama-server >nul 2>nul || set "LLAMA=llama serve"
where llama-server >nul 2>nul || where llama >nul 2>nul || (echo Chua cai llama.cpp. Chay: winget install llama.cpp, roi mo lai cua so nay. & pause & exit /b 1)
if not exist .venv (
  python -m venv .venv || (echo Chua cai Python 3.10 tro len. & pause & exit /b 1)
)
.venv\Scripts\python -m pip install -q -r requirements.txt || (echo Khong cai duoc thu vien. Kiem tra mang roi chay lai. & pause & exit /b 1)

if exist models\nuti-translate-q4_k_m.gguf (
  start "Nuti - mo hinh" %LLAMA% -m models\nuti-translate-q4_k_m.gguf --jinja -c 8192 -np 1 --port 8080
) else (
  echo Chua co models\nuti-translate-q4_k_m.gguf, dung Qwen3 4B goc. Lan dau se tai khoang 2,5 GB.
  start "Nuti - mo hinh" %LLAMA% -hf Qwen/Qwen3-4B-GGUF:Q4_K_M --jinja -c 8192 -np 1 --port 8080
)
.venv\Scripts\python app.py
pause
