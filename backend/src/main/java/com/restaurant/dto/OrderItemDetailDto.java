package com.restaurant.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class OrderItemDetailDto {
    private Long id;
    private Long menuItemId;
    private String itemName;
    private String imageUrl;
    private String category;
    private int quantity;
    private double itemPrice;
    private double subtotal;
}
