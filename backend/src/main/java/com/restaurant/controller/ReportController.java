// controller/ReportController.java
package com.restaurant.controller;

import com.restaurant.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired private ReportService reports;

    private Date parse(String s) {
        try {
            return new SimpleDateFormat("yyyy-MM-dd").parse(s);
        } catch (Exception e) { throw new RuntimeException("Invalid date (yyyy-MM-dd)"); }
    }

    @PreAuthorize("hasRole('OWNER')")
    @GetMapping("/revenue")
    public Map<String, Object> revenue(@RequestParam String from, @RequestParam String to) {
        Date f = parse(from), t = parse(to);
        double rev = reports.revenue(f, t);
        Map<String, Object> map = new HashMap<>();
        map.put("from", from); map.put("to", to); map.put("revenue", rev);
        map.put("byCategory", reports.revenueByCategory(f, t));
        map.put("ordersByStatus", reports.ordersByStatus(f, t));
        return map;
    }
}
