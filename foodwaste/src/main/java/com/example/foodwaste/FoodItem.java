
package com.example.foodwaste;

import java.time.LocalDate;
import jakarta.persistence.*;

@Entity
public class FoodItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private String name;
    private String category;

    private double quantity;
    private String unit;

    private double wastedQuantity;
    private double donatedQuantity;

    private LocalDate purchaseDate;
    private LocalDate expiryDate;

    private String status = "ACTIVE";

    @Transient
    private String expiryStatus;

    // Default constructor
    public FoodItem() {
    }

    // Getter and Setter for id
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    // Getter and Setter for name
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    // Getter and Setter for category
    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    // Getter and Setter for quantity
    public double getQuantity() {
        return quantity;
    }

    public void setQuantity(double quantity) {
        this.quantity = quantity;
    }

    // Getter and Setter for unit
    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    // Getter and Setter for wastedQuantity
    public double getWastedQuantity() {
        return wastedQuantity;
    }

    public void setWastedQuantity(double wastedQuantity) {
        this.wastedQuantity = wastedQuantity;
    }

    // Getter and Setter for donatedQuantity
    public double getDonatedQuantity() {
        return donatedQuantity;
    }

    public void setDonatedQuantity(double donatedQuantity) {
        this.donatedQuantity = donatedQuantity;
    }

    // Getter and Setter for purchaseDate
    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    // Getter and Setter for expiryDate
    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    // Getter and Setter for status
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // Getter and Setter for expiryStatus
    public String getExpiryStatus() {
        return expiryStatus;
    }

    public void setExpiryStatus(String expiryStatus) {
        this.expiryStatus = expiryStatus;
    }
}
