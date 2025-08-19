// service/MenuService.java
package com.restaurant.service;

import com.restaurant.dto.CreateMenuItemRequest;
import com.restaurant.dto.MenuItemDto;
import java.util.List;

public interface MenuService {
    MenuItemDto create(CreateMenuItemRequest req);
    MenuItemDto update(Long id, CreateMenuItemRequest req);
    void delete(Long id);
    List<MenuItemDto> list();
}
