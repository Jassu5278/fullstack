package com.restaurant.dto;

import com.restaurant.model.OrderType;
import com.restaurant.model.OrderStatus;
import lombok.*;
import java.util.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class OrderDetailDto {
    private Long id;
    private OrderType type;
    private OrderStatus status;
    private String customerUsername;
    private String waiterUsername;
    private Integer tableNumber;
    private Date createdAt;
    private double total;
    private List<OrderItemDetailDto> items;
}
