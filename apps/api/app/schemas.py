from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr, computed_field


# ─── Auth ────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: str
    password: str
    first_name: str
    last_name: str
    household_name: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ─── Household ───────────────────────────────────────────────────────────────

class HouseholdCreate(BaseModel):
    name: str
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    timezone: Optional[str] = "America/New_York"


class HouseholdUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    timezone: Optional[str] = None


class HouseholdResponse(BaseModel):
    id: int
    name: str
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    timezone: str
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Membership ──────────────────────────────────────────────────────────────

class MembershipCreate(BaseModel):
    user_email: str
    role: Optional[str] = "member"


class MembershipUpdate(BaseModel):
    role: str


class MembershipResponse(BaseModel):
    id: int
    household_id: int
    user_id: int
    role: str
    joined_at: datetime
    is_active: bool
    user: Optional[UserResponse] = None

    model_config = {"from_attributes": True}


# ─── Location ────────────────────────────────────────────────────────────────

class LocationCreate(BaseModel):
    household_id: int
    name: str
    type: Optional[str] = "room"
    parent_id: Optional[int] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None


class LocationUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    parent_id: Optional[int] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None


class LocationResponse(BaseModel):
    id: int
    household_id: int
    name: str
    type: str
    parent_id: Optional[int] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    created_at: datetime
    item_count: Optional[int] = 0

    model_config = {"from_attributes": True}


# ─── Item Category ───────────────────────────────────────────────────────────

class ItemCategoryResponse(BaseModel):
    id: int
    name: str
    icon: Optional[str] = None
    color: Optional[str] = None
    description: Optional[str] = None

    model_config = {"from_attributes": True}


# ─── Inventory Item ──────────────────────────────────────────────────────────

class InventoryItemCreate(BaseModel):
    household_id: int
    name: str
    description: Optional[str] = None
    category_id: Optional[int] = None
    location_id: Optional[int] = None
    brand: Optional[str] = None
    model_number: Optional[str] = None
    serial_number: Optional[str] = None
    condition: Optional[str] = "good"
    purchase_price: Optional[float] = None
    replacement_value: Optional[float] = None
    quantity: Optional[int] = 1
    purchase_date: Optional[datetime] = None
    notes: Optional[str] = None
    photo_url: Optional[str] = None


class InventoryItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    location_id: Optional[int] = None
    brand: Optional[str] = None
    model_number: Optional[str] = None
    serial_number: Optional[str] = None
    condition: Optional[str] = None
    purchase_price: Optional[float] = None
    replacement_value: Optional[float] = None
    quantity: Optional[int] = None
    purchase_date: Optional[datetime] = None
    notes: Optional[str] = None
    photo_url: Optional[str] = None


class InventoryItemResponse(BaseModel):
    id: int
    household_id: int
    name: str
    description: Optional[str] = None
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    location_id: Optional[int] = None
    location_name: Optional[str] = None
    brand: Optional[str] = None
    model_number: Optional[str] = None
    serial_number: Optional[str] = None
    condition: str
    purchase_price: Optional[float] = None
    replacement_value: Optional[float] = None
    quantity: int
    purchase_date: Optional[datetime] = None
    notes: Optional[str] = None
    photo_url: Optional[str] = None
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Receipt ─────────────────────────────────────────────────────────────────

class ReceiptItemCreate(BaseModel):
    inventory_item_id: Optional[int] = None
    description: str
    quantity: Optional[int] = 1
    unit_price: Optional[float] = None


class ReceiptCreate(BaseModel):
    household_id: int
    vendor_name: str
    purchase_date: datetime
    total_amount: Optional[float] = None
    tax_amount: Optional[float] = None
    payment_type: Optional[str] = None
    notes: Optional[str] = None
    receipt_items: Optional[List[ReceiptItemCreate]] = []


class ReceiptItemResponse(BaseModel):
    id: int
    receipt_id: int
    inventory_item_id: Optional[int] = None
    description: str
    quantity: int
    unit_price: Optional[float] = None

    model_config = {"from_attributes": True}


class ReceiptResponse(BaseModel):
    id: int
    household_id: int
    vendor_name: str
    purchase_date: datetime
    total_amount: Optional[float] = None
    tax_amount: Optional[float] = None
    payment_type: Optional[str] = None
    notes: Optional[str] = None
    file_url: Optional[str] = None
    created_by: int
    created_at: datetime
    receipt_items: List[ReceiptItemResponse] = []

    model_config = {"from_attributes": True}


# ─── Document ────────────────────────────────────────────────────────────────

class DocumentCreate(BaseModel):
    household_id: int
    name: str
    description: Optional[str] = None
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_type: Optional[str] = None
    file_size_bytes: Optional[int] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = []
    linked_item_id: Optional[int] = None
    linked_warranty_id: Optional[int] = None
    linked_location_id: Optional[int] = None


class DocumentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    linked_item_id: Optional[int] = None
    linked_warranty_id: Optional[int] = None
    linked_location_id: Optional[int] = None


class DocumentResponse(BaseModel):
    id: int
    household_id: int
    name: str
    description: Optional[str] = None
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_type: Optional[str] = None
    file_size_bytes: Optional[int] = None
    category: Optional[str] = None
    tags: Optional[List[Any]] = []
    linked_item_id: Optional[int] = None
    linked_warranty_id: Optional[int] = None
    linked_location_id: Optional[int] = None
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Warranty ────────────────────────────────────────────────────────────────

class WarrantyCreate(BaseModel):
    household_id: int
    item_id: Optional[int] = None
    name: str
    provider: Optional[str] = None
    warranty_type: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    coverage_details: Optional[str] = None
    claim_instructions: Optional[str] = None
    claim_phone: Optional[str] = None
    claim_website: Optional[str] = None
    proof_of_purchase_url: Optional[str] = None
    notes: Optional[str] = None


class WarrantyUpdate(BaseModel):
    item_id: Optional[int] = None
    name: Optional[str] = None
    provider: Optional[str] = None
    warranty_type: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    coverage_details: Optional[str] = None
    claim_instructions: Optional[str] = None
    claim_phone: Optional[str] = None
    claim_website: Optional[str] = None
    proof_of_purchase_url: Optional[str] = None
    notes: Optional[str] = None


class WarrantyResponse(BaseModel):
    id: int
    household_id: int
    item_id: Optional[int] = None
    name: str
    provider: Optional[str] = None
    warranty_type: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    coverage_details: Optional[str] = None
    claim_instructions: Optional[str] = None
    claim_phone: Optional[str] = None
    claim_website: Optional[str] = None
    proof_of_purchase_url: Optional[str] = None
    notes: Optional[str] = None
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    days_remaining: Optional[int] = None

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_computed(cls, obj):
        data = cls.model_validate(obj)
        if obj.end_date:
            delta = obj.end_date - datetime.utcnow()
            data.days_remaining = delta.days
        return data


# ─── Maintenance ─────────────────────────────────────────────────────────────

class MaintenancePlanCreate(BaseModel):
    household_id: int
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    interval_days: Optional[int] = None
    recurrence_rule: Optional[str] = None
    linked_item_id: Optional[int] = None
    location_id: Optional[int] = None
    assigned_to: Optional[int] = None
    next_due_date: Optional[datetime] = None
    estimated_duration_mins: Optional[int] = None
    estimated_cost: Optional[float] = None
    notes: Optional[str] = None


class MaintenancePlanUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    interval_days: Optional[int] = None
    recurrence_rule: Optional[str] = None
    linked_item_id: Optional[int] = None
    location_id: Optional[int] = None
    assigned_to: Optional[int] = None
    next_due_date: Optional[datetime] = None
    estimated_duration_mins: Optional[int] = None
    estimated_cost: Optional[float] = None
    notes: Optional[str] = None
    is_active: Optional[bool] = None


class MaintenancePlanResponse(BaseModel):
    id: int
    household_id: int
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    interval_days: Optional[int] = None
    recurrence_rule: Optional[str] = None
    linked_item_id: Optional[int] = None
    location_id: Optional[int] = None
    assigned_to: Optional[int] = None
    next_due_date: Optional[datetime] = None
    last_completed_date: Optional[datetime] = None
    estimated_duration_mins: Optional[int] = None
    estimated_cost: Optional[float] = None
    notes: Optional[str] = None
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class MaintenanceOccurrenceCreate(BaseModel):
    plan_id: int
    due_date: datetime
    notes: Optional[str] = None
    cost: Optional[float] = None


class MaintenanceOccurrenceResponse(BaseModel):
    id: int
    plan_id: int
    due_date: datetime
    status: str
    completed_by: Optional[int] = None
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None
    cost: Optional[float] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class MaintenanceCompleteRequest(BaseModel):
    notes: Optional[str] = None
    cost: Optional[float] = None
    completed_at: Optional[datetime] = None


# ─── Task ────────────────────────────────────────────────────────────────────

class TaskCreate(BaseModel):
    household_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    due_date: Optional[datetime] = None
    priority: Optional[str] = "medium"
    is_recurring: Optional[bool] = False
    recurrence_rule: Optional[str] = None
    linked_item_id: Optional[int] = None
    linked_location_id: Optional[int] = None
    notes: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    due_date: Optional[datetime] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    is_recurring: Optional[bool] = None
    recurrence_rule: Optional[str] = None
    linked_item_id: Optional[int] = None
    linked_location_id: Optional[int] = None
    notes: Optional[str] = None


class TaskResponse(BaseModel):
    id: int
    household_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    due_date: Optional[datetime] = None
    priority: str
    status: str
    is_recurring: bool
    recurrence_rule: Optional[str] = None
    linked_item_id: Optional[int] = None
    linked_location_id: Optional[int] = None
    notes: Optional[str] = None
    completed_at: Optional[datetime] = None
    completed_by: Optional[int] = None
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    assignee: Optional[UserResponse] = None

    model_config = {"from_attributes": True}


class TaskCompleteRequest(BaseModel):
    notes: Optional[str] = None


# ─── Subscription ────────────────────────────────────────────────────────────

class SubscriptionCreate(BaseModel):
    household_id: int
    name: str
    vendor_name: Optional[str] = None
    plan_name: Optional[str] = None
    category: Optional[str] = None
    billing_frequency: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = "USD"
    renewal_date: Optional[datetime] = None
    trial_end_date: Optional[datetime] = None
    status: Optional[str] = "active"
    owner_id: Optional[int] = None
    website: Optional[str] = None
    notes: Optional[str] = None


class SubscriptionUpdate(BaseModel):
    name: Optional[str] = None
    vendor_name: Optional[str] = None
    plan_name: Optional[str] = None
    category: Optional[str] = None
    billing_frequency: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = None
    renewal_date: Optional[datetime] = None
    trial_end_date: Optional[datetime] = None
    status: Optional[str] = None
    owner_id: Optional[int] = None
    cancellation_notes: Optional[str] = None
    website: Optional[str] = None
    notes: Optional[str] = None


class SubscriptionResponse(BaseModel):
    id: int
    household_id: int
    name: str
    vendor_name: Optional[str] = None
    plan_name: Optional[str] = None
    category: Optional[str] = None
    billing_frequency: Optional[str] = None
    amount: Optional[float] = None
    currency: str
    renewal_date: Optional[datetime] = None
    trial_end_date: Optional[datetime] = None
    status: str
    owner_id: Optional[int] = None
    cancellation_notes: Optional[str] = None
    website: Optional[str] = None
    notes: Optional[str] = None
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    days_until_renewal: Optional[int] = None

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_computed(cls, obj):
        data = cls.model_validate(obj)
        if obj.renewal_date:
            delta = obj.renewal_date - datetime.utcnow()
            data.days_until_renewal = delta.days
        return data


class SubscriptionSummary(BaseModel):
    total_monthly_cost: float
    total_annual_cost: float
    active_count: int
    paused_count: int
    trial_count: int
    by_category: dict


# ─── Notification ────────────────────────────────────────────────────────────

class NotificationResponse(BaseModel):
    id: int
    household_id: int
    user_id: Optional[int] = None
    title: str
    body: str
    notification_type: Optional[str] = None
    severity: str
    related_entity_type: Optional[str] = None
    related_entity_id: Optional[int] = None
    is_read: bool
    action_url: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Audit ───────────────────────────────────────────────────────────────────

class AuditEventResponse(BaseModel):
    id: int
    household_id: Optional[int] = None
    user_id: Optional[int] = None
    entity_type: str
    entity_id: Optional[int] = None
    action: str
    description: Optional[str] = None
    changes_json: Optional[Any] = None
    ip_address: Optional[str] = None
    created_at: datetime
    user: Optional[UserResponse] = None

    model_config = {"from_attributes": True}


# ─── Dashboard ───────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    item_count: int
    due_maintenance_count: int
    expiring_warranty_count: int
    pending_task_count: int
    active_subscription_count: int
    unread_notification_count: int
    total_subscription_cost: float


class UpcomingItem(BaseModel):
    id: int
    type: str  # "maintenance", "task", "subscription"
    title: str
    due_date: Optional[datetime] = None
    priority: Optional[str] = None
    entity_id: int


# ─── Search ──────────────────────────────────────────────────────────────────

class SearchResult(BaseModel):
    entity_type: str
    id: int
    title: str
    description: Optional[str] = None
    household_id: int
    created_at: Optional[datetime] = None
    extra: Optional[dict] = None
