package com.banking.backend.service;

import java.math.BigDecimal;
import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.banking.backend.dto.DemoReceiveRequest;
import com.banking.backend.dto.UpiPaymentRequest;
import com.banking.backend.dto.UpiPaymentResponse;
import com.banking.backend.entity.BankAccount;
import com.banking.backend.entity.UpiPaymentTransaction;
import com.banking.backend.entity.UpiRecipient;
import com.banking.backend.repository.BankAccountRepository;
import com.banking.backend.repository.UpiPaymentTransactionRepository;
import com.banking.backend.repository.UpiRecipientRepository;

@Service
public class UpiPaymentService {

    private final BankAccountRepository bankAccountRepository;
    private final UpiRecipientRepository upiRecipientRepository;
    private final UpiPaymentTransactionRepository paymentRepository;

    public UpiPaymentService(
            BankAccountRepository bankAccountRepository,
            UpiRecipientRepository upiRecipientRepository,
            UpiPaymentTransactionRepository paymentRepository) {

        this.bankAccountRepository = bankAccountRepository;
        this.upiRecipientRepository = upiRecipientRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public UpiPaymentResponse sendMoney(
            UpiPaymentRequest request,
            Long userId) {

        BankAccount account = bankAccountRepository
                .findByIdForUpdate(request.getBankAccountId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bank account not found"));

        validateAccountOwnership(account, userId);

        UpiRecipient recipient = upiRecipientRepository
                .findByIdAndUserId(request.getRecipientId(), userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Saved recipient not found"));

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter a valid amount");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Insufficient bank account balance");
        }

        account.setBalance(account.getBalance().subtract(amount));
        bankAccountRepository.save(account);

        String recipientReference = recipient.getUpiId();

        if (recipientReference == null || recipientReference.isBlank()) {
            recipientReference = recipient.getMobileNumber();
        }

        UpiPaymentTransaction transaction = new UpiPaymentTransaction();
        transaction.setUser(account.getUser());
        transaction.setBankAccount(account);
        transaction.setAmount(amount);
        transaction.setTransactionType("UPI_PAYMENT");
        transaction.setCounterpartyName(recipient.getName());
        transaction.setCounterpartyReference(recipientReference);
        transaction.setDescription("UPI payment to " + recipient.getName());
        transaction.setStatus("SUCCESS");
        transaction.setCreatedAt(Instant.now());

        UpiPaymentTransaction saved = paymentRepository.save(transaction);

        return toResponse(saved);
    }

    @Transactional
    public UpiPaymentResponse receiveDemoMoney(
            DemoReceiveRequest request,
            Long userId) {

        BankAccount account = bankAccountRepository
                .findByIdForUpdate(request.getBankAccountId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bank account not found"));

        validateAccountOwnership(account, userId);

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter a valid amount");
        }

        account.setBalance(account.getBalance().add(amount));
        bankAccountRepository.save(account);

        String senderName = request.getSenderName();

        if (senderName == null || senderName.isBlank()) {
            senderName = "Demo Sender";
        } else {
            senderName = senderName.trim();
        }

        UpiPaymentTransaction transaction = new UpiPaymentTransaction();
        transaction.setUser(account.getUser());
        transaction.setBankAccount(account);
        transaction.setAmount(amount);
        transaction.setTransactionType("UPI_RECEIVED");
        transaction.setCounterpartyName(senderName);
        transaction.setCounterpartyReference("demo@upi");
        transaction.setDescription("Demo money received from " + senderName);
        transaction.setStatus("SUCCESS");
        transaction.setCreatedAt(Instant.now());

        UpiPaymentTransaction saved = paymentRepository.save(transaction);

        return toResponse(saved);
    }

    private void validateAccountOwnership(
            BankAccount account,
            Long userId) {

        if (account.getUser() == null
                || !account.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot use another user's bank account");
        }

        if (!account.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This bank account is inactive");
        }
    }

    private UpiPaymentResponse toResponse(
            UpiPaymentTransaction transaction) {

        return new UpiPaymentResponse(
                transaction.getId(),
                transaction.getAmount(),
                transaction.getTransactionType(),
                transaction.getCounterpartyName(),
                transaction.getCounterpartyReference(),
                transaction.getBankAccount().getAccountNumber(),
                transaction.getStatus(),
                transaction.getDescription(),
                transaction.getCreatedAt());
    }
    @Transactional(readOnly = true)
    public java.util.List<UpiPaymentResponse> getTransactionHistory(Long userId) {

        return paymentRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }
}