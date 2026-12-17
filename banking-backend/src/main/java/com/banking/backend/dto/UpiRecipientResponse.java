
package com.banking.backend.dto;

public class UpiRecipientResponse {

    private Long id;
    private String name;
    private String upiId;
    private String mobileNumber;

    public UpiRecipientResponse(
            Long id,
            String name,
            String upiId,
            String mobileNumber) {

        this.id = id;
        this.name = name;
        this.upiId = upiId;
        this.mobileNumber = mobileNumber;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getUpiId() {
        return upiId;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }
}
