from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class TransactionCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    type: Literal["Income", "Expense"]
    amount: float = Field(gt=0, allow_inf_nan=False)


class TransactionResponse(TransactionCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class InvestmentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    type: Literal["Stock", "Mutual Fund", "ETF", "Bond", "Other"]
    invested: float = Field(gt=0, allow_inf_nan=False)
    current: float = Field(ge=0, allow_inf_nan=False)


class InvestmentResponse(InvestmentCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class SettingsUpdate(BaseModel):
    budget: float = Field(gt=0, allow_inf_nan=False)
    goal: float = Field(gt=0, allow_inf_nan=False)
    saved: float = Field(ge=0, allow_inf_nan=False)


class SettingsResponse(SettingsUpdate):
    model_config = ConfigDict(from_attributes=True)
