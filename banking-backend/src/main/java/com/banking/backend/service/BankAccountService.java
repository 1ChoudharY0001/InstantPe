package com.banking.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.banking.backend.entity.BankAccount;
import com.banking.backend.repository.BankAccountRepository;
import com.banking.backend.repository.BankTransactionRepository;
import com.banking.backend.repository.WalletTransactionRepository;
import com.banking.backend.repository.UserRepository;
import com.banking.backend.exception.BankAccountAlreadyExistsException;
import com.banking.backend.exception.UserNotFoundException;

@Service
public class BankAccountService {

    private final BankAccountRepository bankAccountRepository;
    private final UserRepository userRepository;
    private final BankTransactionRepository bankTransactionRepository;
    private final WalletTransactionRepository walletTransactionRepository;

    public BankAccountService(
            BankAccountRepository bankAccountRepository,
            UserRepository userRepository,
            BankTransactionRepository bankTransactionRepository,
            WalletTransactionRepository walletTransactionRepository) {

        this.bankAccountRepository = bankAccountRepository;
        this.userRepository = userRepository;
        this.bankTransactionRepository = bankTransactionRepository;
        this.walletTransactionRepository = walletTransactionRepository;
    }


@Transactional
public BankAccount createAccount(BankAccount bankAccount, Long userId) {

    var user = userRepository.findById(userId)
            .orElseThrow(() ->
                new UserNotFoundException("User not found")
            );

    // Lock the user's existing accounts.
    List<BankAccount> existingAccounts =
            bankAccountRepository.findByUserIdForUpdate(userId);

    // Check whether this account number already exists.
    Optional<BankAccount> existingAccount =
            bankAccountRepository.findByAccountNumber(
                    bankAccount.getAccountNumber()
            );

    if (existingAccount.isPresent()) {

        BankAccount account = existingAccount.get();

        // Do not allow adding an already active account.
        if (account.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Account number already exists"
            );
        }

        // Only the original owner can reactivate the account.
        if (!account.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This account number is already registered"
            );
        }

        // Check whether another active account exists.
        boolean hasActiveAccounts = existingAccounts.stream()
                .anyMatch(item ->
                        item.isActive()
                        && !item.getId().equals(account.getId())
                );

        // Reactivate the original database record.
        account.setActive(true);
        account.setDefault(!hasActiveAccounts);

        return bankAccountRepository.save(account);
    }

    // Create a completely new account if it does not exist.
    bankAccount.setUser(user);
    bankAccount.setBalance(BigDecimal.ZERO);

    boolean hasActiveAccounts = existingAccounts.stream()
            .anyMatch(BankAccount::isActive);

    bankAccount.setDefault(!hasActiveAccounts);

    return bankAccountRepository.save(bankAccount);
}

    public List<BankAccount> getAccountsByUserId(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new UserNotFoundException("User not found");
        }

        return bankAccountRepository.findByUserIdAndIsActiveTrue(userId);
    }

    @Transactional
    public BankAccount setDefaultAccount(Long accountId, Long userId) {

        List<BankAccount> accounts =
                bankAccountRepository.findByUserIdForUpdate(userId);

        BankAccount selectedAccount = accounts.stream()
                .filter(BankAccount::isActive)
                .filter(account -> account.getId().equals(accountId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Active bank account not found"
                ));

        for (BankAccount account : accounts) {
            account.setDefault(
                    account.isActive() && account.getId().equals(accountId)
            );
        }

        bankAccountRepository.saveAll(accounts);

        return selectedAccount;
    }

    @Transactional
    public void deleteAccount(Long accountId, Long userId) {

        List<BankAccount> accounts =
                bankAccountRepository.findByUserIdForUpdate(userId);

        BankAccount account = accounts.stream()
                .filter(BankAccount::isActive)
                .filter(item -> item.getId().equals(accountId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Active bank account not found"
                ));

        if (account.getBalance().compareTo(BigDecimal.ZERO) != 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot remove an account with a non-zero balance"
            );
        }

        boolean wasDefault = account.isDefault();

        // Archive instead of permanently deleting.
        account.setActive(false);
        account.setDefault(false);

        bankAccountRepository.save(account);

        // Assign another active account as default when necessary.
        if (wasDefault) {

            BankAccount newDefault = accounts.stream()
                    .filter(BankAccount::isActive)
                    .filter(item -> !item.getId().equals(accountId))
                    .findFirst()
                    .orElse(null);

            if (newDefault != null) {
                newDefault.setDefault(true);
                bankAccountRepository.save(newDefault);
            }
        }
    }
}