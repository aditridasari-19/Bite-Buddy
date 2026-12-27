package com.bitebuddy.dto;

import jakarta.validation.constraints.NotBlank;

public class UpdateProfileRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Hostel or PG name is required")
    private String hostelName;

    @NotBlank(message = "Delivery address is required")
    private String deliveryAddress;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getHostelName() { return hostelName; }
    public void setHostelName(String hostelName) { this.hostelName = hostelName; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
}
