package com.equipment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class EquipmentRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Type ID is required")
    private Long typeId;

    @NotBlank(message = "Status is required")
    private String status;

    private LocalDate lastCleanedDate;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getTypeId() { return typeId; }
    public void setTypeId(Long typeId) { this.typeId = typeId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDate getLastCleanedDate() { return lastCleanedDate; }
    public void setLastCleanedDate(LocalDate lastCleanedDate) { this.lastCleanedDate = lastCleanedDate; }
}
