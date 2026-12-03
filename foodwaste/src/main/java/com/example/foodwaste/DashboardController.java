package com.example.foodwaste;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final FoodItemService service;

    public DashboardController(FoodItemService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public Map<String, Object> getSummary() {

        List<FoodItem> items = service.getAllItems();

        int total = items.size();
        int safe = 0;
        int expiringSoon = 0;
        int expired = 0;
        int used = 0;
        int donated = 0;
        int wasted = 0;

        double totalQuantity = 0;
        double totalWastedQuantity = 0;
        double totalDonatedQuantity = 0;

        for (FoodItem item : items) {

            String expiryStatus = service.getExpiryStatus(item);

            if (expiryStatus.equals("SAFE")) {
                safe++;
            } else if (expiryStatus.equals("EXPIRING_SOON")) {
                expiringSoon++;
            } else if (expiryStatus.equals("EXPIRED")) {
                expired++;
            }

            if ("USED".equals(item.getStatus())) {
                used++;
            } else if ("DONATED".equals(item.getStatus())) {
                donated++;
            } else if ("WASTED".equals(item.getStatus())) {
                wasted++;
            }

            totalQuantity += item.getQuantity();
            totalWastedQuantity += item.getWastedQuantity();
            totalDonatedQuantity += item.getDonatedQuantity();
        }

        double remainingQuantity =
                totalQuantity
                - totalWastedQuantity
                - totalDonatedQuantity;

        Map<String, Object> summary = new HashMap<>();

        // Item counts
        summary.put("totalItems", total);
        summary.put("safe", safe);
        summary.put("expiringSoon", expiringSoon);
        summary.put("expired", expired);
        summary.put("used", used);
        summary.put("donated", donated);
        summary.put("wasted", wasted);

        // Quantity information
        summary.put("totalQuantity", totalQuantity);
        summary.put("totalWastedQuantity", totalWastedQuantity);
        summary.put("totalDonatedQuantity", totalDonatedQuantity);
        summary.put("remainingQuantity", remainingQuantity);

        return summary;
    }
}