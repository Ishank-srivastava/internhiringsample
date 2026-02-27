package com.equipment.controller;

import com.equipment.dto.MaintenanceRequest;
import com.equipment.dto.MaintenanceResponse;
import com.equipment.service.MaintenanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    public MaintenanceController(MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @PostMapping("/maintenance")
    public ResponseEntity<MaintenanceResponse> createMaintenanceLog(
            @Valid @RequestBody MaintenanceRequest request) {
        MaintenanceResponse created = maintenanceService.createMaintenanceLog(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/equipment/{id}/maintenance")
    public ResponseEntity<List<MaintenanceResponse>> getMaintenanceHistory(
            @PathVariable Long id) {
        List<MaintenanceResponse> history = maintenanceService.getMaintenanceHistory(id);
        return ResponseEntity.ok(history);
    }
}
