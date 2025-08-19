// dto/OrderItemRequest.java
package com.restaurant.dto;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class OrderItemRequest {
    private Long menuItemId;
    private int quantity;
}
