// dto/UpdateOrderStatusRequest.java
package com.restaurant.dto;

import com.restaurant.model.OrderStatus;
import lombok.*;

@Data 
@NoArgsConstructor 
@AllArgsConstructor
@Getter
@Setter
public class UpdateOrderStatusRequest {
    private OrderStatus status;
}
