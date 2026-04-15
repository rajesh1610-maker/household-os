from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
import shutil
from datetime import datetime

from ..database import get_db
from ..auth import get_current_user
from ..models import User, InventoryItem, Membership, ItemCategory, AuditEvent
from ..schemas import (
    InventoryItemCreate, InventoryItemUpdate, InventoryItemResponse, ItemCategoryResponse
)
from ..config import settings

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
        entity_type="inventory_item",
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


def _to_response(item: InventoryItem) -> InventoryItemResponse:
    data = InventoryItemResponse.model_validate(item)
    if item.category:
        data.category_name = item.category.name
    if item.location:
        data.location_name = item.location.name
    return data


@router.get("/categories", response_model=List[ItemCategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    return db.query(ItemCategory).all()


@router.get("/", response_model=List[InventoryItemResponse])
def list_items(
    household_id: int = Query(...),
    category_id: Optional[int] = Query(None),
    location_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    q = db.query(InventoryItem).filter(
        InventoryItem.household_id == household_id,
        InventoryItem.is_active == True,
    )
    if category_id:
        q = q.filter(InventoryItem.category_id == category_id)
    if location_id:
        q = q.filter(InventoryItem.location_id == location_id)
    if search:
        like = f"%{search}%"
        q = q.filter(
            InventoryItem.name.ilike(like) |
            InventoryItem.brand.ilike(like) |
            InventoryItem.model_number.ilike(like) |
            InventoryItem.serial_number.ilike(like)
        )
    items = q.order_by(InventoryItem.name).all()
    return [_to_response(item) for item in items]


@router.post("/", response_model=InventoryItemResponse, status_code=status.HTTP_201_CREATED)
def create_item(
    payload: InventoryItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)
    item = InventoryItem(**payload.model_dump(), created_by=current_user.id)
    db.add(item)
    db.flush()
    _audit(db, payload.household_id, current_user.id, item.id, "create", f"Added item '{item.name}'")
    db.commit()
    db.refresh(item)
    return _to_response(item)


@router.get("/{item_id}", response_model=InventoryItemResponse)
def get_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.is_active == True,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    _check_household_access(db, item.household_id, current_user.id)
    return _to_response(item)


@router.put("/{item_id}", response_model=InventoryItemResponse)
def update_item(
    item_id: int,
    payload: InventoryItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.is_active == True,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    _check_household_access(db, item.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
    item.updated_by = current_user.id
    item.updated_at = datetime.utcnow()

    _audit(db, item.household_id, current_user.id, item_id, "update", f"Updated item '{item.name}'")
    db.commit()
    db.refresh(item)
    return _to_response(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.is_active == True,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    _check_household_access(db, item.household_id, current_user.id)

    item.is_active = False
    item.updated_by = current_user.id
    _audit(db, item.household_id, current_user.id, item_id, "delete", f"Deleted item '{item.name}'")
    db.commit()


@router.post("/{item_id}/upload-photo")
async def upload_photo(
    item_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.is_active == True,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    _check_household_access(db, item.household_id, current_user.id)

    # Validate content type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    ext = os.path.splitext(file.filename or "photo.jpg")[1] or ".jpg"
    filename = f"item_{item_id}_{uuid.uuid4().hex}{ext}"
    upload_dir = os.path.join(settings.UPLOAD_DIR, "items")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)

    size = 0
    with open(file_path, "wb") as f:
        while chunk := await file.read(1024 * 64):
            size += len(chunk)
            if size > max_bytes:
                f.close()
                os.remove(file_path)
                raise HTTPException(status_code=413, detail=f"File too large (max {settings.MAX_UPLOAD_SIZE_MB}MB)")
            f.write(chunk)

    photo_url = f"/uploads/items/{filename}"
    item.photo_url = photo_url
    item.updated_by = current_user.id
    db.commit()

    return {"photo_url": photo_url}
