package com.restaurant.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Setter
public class MenuItemDto {
    private Long id;
    private String itemName;
    private String description;
    private Double price;
    private String category;
    private Boolean available;
    private String imageUrl;

    // Constructors
   
}
