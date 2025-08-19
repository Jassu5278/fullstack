package com.restaurant.service;

import com.restaurant.dto.CreateMenuItemRequest;
import com.restaurant.dto.MenuItemDto;
import com.restaurant.model.MenuItem;
import com.restaurant.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MenuServiceImpl implements MenuService {

    @Autowired private MenuItemRepository repo;

    private MenuItemDto toDto(MenuItem m){
        return new MenuItemDto(
            m.getId(), 
            m.getItemName(), 
            m.getDescription(), 
            m.getPrice(), 
            m.getCategory(), 
            m.getAvailable(), 
            m.getImageUrl()
        );
    }

    @Override
    public MenuItemDto create(CreateMenuItemRequest req) {
        MenuItem m = new MenuItem(
            null, 
            req.getItemName(), 
            req.getDescription(), 
            req.getPrice(), 
            req.getCategory(), 
            true, 
            req.getImageUrl()
        );
        return toDto(repo.save(m));
    }

    @Override
    public MenuItemDto update(Long id, CreateMenuItemRequest req) {
        MenuItem m = repo.findById(id).orElseThrow();
        m.setItemName(req.getItemName());
        m.setDescription(req.getDescription());
        m.setPrice(req.getPrice());
        m.setCategory(req.getCategory());
        m.setImageUrl(req.getImageUrl());
        return toDto(repo.save(m));
    }

    @Override public void delete(Long id) { repo.deleteById(id); }

    @Override
    public List<MenuItemDto> list() {
        return repo.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }
}
