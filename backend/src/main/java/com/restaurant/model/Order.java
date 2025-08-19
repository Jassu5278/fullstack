// model/Order.java
package com.restaurant.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.*;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
public class Order {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne 
    private User customer;
    @ManyToOne 
    private User waiter;           // optional for DELIVERY
    @ManyToOne 
    private RestaurantTable table; // null for DELIVERY

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private OrderStatus status; // PLACED, PENDING, PREPARING, SERVED, DELIVERED

    @Enumerated(EnumType.STRING)
    private OrderType type;

    private String deliveryAddress; // used when type == DELIVERY

    @Temporal(TemporalType.TIMESTAMP)
    private Date createdAt = new Date();
}
