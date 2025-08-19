// controller/MenuController.java
package com.restaurant.controller;

import com.restaurant.dto.CreateMenuItemRequest;
import com.restaurant.dto.MenuItemDto;
import com.restaurant.service.MenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    @Autowired private MenuService menu;

    @GetMapping
    public List<MenuItemDto> list() { return menu.list(); }

    @PreAuthorize("hasRole('OWNER')")
    @PostMapping
    public MenuItemDto create(@RequestBody CreateMenuItemRequest req) { return menu.create(req); }

    @PreAuthorize("hasRole('OWNER')")
    @PatchMapping("/{id}")
    public MenuItemDto update(@PathVariable Long id, @RequestBody CreateMenuItemRequest req) {
        return menu.update(id, req);
    }

    @PreAuthorize("hasRole('OWNER')")
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { menu.delete(id); }
}
