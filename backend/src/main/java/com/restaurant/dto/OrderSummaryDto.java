// dto/OrderSummaryDto.java
package com.restaurant.dto;

import com.restaurant.model.*;
import lombok.*;
import java.util.*;

@Data 
@NoArgsConstructor 
@AllArgsConstructor
@Getter
@Setter
public class OrderSummaryDto {
    private Long id;
    private OrderType type;
    private OrderStatus status;
    private String customerUsername;
    private String waiterUsername;
    private Integer tableNumber; // null for delivery
    private Date createdAt;
    private double total; // computed
}
