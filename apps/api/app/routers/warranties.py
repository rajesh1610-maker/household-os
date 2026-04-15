from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from ..database import get_db
from ..auth import get_current_user
from ..models import User, Warranty, Membership, AuditEvent
from ..schemas import WarrantyCreate, WarrantyUpdate, WarrantyResponse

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
        entity_type="warranty",
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


def _to_response(warranty: Warranty) -> WarrantyResponse:
    return WarrantyResponse.from_orm_with_computed(warranty)


@router.get("/", response_model=List[WarrantyResponse])
def list_warranties(
    household_id: int = Query(...),
    expiring_soon: Optional[bool] = Query(None),
    days: Optional[int] = Query(90, description="Days threshold for expiring_soon"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    q = db.query(Warranty).filter(
        Warranty.household_id == household_id,
        Warranty.is_active == True,
    )
    if expiring_soon:
        threshold = datetime.utcnow() + timedelta(days=days)
        q = q.filter(
            Warranty.end_date != None,
            Warranty.end_date <= threshold,
            Warranty.end_date >= datetime.utcnow(),
        )
    warranties = q.order_by(Warranty.end_date).all()
    return [_to_response(w) for w in warranties]


@router.post("/", response_model=WarrantyResponse, status_code=status.HTTP_201_CREATED)
def create_warranty(
    payload: WarrantyCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)
    warranty = Warranty(**payload.model_dump(), created_by=current_user.id)
    db.add(warranty)
    db.flush()
    _audit(db, payload.household_id, current_user.id, warranty.id, "create", f"Added warranty '{warranty.name}'")
    db.commit()
    db.refresh(warranty)
    return _to_response(warranty)


@router.get("/{warranty_id}", response_model=WarrantyResponse)
def get_warranty(
    warranty_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    warranty = db.query(Warranty).filter(
        Warranty.id == warranty_id,
        Warranty.is_active == True,
    ).first()
    if not warranty:
        raise HTTPException(status_code=404, detail="Warranty not found")
    _check_household_access(db, warranty.household_id, current_user.id)
    return _to_response(warranty)


@router.put("/{warranty_id}", response_model=WarrantyResponse)
def update_warranty(
    warranty_id: int,
    payload: WarrantyUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    warranty = db.query(Warranty).filter(
        Warranty.id == warranty_id,
        Warranty.is_active == True,
    ).first()
    if not warranty:
        raise HTTPException(status_code=404, detail="Warranty not found")
    _check_household_access(db, warranty.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(warranty, field, value)
    warranty.updated_at = datetime.utcnow()

    _audit(db, warranty.household_id, current_user.id, warranty_id, "update", f"Updated warranty '{warranty.name}'")
    db.commit()
    db.refresh(warranty)
    return _to_response(warranty)


@router.delete("/{warranty_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_warranty(
    warranty_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    warranty = db.query(Warranty).filter(
        Warranty.id == warranty_id,
        Warranty.is_active == True,
    ).first()
    if not warranty:
        raise HTTPException(status_code=404, detail="Warranty not found")
    _check_household_access(db, warranty.household_id, current_user.id)

    warranty.is_active = False
    _audit(db, warranty.household_id, current_user.id, warranty_id, "delete", f"Deleted warranty '{warranty.name}'")
    db.commit()
