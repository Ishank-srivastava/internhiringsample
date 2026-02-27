package com.equipment.service;

import com.equipment.model.EquipmentType;
import com.equipment.repository.EquipmentTypeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EquipmentTypeService {

    private final EquipmentTypeRepository equipmentTypeRepository;

    public EquipmentTypeService(EquipmentTypeRepository equipmentTypeRepository) {
        this.equipmentTypeRepository = equipmentTypeRepository;
    }

    public List<EquipmentType> getAllTypes() {
        return equipmentTypeRepository.findAll();
    }
}
