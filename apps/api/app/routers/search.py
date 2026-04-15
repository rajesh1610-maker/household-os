from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..auth import get_current_user
from ..models import (
    User, InventoryItem, Document, Warranty, Task, MaintenancePlan, Subscription, Membership
)
from ..schemas import SearchResult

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


@router.get("/", response_model=List[SearchResult])
def global_search(
    q: str = Query(..., min_length=2),
    household_id: int = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    like = f"%{q}%"
    results: List[SearchResult] = []

    # Inventory items
    items = db.query(InventoryItem).filter(
        InventoryItem.household_id == household_id,
        InventoryItem.is_active == True,
        (
            InventoryItem.name.ilike(like) |
            InventoryItem.brand.ilike(like) |
            InventoryItem.model_number.ilike(like) |
            InventoryItem.serial_number.ilike(like) |
            InventoryItem.description.ilike(like)
        ),
    ).limit(20).all()
    for item in items:
        results.append(SearchResult(
            entity_type="inventory_item",
            id=item.id,
            title=item.name,
            description=item.description,
            household_id=item.household_id,
            created_at=item.created_at,
            extra={"brand": item.brand, "condition": item.condition},
        ))

    # Documents
    docs = db.query(Document).filter(
        Document.household_id == household_id,
        Document.is_active == True,
        (
            Document.name.ilike(like) |
            Document.description.ilike(like) |
            Document.category.ilike(like)
        ),
    ).limit(20).all()
    for doc in docs:
        results.append(SearchResult(
            entity_type="document",
            id=doc.id,
            title=doc.name,
            description=doc.description,
            household_id=doc.household_id,
            created_at=doc.created_at,
            extra={"category": doc.category, "file_type": doc.file_type},
        ))

    # Warranties
    warranties = db.query(Warranty).filter(
        Warranty.household_id == household_id,
        Warranty.is_active == True,
        (
            Warranty.name.ilike(like) |
            Warranty.provider.ilike(like) |
            Warranty.coverage_details.ilike(like)
        ),
    ).limit(10).all()
    for w in warranties:
        results.append(SearchResult(
            entity_type="warranty",
            id=w.id,
            title=w.name,
            description=w.coverage_details,
            household_id=w.household_id,
            created_at=w.created_at,
            extra={"provider": w.provider, "end_date": w.end_date.isoformat() if w.end_date else None},
        ))

    # Tasks
    tasks = db.query(Task).filter(
        Task.household_id == household_id,
        (
            Task.title.ilike(like) |
            Task.description.ilike(like)
        ),
    ).limit(10).all()
    for task in tasks:
        results.append(SearchResult(
            entity_type="task",
            id=task.id,
            title=task.title,
            description=task.description,
            household_id=task.household_id,
            created_at=task.created_at,
            extra={"status": task.status, "priority": task.priority},
        ))

    # Maintenance plans
    plans = db.query(MaintenancePlan).filter(
        MaintenancePlan.household_id == household_id,
        MaintenancePlan.is_active == True,
        (
            MaintenancePlan.name.ilike(like) |
            MaintenancePlan.description.ilike(like)
        ),
    ).limit(10).all()
    for plan in plans:
        results.append(SearchResult(
            entity_type="maintenance_plan",
            id=plan.id,
            title=plan.name,
            description=plan.description,
            household_id=plan.household_id,
            created_at=plan.created_at,
            extra={"category": plan.category},
        ))

    # Subscriptions
    subs = db.query(Subscription).filter(
        Subscription.household_id == household_id,
        (
            Subscription.name.ilike(like) |
            Subscription.vendor_name.ilike(like)
        ),
    ).limit(10).all()
    for sub in subs:
        results.append(SearchResult(
            entity_type="subscription",
            id=sub.id,
            title=sub.name,
            description=sub.plan_name,
            household_id=sub.household_id,
            created_at=sub.created_at,
            extra={"status": sub.status, "amount": sub.amount},
        ))

    # Sort by created_at descending
    results.sort(key=lambda r: r.created_at or r.created_at.__class__.min, reverse=True)
    return results
