
package com.banking.backend.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.banking.backend.dto.WalletRequest;
import com.banking.backend.dto.WalletResponse;
import com.banking.backend.dto.WalletTransactionResponse;
import com.banking.backend.entity.BankAccount;
import com.banking.backend.entity.User;
import com.banking.backend.entity.Wallet;
import com.banking.backend.entity.WalletTransaction;
import com.banking.backend.exception.BankAccountNotFoundException;
import com.banking.backend.exception.InsufficientBalanceException;
import com.banking.backend.exception.UserNotFoundException;
import com.banking.backend.repository.BankAccountRepository;
import com.banking.backend.repository.UserRepository;
import com.banking.backend.repository.WalletRepository;
import com.banking.backend.repository.WalletTransactionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WalletService {

    private final WalletRepository walletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final BankAccountRepository bankAccountRepository;
    private final UserRepository userRepository;

    public WalletService(
            WalletRepository walletRepository,
            WalletTransactionRepository walletTransactionRepository,
            BankAccountRepository bankAccountRepository,
            UserRepository userRepository) {

        this.walletRepository = walletRepository;
        this.walletTransactionRepository = walletTransactionRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.userRepository = userRepository;
    }

    private Wallet getOrCreateWallet(Long userId) {

        return walletRepository.findByUserId(userId)
                .orElseGet(() -> {

                    User user = userRepository.findById(userId)
                            .orElseThrow(() ->
                                    new UserNotFoundException("User not found"));

                    Wallet wallet = new Wallet();
                    wallet.setUser(user);
                    wallet.setBalance(BigDecimal.ZERO);

                    return walletRepository.save(wallet);
                });
    }

    @Transactional
    public WalletResponse getWallet(Long userId) {

        Wallet wallet = getOrCreateWallet(userId);

        return new WalletResponse(
                wallet.getId(),
                wallet.getBalance()
        );
    }

    @Transactional
    public WalletTransactionResponse addMoney(
            WalletRequest request, Long userId) {

        Wallet wallet = getOrCreateWallet(userId);

        wallet = walletRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() ->
                        new IllegalStateException("Wallet not found"));

        BankAccount account = bankAccountRepository
                .findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() ->
                        new BankAccountNotFoundException("Bank account not found"));

        account = bankAccountRepository.findByIdForUpdate(account.getId())
                .orElseThrow(() ->
                        new BankAccountNotFoundException("Bank account not found"));

        if (!account.getUser().getId().equals(userId)) {
            throw new BankAccountNotFoundException("Bank account not found");
        }
        if (!account.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot use an archived bank account"
            );
        }

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0
                || amount.scale() > 2) {
            throw new IllegalArgumentException("Invalid amount");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient bank balance");
        }

        account.setBalance(account.getBalance().subtract(amount));
        wallet.setBalance(wallet.getBalance().add(amount));

        bankAccountRepository.save(account);
        walletRepository.save(wallet);

        return saveWalletTransaction(wallet, account, amount, "ADD_MONEY");
    }

    @Transactional
    public WalletTransactionResponse withdrawMoney(
            WalletRequest request, Long userId) {

        Wallet wallet = getOrCreateWallet(userId);

        wallet = walletRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() ->
                        new IllegalStateException("Wallet not found"));

        BankAccount account = bankAccountRepository
                .findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() ->
                        new BankAccountNotFoundException("Bank account not found"));

        account = bankAccountRepository.findByIdForUpdate(account.getId())
                .orElseThrow(() ->
                        new BankAccountNotFoundException("Bank account not found"));

        if (!account.getUser().getId().equals(userId)) {
            throw new BankAccountNotFoundException("Bank account not found");
        }
        if (!account.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot use an archived bank account"
            );
        }

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0
                || amount.scale() > 2) {
            throw new IllegalArgumentException("Invalid amount");
        }

        if (wallet.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient wallet balance");
        }

        wallet.setBalance(wallet.getBalance().subtract(amount));
        account.setBalance(account.getBalance().add(amount));

        walletRepository.save(wallet);
        bankAccountRepository.save(account);

        return saveWalletTransaction(wallet, account, amount, "WITHDRAW");
    }

    private WalletTransactionResponse saveWalletTransaction(
            Wallet wallet,
            BankAccount account,
            BigDecimal amount,
            String type) {

        WalletTransaction transaction = new WalletTransaction();

        transaction.setWallet(wallet);
        transaction.setBankAccount(account);
        transaction.setAmount(amount);
        transaction.setTransactionType(type);
        transaction.setCreatedAt(Instant.now());

        WalletTransaction saved =
                walletTransactionRepository.save(transaction);

        return new WalletTransactionResponse(
                saved.getId(),
                account.getAccountNumber(),
                saved.getAmount(),
                saved.getTransactionType(),
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<WalletTransactionResponse> getWalletTransactions(Long userId) {

        return walletTransactionRepository
                .findByWalletUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(transaction -> new WalletTransactionResponse(
                        transaction.getId(),
                        transaction.getBankAccount().getAccountNumber(),
                        transaction.getAmount(),
                        transaction.getTransactionType(),
                        transaction.getCreatedAt()
                ))
                .toList();
    }
}
