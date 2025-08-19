// controller/TableController.java
package com.restaurant.controller;

import com.restaurant.model.RestaurantTable;
import com.restaurant.service.TableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tables")
public class TableController {

    @Autowired private TableService tables;

    @GetMapping
    public List<RestaurantTable> list() { return tables.list(); }

    @PreAuthorize("hasRole('OWNER')")
    @PostMapping("/{tableNumber}")
    public RestaurantTable add(@PathVariable int tableNumber) { return tables.add(tableNumber); }

    @PreAuthorize("hasRole('OWNER') or hasRole('WAITER')")
    @PatchMapping("/{tableNumber}/availability")
    public RestaurantTable setAvailability(@PathVariable int tableNumber, @RequestParam boolean available) {
        return tables.setAvailability(tableNumber, available);
    }
}
