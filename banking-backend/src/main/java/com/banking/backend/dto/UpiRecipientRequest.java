
package com.banking.backend.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class UpiRecipientRequest {

    @NotBlank(message = "Recipient name is required")
    @Size(max = 100)
    private String name;

    @Pattern(
        regexp = "^$|^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$",
        message = "Enter a valid UPI ID"
    )
    private String upiId = "";

    @Pattern(
        regexp = "^$|^[6-9][0-9]{9}$",
        message = "Enter a valid 10-digit mobile number"
    )
    private String mobileNumber = "";

    @AssertTrue(message = "Enter a UPI ID or mobile number")
    public boolean isContactProvided() {
        return (upiId != null && !upiId.isBlank())
                || (mobileNumber != null && !mobileNumber.isBlank());
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUpiId() {
        return upiId;
    }

    public void setUpiId(String upiId) {
        this.upiId = upiId;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }
}
