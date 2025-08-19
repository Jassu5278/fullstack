// service/impl/OrderServiceImpl.java
package com.restaurant.service;

import com.restaurant.dto.*;
import com.restaurant.model.*;
import com.restaurant.repository.*;
import com.restaurant.websocket.PushService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired private OrderRepository orderRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private MenuItemRepository menuRepo;
    @Autowired private RestaurantTableRepository tableRepo;
    @Autowired private PushService push;

    private double computeTotal(Order o) {
        return o.getItems().stream()
                .mapToDouble(oi -> oi.getItemPrice() * oi.getQuantity())
                .sum();
    }

    private OrderSummaryDto toSummary(Order o) {
    if (o == null) {
        return null;
    }

    Integer tableNo = (o.getTable() != null) ? o.getTable().getTableNumber() : null;
    String waiterU = (o.getWaiter() != null) ? o.getWaiter().getUsername() : null;
    String custU = (o.getCustomer() != null) ? o.getCustomer().getUsername() : null;
    double totalAmount = computeTotal(o);

    return new OrderSummaryDto(
            o.getId(),
            o.getType(),
            o.getStatus(),
            custU,
            waiterU,
            tableNo,
            o.getCreatedAt(),
            totalAmount
    );
}

    @Override
    public OrderSummaryDto createOrder(CreateOrderRequest req) {
        Order o = new Order();
        o.setCustomer(req.getCustomerId() == null ? null :
                userRepo.findById(req.getCustomerId()).orElse(null));
        o.setWaiter(req.getWaiterId() == null ? null :
                userRepo.findById(req.getWaiterId()).orElse(null));
        o.setType(req.getType());
        o.setStatus(OrderStatus.PLACED);

        if (req.getType() == OrderType.DINE_IN) {
            RestaurantTable t = tableRepo.findByTableNumber(req.getTableNumber()).orElseThrow();
            if (!t.isAvailable()) throw new RuntimeException("Table not available");
            o.setTable(t);
            // mark table unavailable while order is active
            t.setAvailable(false);
            tableRepo.save(t);
        } else {
            o.setDeliveryAddress(req.getDeliveryAddress());
        }

        // items
        List<OrderItem> items = new ArrayList<>();
        for (OrderItemRequest ir : req.getItems()) {
            MenuItem m = menuRepo.findById(ir.getMenuItemId()).orElseThrow();
            OrderItem oi = new OrderItem();
            oi.setOrder(o);
            oi.setMenuItem(m);
            oi.setQuantity(ir.getQuantity());
            oi.setItemPrice(m.getPrice()); // snapshot
            items.add(oi);
        }
        o.setItems(items);

        Order saved = orderRepo.save(o);

        // push to owner dashboard & to customer channel
        push.orderCreated(saved);

        return toSummary(saved);
    }

    @Override
    public OrderSummaryDto updateStatus(Long orderId, UpdateOrderStatusRequest req) {
        Order o = orderRepo.findById(orderId).orElseThrow();
        
        // Validate status transition - prevent backward movement
        validateStatusTransition(o.getStatus(), req.getStatus());
        
        o.setStatus(req.getStatus());

        // if served/delivered/cancelled, free table
        if ((req.getStatus() == OrderStatus.SERVED || req.getStatus() == OrderStatus.DELIVERED || req.getStatus() == OrderStatus.CANCELLED)
                && o.getType() == OrderType.DINE_IN && o.getTable() != null) {
            RestaurantTable t = o.getTable();
            t.setAvailable(true);
            tableRepo.save(t);
        }

        Order saved = orderRepo.save(o);
        push.orderUpdated(saved); // notify all subscribers
        return toSummary(saved);
    }

    private void validateStatusTransition(OrderStatus currentStatus, OrderStatus newStatus) {
        // Define the allowed status flow - one directional
        Map<OrderStatus, List<OrderStatus>> allowedTransitions = Map.of(
            OrderStatus.PLACED, List.of(OrderStatus.PENDING, OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.SERVED, OrderStatus.CANCELLED),
            OrderStatus.PENDING, List.of(OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.SERVED, OrderStatus.CANCELLED),
            OrderStatus.PREPARING, List.of(OrderStatus.READY, OrderStatus.SERVED),
            OrderStatus.READY, List.of(OrderStatus.SERVED),
            OrderStatus.SERVED, List.of(OrderStatus.DELIVERED), // Owner can still move to DELIVERED
            OrderStatus.DELIVERED, List.of(), // No further transitions allowed
            OrderStatus.CANCELLED, List.of() // No further transitions from CANCELLED
        );

        // Check if the transition is valid
        List<OrderStatus> allowedNext = allowedTransitions.get(currentStatus);
        if (allowedNext == null || !allowedNext.contains(newStatus)) {
            throw new IllegalArgumentException(
                String.format("Invalid status transition from %s to %s. Allowed transitions from %s are: %s",
                    currentStatus, newStatus, currentStatus, allowedNext)
            );
        }
    }

    @Override public List<OrderSummaryDto> listAll() {
        return orderRepo.findAll().stream().map(this::toSummary).collect(Collectors.toList());
    }

    @Override public List<OrderSummaryDto> listByWaiter(Long waiterId) {
        return orderRepo.findByWaiterId(waiterId).stream().map(this::toSummary).collect(Collectors.toList());
    }

    @Override public List<OrderSummaryDto> listByCustomer(Long customerId) {
        return orderRepo.findByCustomerId(customerId).stream().map(this::toSummary).collect(Collectors.toList());
    }

    @Override public Order getByIdEntity(Long id) { return orderRepo.findById(id).orElseThrow(); }

    @Override
    public double revenueBetween(Date from, Date to) {
        return orderRepo.findByCreatedAtBetween(from, to).stream()
                .filter(o -> o.getStatus() == OrderStatus.SERVED || o.getStatus() == OrderStatus.DELIVERED)
                .mapToDouble(this::computeTotal)
                .sum();
    }

    @Override
    public OrderSummaryDto updateOrder(Long orderId, UpdateOrderRequest req) {
        Order order = orderRepo.findById(orderId).orElseThrow();

        if (order.getStatus() == OrderStatus.DELIVERED ||
            order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Cannot modify an order that has been delivered or cancelled.");
        }

        // Logic to synchronize existing items with updatedItems from request
        Map<Long, OrderItem> existingItemsMap = order.getItems().stream()
                .collect(Collectors.toMap(item -> item.getMenuItem().getId(), item -> item));

        List<OrderItem> newOrderItems = new ArrayList<>();

        for (OrderItemRequest ir : req.getUpdatedItems()) {
            MenuItem m = menuRepo.findById(ir.getMenuItemId()).orElseThrow();
            OrderItem oi;
            if (existingItemsMap.containsKey(ir.getMenuItemId())) {
                // Update existing item
                oi = existingItemsMap.get(ir.getMenuItemId());
                oi.setQuantity(ir.getQuantity());
                // Remove from map to mark as processed
                existingItemsMap.remove(ir.getMenuItemId());
            } else {
                // Add new item
                oi = new OrderItem();
                oi.setOrder(order);
                oi.setMenuItem(m);
                oi.setQuantity(ir.getQuantity());
                oi.setItemPrice(m.getPrice()); // snapshot price
            }
            newOrderItems.add(oi);
        }

        // Remove items that are no longer in the updatedItems list
        // JPA's orphanRemoval=true will handle deletion from DB when removed from collection
        order.getItems().clear();
        order.getItems().addAll(newOrderItems);
        
        Order saved = orderRepo.save(order);
        push.orderUpdated(saved);
        return toSummary(saved);
    }

    @Override
    public OrderDetailDto getOrderDetail(Long orderId) {
        Order order = orderRepo.findById(orderId).orElseThrow();
        
        List<OrderItemDetailDto> itemDtos = order.getItems().stream()
            .map(item -> new OrderItemDetailDto(
                item.getId(),
                item.getMenuItem().getId(),
                item.getMenuItem().getItemName(),
                item.getMenuItem().getImageUrl(),
                item.getMenuItem().getCategory(),
                item.getQuantity(),
                item.getItemPrice(),
                item.getItemPrice() * item.getQuantity()
            ))
            .collect(Collectors.toList());
        
        Integer tableNo = order.getTable() == null ? null : order.getTable().getTableNumber();
        String waiterU = order.getWaiter() == null ? null : order.getWaiter().getUsername();
        String custU = order.getCustomer() == null ? null : order.getCustomer().getUsername();
        
        return new OrderDetailDto(
            order.getId(),
            order.getType(),
            order.getStatus(),
            custU,
            waiterU,
            tableNo,
            order.getCreatedAt(),
            computeTotal(order),
            itemDtos
        );
    }

    @Override
    public List<OrderSummaryDto> getMyOrders(String username) {
        return orderRepo.findByCustomerUsername(username).stream()
                .map(this::toSummary)
                .collect(Collectors.toList());
    }

    @Override
    public OrderDetailDto getMyOrderDetail(Long orderId, String username) {
        Order order = orderRepo.findById(orderId).orElseThrow();
        
        // Check if the order belongs to the authenticated customer
        if (order.getCustomer() == null || !order.getCustomer().getUsername().equals(username)) {
            throw new RuntimeException("Order not found or access denied");
        }
        
        List<OrderItemDetailDto> itemDtos = order.getItems().stream()
            .map(item -> new OrderItemDetailDto(
                item.getId(),
                item.getMenuItem().getId(),
                item.getMenuItem().getItemName(),
                item.getMenuItem().getImageUrl(),
                item.getMenuItem().getCategory(),
                item.getQuantity(),
                item.getItemPrice(),
                item.getItemPrice() * item.getQuantity()
            ))
            .collect(Collectors.toList());
        
        Integer tableNo = order.getTable() == null ? null : order.getTable().getTableNumber();
        String waiterU = order.getWaiter() == null ? null : order.getWaiter().getUsername();
        String custU = order.getCustomer() == null ? null : order.getCustomer().getUsername();
        
        return new OrderDetailDto(
            order.getId(),
            order.getType(),
            order.getStatus(),
            custU,
            waiterU,
            tableNo,
            order.getCreatedAt(),
            computeTotal(order),
            itemDtos
        );
    }

    @Override
    public boolean isOrderOwnedByCustomer(Long orderId, String username) {
        Order order = orderRepo.findById(orderId).orElseThrow();
        return order.getCustomer() != null && order.getCustomer().getUsername().equals(username);
    }

    @Override
    public List<OrderSummaryDto> filterWaiterOrders(String startDate, String endDate, String status) {
        // For now, return all orders - can be enhanced with actual filtering
        return orderRepo.findAll().stream().map(this::toSummary).collect(Collectors.toList());
    }

    @Override
    public OrderSummaryDto createUniversalOrder(CreateUniversalOrderRequest req) {
        Order o = new Order();

        // Set waiter from security context
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String username = ((UserDetails) principal).getUsername();
            User waiter = userRepo.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("Waiter not found in database"));
            o.setWaiter(waiter);
        } else {
            throw new RuntimeException("Could not determine waiter from security context");
        }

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

    @Override
    public List<OrderSummaryDto> getUniversalOrders() {
        return orderRepo.findAll().stream()
                .filter(o -> o.getCustomer() != null && "Universal Customer".equals(o.getCustomer().getUsername()))
                .map(this::toSummary)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderSummaryDto> listByWaiterUsername(String username) {
        return orderRepo.findByWaiterUsername(username).stream().map(this::toSummary).collect(Collectors.toList());
    }
}
