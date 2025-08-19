// websocket/PushService.java
package com.restaurant.websocket;

import com.restaurant.model.Order;
import com.restaurant.dto.OrderSummaryDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class PushService {

    @Autowired private SimpMessagingTemplate template;

    private OrderSummaryDto toDto(Order o){
        Integer tableNo = o.getTable() == null ? null : o.getTable().getTableNumber();
        String waiterU = o.getWaiter() == null ? null : o.getWaiter().getUsername();
        String custU = o.getCustomer() == null ? null : o.getCustomer().getUsername();
        double total = o.getItems().stream().mapToDouble(i -> i.getItemPrice() * i.getQuantity()).sum();
        return new OrderSummaryDto(o.getId(), o.getType(), o.getStatus(), custU, waiterU, tableNo, o.getCreatedAt(), total);
    }

    public void orderCreated(Order o) {
        OrderSummaryDto dto = toDto(o);
        template.convertAndSend("/topic/owner/orders", dto);          // owner dashboard
        template.convertAndSend("/topic/order/" + o.getId(), dto);     // specific order channel (customer)
    }

    public void orderUpdated(Order o) {
        OrderSummaryDto dto = toDto(o);
        template.convertAndSend("/topic/owner/orders", dto);
        template.convertAndSend("/topic/order/" + o.getId(), dto);
    }
}
