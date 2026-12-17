
package com.banking.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class TransactionResponse {

    private Long id;
    private String senderAccountNumber;
    private String receiverAccountNumber;
    private BigDecimal amount;
    private Instant createdAt;
    private String transactionType;

    public TransactionResponse(
            Long id,
            String senderAccountNumber,
            String receiverAccountNumber,
            BigDecimal amount,
            Instant createdAt,
            String transactionType) {

        this.id = id;
        this.senderAccountNumber = senderAccountNumber;
        this.receiverAccountNumber = receiverAccountNumber;
        this.amount = amount;
        this.createdAt = createdAt;
        this.transactionType = transactionType;
    }

    public Long getId() {
        return id;
    }

    public String getSenderAccountNumber() {
        return senderAccountNumber;
    }

    public String getReceiverAccountNumber() {
        return receiverAccountNumber;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public String getTransactionType() {
        return transactionType;
    }
}
