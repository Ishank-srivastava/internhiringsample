package com.equipment.service;

import com.equipment.dto.EquipmentRequest;
import com.equipment.dto.EquipmentResponse;
import com.equipment.exception.BusinessRuleException;
import com.equipment.exception.ResourceNotFoundException;
import com.equipment.model.Equipment;
import com.equipment.model.EquipmentType;
import com.equipment.repository.EquipmentRepository;
import com.equipment.repository.EquipmentTypeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;

@Service
public class EquipmentService {

    private static final List<String> VALID_STATUSES = Arrays.asList("Active", "Inactive", "Under Maintenance");
    private static final int MAX_DAYS_FOR_ACTIVE = 30;

    private final EquipmentRepository equipmentRepository;
    private final EquipmentTypeRepository equipmentTypeRepository;

    public EquipmentService(EquipmentRepository equipmentRepository,
                            EquipmentTypeRepository equipmentTypeRepository) {
        this.equipmentRepository = equipmentRepository;
        this.equipmentTypeRepository = equipmentTypeRepository;
    }

    public Page<EquipmentResponse> getAllEquipment(String status, String search, Pageable pageable) {
        Page<Equipment> page;
        boolean hasStatus = status != null && !status.isEmpty();
        boolean hasSearch = search != null && !search.isEmpty();

        if (hasStatus && hasSearch) {
            page = equipmentRepository.findByStatusAndNameContainingIgnoreCase(status, search, pageable);
        } else if (hasStatus) {
            page = equipmentRepository.findByStatus(status, pageable);
        } else if (hasSearch) {
            page = equipmentRepository.findByNameContainingIgnoreCase(search, pageable);
        } else {
            page = equipmentRepository.findAll(pageable);
        }

        return page.map(EquipmentResponse::fromEntity);
    }

    public EquipmentResponse getEquipmentById(Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + id));
        return EquipmentResponse.fromEntity(equipment);
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request) {
        validateStatus(request.getStatus());
        validateActiveStatusConstraint(request.getStatus(), request.getLastCleanedDate());

        EquipmentType type = equipmentTypeRepository.findById(request.getTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipment type not found with id: " + request.getTypeId()));

        Equipment equipment = new Equipment();
        equipment.setName(request.getName());
        equipment.setType(type);
        equipment.setStatus(request.getStatus());
        equipment.setLastCleanedDate(request.getLastCleanedDate());

        Equipment saved = equipmentRepository.save(equipment);
        return EquipmentResponse.fromEntity(saved);
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentRequest request) {
        validateStatus(request.getStatus());
        validateActiveStatusConstraint(request.getStatus(), request.getLastCleanedDate());

        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + id));

        EquipmentType type = equipmentTypeRepository.findById(request.getTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipment type not found with id: " + request.getTypeId()));

        equipment.setName(request.getName());
        equipment.setType(type);
        equipment.setStatus(request.getStatus());
        equipment.setLastCleanedDate(request.getLastCleanedDate());

        Equipment saved = equipmentRepository.save(equipment);
        return EquipmentResponse.fromEntity(saved);
    }

    @Transactional
    public void deleteEquipment(Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + id));
        equipmentRepository.delete(equipment);
    }

    private void validateStatus(String status) {
        if (!VALID_STATUSES.contains(status)) {
            throw new BusinessRuleException("Invalid status: " + status +
                    ". Valid statuses are: " + String.join(", ", VALID_STATUSES));
        }
    }

    /**
     * Business Rule: Equipment cannot be marked as "Active" if the
     * Last Cleaned Date is older than 30 days.
     */
    private void validateActiveStatusConstraint(String status, LocalDate lastCleanedDate) {
        if ("Active".equals(status)) {
            if (lastCleanedDate == null) {
                throw new BusinessRuleException(
                        "Equipment cannot be set to Active without a Last Cleaned Date.");
            }
            long daysSinceClean = ChronoUnit.DAYS.between(lastCleanedDate, LocalDate.now());
            if (daysSinceClean > MAX_DAYS_FOR_ACTIVE) {
                throw new BusinessRuleException(
                        "Equipment cannot be marked as Active because the Last Cleaned Date is older than 30 days. " +
                        "Please perform maintenance first or update the Last Cleaned Date.");
            }
        }
    }
}
