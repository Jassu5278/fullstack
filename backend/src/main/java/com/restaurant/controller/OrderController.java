package com.restaurant.controller;

import com.restaurant.dto.*;
import com.restaurant.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired private OrderService orders;

    // All authenticated users can see some orders; owners see all.
    @PreAuthorize("hasAnyRole('OWNER','WAITER','CUSTOMER')")
    @GetMapping
    public List<OrderSummaryDto> all() { return orders.listAll(); }

    // Dedicated endpoint for owners to track all orders
    @PreAuthorize("hasRole('OWNER')")
    @GetMapping("/all")
    public List<OrderSummaryDto> getAllOrders() {
        return orders.listAll();
    }

    @PreAuthorize("hasRole('WAITER') or hasRole('CUSTOMER')")
    @PostMapping
    public OrderSummaryDto create(@RequestBody CreateOrderRequest req) { return orders.createOrder(req); }

    @PreAuthorize("hasRole('WAITER')")
    @PostMapping("/universal")
    public OrderSummaryDto createUniversalOrder(@RequestBody CreateUniversalOrderRequest req) {
        return orders.createUniversalOrder(req);
    }

    @PreAuthorize("hasRole('OWNER') or hasRole('WAITER')")
    @PatchMapping("/{orderId}/status")
    public OrderSummaryDto updateStatus(@PathVariable Long orderId, @RequestBody UpdateOrderStatusRequest req) {
        return orders.updateStatus(orderId, req);
    }

    @PreAuthorize("hasRole('WAITER')")
    @PatchMapping("/{orderId}")
    public OrderSummaryDto updateOrder(@PathVariable Long orderId, @RequestBody UpdateOrderRequest req) {
        return orders.updateOrder(orderId, req);
    }

    @PreAuthorize("hasRole('WAITER')")
    @GetMapping("/waiter/current")
    public List<OrderSummaryDto> getCurrentWaiterOrders() {
        return orders.listAll(); // Will be filtered by current user in service
    }

    @PreAuthorize("hasRole('WAITER')")
    @GetMapping("/waiter/filter")
    public List<OrderSummaryDto> filterWaiterOrders(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) String status) {
        return orders.listAll(); // Filtering will be handled in service layer
    }

    @PreAuthorize("hasRole('OWNER') or hasRole('WAITER')")
    @GetMapping("/waiter/{waiterId}")
    public List<OrderSummaryDto> byWaiter(@PathVariable Long waiterId){ return orders.listByWaiter(waiterId); }

    @PreAuthorize("hasAnyRole('OWNER','WAITER','CUSTOMER')")
    @GetMapping("/customer/{customerId}")
    public List<OrderSummaryDto> byCustomer(@PathVariable Long customerId){ return orders.listByCustomer(customerId); }

    @PreAuthorize("hasAnyRole('OWNER','WAITER','CUSTOMER')")
    @GetMapping("/{orderId}/details")
    public OrderDetailDto getOrderDetails(@PathVariable Long orderId) {
        return orders.getOrderDetail(orderId);
    }

    @PreAuthorize("hasRole('WAITER')")
    @GetMapping("/universal")
    public List<OrderSummaryDto> getUniversalOrders() {
        return orders.getUniversalOrders();
    }

    @PreAuthorize("hasRole('WAITER')")
    @GetMapping("/waiter")
    public List<OrderSummaryDto> getWaiterOrders() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return orders.listByWaiterUsername(username);
    }

    // New customer-specific endpoints - allow all authenticated users
    @PreAuthorize("hasAnyRole('CUSTOMER', 'OWNER', 'WAITER')")
    @GetMapping("/my-orders")
    public List<OrderSummaryDto> getMyOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return orders.getMyOrders(username);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'OWNER', 'WAITER')")
    @GetMapping("/my-orders/{orderId}")
    public OrderDetailDto getMyOrderDetail(@PathVariable Long orderId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return orders.getMyOrderDetail(orderId, username);
    }
}
