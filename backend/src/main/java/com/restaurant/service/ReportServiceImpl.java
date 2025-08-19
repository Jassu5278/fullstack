// service/impl/ReportServiceImpl.java
package com.restaurant.service;

import com.restaurant.model.*;
import com.restaurant.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ReportServiceImpl implements ReportService {

    @Autowired private OrderRepository orderRepo;

    private double total(Order o) {
        return o.getItems().stream()
                .mapToDouble(oi -> oi.getItemPrice() * oi.getQuantity())
                .sum();
    }

    @Override
    public double revenue(Date from, Date to) {
        return orderRepo.findByCreatedAtBetween(from, to).stream()
                .filter(o -> o.getStatus() == OrderStatus.SERVED || o.getStatus() == OrderStatus.DELIVERED)
                .mapToDouble(this::total)
                .sum();
    }

    @Override
    public Map<String, Double> revenueByCategory(Date from, Date to) {
        Map<String, Double> map = new HashMap<>();
        orderRepo.findByCreatedAtBetween(from, to).stream()
                .filter(o -> o.getStatus() == OrderStatus.SERVED || o.getStatus() == OrderStatus.DELIVERED)
                .forEach(o -> o.getItems().forEach(oi -> {
                    String cat = oi.getMenuItem().getCategory();
                    map.put(cat, map.getOrDefault(cat, 0.0) + oi.getItemPrice() * oi.getQuantity());
                }));
        return map;
    }

    @Override
    public Map<String, Long> ordersByStatus(Date from, Date to) {
        Map<String, Long> map = new HashMap<>();
        Arrays.stream(OrderStatus.values()).forEach(s -> map.put(s.name(), 0L));
        orderRepo.findByCreatedAtBetween(from, to)
                .forEach(o -> map.put(o.getStatus().name(), map.get(o.getStatus().name()) + 1));
        return map;
    }
}
