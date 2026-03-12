# 🚗 OZ Car Rentals

A full-stack car rental web application that allows users to browse vehicles, make reservations, and confirm rental orders online.

The application provides a complete booking workflow from vehicle selection to reservation confirmation with real-time price calculation and inventory management.

🌐 **Live Demo**  
https://ozcar-rental.onrender.com/

---

# 🎬 Demo

![Demo](screenshots/demo.gif)

---

# 📸 Screenshots

### Home Page
![Home](screenshots/home.png)

### Reservation Page
![Reservation](screenshots/reservation.png)

### Order Confirmation
![Order Confirmation](screenshots/order.png)

### Reservation Success
![Success](screenshots/success.png)

---

# ✨ Features

### Vehicle Browsing
- Browse all available vehicles
- View vehicle details including price, mileage and fuel type
- Display current stock availability

### Vehicle Search
- Search vehicles by keyword
- Filter vehicles by type or brand
- Dynamic search suggestions

### Reservation System
- Select pickup and return date/time
- Choose rental quantity
- Automatic total price calculation
- Driver information validation

### Order Confirmation
- Review reservation details before confirming
- Confirm or cancel the reservation

### Booking Success
- Display reservation success notification
- Redirect back to homepage

### Data Persistence
- Reservation draft stored in browser **localStorage**
- Last selected vehicle remembered between pages
- Orders saved to server-side JSON database

### Inventory Management
- Vehicle stock automatically updates after reservation
- Prevents overbooking

---

# 🧑‍💻 Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Data Storage
JSON file database
- cars.json
- orders.json

### Deployment
Render (Cloud hosting)

---

# 📂 Project Structure

```
car-rental-webapp

├── index.html – Home page displaying available vehicles  
├── reservation.html – Reservation form page  
├── order_confirmation.html – Order confirmation page  
│
├── css
│   ├── style.css – Global styling  
│   ├── reservation.css – Reservation page styles  
│   ├── order_confirmation.css – Confirmation page styles  
│
├── js
│   ├── render.js – Render vehicle list dynamically  
│   ├── reservation.js – Reservation form logic  
│   ├── order_confirmation.js – Order confirmation logic  
│
├── server.js – Express backend server  
├── cars.json – Vehicle database  
├──orders.json – Order records  
├──screenshots/ – Images used in README  
├──package.json – Node dependencies  
├──README.md

```
---

# ⚙️ Running the Project Locally

### Option 1 – Using Live Server (Frontend Only)

During development the frontend can be run using the **Live Server extension in VS Code**.

Steps:

1. Install **Live Server** extension in VS Code
2. Right-click `index.html`
3. Select **Open with Live Server**

The application will run at:

http://127.0.0.1:5500

Note: this method runs the frontend only.

---

### Option 2 – Running Full Application (Recommended)

Clone the repository

git clone https://github.com/nikyo-d/car-rental-webapp.git

Navigate into the project

cd car-rental-webapp

Install dependencies

npm install

Start the server

npm start

Open in browser

http://localhost:8081

---

# 🔗 API Endpoint

## Create Order

POST  
/api/orders

Example Request

```
{
  "carVin": "ZFF76LHA6E0123454",
  "quantity": 1,
  "customer": {
    "name": "John Smith",
    "phone": "0412345678",
    "email": "example@email.com",
    "license": "N1234567"
  },
  "rental": {
    "pickDate": "2025-05-27",
    "pickTime": "10:30 AM",
    "returnDate": "2025-05-30",
    "returnTime": "10:00 AM",
    "totalPrice": "597"
  }
}

Example Response

{
  "success": true,
  "message": "Order created."
}

```
---

# 🧠 Reservation Persistence

The application uses **browser localStorage** to temporarily preserve:

- last selected vehicle
- reservation form draft data
- pending order confirmation data

This allows users to return to the reservation process without losing progress before final confirmation.

---

# 🚀 Deployment

This project is deployed on **Render**.

Deployment steps:

1. Push project to GitHub
2. Create a new Web Service on Render
3. Set build command

npm install

4. Set start command

npm start

Render will automatically deploy the Node.js server.

---

# 🔮 Future Improvements

Potential future enhancements:

- User authentication system
- Admin dashboard for managing vehicles
- Payment gateway integration
- Database integration (MongoDB / MySQL)
- Booking history for users
- Mobile responsive improvements

---

# 👩‍💻 Author

**Meiling Dong**

