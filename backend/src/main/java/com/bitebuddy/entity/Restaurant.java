package com.bitebuddy.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "restaurants")
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String cuisine;

    @Column(length = 500)
    private String imageUrl;

    private Double rating;

    private Integer estimatedDeliveryMinutes;

    @Column(precision = 10, scale = 2)
    private BigDecimal minimumOrderAmount = BigDecimal.ZERO;

    private boolean isOpen = true;

    private boolean isOpen24Hours = false;

    // Hygiene details (sample demo details stored honestly, not fabricated claims)
    private String fssaiLicense;

    private String hygieneNote;

    private boolean tamperEvidentPackaging = false;

    @Column(length = 500)
    private String description;

    public Restaurant() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCuisine() { return cuisine; }
    public void setCuisine(String cuisine) { this.cuisine = cuisine; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }

    public Integer getEstimatedDeliveryMinutes() { return estimatedDeliveryMinutes; }
    public void setEstimatedDeliveryMinutes(Integer estimatedDeliveryMinutes) { this.estimatedDeliveryMinutes = estimatedDeliveryMinutes; }

    public BigDecimal getMinimumOrderAmount() { return minimumOrderAmount; }
    public void setMinimumOrderAmount(BigDecimal minimumOrderAmount) { this.minimumOrderAmount = minimumOrderAmount; }

    public boolean isOpen() { return isOpen; }
    public void setOpen(boolean open) { isOpen = open; }

    public boolean isOpen24Hours() { return isOpen24Hours; }
    public void setOpen24Hours(boolean open24Hours) { isOpen24Hours = open24Hours; }

    public String getFssaiLicense() { return fssaiLicense; }
    public void setFssaiLicense(String fssaiLicense) { this.fssaiLicense = fssaiLicense; }

    public String getHygieneNote() { return hygieneNote; }
    public void setHygieneNote(String hygieneNote) { this.hygieneNote = hygieneNote; }

    public boolean isTamperEvidentPackaging() { return tamperEvidentPackaging; }
    public void setTamperEvidentPackaging(boolean tamperEvidentPackaging) { this.tamperEvidentPackaging = tamperEvidentPackaging; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
