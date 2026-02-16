package ma.formations.multiconnector.presentation.rest;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.service.IEmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/rest/email")
@AllArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
public class EmailTestController {

    private final IEmailService emailService;

    /**
     * Test de la configuration email - Accessible aux admins seulement
     */
    @PostMapping("/test")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> testEmailConfiguration(@RequestParam String testEmail) {
        try {
            boolean success = emailService.testEmailConfiguration(testEmail);

            return ResponseEntity.ok(Map.of(
                "success", success,
                "message", success ?
                    "✅ Email de test envoyé avec succès à " + testEmail :
                    "❌ Échec de l'envoi de l'email de test",
                "timestamp", LocalDateTime.now(),
                "email", testEmail
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur lors du test email : " + e.getMessage(),
                "timestamp", LocalDateTime.now(),
                "email", testEmail
            ));
        }
    }

    /**
     * Envoi d'email de bienvenue de test
     */
    @PostMapping("/test-welcome")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> testWelcomeEmail(
            @RequestParam String email,
            @RequestParam String username,
            @RequestParam String password) {
        try {
            emailService.sendWelcomeEmail(email, username, password);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "✅ Email de bienvenue envoyé avec succès",
                "timestamp", LocalDateTime.now(),
                "email", email,
                "username", username
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur lors de l'envoi : " + e.getMessage(),
                "timestamp", LocalDateTime.now(),
                "email", email
            ));
        }
    }

    /**
     * Test notification changement de mot de passe
     */
    @PostMapping("/test-password-change")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> testPasswordChangeNotification(
            @RequestParam String email,
            @RequestParam String username) {
        try {
            emailService.sendPasswordChangeNotification(email, username);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "✅ Notification de changement de mot de passe envoyée",
                "timestamp", LocalDateTime.now(),
                "email", email
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur lors de l'envoi : " + e.getMessage(),
                "timestamp", LocalDateTime.now(),
                "email", email
            ));
        }
    }

    /**
     * Test confirmation de transaction
     */
    @PostMapping("/test-transaction")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> testTransactionConfirmation(
            @RequestParam String email,
            @RequestParam String transactionDetails) {
        try {
            emailService.sendTransactionConfirmation(email, transactionDetails);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "✅ Confirmation de transaction envoyée",
                "timestamp", LocalDateTime.now(),
                "email", email
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur lors de l'envoi : " + e.getMessage(),
                "timestamp", LocalDateTime.now(),
                "email", email
            ));
        }
    }

    /**
     * Informations sur la configuration email
     */
    @GetMapping("/info")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> getEmailInfo() {
        return ResponseEntity.ok(Map.of(
            "message", "Configuration email SMTP pour eBank",
            "endpoints", Map.of(
                "test", "POST /api/rest/email/test?testEmail={email}",
                "welcome", "POST /api/rest/email/test-welcome?email={email}&username={user}&password={pass}",
                "passwordChange", "POST /api/rest/email/test-password-change?email={email}&username={user}",
                "transaction", "POST /api/rest/email/test-transaction?email={email}&transactionDetails={details}"
            ),
            "note", "⚠️ Configurez les propriétés SMTP dans application.properties avant utilisation",
            "timestamp", LocalDateTime.now()
        ));
    }
}
