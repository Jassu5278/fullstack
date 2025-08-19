package com.restaurant.controller;

import com.restaurant.dto.OrderDetailDto;
import com.restaurant.dto.OrderSummaryDto;
import com.restaurant.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer")
public class CustomerOrderController {

    @Autowired
    private OrderService orderService;

    @PreAuthorize("hasRole('CUSTOMER')")
    @GetMapping("/orders")
    public List<OrderSummaryDto> getCustomerOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return orderService.getMyOrders(username);
    }

    @PreAuthorize("hasRole('CUSTOMER')")
    @GetMapping("/orders/{orderId}")
    public OrderDetailDto getCustomerOrderDetail(@PathVariable Long orderId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return orderService.getMyOrderDetail(orderId, username);
    }

    @PreAuthorize("hasRole('CUSTOMER')")
    @GetMapping("/orders/history")
    public List<OrderSummaryDto> getCustomerOrderHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return orderService.getMyOrders(username);
    }
}
