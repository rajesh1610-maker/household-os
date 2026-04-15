from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..auth import get_current_user
from ..models import User, Location, Membership, InventoryItem, AuditEvent
from ..schemas import LocationCreate, LocationUpdate, LocationResponse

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
        entity_type="location",
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


def _to_response(location: Location, db: Session) -> LocationResponse:
    item_count = db.query(InventoryItem).filter(
        InventoryItem.location_id == location.id,
        InventoryItem.is_active == True,
    ).count()
    data = LocationResponse.model_validate(location)
    data.item_count = item_count
    return data


@router.get("/", response_model=List[LocationResponse])
def list_locations(
    household_id: int = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    locations = db.query(Location).filter(
        Location.household_id == household_id
    ).order_by(Location.name).all()
    return [_to_response(loc, db) for loc in locations]


@router.post("/", response_model=LocationResponse, status_code=status.HTTP_201_CREATED)
def create_location(
    payload: LocationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)

    # Validate parent belongs to same household
    if payload.parent_id:
        parent = db.query(Location).filter(Location.id == payload.parent_id).first()
        if not parent or parent.household_id != payload.household_id:
            raise HTTPException(status_code=400, detail="Invalid parent location")

    location = Location(**payload.model_dump())
    db.add(location)
    db.flush()
    _audit(db, payload.household_id, current_user.id, location.id, "create", f"Created location '{location.name}'")
    db.commit()
    db.refresh(location)
    return _to_response(location, db)


@router.get("/{location_id}", response_model=LocationResponse)
def get_location(
    location_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    _check_household_access(db, location.household_id, current_user.id)
    return _to_response(location, db)


@router.put("/{location_id}", response_model=LocationResponse)
def update_location(
    location_id: int,
    payload: LocationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    _check_household_access(db, location.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(location, field, value)

    _audit(db, location.household_id, current_user.id, location_id, "update", f"Updated location '{location.name}'")
    db.commit()
    db.refresh(location)
    return _to_response(location, db)


@router.delete("/{location_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_location(
    location_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    _check_household_access(db, location.household_id, current_user.id)

    # Check for items using this location
    item_count = db.query(InventoryItem).filter(
        InventoryItem.location_id == location_id,
        InventoryItem.is_active == True,
    ).count()
    if item_count > 0:
        raise HTTPException(status_code=400, detail=f"Cannot delete location with {item_count} active items")

    _audit(db, location.household_id, current_user.id, location_id, "delete", f"Deleted location '{location.name}'")
    db.delete(location)
    db.commit()
