# BiteBuddy

**Good Food. Fair Prices. Anytime.**

A simple, beginner-friendly full-stack food ordering web application for college students living in hostels and PGs, built with **React.js**, **Spring Boot**, and **MySQL**.

---

## Tech Stack
- **Frontend:** React.js (Vite), JavaScript, CSS, React Router DOM, Axios, Context API
- **Backend:** Java 17+, Spring Boot 3.3, Spring Web, Spring Data JPA, Spring Validation, Spring Security (BCrypt), Maven
- **Database:** MySQL (`bitebuddy_db`)

---

## Architecture
```text
React Frontend (localhost:5173)
        |  Axios REST APIs (JSON)
        v
Spring Boot Backend (localhost:8080)
  Controller -> Service -> Repository -> Entity
        |  Spring Data JPA / Hibernate
        v
MySQL Database (localhost:3306 / bitebuddy_db)
```

---

## Three Unique Student Features
1. **BiteBuddy Together (Group Ordering):** Students from the same college combine orders from the same restaurant, approve join requests via in-app notifications, share a cart with a backend-backed countdown timer (survives page refresh), unlock tiered discounts (`<₹300: 0%`, `₹300–499: 3%`, `₹500–799: 5%`, `₹800+: 10%`), and generate proportional **individual bills** with demo `PENDING` / `MARKED_AS_PAID` status.
2. **BiteBuddy MealPass (Multi-Day Booking):** Book a meal for 3, 5, or 7 days. Regular price is always stored separately from each day's discount (`Daily Payable = Regular Price - Daily Discount`).
3. **BiteBuddy TimeLock (Scheduled Ordering):** Schedule delivery **30 minutes to 5 hours** in advance. A Spring Boot `@Scheduled` task automatically releases orders `25 minutes` before the target delivery time.

---

## Sample Student Accounts (Password: `student123`)
- `aarav@college.edu` — Aarav Sharma (Hostel A, ABC Engineering College)
- `diya@college.edu` — Diya Nair (Hostel B, ABC Engineering College)
- `rohan@college.edu` — Rohan Verma (Sunrise PG, ABC Engineering College)

---

## How to Run Locally

### 1. Backend (Spring Boot + MySQL)
1. Install **JDK 17 or 21**, **Maven**, and **MySQL**.
2. Start MySQL. Update `spring.datasource.password` in `backend/src/main/resources/application.properties` if your root password is not `root`.
3. Run:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Backend starts at `http://localhost:8080` and automatically creates `bitebuddy_db`, all 15 tables, and sample data.

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/` in Chrome.
