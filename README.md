# TICKERTAPE.AI — Stock Predictor & AI Analysis

A full-stack stock lookup and AI commentary web application built with a **React (Vite)** frontend and a **Node.js (Express)** backend, deployed on **Vercel**.

## Live Demo

* **Frontend (App):** [https://stock-predictor-alpha-opal.vercel.app](https://stock-predictor-alpha-opal.vercel.app)
* **Backend (API):** [https://stock-predictor-backend-two.vercel.app](https://stock-predictor-backend-two.vercel.app)

---

## Features

* **Real-Time Ticker Lookup:** Search any stock symbol (e.g., `MSFT`, `AAPL`, `TSLA`) to view its latest closing price and window percentage change.
* **Interactive Price Chart:** Clean historical price trend visualization over the selected trading window.
* **AI Commentary:** Automated, plain-English market summary powered by the Gemini API.
* **Decoupled Full-Stack Architecture:** Separate Vite frontend and Express API deployments on Vercel.

---

## Tech Stack

* **Frontend:** React, Vite, CSS
* **Backend:** Node.js, Express, CORS
* **APIs:** Stock Market API (`STOCK_API_KEY`), Google Gemini API (`GEMINI_API_KEY`)
* **Deployment:** Vercel

---

## Project Structure

```text
stock-predictor/
├── frontend/          # React + Vite web app
│   └── src/
│       └── App.jsx
└── backend/           # Express API server
    └── server.js
