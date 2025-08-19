// service/TableService.java
package com.restaurant.service;

import com.restaurant.model.RestaurantTable;
import java.util.List;

public interface TableService {
    RestaurantTable add(int tableNumber);
    RestaurantTable setAvailability(int tableNumber, boolean available);
    List<RestaurantTable> list();
}
