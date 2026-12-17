# MoneyMind — Personal Finance & Investment Management Platform

MoneyMind is a full-stack financial management application designed to help users track income, expenses, investments, budgets, and savings goals through an interactive dashboard.

## Overview

MoneyMind combines financial technology with modern software development to provide a centralized workspace for personal financial management and investment analysis.

## Key Features

- Interactive financial dashboard
- Income and expense tracking
- Categorized spending analysis
- Investment portfolio management
- Return on Investment (ROI) calculation
- Profit and loss analysis
- Budget management
- Savings goal tracking
- SIP investment calculator
- Interactive financial charts
- Persistent SQLite database
- RESTful API integration
- Swagger API documentation

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Data Visualization | Recharts |
| API Communication | Axios |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Data Validation | Pydantic |
| API Testing | Postman |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios HTTP Client]
    B --> C[FastAPI REST API]
    C --> D[SQLAlchemy ORM]
    D --> E[(SQLite Database)]
    E --> D
    D --> C
    C --> B
    B --> A
```

## Application Screenshots

### Financial Dashboard

![Dashboard](screenshots/dashboard.png)

### Transaction Management

![Transactions](screenshots/transactions.png)

### Investment Portfolio

![Investments](screenshots/investments.png)

### Budgets and Savings Goals

![Budgets](screenshots/budgets.png)

### SIP Calculator

![Calculator](screenshots/calculator.png)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /transactions | Retrieve transactions |
| POST | /transactions | Add a transaction |
| DELETE | /transactions/{id} | Delete a transaction |
| GET | /investments | Retrieve investments |
| POST | /investments | Add an investment |
| DELETE | /investments/{id} | Delete an investment |
| GET | /settings | Retrieve financial settings |
| PUT | /settings | Update budget and savings settings |
| GET | /analytics | Retrieve financial analytics |

### Swagger API Documentation

![API Documentation](screenshots/api_documentation.png)

### Postman API Testing

![Postman Testing](screenshots/postman_testing.png)

## Financial Calculations

MoneyMind calculates:

- Cash Balance = Total Income - Total Expenses
- Investment Profit/Loss = Current Portfolio Value - Invested Capital
- ROI (%) = (Profit/Loss / Invested Capital) x 100
- Budget Utilization
- Savings Goal Progress
- Estimated SIP Future Value

## Project Structure

```text
MoneyMind/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Backend Setup

From the project root:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Future Enhancements

- Secure user authentication
- Multi-user financial accounts
- Live stock market data integration
- AI-powered financial insights
- Automated expense categorization
- Bank and UPI integration
- Financial report generation
- Cloud deployment

## Project Limitations

This project is a single-user portfolio demonstration. Investment valuations are entered manually. Screenshots contain fictional demonstration data. SIP projections are illustrative and do not guarantee investment returns.

## Author

**Navvya Nawalgaria**

B.Tech — Computer Science and Financial Technology

Manipal Institute of Technology

## Disclaimer

MoneyMind is an educational financial technology project and is not intended to provide professional investment advice.
