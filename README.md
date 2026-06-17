<<<<<<< HEAD
# Stellar Market

A polished, professional e-commerce platform built with Express.js, EJS templates, SQLite, and modern HTML/CSS.

## Features

- Product home page with attractive hero section
- Product details page
- Shopping cart with quantity management
- Search, category filters, and product browsing
- User registration and login
- Order checkout and order history
- Admin dashboard for product and order management
- Persistent SQLite database for products, users, and orders

## Setup

1. Install dependencies:
=======
# E-Commerce Web Application

## Overview

This project is a basic E-Commerce Web Application developed as part of the CodeAlpha Internship Program. The application allows users to browse products, view product details, add items to a shopping cart, register/login, and place orders.

## Features

### User Authentication

* User Registration
* User Login and Logout
* Session Management

### Product Management

* Display Product Listings
* Product Details Page
* Product Categories
* Product Search

### Shopping Cart

* Add Products to Cart
* Update Quantity
* Remove Products from Cart
* View Cart Total

### Order Processing

* Checkout Functionality
* Order Creation
* Order Summary
* Order History

### Database Integration

Stores and manages:

* Users
* Products
* Orders
* Cart Items

## Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Express.js (Node.js)

### Database

* SQLite / MongoDB (depending on configuration)

## Project Structure

```text
E-Commerce-App/
│
├── public/
│   ├── css/
│   ├── js/
│   └── images/
│
├── views/
│   ├── home.ejs
│   ├── product.ejs
│   ├── cart.ejs
│   ├── login.ejs
│   └── register.ejs
│
├── routes/
├── models/
├── database/
├── server.js
├── package.json
└── README.md
```

## Installation

### Clone the Repository

```bash
git clone https://github.com/your-username/e-commerce-app.git
cd e-commerce-app
```

### Install Dependencies
>>>>>>> 5ca0ce8820a57c66712122ba9025670c75b3842c

```bash
npm install
```

<<<<<<< HEAD
2. Start the server:
=======
### Run the Application
>>>>>>> 5ca0ce8820a57c66712122ba9025670c75b3842c

```bash
npm start
```

<<<<<<< HEAD
3. Browse to `http://localhost:3000`

## Notes

- Product data is seeded into `database.sqlite3` on first startup.
- Session data is stored in `sessions.sqlite3`.
- Realistic product images use Unsplash sources for an attractive storefront.
=======
### Open in Browser

```text
http://localhost:3000
```

## Database Setup

The application uses a database to store:

* User Information
* Product Details
* Shopping Cart Data
* Order Information

Make sure the database file is configured correctly before starting the server.

## Future Enhancements

* Online Payment Gateway Integration
* Product Reviews and Ratings
* Admin Dashboard
* Inventory Management
* Email Notifications
* Responsive Mobile Design

## Learning Outcomes

Through this project, I gained experience in:

* Full-Stack Web Development
* Backend API Development
* Database Integration
* User Authentication
* Session Management
* Shopping Cart Functionality
* Order Processing Workflow

## Author

**Bhavani Siva**

CodeAlpha Internship Project

## License

This project is developed for educational and internship purposes.
>>>>>>> 5ca0ce8820a57c66712122ba9025670c75b3842c
