# PropertySphere — Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned_to
    users ||--o{ refresh_tokens : owns
    users ||--o{ property_ownership : owns
    properties ||--o{ property_ownership : owned_by
    properties ||--o{ broker_assignments : assigned_broker
    properties ||--o{ facility_manager_assignments : assigned_fm
    properties ||--o{ units : contains
    units ||--o{ listings : advertised_as
    listings ||--o{ inquiries : receives
    listings ||--o{ site_visits : schedules
    units ||--o{ applications : receives
    applications ||--o| leases : converts_to
    units ||--o{ leases : "leased_via (non-overlapping)"
    leases ||--o{ rent_schedules : generates
    leases ||--o| deposits : secures
    deposits ||--o{ deposit_transactions : records
    leases ||--o{ payments : receives
    payments ||--o{ payment_allocations : allocates
    rent_schedules ||--o{ payment_allocations : settled_by
    units ||--o{ maintenance_requests : has
    maintenance_requests ||--o{ maintenance_assignments : assigned_to
    users ||--o{ documents : owns
    documents ||--o{ document_permissions : grants
```
