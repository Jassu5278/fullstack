package com.restaurant.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class CreateMenuItemRequest {
    private String itemName;
    private String description;
    private Double price;
    private String category;
    private String imageUrl;

    
}
