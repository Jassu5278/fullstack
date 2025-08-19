// service/impl/TableServiceImpl.java
package com.restaurant.service;

import com.restaurant.model.RestaurantTable;
import com.restaurant.repository.RestaurantTableRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@Service
public class TableServiceImpl implements TableService {
    @Autowired private RestaurantTableRepository repo;

    @Override
    public RestaurantTable add(int tableNumber) {
        RestaurantTable t = repo.findByTableNumber(tableNumber).orElse(null);
        if (t != null) return t;
        return repo.save(new RestaurantTable(null, tableNumber, true));
    }

    @Override
    public RestaurantTable setAvailability(int tableNumber, boolean available) {
        RestaurantTable t = repo.findByTableNumber(tableNumber).orElseThrow();
        t.setAvailable(available);
        return repo.save(t);
    }

    @Override
    public List<RestaurantTable> list() { return repo.findAll(); }
}
