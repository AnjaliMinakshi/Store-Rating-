
# Store-Rating-
Store Rating Management System is a full-stack web application that enables users to discover stores, submit and manage ratings, and provides dedicated dashboards for administrators and store owners. The platform implements role-based access control, secure authentication, and an intuitive interface for managing users, stores, and ratings.


# ⭐ Store Rating Management System

A full-stack web application that enables users to register, browse stores, and submit ratings while providing administrators and store owners with dedicated dashboards for managing stores, users, and ratings.

---

## 📌 Project Overview

The Store Rating Management System is a role-based web application designed to simplify store management and customer feedback collection.

The platform supports three different user roles:

- 👨‍💼 System Administrator
- 👤 Normal User
- 🏪 Store Owner

Each role has its own dashboard and permissions, ensuring secure access to application features.

---

## 🚀 Features

### 🔐 Authentication
- User Registration
- Secure Login
- JWT Authentication
- Role-Based Access Control (RBAC)
- Password Update
- Logout

---

### 👨‍💼 System Administrator

- Dashboard Statistics
  - Total Users
  - Total Stores
  - Total Ratings

- Manage Users
  - Add Admins
  - Add Normal Users
  - View User Details
  - Filter Users
  - Sort Users

- Manage Stores
  - Add Stores
  - View Store List
  - View Store Ratings
  - Search & Filter Stores

---

### 👤 Normal User

- Register Account
- Login
- Browse Stores
- Search Stores
- View Overall Ratings
- Submit Ratings (1–5)
- Modify Submitted Ratings
- Change Password

---

### 🏪 Store Owner

- Login
- View Store Dashboard
- View Users Who Rated Their Store
- View Average Store Rating
- Change Password

---

## 🛠 Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3

### Backend
- Express.js
- Node.js

### Database
- PostgreSQL

### Authentication
- JWT (JSON Web Token)
- bcrypt

---

## 📂 Project Structure

```
Store-Rating-System/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── models/
│   ├── config/
│   ├── utils/
│   └── server.js
│
├── README.md
└── package.json
```

---

## 📊 User Roles

| Role | Permissions |
|------|-------------|
| Admin | Manage users, stores, dashboards, filters, statistics |
| Normal User | Register, Login, Browse stores, Rate stores |
| Store Owner | View ratings, Average rating, Dashboard |

---

## 📝 Form Validations

### Name
- Minimum 20 characters
- Maximum 60 characters

### Address
- Maximum 400 characters

### Password
- 8–16 characters
- At least one uppercase letter
- At least one special character

### Email
- Standard email validation

---

## ⭐ Key Functionalities

- Role-Based Authentication
- Secure JWT Login
- Store Management
- Rating Management
- Search & Filtering
- Sorting
- Dashboard Analytics
- Responsive UI
- Protected Routes

---

## 💾 Database Design

The database consists of the following main entities:

- Users
- Stores
- Ratings

Relationships:
- One User can rate multiple Stores.
- One Store can receive multiple Ratings.
- Store Owners own one or more Stores.
- Administrators manage users and stores.

---

## 🔒 Security Features

- Password Hashing using bcrypt
- JWT Authentication
- Protected API Routes
- Role-Based Authorization
- Input Validation
- Secure Password Policies

---

## 🚀 Future Enhancements

- Email Verification
- Forgot Password
- Profile Management
- Store Images
- Review Comments
- Analytics Dashboard
- Pagination
- REST API Documentation
- Docker Support
- Unit Testing
- CI/CD Integration

---

## 📸 Screenshots

> Add screenshots of your application here.

Example:

- Login Page
- Admin Dashboard
- User Dashboard
- Store Listing
- Rating Page

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/store-rating-management.git
```

### Backend

```bash
cd server
npm install
npm start
```

### Frontend

```bash
cd client
npm install
npm start
```

---

## 👨‍💻 Author

**Anjali Minakshi**

GitHub: https://github.com/AnjaliMinakshi/Store-Rating-

---

## 📄 License

This project is developed as part of a Full Stack Intern Coding Challenge.
>>>>>>> ad0ad8c57a340886fe75504e5b40f9e75cd5f869
