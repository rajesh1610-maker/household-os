from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..auth import get_current_user
from ..models import User, Household, Membership, AuditEvent
from ..schemas import (
    HouseholdCreate, HouseholdUpdate, HouseholdResponse,
    MembershipCreate, MembershipUpdate, MembershipResponse,
)

router = APIRouter()


def _check_membership(db: Session, household_id: int, user_id: int, require_admin: bool = False) -> Membership:
    membership = db.query(Membership).filter(
        Membership.household_id == household_id,
        Membership.user_id == user_id,
        Membership.is_active == True,
    ).first()
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this household")
    if require_admin and membership.role not in ("owner", "admin"):
        raise HTTPException(status_code=403, detail="Admin or owner role required")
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


@router.get("/", response_model=List[HouseholdResponse])
def list_households(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    memberships = db.query(Membership).filter(
        Membership.user_id == current_user.id,
        Membership.is_active == True,
    ).all()
    household_ids = [m.household_id for m in memberships]
    return db.query(Household).filter(Household.id.in_(household_ids)).all()


@router.post("/", response_model=HouseholdResponse, status_code=status.HTTP_201_CREATED)
def create_household(
    payload: HouseholdCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    household = Household(**payload.model_dump(), created_by=current_user.id)
    db.add(household)
    db.flush()

    membership = Membership(
        household_id=household.id,
        user_id=current_user.id,
        role="owner",
    )
    db.add(membership)
    _audit(db, household.id, current_user.id, "household", household.id, "create", f"Created household '{household.name}'")
    db.commit()
    db.refresh(household)
    return household


@router.get("/{household_id}", response_model=HouseholdResponse)
def get_household(
    household_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_membership(db, household_id, current_user.id)
    household = db.query(Household).filter(Household.id == household_id).first()
    if not household:
        raise HTTPException(status_code=404, detail="Household not found")
    return household


@router.put("/{household_id}", response_model=HouseholdResponse)
def update_household(
    household_id: int,
    payload: HouseholdUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_membership(db, household_id, current_user.id, require_admin=True)
    household = db.query(Household).filter(Household.id == household_id).first()
    if not household:
        raise HTTPException(status_code=404, detail="Household not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(household, field, value)

    _audit(db, household_id, current_user.id, "household", household_id, "update", f"Updated household '{household.name}'")
    db.commit()
    db.refresh(household)
    return household


@router.get("/{household_id}/members", response_model=List[MembershipResponse])
def list_members(
    household_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_membership(db, household_id, current_user.id)
    memberships = db.query(Membership).filter(
        Membership.household_id == household_id,
        Membership.is_active == True,
    ).all()
    return memberships


@router.post("/{household_id}/members", response_model=MembershipResponse, status_code=status.HTTP_201_CREATED)
def add_member(
    household_id: int,
    payload: MembershipCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_membership(db, household_id, current_user.id, require_admin=True)

    target_user = db.query(User).filter(User.email == payload.user_email).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User with that email not found")

    existing = db.query(Membership).filter(
        Membership.household_id == household_id,
        Membership.user_id == target_user.id,
    ).first()
    if existing:
        if existing.is_active:
            raise HTTPException(status_code=400, detail="User is already a member")
        existing.is_active = True
        existing.role = payload.role
        db.commit()
        db.refresh(existing)
        return existing

    membership = Membership(
        household_id=household_id,
        user_id=target_user.id,
        role=payload.role,
        invited_by=current_user.id,
    )
    db.add(membership)
    _audit(db, household_id, current_user.id, "membership", target_user.id, "invite", f"Invited {target_user.email} as {payload.role}")
    db.commit()
    db.refresh(membership)
    return membership


@router.put("/{household_id}/members/{member_id}", response_model=MembershipResponse)
def update_member_role(
    household_id: int,
    member_id: int,
    payload: MembershipUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_membership(db, household_id, current_user.id, require_admin=True)
    membership = db.query(Membership).filter(
        Membership.id == member_id,
        Membership.household_id == household_id,
    ).first()
    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    membership.role = payload.role
    _audit(db, household_id, current_user.id, "membership", member_id, "update_role", f"Changed role to {payload.role}")
    db.commit()
    db.refresh(membership)
    return membership


@router.delete("/{household_id}/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_member(
    household_id: int,
    member_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_membership(db, household_id, current_user.id, require_admin=True)
    membership = db.query(Membership).filter(
        Membership.id == member_id,
        Membership.household_id == household_id,
    ).first()
    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")
    if membership.role == "owner":
        raise HTTPException(status_code=400, detail="Cannot remove the household owner")

    membership.is_active = False
    _audit(db, household_id, current_user.id, "membership", member_id, "remove", "Removed member from household")
    db.commit()
