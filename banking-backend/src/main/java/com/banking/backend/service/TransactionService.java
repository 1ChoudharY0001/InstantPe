
package com.banking.backend.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.banking.backend.dto.TransactionResponse;
import com.banking.backend.dto.TransferRequest;
import com.banking.backend.entity.BankAccount;
import com.banking.backend.entity.BankTransaction;
import com.banking.backend.exception.BankAccountNotFoundException;
import com.banking.backend.exception.InsufficientBalanceException;
import com.banking.backend.exception.InvalidTransferException;
import com.banking.backend.repository.BankAccountRepository;
import com.banking.backend.repository.BankTransactionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransactionService {

    private final BankAccountRepository bankAccountRepository;
    private final BankTransactionRepository bankTransactionRepository;

    public TransactionService(
            BankAccountRepository bankAccountRepository,
            BankTransactionRepository bankTransactionRepository) {

        this.bankAccountRepository = bankAccountRepository;
        this.bankTransactionRepository = bankTransactionRepository;
    }

    @Transactional
    public TransactionResponse transferMoney(
            TransferRequest request, Long userId) {

        if (request.getSenderAccountNumber()
                .equals(request.getReceiverAccountNumber())) {
            throw new InvalidTransferException(
                    "Cannot transfer money to the same account"
            );
        }

        BankAccount senderReference =
                bankAccountRepository.findByAccountNumber(
                        request.getSenderAccountNumber())
                .orElseThrow(() -> new BankAccountNotFoundException(
                        "Sender account not found"
                ));

        BankAccount receiverReference =
                bankAccountRepository.findByAccountNumber(
                        request.getReceiverAccountNumber())
                .orElseThrow(() -> new BankAccountNotFoundException(
                        "Receiver account not found"
                ));

        if (!senderReference.getUser().getId().equals(userId)) {
            throw new InvalidTransferException(
                    "You are not authorized to use this sender account"
            );
        }

        // Lock accounts in ascending ID order to reduce deadlock risk.
        BankAccount sender;
        BankAccount receiver;

        if (senderReference.getId() < receiverReference.getId()) {
            sender = bankAccountRepository.findByIdForUpdate(
                    senderReference.getId()).orElseThrow();

            receiver = bankAccountRepository.findByIdForUpdate(
                    receiverReference.getId()).orElseThrow();
        } else {
            receiver = bankAccountRepository.findByIdForUpdate(
                    receiverReference.getId()).orElseThrow();

            sender = bankAccountRepository.findByIdForUpdate(
                    senderReference.getId()).orElseThrow();
        }
        
     // Prevent transfers involving archived accounts.
        if (!sender.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Sender account is archived"
            );
        }

        if (!receiver.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Receiver account is archived"
            );
        }

        BigDecimal amount = request.getAmount();

        if (sender.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient account balance"
            );
        }

        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));

        bankAccountRepository.save(sender);
        bankAccountRepository.save(receiver);

        BankTransaction transaction = new BankTransaction();

        transaction.setSenderAccount(sender);
        transaction.setReceiverAccount(receiver);
        transaction.setAmount(amount);
        transaction.setCreatedAt(Instant.now());

        BankTransaction savedTransaction =
                bankTransactionRepository.save(transaction);

        return new TransactionResponse(
                savedTransaction.getId(),
                sender.getAccountNumber(),
                receiver.getAccountNumber(),
                savedTransaction.getAmount(),
                savedTransaction.getCreatedAt(),
                "DEBIT"
        );
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactionHistory(Long userId) {

        return bankTransactionRepository.findAllByUserId(userId)
                .stream()
                .map(transaction -> {

                    String type =
                            transaction.getSenderAccount()
                                    .getUser().getId().equals(userId)
                                    ? "DEBIT" : "CREDIT";

                    return new TransactionResponse(
                            transaction.getId(),
                            transaction.getSenderAccount().getAccountNumber(),
                            transaction.getReceiverAccount().getAccountNumber(),
                            transaction.getAmount(),
                            transaction.getCreatedAt(),
                            type
                    );
                })
                .toList();
    }
}
