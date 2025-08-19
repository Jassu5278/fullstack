# Restaurant Management System

A comprehensive full-stack restaurant management system built with Spring Boot (backend) and React.js (frontend).

## 🏗️ Project Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.x
- **Database**: MySQL/PostgreSQL (configurable)
- **Security**: JWT Authentication
- **Build Tool**: Maven
- **Java Version**: 17+

### Frontend (React.js)
- **Framework**: React 18.x
- **State Management**: Context API
- **Routing**: React Router v6
- **Styling**: CSS3 with responsive design
- **HTTP Client**: Axios

## 📁 Project Structure

```
restaurant-management-system/
├── backend/                    # Spring Boot REST API
├── restaurant-frontend/        # React.js frontend
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Java 17 or higher
- Node.js 16 or higher
- MySQL/PostgreSQL database
- Maven 3.6+

### Backend Setup
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Frontend Setup
```bash
cd restaurant-frontend
npm install
npm start
```

## 🎯 Features
- **User Management** (Customer/Staff registration & login)
- **Order Management** (Real-time order processing)
- **Menu Management** (Dynamic menu updates)
- **Table Management** (Reservation system)
- **Reporting** (Sales analytics)

## 🔧 Technologies Used
- **Backend**: Spring Boot, Spring Security, JPA, JWT
- **Frontend**: React, React Router, Axios, Context API
- **Database**: MySQL/PostgreSQL
- **Real-time**: WebSocket integration

## 📄 License
MIT License
