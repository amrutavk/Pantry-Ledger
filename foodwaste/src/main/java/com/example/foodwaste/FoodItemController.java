
package com.example.foodwaste;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173")
public class FoodItemController {

    private final FoodItemService service;

    public FoodItemController(FoodItemService service) {
        this.service = service;
    }

    @PostMapping
    public FoodItem addItem(@RequestBody FoodItem item) {
        return service.addItem(item);
    }

    @GetMapping
    public List<FoodItem> getAllItems() {
        List<FoodItem> items = service.getAllItems();

        for (FoodItem item : items) {
            item.setExpiryStatus(service.getExpiryStatus(item));
        }

        return items;
    }

    @PutMapping("/{id}")
    public FoodItem updateItem(
            @PathVariable Long id,
            @RequestBody FoodItem item) {
        return service.updateItem(id, item);
    }

    @DeleteMapping("/{id}")
    public String deleteItem(@PathVariable Long id) {
        service.deleteItem(id);
        return "Food item deleted successfully";
    }

    @PutMapping("/{id}/status")
    public FoodItem updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return service.updateStatus(id, status);
    }

    @PutMapping("/{id}/wasted-quantity")
    public FoodItem updateWastedQuantity(
            @PathVariable Long id,
            @RequestParam double quantity) {
        return service.updateWastedQuantity(id, quantity);
    }

    @PutMapping("/{id}/donated-quantity")
    public FoodItem updateDonatedQuantity(
            @PathVariable Long id,
            @RequestParam double quantity) {
        return service.updateDonatedQuantity(id, quantity);
    }

    @GetMapping("/{id}/expiry-status")
    public String getExpiryStatus(@PathVariable Long id) {
        return service.getExpiryStatus(id);
    }

    @GetMapping("/expiring")
    public List<FoodItem> getItemsNeedingAttention() {
        return service.getItemsNeedingAttention();
    }

    @GetMapping("/{id}/reminder")
    public String getExpiryReminder(@PathVariable Long id) {
        FoodItem item = service.getAllItems().stream()
                .filter(i -> i.getId() == id)
                .findFirst()
                .orElseThrow(() ->
                        new RuntimeException("Food item not found"));

        return service.getExpiryReminder(item);
    }
}
