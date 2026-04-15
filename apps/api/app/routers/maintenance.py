from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from ..database import get_db
from ..auth import get_current_user
from ..models import User, MaintenancePlan, MaintenanceOccurrence, Membership, AuditEvent
from ..schemas import (
    MaintenancePlanCreate, MaintenancePlanUpdate, MaintenancePlanResponse,
    MaintenanceOccurrenceCreate, MaintenanceOccurrenceResponse,
    MaintenanceCompleteRequest,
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


def _audit(db: Session, household_id: int, user_id: int, entity_type: str, entity_id: int, action: str, description: str):
    event = AuditEvent(
        household_id=household_id,
        user_id=user_id,
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


# ─── Plans ───────────────────────────────────────────────────────────────────

@router.get("/plans", response_model=List[MaintenancePlanResponse])
def list_plans(
    household_id: int = Query(...),
    due_soon: Optional[bool] = Query(None),
    days: Optional[int] = Query(30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    q = db.query(MaintenancePlan).filter(
        MaintenancePlan.household_id == household_id,
        MaintenancePlan.is_active == True,
    )
    if due_soon:
        threshold = datetime.utcnow() + timedelta(days=days)
        q = q.filter(
            MaintenancePlan.next_due_date != None,
            MaintenancePlan.next_due_date <= threshold,
        )
    return q.order_by(MaintenancePlan.next_due_date).all()


@router.post("/plans", response_model=MaintenancePlanResponse, status_code=status.HTTP_201_CREATED)
def create_plan(
    payload: MaintenancePlanCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)
    plan = MaintenancePlan(**payload.model_dump(), created_by=current_user.id)
    db.add(plan)
    db.flush()
    _audit(db, payload.household_id, current_user.id, "maintenance_plan", plan.id, "create", f"Created maintenance plan '{plan.name}'")
    db.commit()
    db.refresh(plan)
    return plan


@router.get("/plans/{plan_id}", response_model=MaintenancePlanResponse)
def get_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(MaintenancePlan).filter(
        MaintenancePlan.id == plan_id,
        MaintenancePlan.is_active == True,
    ).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Maintenance plan not found")
    _check_household_access(db, plan.household_id, current_user.id)
    return plan


@router.put("/plans/{plan_id}", response_model=MaintenancePlanResponse)
def update_plan(
    plan_id: int,
    payload: MaintenancePlanUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(MaintenancePlan).filter(
        MaintenancePlan.id == plan_id,
        MaintenancePlan.is_active == True,
    ).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Maintenance plan not found")
    _check_household_access(db, plan.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(plan, field, value)
    plan.updated_at = datetime.utcnow()

    _audit(db, plan.household_id, current_user.id, "maintenance_plan", plan_id, "update", f"Updated maintenance plan '{plan.name}'")
    db.commit()
    db.refresh(plan)
    return plan


@router.post("/plans/{plan_id}/complete", response_model=MaintenanceOccurrenceResponse)
def complete_plan(
    plan_id: int,
    payload: MaintenanceCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(MaintenancePlan).filter(
        MaintenancePlan.id == plan_id,
        MaintenancePlan.is_active == True,
    ).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Maintenance plan not found")
    _check_household_access(db, plan.household_id, current_user.id)

    completed_at = payload.completed_at or datetime.utcnow()

    # Create occurrence record
    occurrence = MaintenanceOccurrence(
        plan_id=plan_id,
        due_date=plan.next_due_date or completed_at,
        status="completed",
        completed_by=current_user.id,
        completed_at=completed_at,
        notes=payload.notes,
        cost=payload.cost,
    )
    db.add(occurrence)

    # Advance next due date
    plan.last_completed_date = completed_at
    if plan.interval_days:
        plan.next_due_date = completed_at + timedelta(days=plan.interval_days)

    _audit(db, plan.household_id, current_user.id, "maintenance_plan", plan_id, "complete", f"Completed maintenance '{plan.name}'")
    db.commit()
    db.refresh(occurrence)
    return occurrence


# ─── Occurrences ─────────────────────────────────────────────────────────────

@router.get("/occurrences", response_model=List[MaintenanceOccurrenceResponse])
def list_occurrences(
    plan_id: Optional[int] = Query(None),
    household_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(MaintenanceOccurrence)

    if plan_id:
        plan = db.query(MaintenancePlan).filter(MaintenancePlan.id == plan_id).first()
        if not plan:
            raise HTTPException(status_code=404, detail="Plan not found")
        _check_household_access(db, plan.household_id, current_user.id)
        q = q.filter(MaintenanceOccurrence.plan_id == plan_id)
    elif household_id:
        _check_household_access(db, household_id, current_user.id)
        plan_ids = [p.id for p in db.query(MaintenancePlan).filter(
            MaintenancePlan.household_id == household_id
        ).all()]
        q = q.filter(MaintenanceOccurrence.plan_id.in_(plan_ids))
    else:
        raise HTTPException(status_code=400, detail="Must provide plan_id or household_id")

    return q.order_by(MaintenanceOccurrence.due_date.desc()).all()


@router.get("/due-soon", response_model=List[MaintenancePlanResponse])
def due_soon(
    household_id: int = Query(...),
    days: int = Query(30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    threshold = datetime.utcnow() + timedelta(days=days)
    plans = db.query(MaintenancePlan).filter(
        MaintenancePlan.household_id == household_id,
        MaintenancePlan.is_active == True,
        MaintenancePlan.next_due_date != None,
        MaintenancePlan.next_due_date <= threshold,
    ).order_by(MaintenancePlan.next_due_date).all()
    return plans
