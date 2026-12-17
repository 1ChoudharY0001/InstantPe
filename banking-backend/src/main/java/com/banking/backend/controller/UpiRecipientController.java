
package com.banking.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.banking.backend.dto.UpiRecipientRequest;
import com.banking.backend.dto.UpiRecipientResponse;
import com.banking.backend.entity.UpiRecipient;
import com.banking.backend.service.UpiRecipientService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/upi-recipients")
public class UpiRecipientController {

    private final UpiRecipientService upiRecipientService;

    public UpiRecipientController(
            UpiRecipientService upiRecipientService) {
        this.upiRecipientService = upiRecipientService;
    }

    private UpiRecipientResponse toResponse(UpiRecipient recipient) {
        return new UpiRecipientResponse(
                recipient.getId(),
                recipient.getName(),
                recipient.getUpiId(),
                recipient.getMobileNumber()
        );
    }

    @GetMapping
    public ResponseEntity<List<UpiRecipientResponse>> getRecipients(
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        List<UpiRecipientResponse> recipients =
                upiRecipientService.getRecipients(userId)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(recipients);
    }

    @PostMapping
    public ResponseEntity<UpiRecipientResponse> addRecipient(
            @Valid @RequestBody UpiRecipientRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        UpiRecipient recipient =
                upiRecipientService.addRecipient(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(recipient));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecipient(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        upiRecipientService.deleteRecipient(id, userId);

        return ResponseEntity.noContent().build();
    }
}
