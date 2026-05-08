# Deepseek Academy Frontend Prototype

Frontend-only prototype for searching, comparing, and booking event equipment offers.

## What is implemented

- User demo registration state (guest / registered).
- Rental request form:
  - event type;
  - date and city;
  - equipment list from catalog;
  - budget;
  - extra requirements (delivery, setup, support).
- Search and matching logic over mock supplier offers:
  - checks city and date availability;
  - checks selected equipment;
  - applies budget and filter constraints;
  - supports comparison by price, delivery, and supplier rating.
- Offer cards with image, technical description, rental terms, rating, and action button.
- Personal cabinet with order lifecycle statuses:
  - Created;
  - Confirmed / Booked;
  - In progress;
  - Completed;
  - Cancelled.
- Booking conflict prevention in frontend business logic:
  - one active booking for the same offer on the same date is blocked.

## Tech stack

- React + Vite
- Tailwind CSS

## Run locally

```bash
npm install
npm run dev
```

Open: `http://localhost:5173/`

## Build

```bash
npm run build
```

## Notes for backend integration

- Current data is mocked in `src/pages/HomePage.jsx`.
- Replace local arrays with API calls and move business logic into services/store.
- Preserve conflict checks and status transition guards on backend/database level.
