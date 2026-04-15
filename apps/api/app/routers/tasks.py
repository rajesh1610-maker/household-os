from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from ..database import get_db
from ..auth import get_current_user
from ..models import User, Task, Membership, AuditEvent
from ..schemas import TaskCreate, TaskUpdate, TaskResponse, TaskCompleteRequest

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
        entity_type="task",
        entity_id=entity_id,
        action=action,
        description=description,
    )
    db.add(event)


@router.get("/", response_model=List[TaskResponse])
def list_tasks(
    household_id: int = Query(...),
    task_status: Optional[str] = Query(None, alias="status"),
    assigned_to: Optional[int] = Query(None),
    due_soon: Optional[bool] = Query(None),
    days: Optional[int] = Query(7),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, household_id, current_user.id)
    q = db.query(Task).filter(Task.household_id == household_id)

    if task_status:
        q = q.filter(Task.status == task_status)
    if assigned_to:
        q = q.filter(Task.assigned_to == assigned_to)
    if due_soon:
        threshold = datetime.utcnow() + timedelta(days=days)
        q = q.filter(
            Task.due_date != None,
            Task.due_date <= threshold,
            Task.status.in_(["pending", "in_progress"]),
        )

    return q.order_by(Task.due_date.asc().nulls_last(), Task.created_at.desc()).all()


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _check_household_access(db, payload.household_id, current_user.id)
    task = Task(**payload.model_dump(), created_by=current_user.id)
    db.add(task)
    db.flush()
    _audit(db, payload.household_id, current_user.id, task.id, "create", f"Created task '{task.title}'")
    db.commit()
    db.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    _check_household_access(db, task.household_id, current_user.id)
    return task


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    _check_household_access(db, task.household_id, current_user.id)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(task, field, value)
    task.updated_at = datetime.utcnow()

    _audit(db, task.household_id, current_user.id, task_id, "update", f"Updated task '{task.title}'")
    db.commit()
    db.refresh(task)
    return task


@router.post("/{task_id}/complete", response_model=TaskResponse)
def complete_task(
    task_id: int,
    payload: TaskCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    _check_household_access(db, task.household_id, current_user.id)

    task.status = "completed"
    task.completed_at = datetime.utcnow()
    task.completed_by = current_user.id
    if payload.notes:
        task.notes = (task.notes or "") + f"\n[Completion note]: {payload.notes}"
    task.updated_at = datetime.utcnow()

    _audit(db, task.household_id, current_user.id, task_id, "complete", f"Completed task '{task.title}'")
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    _check_household_access(db, task.household_id, current_user.id)

    _audit(db, task.household_id, current_user.id, task_id, "delete", f"Deleted task '{task.title}'")
    db.delete(task)
    db.commit()
