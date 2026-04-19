package com.localcommerce.backend.exception;

import java.time.Instant;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class RestExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidationErrors(MethodArgumentNotValidException ex,
            HttpServletRequest request) {
        Map<String, String> details = ex.getFieldErrors().stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        FieldError::getDefaultMessage,
                        (first, second) -> first));

        return ResponseEntity.badRequest().body(buildError(
                400,
                "Validation Failed",
                "Há campos inválidos na requisição.",
                request,
                details));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiErrorResponse> handleBadCredentials(HttpServletRequest request) {
        return ResponseEntity.status(401).body(buildError(
                401,
                "Unauthorized",
                "E-mail ou senha inválidos.",
                request,
                null));
    }

    @ExceptionHandler(AuthenticationCredentialsNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleAuthenticationMissing(AuthenticationCredentialsNotFoundException ex,
            HttpServletRequest request) {
        return ResponseEntity.status(401).body(buildError(
                401,
                "Unauthorized",
                ex.getMessage(),
                request,
                null));
    }

    @ExceptionHandler(SecurityException.class)
    public ResponseEntity<ApiErrorResponse> handleSecurityErrors(SecurityException ex, HttpServletRequest request) {
        return ResponseEntity.status(403).body(buildError(
                403,
                "Forbidden",
                ex.getMessage(),
                request,
                null));
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNotFound(ResourceNotFoundException ex, HttpServletRequest request) {
        return ResponseEntity.status(404).body(buildError(
                404,
                "Not Found",
                ex.getMessage(),
                request,
                null));
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiErrorResponse> handleBusinessErrors(BusinessException ex, HttpServletRequest request) {
        return ResponseEntity.status(422).body(buildError(
                422,
                "Unprocessable Entity",
                ex.getMessage(),
                request,
                null));
    }

        @ExceptionHandler(ConflictException.class)
        public ResponseEntity<ApiErrorResponse> handleConflictErrors(ConflictException ex, HttpServletRequest request) {
                return ResponseEntity.status(409).body(buildError(
                                409,
                                "Conflict",
                                ex.getMessage(),
                                request,
                                null));
        }

    @ExceptionHandler(ExternalServiceException.class)
    public ResponseEntity<ApiErrorResponse> handleExternalServiceErrors(ExternalServiceException ex,
            HttpServletRequest request) {
        return ResponseEntity.status(502).body(buildError(
                502,
                "Bad Gateway",
                ex.getMessage(),
                request,
                null));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiErrorResponse> handleRuntimeErrors(RuntimeException ex, HttpServletRequest request) {
        return ResponseEntity.status(500).body(buildError(
                500,
                "Internal Server Error",
                ex.getMessage(),
                request,
                null));
    }

    private ApiErrorResponse buildError(int status, String error, String message, HttpServletRequest request,
            Map<String, String> details) {
        return new ApiErrorResponse(
                Instant.now(),
                status,
                error,
                message,
                request.getRequestURI(),
                details);
    }
}