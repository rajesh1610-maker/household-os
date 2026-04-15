from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from ..database import get_db
from ..auth import get_current_user
from ..models import User, Subscription, Membership, AuditEvent
from ..schemas import (
    SubscriptionCreate, SubscriptionUpdate, SubscriptionResponse, SubscriptionSummary
)

router = APIRouter()


def _check_household_access(db: Session, household_id: int, user_id: int):
    membership = db.query(Membership).filter(
        Membership.household_id == household_id,
        Membership.user_id == user_id,
        Membership.is_active == True,
    ).first()
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this household")
    return membership


def _audit(db: Session, household_id: int, user_id: int, entity_id: int, action: str, description: str):
    event = AuditEvent(
        household_id=household_id,
        user_id=user_id,
        entity_type="subscription",
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


def _monthly_amount(sub: Subscription) -> float:
    """Convert billing amount to monthly equivalent."""
    if not sub.amount or sub.status not in ("active", "trial"):
        return 0.0
    freq = (sub.billing_frequency or "").lower()
    if freq in ("monthly", "month"):
        return sub.amount
    elif freq in ("annual", "yearly", "year"):
        return sub.amount / 12
    elif freq in ("quarterly", "quarter"):
        return sub.amount / 3
    elif freq in ("weekly", "week"):
        return sub.amount * 4.33
    elif freq in ("biannual", "semi-annual"):
        return sub.amount / 6
    else:
        return sub.amount  # assume monthly if unknown


@router.get("/summary", response_model=SubscriptionSummary)
def get_summary(
    household_id: int = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    subs = db.query(Subscription).filter(Subscription.household_id == household_id).all()

    total_monthly = sum(_monthly_amount(s) for s in subs)
    by_category: dict = {}
    active_count = paused_count = trial_count = 0

    for sub in subs:
        if sub.status == "active":
            active_count += 1
        elif sub.status == "paused":
            paused_count += 1
        elif sub.status == "trial":
            trial_count += 1

        cat = sub.category or "Uncategorized"
        by_category[cat] = by_category.get(cat, 0) + _monthly_amount(sub)

    return SubscriptionSummary(
        total_monthly_cost=round(total_monthly, 2),
        total_annual_cost=round(total_monthly * 12, 2),
        active_count=active_count,
        paused_count=paused_count,
        trial_count=trial_count,
        by_category={k: round(v, 2) for k, v in by_category.items()},
    )


@router.get("/", response_model=List[SubscriptionResponse])
def list_subscriptions(
    household_id: int = Query(...),
    sub_status: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    q = db.query(Subscription).filter(Subscription.household_id == household_id)
    if sub_status:
        q = q.filter(Subscription.status == sub_status)
    subs = q.order_by(Subscription.name).all()
    return [SubscriptionResponse.from_orm_with_computed(s) for s in subs]


@router.post("/", response_model=SubscriptionResponse, status_code=status.HTTP_201_CREATED)
def create_subscription(
    payload: SubscriptionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)
    sub = Subscription(**payload.model_dump(), created_by=current_user.id)
    db.add(sub)
    db.flush()
    _audit(db, payload.household_id, current_user.id, sub.id, "create", f"Added subscription '{sub.name}'")
    db.commit()
    db.refresh(sub)
    return SubscriptionResponse.from_orm_with_computed(sub)


@router.get("/{sub_id}", response_model=SubscriptionResponse)
def get_subscription(
    sub_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    sub = db.query(Subscription).filter(Subscription.id == sub_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    _check_household_access(db, sub.household_id, current_user.id)
    return SubscriptionResponse.from_orm_with_computed(sub)


@router.put("/{sub_id}", response_model=SubscriptionResponse)
def update_subscription(
    sub_id: int,
    payload: SubscriptionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    sub = db.query(Subscription).filter(Subscription.id == sub_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    _check_household_access(db, sub.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(sub, field, value)
    sub.updated_at = datetime.utcnow()

    _audit(db, sub.household_id, current_user.id, sub_id, "update", f"Updated subscription '{sub.name}'")
    db.commit()
    db.refresh(sub)
    return SubscriptionResponse.from_orm_with_computed(sub)


@router.delete("/{sub_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subscription(
    sub_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    sub = db.query(Subscription).filter(Subscription.id == sub_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    _check_household_access(db, sub.household_id, current_user.id)

    sub.status = "cancelled"
    sub.updated_at = datetime.utcnow()
    _audit(db, sub.household_id, current_user.id, sub_id, "cancel", f"Cancelled subscription '{sub.name}'")
    db.commit()
