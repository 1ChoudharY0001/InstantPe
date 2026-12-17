
package com.banking.backend.exception;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import com.banking.backend.exception.DuplicateMobileNumberException;
import com.banking.backend.exception.InvalidCredentialsException;
import com.banking.backend.exception.BankAccountAlreadyExistsException;
import com.banking.backend.exception.InsufficientBalanceException;
import com.banking.backend.exception.BankAccountNotFoundException;
import com.banking.backend.exception.InvalidTransferException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {
	
	private static final Logger logger =
	        LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationErrors(
            MethodArgumentNotValidException exception) {

        Map<String, String> errors = new HashMap<>();

        exception.getBindingResult()
                .getFieldErrors()
                .forEach(error ->
                    errors.put(error.getField(), error.getDefaultMessage())
                );

        return ResponseEntity.badRequest().body(errors);
    }
    
    @ExceptionHandler(DuplicateMobileNumberException.class)
    public ResponseEntity<Map<String, String>> handleDuplicateMobileNumber(
            DuplicateMobileNumberException exception) {

        Map<String, String> error = new HashMap<>();

        error.put("message", exception.getMessage());

        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }
    

	@ExceptionHandler(InvalidCredentialsException.class)
	public ResponseEntity<Map<String, String>> handleInvalidCredentials(
	        InvalidCredentialsException exception) {
	
	    Map<String, String> error = new HashMap<>();
	
	    error.put("message", exception.getMessage());
	
	    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, String>> handleGeneralException(
	        Exception exception) {

	    logger.error("Unexpected backend error occurred:", exception);

	    Map<String, String> error = new HashMap<>();
	    error.put("message", "An unexpected error occurred");

	    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	            .body(error);
	}
	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<Map<String, String>> handleResponseStatusException(
	        ResponseStatusException exception) {

	    Map<String, String> error = new HashMap<>();

	    error.put("message", exception.getReason() != null
	            ? exception.getReason()
	            : "Request failed");

	    return ResponseEntity
	            .status(exception.getStatusCode())
	            .body(error);
	}
    
	@ExceptionHandler(UserNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleUserNotFound(
	        UserNotFoundException exception) {
	
	    Map<String, String> error = new HashMap<>();
	
	    error.put("message", exception.getMessage());
	
	    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
	}
	
	@ExceptionHandler(BankAccountAlreadyExistsException.class)
	public ResponseEntity<Map<String, String>> handleAccountAlreadyExists(
	        BankAccountAlreadyExistsException exception) {

	    Map<String, String> error = new HashMap<>();
	    error.put("message", exception.getMessage());

	    return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
	}
	

@ExceptionHandler(InsufficientBalanceException.class)
public ResponseEntity<Map<String, String>> handleInsufficientBalance(
        InsufficientBalanceException exception) {

    Map<String, String> error = new HashMap<>();
    error.put("message", exception.getMessage());

    return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
}

@ExceptionHandler(BankAccountNotFoundException.class)
public ResponseEntity<Map<String, String>> handleBankAccountNotFound(
        BankAccountNotFoundException exception) {

    Map<String, String> error = new HashMap<>();
    error.put("message", exception.getMessage());

    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
}

@ExceptionHandler(InvalidTransferException.class)
public ResponseEntity<Map<String, String>> handleInvalidTransfer(
        InvalidTransferException exception) {

    Map<String, String> error = new HashMap<>();
    error.put("message", exception.getMessage());

    return ResponseEntity.badRequest().body(error);
}

@ExceptionHandler(IllegalArgumentException.class)
public ResponseEntity<?> handleIllegalArgument(
        IllegalArgumentException ex) {

    return ResponseEntity.badRequest()
            .body(Map.of("message", ex.getMessage()));
}
}
