from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MoneyMind API",
    description="Personal Finance and Investment Management API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "MoneyMind API is running",
        "version": "1.0.0",
        "status": "active"
    }


# TRANSACTIONS

@app.get(
    "/transactions",
    response_model=list[schemas.TransactionResponse]
)
def get_transactions(db: Session = Depends(get_db)):
    return db.query(models.Transaction).all()


@app.post(
    "/transactions",
    response_model=schemas.TransactionResponse,
    status_code=201
)
def create_transaction(
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db)
):
    item = models.Transaction(**transaction.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.put(
    "/transactions/{transaction_id}",
    response_model=schemas.TransactionResponse
)
def update_transaction(
    transaction_id: int,
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db)
):
    item = db.get(models.Transaction, transaction_id)

    if item is None:
        raise HTTPException(404, "Transaction not found")

    for key, value in transaction.model_dump().items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)
    return item


@app.delete("/transactions/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    item = db.get(models.Transaction, transaction_id)

    if item is None:
        raise HTTPException(404, "Transaction not found")

    db.delete(item)
    db.commit()

    return {"message": "Transaction deleted"}


# INVESTMENTS

@app.get(
    "/investments",
    response_model=list[schemas.InvestmentResponse]
)
def get_investments(db: Session = Depends(get_db)):
    return db.query(models.Investment).all()


@app.post(
    "/investments",
    response_model=schemas.InvestmentResponse,
    status_code=201
)
def create_investment(
    investment: schemas.InvestmentCreate,
    db: Session = Depends(get_db)
):
    item = models.Investment(**investment.model_dump())

    db.add(item)
    db.commit()
    db.refresh(item)

    return item


@app.put(
    "/investments/{investment_id}",
    response_model=schemas.InvestmentResponse
)
def update_investment(
    investment_id: int,
    investment: schemas.InvestmentCreate,
    db: Session = Depends(get_db)
):
    item = db.get(models.Investment, investment_id)

    if item is None:
        raise HTTPException(404, "Investment not found")

    for key, value in investment.model_dump().items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)

    return item


@app.delete("/investments/{investment_id}")
def delete_investment(
    investment_id: int,
    db: Session = Depends(get_db)
):
    item = db.get(models.Investment, investment_id)

    if item is None:
        raise HTTPException(404, "Investment not found")

    db.delete(item)
    db.commit()

    return {"message": "Investment deleted"}


# BUDGETS AND SAVINGS GOALS

def get_or_create_settings(db):
    settings = db.get(models.FinancialSettings, 1)

    if settings is None:
        settings = models.FinancialSettings(
            id=1,
            budget=35000,
            goal=100000,
            saved=25000
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)

    return settings


@app.get(
    "/settings",
    response_model=schemas.SettingsResponse
)
def get_settings(db: Session = Depends(get_db)):
    return get_or_create_settings(db)


@app.put(
    "/settings",
    response_model=schemas.SettingsResponse
)
def update_settings(
    data: schemas.SettingsUpdate,
    db: Session = Depends(get_db)
):
    settings = get_or_create_settings(db)

    settings.budget = data.budget
    settings.goal = data.goal
    settings.saved = data.saved

    db.commit()
    db.refresh(settings)

    return settings


# FINANCIAL ANALYTICS

@app.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    transactions = db.query(models.Transaction).all()
    investments = db.query(models.Investment).all()

    income = sum(
        t.amount for t in transactions
        if t.type == "Income"
    )

    expenses = sum(
        t.amount for t in transactions
        if t.type == "Expense"
    )

    invested = sum(i.invested for i in investments)
    portfolio = sum(i.current for i in investments)

    profit = portfolio - invested

    roi = (profit / invested * 100) if invested else 0

    spending = {}

    for t in transactions:
        if t.type == "Expense":
            spending[t.category] = (
                spending.get(t.category, 0) + t.amount
            )

    return {
        "income": round(income, 2),
        "expenses": round(expenses, 2),
        "balance": round(income - expenses, 2),
        "invested_capital": round(invested, 2),
        "portfolio_value": round(portfolio, 2),
        "profit_loss": round(profit, 2),
        "roi": round(roi, 2),
        "spending_breakdown": spending
    }
