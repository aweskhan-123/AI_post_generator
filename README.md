AI-Powered Instagram Post Generator & Scheduler (Fake Instagram)
📌 Overview

This project is a backend-focused AI system that simulates an Instagram-like platform.
It allows users to:

Generate Instagram captions using AI

Generate images using Stable Diffusion

Store posts as drafts

Schedule posts for future publishing

View posts in a fake Instagram profile UI

Separate Creator Studio and Instagram Feed

Use a fake Instagram login system

⚠️ Note:
This project does NOT integrate with the real Instagram / Meta Graph API.
It intentionally uses a self-hosted fake Instagram UI to demonstrate system design, AI integration, and scheduling.

🧠 Key Features

✅ AI Caption Generation

Uses LLaMA (via Ollama)

Strict prompt control (caption + hashtags only)

Stored as text files and in MongoDB

✅ AI Image Generation

Uses Stable Diffusion XL via Hugging Face

Images stored locally

Served as static assets

✅ Draft → Scheduled → Posted Lifecycle

Posts start as draft

Can be scheduled with a future datetime

APScheduler marks them as posted

✅ Fake Instagram UI

Mobile-style Instagram profile page

Grid layout (3-column like Instagram)

Tabs for Posts and Drafts

Drafts shown with reduced opacity

✅ Creator Studio

Separate page for creators

Generate caption, image, and schedule posts

Requires fake login

✅ Fake Authentication

Demo login using localStorage

No real auth or passwords

Purely for UI flow simulation

🏗️ System Architecture

Frontend (HTML / CSS / JS)
│
├── login.html        (Fake Instagram Login)
├── creator.html      (Creator Studio)
├── feed.html         (Instagram Profile)
│
└── FastAPI Backend
    ├── Caption Service (LLaMA / Ollama)
    ├── Image Service (Stable Diffusion / HF)
    ├── Scheduler (APScheduler)
    └── MongoDB (Persistence)


🧰 Tech Stack
Backend

FastAPI

Python 3.10+

MongoDB

APScheduler

AI

LLaMA (Ollama) – Caption generation

Stable Diffusion XL – Image generation

Hugging Face Inference API

Frontend

HTML

CSS

Vanilla JavaScript    

📁 Project Structure

Backend/
├── generated/
│   ├── captions/
│   └── images/
├── services/
│   ├── llama_service.py
│   ├── image_service.py
│   └── schedular_service.py
├── database/
│   └── db_connection.py
├── main.py
└── requirements.txt

frontend/
└── public/
    ├── login.html
    ├── creator.html
    ├── feed.html
    ├── styles.css
    ├── feed.css
    ├── creator.js
    └── feed.js

🔐 Fake Login Credentials

Username: ai_creator
Password: demo123
Stored using localStorage (client-side only).

🚀 How to Run
1️⃣ Start MongoDB

Make sure MongoDB is running locally:
mongodb://127.0.0.1:27017

2️⃣ Start Ollama

Ensure Ollama is running and LLaMA is pulled:
ollama pull llama3.2
ollama serve

3️⃣ Set Environment Variables

Create .env file:
HF_API_TOKEN=your_huggingface_token

4️⃣ Install Dependencies
pip install -r requirements.txt

5️⃣ Run Backend
uvicorn main:app --reload


6️⃣ Open in Browser

Login:
http://127.0.0.1:8000/login.html

Creator Studio:
http://127.0.0.1:8000/creator.html

Instagram Profile:
http://127.0.0.1:8000/feed.html

📊 Post Status Flow

Draft → Scheduled → Posted

Drafts appear in Drafts tab
Posted items appear in Posts tab
Scheduler automatically updates status


⚠️ Limitations (Intentional)

❌ No real Instagram API

❌ No likes, comments, shares

❌ No real authentication

❌ No cloud storage

These were deliberate choices to focus on:

AI integration

Backend system design

Scheduling logic

Data persistence


🔮 Future Enhancements

Real Meta Graph API integration

User accounts & authentication

Analytics & engagement metrics

Multiple fake Instagram accounts

React / Next.js frontend

Cloud image storage (S3, GCS)



🏁 Conclusion

This project demonstrates:

Real AI usage (LLMs + Diffusion models)

Clean backend architecture

Scheduling & persistence

Instagram-like UX without platform dependency

It is portfolio-ready and extendable to production systems.
