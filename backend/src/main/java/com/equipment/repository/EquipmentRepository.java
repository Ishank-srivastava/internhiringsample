package com.equipment.repository;

import com.equipment.model.Equipment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    Page<Equipment> findByStatus(String status, Pageable pageable);

    Page<Equipment> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Page<Equipment> findByStatusAndNameContainingIgnoreCase(String status, String name, Pageable pageable);
}
