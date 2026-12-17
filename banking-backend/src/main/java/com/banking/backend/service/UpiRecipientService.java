
package com.banking.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.banking.backend.dto.UpiRecipientRequest;
import com.banking.backend.entity.UpiRecipient;
import com.banking.backend.repository.UpiRecipientRepository;
import com.banking.backend.repository.UserRepository;

@Service
public class UpiRecipientService {

    private final UpiRecipientRepository recipientRepository;
    private final UserRepository userRepository;

    public UpiRecipientService(
            UpiRecipientRepository recipientRepository,
            UserRepository userRepository) {

        this.recipientRepository = recipientRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<UpiRecipient> getRecipients(Long userId) {

        return recipientRepository.findByUserIdOrderByIdDesc(userId);
    }

    @Transactional
    public UpiRecipient addRecipient(
            UpiRecipientRequest request,
            Long userId) {

        var user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        String upiId = request.getUpiId() == null
                ? "" : request.getUpiId().trim();

        String mobileNumber = request.getMobileNumber() == null
                ? "" : request.getMobileNumber().trim();

        upiId = upiId.isBlank() ? null : upiId.toLowerCase();
        mobileNumber = mobileNumber.isBlank() ? null : mobileNumber;

        if (upiId != null &&
                recipientRepository.existsByUserIdAndUpiIdIgnoreCase(
                        userId, upiId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This UPI ID is already saved");
        }

        if (mobileNumber != null &&
                recipientRepository.existsByUserIdAndMobileNumber(
                        userId, mobileNumber)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This mobile number is already saved");
        }

        UpiRecipient recipient = new UpiRecipient();

        recipient.setName(request.getName().trim());
        recipient.setUpiId(upiId);
        recipient.setMobileNumber(mobileNumber);
        recipient.setUser(user);

        return recipientRepository.save(recipient);
    }

    @Transactional
    public void deleteRecipient(Long id, Long userId) {

        UpiRecipient recipient =
                recipientRepository.findByIdAndUserId(id, userId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Recipient not found"));

        recipientRepository.delete(recipient);
    }
}
