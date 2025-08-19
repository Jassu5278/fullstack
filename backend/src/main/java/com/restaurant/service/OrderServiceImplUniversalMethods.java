package com.restaurant.service;

import com.restaurant.dto.*;
import com.restaurant.model.*;
import com.restaurant.repository.*;
import com.restaurant.websocket.PushService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderServiceImplUniversalMethods {

    @Autowired
    private OrderRepository orderRepo;
    @Autowired
    private UserRepository userRepo;
    @Autowired
    private MenuItemRepository menuRepo;
    @Autowired
    private RestaurantTableRepository tableRepo;
    @Autowired
    private PushService push;

    private double computeTotal(Order o) {
        return o.getItems().stream()
                .mapToDouble(oi -> oi.getItemPrice() * oi.getQuantity())
                .sum();
    }

    private OrderSummaryDto toSummary(Order o){
        Integer tableNo = o.getTable() == null ? null : o.getTable().getTableNumber();
        String waiterU = o.getWaiter() == null ? null : o.getWaiter().getUsername();
        String custU = o.getCustomer() == null ? null : o.getCustomer().getUsername();
        return new OrderSummaryDto(
                o.getId(), o.getType(), o.getStatus(), custU, waiterU, tableNo, o.getCreatedAt(), computeTotal(o)
        );
    }

    public OrderSummaryDto createUniversalOrder(CreateUniversalOrderRequest req) {
        Order o = new Order();
        o.setCustomer(userRepo.findByUsername("Universal Customer").orElseThrow());
        o.setType(req.getType());
        o.setStatus(OrderStatus.PLACED);

        if (req.getType() == OrderType.DINE_IN) {
            RestaurantTable t = tableRepo.findByTableNumber(req.getTableNumber()).orElseThrow();
            if (!t.isAvailable()) throw new RuntimeException("Table not available");
            o.setTable(t);
            // mark table unavailable while order is active
            t.setAvailable(false);
            tableRepo.save(t);
        }

        // items
        List<OrderItem> items = new ArrayList<>();
        for (OrderItemRequest ir : req.getItems()) {
            MenuItem m = menuRepo.findById(ir.getMenuItemId()).orElseThrow();
            OrderItem oi = new OrderItem();
            oi.setOrder(o);
            oi.setMenuItem(m);
            oi.setQuantity(ir.getQuantity());
            oi.setItemPrice(m.getPrice());
            items.add(oi);
        }
        o.setItems(items);

        Order saved = orderRepo.save(o);
        push.orderCreated(saved);
        return toSummary(saved);
    }

    public List<OrderSummaryDto> getUniversalOrders() {
        return orderRepo.findAll().stream()
                .filter(o -> o.getCustomer() != null && "Universal Customer".equals(o.getCustomer().getUsername()))
                .map(this::toSummary)
                .collect(Collectors.toList());
    }
}
