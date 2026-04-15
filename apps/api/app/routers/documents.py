from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
from datetime import datetime

from ..database import get_db
from ..auth import get_current_user
from ..models import User, Document, Membership, AuditEvent
from ..schemas import DocumentCreate, DocumentUpdate, DocumentResponse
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
        entity_type="document",
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


@router.get("/", response_model=List[DocumentResponse])
def list_documents(
    household_id: int = Query(...),
    category: Optional[str] = Query(None),
    linked_item_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    q = db.query(Document).filter(
        Document.household_id == household_id,
        Document.is_active == True,
    )
    if category:
        q = q.filter(Document.category == category)
    if linked_item_id:
        q = q.filter(Document.linked_item_id == linked_item_id)
    return q.order_by(Document.created_at.desc()).all()


@router.post("/", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
def create_document(
    payload: DocumentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)
    doc = Document(**payload.model_dump(), created_by=current_user.id)
    db.add(doc)
    db.flush()
    _audit(db, payload.household_id, current_user.id, doc.id, "create", f"Added document '{doc.name}'")
    db.commit()
    db.refresh(doc)
    return doc


@router.post("/upload")
async def upload_document(
    household_id: int = Query(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    ext = os.path.splitext(file.filename or "document")[1] or ""
    filename = f"doc_{uuid.uuid4().hex}{ext}"
    upload_dir = os.path.join(settings.UPLOAD_DIR, "documents", str(household_id))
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

    file_url = f"/uploads/documents/{household_id}/{filename}"
    return {
        "file_url": file_url,
        "file_name": file.filename,
        "file_type": file.content_type,
        "file_size_bytes": size,
    }


@router.get("/{doc_id}", response_model=DocumentResponse)
def get_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id, Document.is_active == True).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    _check_household_access(db, doc.household_id, current_user.id)
    return doc


@router.put("/{doc_id}", response_model=DocumentResponse)
def update_document(
    doc_id: int,
    payload: DocumentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id, Document.is_active == True).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    _check_household_access(db, doc.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(doc, field, value)
    doc.updated_at = datetime.utcnow()

    _audit(db, doc.household_id, current_user.id, doc_id, "update", f"Updated document '{doc.name}'")
    db.commit()
    db.refresh(doc)
    return doc


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id, Document.is_active == True).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    _check_household_access(db, doc.household_id, current_user.id)

    doc.is_active = False
    _audit(db, doc.household_id, current_user.id, doc_id, "delete", f"Deleted document '{doc.name}'")
    db.commit()
