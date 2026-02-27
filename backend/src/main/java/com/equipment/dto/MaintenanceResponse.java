package com.equipment.dto;

import com.equipment.model.MaintenanceLog;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class MaintenanceResponse {

    private Long id;
    private Long equipmentId;
    private String equipmentName;
    private LocalDate maintenanceDate;
    private String notes;
    private String performedBy;
    private LocalDateTime createdAt;

    public static MaintenanceResponse fromEntity(MaintenanceLog log) {
        MaintenanceResponse response = new MaintenanceResponse();
        response.setId(log.getId());
        response.setEquipmentId(log.getEquipment().getId());
        response.setEquipmentName(log.getEquipment().getName());
        response.setMaintenanceDate(log.getMaintenanceDate());
        response.setNotes(log.getNotes());
        response.setPerformedBy(log.getPerformedBy());
        response.setCreatedAt(log.getCreatedAt());
        return response;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getEquipmentId() { return equipmentId; }
    public void setEquipmentId(Long equipmentId) { this.equipmentId = equipmentId; }

    public String getEquipmentName() { return equipmentName; }
    public void setEquipmentName(String equipmentName) { this.equipmentName = equipmentName; }

    public LocalDate getMaintenanceDate() { return maintenanceDate; }
    public void setMaintenanceDate(LocalDate maintenanceDate) { this.maintenanceDate = maintenanceDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getPerformedBy() { return performedBy; }
    public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
