from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta

from ..database import get_db
from ..auth import get_current_user
from ..models import (
    User, InventoryItem, Warranty, MaintenancePlan, Task,
    Subscription, Notification, AuditEvent, Membership
)
from ..schemas import DashboardStats, AuditEventResponse, UpcomingItem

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


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    household_id: int = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    now = datetime.utcnow()
    thirty_days = now + timedelta(days=30)
    ninety_days = now + timedelta(days=90)

    item_count = db.query(InventoryItem).filter(
        InventoryItem.household_id == household_id,
        InventoryItem.is_active == True,
    ).count()

    due_maintenance_count = db.query(MaintenancePlan).filter(
        MaintenancePlan.household_id == household_id,
        MaintenancePlan.is_active == True,
        MaintenancePlan.next_due_date != None,
        MaintenancePlan.next_due_date <= thirty_days,
    ).count()

    expiring_warranty_count = db.query(Warranty).filter(
        Warranty.household_id == household_id,
        Warranty.is_active == True,
        Warranty.end_date != None,
        Warranty.end_date <= ninety_days,
        Warranty.end_date >= now,
    ).count()

    pending_task_count = db.query(Task).filter(
        Task.household_id == household_id,
        Task.status.in_(["pending", "in_progress"]),
    ).count()

    active_subs = db.query(Subscription).filter(
        Subscription.household_id == household_id,
        Subscription.status.in_(["active", "trial"]),
    ).all()

    active_subscription_count = len(active_subs)

    # Monthly cost calculation
    def _monthly(sub: Subscription) -> float:
        if not sub.amount:
            return 0.0
        freq = (sub.billing_frequency or "").lower()
        if freq in ("annual", "yearly", "year"):
            return sub.amount / 12
        elif freq in ("quarterly", "quarter"):
            return sub.amount / 3
        elif freq in ("weekly", "week"):
            return sub.amount * 4.33
        elif freq in ("biannual", "semi-annual"):
            return sub.amount / 6
        return sub.amount

    total_subscription_cost = round(sum(_monthly(s) for s in active_subs), 2)

    unread_notification_count = db.query(Notification).filter(
        Notification.household_id == household_id,
        Notification.user_id == current_user.id,
        Notification.is_read == False,
    ).count()

    return DashboardStats(
        item_count=item_count,
        due_maintenance_count=due_maintenance_count,
        expiring_warranty_count=expiring_warranty_count,
        pending_task_count=pending_task_count,
        active_subscription_count=active_subscription_count,
        unread_notification_count=unread_notification_count,
        total_subscription_cost=total_subscription_cost,
    )


@router.get("/recent-activity", response_model=List[AuditEventResponse])
def recent_activity(
    household_id: int = Query(...),
    limit: int = Query(20, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    events = db.query(AuditEvent).filter(
        AuditEvent.household_id == household_id,
    ).order_by(AuditEvent.created_at.desc()).limit(limit).all()
    return events


@router.get("/upcoming", response_model=List[UpcomingItem])
def upcoming(
    household_id: int = Query(...),
    days: int = Query(30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    now = datetime.utcnow()
    threshold = now + timedelta(days=days)
    items: List[UpcomingItem] = []

    # Upcoming maintenance
    plans = db.query(MaintenancePlan).filter(
        MaintenancePlan.household_id == household_id,
        MaintenancePlan.is_active == True,
        MaintenancePlan.next_due_date != None,
        MaintenancePlan.next_due_date <= threshold,
    ).order_by(MaintenancePlan.next_due_date).all()
    for plan in plans:
        items.append(UpcomingItem(
            id=len(items) + 1,
            type="maintenance",
            title=plan.name,
            due_date=plan.next_due_date,
            entity_id=plan.id,
        ))

    # Upcoming tasks
    tasks = db.query(Task).filter(
        Task.household_id == household_id,
        Task.status.in_(["pending", "in_progress"]),
        Task.due_date != None,
        Task.due_date <= threshold,
    ).order_by(Task.due_date).all()
    for task in tasks:
        items.append(UpcomingItem(
            id=len(items) + 1,
            type="task",
            title=task.title,
            due_date=task.due_date,
            priority=task.priority,
            entity_id=task.id,
        ))

    # Upcoming subscription renewals
    subs = db.query(Subscription).filter(
        Subscription.household_id == household_id,
        Subscription.status.in_(["active", "trial"]),
        Subscription.renewal_date != None,
        Subscription.renewal_date <= threshold,
        Subscription.renewal_date >= now,
    ).order_by(Subscription.renewal_date).all()
    for sub in subs:
        items.append(UpcomingItem(
            id=len(items) + 1,
            type="subscription",
            title=f"{sub.name} renewal",
            due_date=sub.renewal_date,
            entity_id=sub.id,
        ))

    # Sort all by due_date
    items.sort(key=lambda x: x.due_date or datetime.max)
    return items
