package ma.formations.multiconnector.presentation.rest;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.service.IPdfService;
import ma.formations.multiconnector.service.IEmailService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/rest/pdf")
@AllArgsConstructor
public class PdfController {

    private final IPdfService pdfService;
    private final IEmailService emailService;

    /**
     * Génération de PDF de transaction pour test
     */
    @PostMapping("/generate-transaction")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET','CLIENT')")
    public ResponseEntity<Map<String, Object>> generateTransactionPdf(
            @RequestParam String transactionId,
            @RequestParam String fromAccount,
            @RequestParam String toAccount,
            @RequestParam Double amount,
            @RequestParam String customerName,
            @RequestParam(defaultValue = "Virement bancaire") String motif) {
        try {
            File pdfFile = pdfService.generateTransactionPdf(transactionId, fromAccount, toAccount,
                                                            amount, customerName, motif);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "✅ PDF généré avec succès",
                "filename", pdfFile.getName(),
                "path", pdfFile.getAbsolutePath(),
                "downloadUrl", "/api/rest/pdf/download/" + pdfFile.getName(),
                "timestamp", LocalDateTime.now()
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur lors de la génération du PDF : " + e.getMessage(),
                "timestamp", LocalDateTime.now()
            ));
        }
    }

    /**
     * Téléchargement de PDF
     */
    @GetMapping("/download/{filename}")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET','CLIENT')")
    public ResponseEntity<Resource> downloadPdf(@PathVariable String filename) {
        try {
            String filePath = pdfService.getPdfFilePath(filename);
            File file = new File(filePath);

            if (!file.exists()) {
                return ResponseEntity.notFound().build();
            }

            Resource resource = new FileSystemResource(file);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                    .contentType(MediaType.APPLICATION_PDF)
                    .contentLength(file.length())
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Génération et envoi de PDF par email
     */
    @PostMapping("/generate-and-email")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET','CLIENT')")
    public ResponseEntity<Map<String, Object>> generateAndEmailPdf(
            @RequestParam String email,
            @RequestParam String transactionId,
            @RequestParam String fromAccount,
            @RequestParam String toAccount,
            @RequestParam Double amount,
            @RequestParam String customerName,
            @RequestParam(defaultValue = "Virement bancaire") String motif) {
        try {
            // Générer le PDF
            File pdfFile = pdfService.generateTransactionPdf(transactionId, fromAccount, toAccount,
                                                            amount, customerName, motif);

            // Préparer les détails de transaction pour l'email
            String transactionDetails = String.format("""
                📋 ID Transaction : %s
                👤 Client : %s
                📅 Date : %s
                🏧 Compte Source : %s
                🎯 Compte Destinataire : %s
                📝 Motif : %s
                💰 Montant : %.2f €
                """,
                transactionId, customerName, LocalDateTime.now(),
                fromAccount, toAccount, motif, amount);

            // Envoyer l'email avec le PDF
            emailService.sendTransactionConfirmationWithPdf(email, transactionDetails, pdfFile);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "✅ PDF généré et envoyé par email avec succès",
                "filename", pdfFile.getName(),
                "email", email,
                "downloadUrl", "/api/rest/pdf/download/" + pdfFile.getName(),
                "timestamp", LocalDateTime.now()
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur : " + e.getMessage(),
                "timestamp", LocalDateTime.now()
            ));
        }
    }

    /**
     * Suppression de PDF
     */
    @DeleteMapping("/delete/{filename}")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> deletePdf(@PathVariable String filename) {
        try {
            boolean deleted = pdfService.deletePdfFile(filename);

            return ResponseEntity.ok(Map.of(
                "success", deleted,
                "message", deleted ? "✅ PDF supprimé avec succès" : "❌ Fichier non trouvé",
                "filename", filename,
                "timestamp", LocalDateTime.now()
            ));

        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur lors de la suppression : " + e.getMessage(),
                "timestamp", LocalDateTime.now()
            ));
        }
    }

    /**
     * Liste des PDF disponibles (pour admin)
     */
    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT_GUICHET')")
    public ResponseEntity<Map<String, Object>> listPdfs() {
        try {
            // Cette méthode pourrait être étendue pour lister tous les PDFs
            return ResponseEntity.ok(Map.of(
                "message", "Endpoint pour lister les PDFs disponibles",
                "note", "Fonctionnalité à implémenter selon les besoins",
                "timestamp", LocalDateTime.now()
            ));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "success", false,
                "message", "❌ Erreur : " + e.getMessage(),
                "timestamp", LocalDateTime.now()
            ));
        }
    }

    /**
     * Informations sur l'API PDF
     */
    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> getPdfApiInfo() {
        return ResponseEntity.ok(Map.of(
            "message", "API de génération et gestion de PDF - eBank",
            "endpoints", Map.of(
                "generate", "POST /api/rest/pdf/generate-transaction",
                "download", "GET /api/rest/pdf/download/{filename}",
                "generateAndEmail", "POST /api/rest/pdf/generate-and-email",
                "delete", "DELETE /api/rest/pdf/delete/{filename}",
                "list", "GET /api/rest/pdf/list"
            ),
            "outputDirectory", "C:/Users/Aya/Documents/Architecture des composants/Bank projects/output",
            "supportedFormats", "PDF",
            "timestamp", LocalDateTime.now()
        ));
    }
}
