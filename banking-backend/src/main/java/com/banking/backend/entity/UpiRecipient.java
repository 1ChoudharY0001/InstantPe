
package com.banking.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "upi_recipients",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "upi_id"}),
        @UniqueConstraint(columnNames = {"user_id", "mobile_number"})
    }
)
public class UpiRecipient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "upi_id", length = 100)
    private String upiId;

    @Column(name = "mobile_number", length = 10)
    private String mobileNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public UpiRecipient() {
    }

    public Long getId() {
        return id;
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

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
