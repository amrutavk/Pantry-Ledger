
package com.example.foodwaste;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class FoodItemService {

    private final FoodItemRepository repository;

    public FoodItemService(FoodItemRepository repository) {
        this.repository = repository;
    }

    // Add a food item
    public FoodItem addItem(FoodItem item) {

        if (item.getName() == null || item.getName().isBlank()) {
            throw new IllegalArgumentException("Food name is required");
        }

        if (item.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        if (item.getWastedQuantity() < 0 ||
                item.getDonatedQuantity() < 0) {
            throw new IllegalArgumentException(
                    "Wasted and donated quantities cannot be negative");
        }

        if (item.getWastedQuantity() + item.getDonatedQuantity()
                > item.getQuantity()) {
            throw new IllegalArgumentException(
                    "Wasted and donated quantities cannot exceed total quantity");
        }

        if (item.getStatus() == null || item.getStatus().isBlank()) {
            item.setStatus("ACTIVE");
        }

        return repository.save(item);
    }

    // Get all food items
    public List<FoodItem> getAllItems() {
        return repository.findAll();
    }

    // Delete a food item
    public void deleteItem(Long id) {

        if (!repository.existsById(id)) {
            throw new RuntimeException("Food item not found");
        }

        repository.deleteById(id);
    }

    // Update a food item
    public FoodItem updateItem(Long id, FoodItem updatedItem) {

        FoodItem item = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Food item not found"));

        if (updatedItem.getName() == null ||
                updatedItem.getName().isBlank()) {
            throw new IllegalArgumentException("Food name is required");
        }

        if (updatedItem.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        if (item.getWastedQuantity() + item.getDonatedQuantity()
                > updatedItem.getQuantity()) {
            throw new IllegalArgumentException(
                    "New quantity cannot be less than wasted and donated quantities");
        }

        item.setName(updatedItem.getName());
        item.setCategory(updatedItem.getCategory());
        item.setQuantity(updatedItem.getQuantity());
        item.setUnit(updatedItem.getUnit());
        item.setPurchaseDate(updatedItem.getPurchaseDate());
        item.setExpiryDate(updatedItem.getExpiryDate());

        return repository.save(item);
    }

    // Update food item status
    public FoodItem updateStatus(Long id, String status) {

        FoodItem item = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Food item not found"));

        if (status == null ||
                !List.of("ACTIVE", "USED", "DONATED", "WASTED")
                        .contains(status.toUpperCase())) {
            throw new IllegalArgumentException(
                    "Status must be ACTIVE, USED, DONATED, or WASTED");
        }

        item.setStatus(status.toUpperCase());

        return repository.save(item);
    }

    // Update wasted quantity
    public FoodItem updateWastedQuantity(Long id, double quantity) {

        FoodItem item = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Food item not found"));

        if (quantity < 0 ||
                quantity + item.getDonatedQuantity() > item.getQuantity()) {
            throw new IllegalArgumentException(
                    "Invalid wasted quantity");
        }

        item.setWastedQuantity(quantity);

        return repository.save(item);
    }

    // Update donated quantity
    public FoodItem updateDonatedQuantity(Long id, double quantity) {

        FoodItem item = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Food item not found"));

        if (quantity < 0 ||
                quantity + item.getWastedQuantity() > item.getQuantity()) {
            throw new IllegalArgumentException(
                    "Invalid donated quantity");
        }

        item.setDonatedQuantity(quantity);

        return repository.save(item);
    }

    // Calculate expiry status
    public String getExpiryStatus(FoodItem item) {

        if (item.getExpiryDate() == null) {
            return "UNKNOWN";
        }

        LocalDate today = LocalDate.now();
        LocalDate expiryDate = item.getExpiryDate();

        if (expiryDate.isBefore(today)) {
            return "EXPIRED";
        } else if (!expiryDate.isAfter(today.plusDays(3))) {
            return "EXPIRING_SOON";
        } else {
            return "SAFE";
        }
    }

    // Get expiry status by ID
    public String getExpiryStatus(Long id) {

        FoodItem item = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Food item not found"));

        return getExpiryStatus(item);
    }

    // Get expired and expiring-soon items
    public List<FoodItem> getItemsNeedingAttention() {

        return repository.findAll().stream()
                .filter(item -> {
                    String status = getExpiryStatus(item);

                    return status.equals("EXPIRED")
                            || status.equals("EXPIRING_SOON");
                })
                .toList();
    }

    // Generate expiry reminder
    public String getExpiryReminder(FoodItem item) {

        if (item.getExpiryDate() == null) {
            return "Expiry date is not available for "
                    + item.getName() + ".";
        }

        LocalDate today = LocalDate.now();
        LocalDate expiryDate = item.getExpiryDate();

        if (expiryDate.isBefore(today)) {
            return item.getName() + " has expired!";
        }

        long days = ChronoUnit.DAYS.between(today, expiryDate);

        if (days == 0) {
            return item.getName() + " expires today!";
        } else if (days == 1) {
            return item.getName() + " expires tomorrow!";
        } else if (days <= 3) {
            return item.getName() + " expires in " + days + " days!";
        } else {
            return item.getName() + " is safe for now.";
        }
    }
}
