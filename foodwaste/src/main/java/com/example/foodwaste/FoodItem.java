
package com.example.foodwaste;

import java.time.LocalDate;
import jakarta.persistence.*;

@Entity
@Table(name = "food_items")
public class FoodItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @Column(nullable = false)
    private String name;

    private String category;

    private double quantity;

    private String unit;

    private double wastedQuantity = 0.0;

    private double donatedQuantity = 0.0;

    private LocalDate purchaseDate;

    private LocalDate expiryDate;

    private String status = "ACTIVE";

    @Transient
    private String expiryStatus;

    // Default constructor
    public FoodItem() {
    }

    // ID
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    // Name
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    // Category
    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    // Quantity
    public double getQuantity() {
        return quantity;
    }

    public void setQuantity(double quantity) {
        this.quantity = quantity;
    }

    // Unit
    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    // Wasted Quantity
    public double getWastedQuantity() {
        return wastedQuantity;
    }

    public void setWastedQuantity(double wastedQuantity) {
        this.wastedQuantity = wastedQuantity;
    }

    // Donated Quantity
    public double getDonatedQuantity() {
        return donatedQuantity;
    }

    public void setDonatedQuantity(double donatedQuantity) {
        this.donatedQuantity = donatedQuantity;
    }

    // Purchase Date
    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    // Expiry Date
    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    // Status
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // Expiry Status
    public String getExpiryStatus() {
        return expiryStatus;
    }

    public void setExpiryStatus(String expiryStatus) {
        this.expiryStatus = expiryStatus;
    }
}
