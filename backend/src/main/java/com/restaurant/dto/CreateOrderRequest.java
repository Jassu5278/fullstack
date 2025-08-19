// dto/CreateOrderRequest.java
package com.restaurant.dto;

import com.restaurant.model.OrderType;
import lombok.*;
import java.util.List;

@Data 
@NoArgsConstructor 
@AllArgsConstructor
@Getter
@Setter
public class CreateOrderRequest {
    private Long customerId;         // who placed
    private Long waiterId;           // for dine-in (optional for delivery)
    private Integer tableNumber;     // for dine-in
    private OrderType type;          // DINE_IN or DELIVERY
    private String deliveryAddress;  // for delivery
    private List<OrderItemRequest> items;
}
