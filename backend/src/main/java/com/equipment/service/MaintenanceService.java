package com.equipment.service;

import com.equipment.dto.MaintenanceRequest;
import com.equipment.dto.MaintenanceResponse;
import com.equipment.exception.ResourceNotFoundException;
import com.equipment.model.Equipment;
import com.equipment.model.MaintenanceLog;
import com.equipment.repository.EquipmentRepository;
import com.equipment.repository.MaintenanceLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MaintenanceService {

    private final MaintenanceLogRepository maintenanceLogRepository;
    private final EquipmentRepository equipmentRepository;

    public MaintenanceService(MaintenanceLogRepository maintenanceLogRepository,
                              EquipmentRepository equipmentRepository) {
        this.maintenanceLogRepository = maintenanceLogRepository;
        this.equipmentRepository = equipmentRepository;
    }

    /**
     * Log a maintenance event.
     * Business Rules:
     * - Equipment status automatically changes to Active
     * - Last Cleaned Date updates to the Maintenance Date
     */
    @Transactional
    public MaintenanceResponse createMaintenanceLog(MaintenanceRequest request) {
        Equipment equipment = equipmentRepository.findById(request.getEquipmentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Equipment not found with id: " + request.getEquipmentId()));

        MaintenanceLog log = new MaintenanceLog();
        log.setEquipment(equipment);
        log.setMaintenanceDate(request.getMaintenanceDate());
        log.setNotes(request.getNotes());
        log.setPerformedBy(request.getPerformedBy());

        // Business rule: update equipment status and last cleaned date
        equipment.setStatus("Active");
        equipment.setLastCleanedDate(request.getMaintenanceDate());
        equipmentRepository.save(equipment);

        MaintenanceLog saved = maintenanceLogRepository.save(log);
        return MaintenanceResponse.fromEntity(saved);
    }

    public List<MaintenanceResponse> getMaintenanceHistory(Long equipmentId) {
        if (!equipmentRepository.existsById(equipmentId)) {
            throw new ResourceNotFoundException("Equipment not found with id: " + equipmentId);
        }

        List<MaintenanceLog> logs = maintenanceLogRepository
                .findByEquipmentIdOrderByMaintenanceDateDesc(equipmentId);

        return logs.stream()
                .map(MaintenanceResponse::fromEntity)
                .collect(Collectors.toList());
    }
}
