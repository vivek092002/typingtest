package com.typing.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Configuration
public class SupabaseJwtConfiguration {

    @Bean
    public JwtDecoder jwtDecoder(
            @Value("${app.supabase.url}") String supabaseUrl,
            @Value("${app.supabase.jwt-secret}") String jwtSecret,
            @Value("${app.supabase.jwks-url}") String configuredJwksUrl,
            @Value("${app.supabase.jwt-algorithm}") String configuredAlgorithm) {
        String baseUrl = supabaseUrl.replaceAll("/+$", "");
        if (baseUrl.isBlank()) {
            throw new IllegalStateException("SUPABASE_URL must be configured");
        }

        String issuer = baseUrl + "/auth/v1";
        String algorithm = configuredAlgorithm.trim().toUpperCase(Locale.ROOT);
        NimbusJwtDecoder decoder;

        if ("HS256".equals(algorithm)) {
            if (jwtSecret == null || jwtSecret.isBlank()) {
                throw new IllegalStateException("SUPABASE_JWT_SECRET is required for HS256");
            }
            byte[] secretBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
            if (secretBytes.length < 32) {
                throw new IllegalStateException("SUPABASE_JWT_SECRET must contain at least 32 bytes for HS256");
            }
            SecretKey secretKey = new SecretKeySpec(secretBytes, "HmacSHA256");
            decoder = NimbusJwtDecoder.withSecretKey(secretKey)
                    .macAlgorithm(org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256)
                    .build();
        } else {
            if (!"ES256".equals(algorithm) && !"RS256".equals(algorithm)) {
                throw new IllegalStateException("SUPABASE_JWT_ALGORITHM must be HS256, ES256, or RS256");
            }
            String jwksUrl = configuredJwksUrl == null || configuredJwksUrl.isBlank()
                    ? issuer + "/.well-known/jwks.json"
                    : configuredJwksUrl.trim();
            SignatureAlgorithm signatureAlgorithm;
            try {
                signatureAlgorithm = SignatureAlgorithm.valueOf(algorithm);
            } catch (IllegalArgumentException ex) {
                throw new IllegalStateException("Unsupported SUPABASE_JWT_ALGORITHM: " + algorithm, ex);
            }
            decoder = NimbusJwtDecoder.withJwkSetUri(jwksUrl)
                    .jwsAlgorithm(signatureAlgorithm)
                    .build();
        }

        OAuth2TokenValidator<Jwt> issuerAndTimeValidator = JwtValidators.createDefaultWithIssuer(issuer);
        decoder.setJwtValidator(jwt -> {
            OAuth2TokenValidatorResult standardValidation = issuerAndTimeValidator.validate(jwt);
            if (standardValidation.hasErrors()) {
                return standardValidation;
            }
            if (jwt.getAudience().contains("authenticated")) {
                return OAuth2TokenValidatorResult.success();
            }
            return OAuth2TokenValidatorResult.failure(
                    new OAuth2Error("invalid_token", "Required audience is missing", null));
        });
        return decoder;
    }
}
