package com.restaurant.dto;

import com.restaurant.model.OrderType;
import lombok.Data;

import java.util.List;

@Data
public class CreateUniversalOrderRequest {
    private Integer tableNumber;
    private OrderType type;
    private List<OrderItemRequest> items;
}
