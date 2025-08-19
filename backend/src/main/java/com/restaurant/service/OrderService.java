package com.restaurant.service;

import com.restaurant.dto.*;
import com.restaurant.model.Order;

import java.util.Date;
import java.util.List;

public interface OrderService {
    OrderSummaryDto createOrder(CreateOrderRequest req);
    OrderSummaryDto createUniversalOrder(CreateUniversalOrderRequest req);
    OrderSummaryDto updateStatus(Long orderId, UpdateOrderStatusRequest req);
    OrderSummaryDto updateOrder(Long orderId, UpdateOrderRequest req);
    List<OrderSummaryDto> listAll();
    List<OrderSummaryDto> listByWaiter(Long waiterId);
    List<OrderSummaryDto> listByCustomer(Long customerId);
    List<OrderSummaryDto> getUniversalOrders();
    OrderDetailDto getOrderDetail(Long orderId);
    Order getByIdEntity(Long id);
    double revenueBetween(Date from, Date to);
    
    // New methods for customer-specific access
    List<OrderSummaryDto> getMyOrders(String username);
    OrderDetailDto getMyOrderDetail(Long orderId, String username);
    boolean isOrderOwnedByCustomer(Long orderId, String username);
    List<OrderSummaryDto> filterWaiterOrders(String startDate, String endDate, String status);
    List<OrderSummaryDto> listByWaiterUsername(String username);
}
