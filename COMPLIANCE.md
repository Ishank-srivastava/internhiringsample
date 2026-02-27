# Compliance Checklist

## UI Compliance

- **No inline styles were used** — All styling is done via Tailwind CSS utility classes. No `style={{}}` attributes exist anywhere in the codebase.

- **No raw HTML form elements were used** — All form elements (`<input>`, `<select>`, `<button>`, `<textarea>`) are replaced with shadcn/ui components (`Input`, `Select`, `Button`, `Textarea`, etc.).

- **Add and Edit reuse the same form component** — The `EquipmentForm` component (`frontend/src/components/EquipmentForm.tsx`) handles both creating new equipment and editing existing equipment. It accepts an `equipment` prop — when `null`, it operates in "Add" mode; when an `Equipment` object is passed, it operates in "Edit" mode and pre-fills the form fields.

## Database Compliance

- **Equipment types are not hardcoded** — Equipment types are stored in a separate `equipment_types` database table. The equipment table references types via a foreign key (`type_id`). New types can be added directly to the database without any code changes. The frontend dynamically fetches available types from the `/api/equipment-types` endpoint.

## Business Rules Compliance

- **Business rules are enforced in the backend:**
  - **Maintenance logging rule:** When a maintenance record is created, the backend (`MaintenanceService.java`) automatically sets the equipment status to "Active" and updates the `lastCleanedDate` to the maintenance date. This is done within a single transaction.
  - **30-day active status constraint:** The backend (`EquipmentService.java`) validates that equipment cannot be marked as "Active" if the `lastCleanedDate` is older than 30 days. Requests that violate this rule receive a `400 Bad Request` response with a descriptive error message, which is displayed in the UI.
