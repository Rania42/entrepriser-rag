package ma.formations.multiconnector.service;

import com.itextpdf.html2pdf.HtmlConverter;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import lombok.extern.slf4j.Slf4j;
import ma.formations.multiconnector.dtos.transaction.TransactionDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@Slf4j
public class PdfServiceImpl implements IPdfService {

    @Value("${app.pdf.output.directory}")
    private String outputDirectory;

    @Value("${app.pdf.transaction.filename.pattern}")
    private String filenamePattern;

    @Override
    public File generateTransactionReceipt(TransactionDto transaction, String customerName) {
        return generateTransactionPdf(
            transaction.getId().toString(),
            transaction.getBankAccount().getRib(),
            "DEST_" + transaction.getId(), // Placeholder pour RIB destinataire
            transaction.getAmount(),
            customerName,
            "Virement bancaire"
        );
    }

    @Override
    public File generateTransactionPdf(String transactionId, String fromAccount, String toAccount,
                                     Double amount, String customerName, String motif) {
        try {
            // Créer le répertoire de sortie s'il n'existe pas
            createOutputDirectoryIfNotExists();

            // Générer le nom de fichier unique
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
            String filename = String.format(filenamePattern, transactionId, timestamp);
            String filepath = outputDirectory + File.separator + filename;

            // Générer le contenu HTML
            String htmlContent = generateTransactionHtml(transactionId, fromAccount, toAccount,
                                                       amount, customerName, motif, timestamp);

            // Convertir HTML en PDF
            try (FileOutputStream fos = new FileOutputStream(filepath)) {
                HtmlConverter.convertToPdf(htmlContent, fos);
            }

            log.info("✅ PDF de transaction généré avec succès : {}", filepath);
            return new File(filepath);

        } catch (IOException e) {
            log.error("❌ Erreur lors de la génération du PDF : {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la génération du PDF de transaction", e);
        }
    }

    @Override
    public boolean deletePdfFile(String filename) {
        try {
            String filepath = outputDirectory + File.separator + filename;
            return Files.deleteIfExists(Paths.get(filepath));
        } catch (IOException e) {
            log.error("❌ Erreur lors de la suppression du fichier PDF : {}", e.getMessage());
            return false;
        }
    }

    @Override
    public String getPdfFilePath(String filename) {
        return outputDirectory + File.separator + filename;
    }

    /**
     * Crée le répertoire de sortie s'il n'existe pas
     */
    private void createOutputDirectoryIfNotExists() {
        try {
            Files.createDirectories(Paths.get(outputDirectory));
        } catch (IOException e) {
            log.error("❌ Erreur lors de la création du répertoire de sortie : {}", e.getMessage());
            throw new RuntimeException("Impossible de créer le répertoire de sortie", e);
        }
    }

    /**
     * Génère le contenu HTML pour le reçu de transaction
     */
    private String generateTransactionHtml(String transactionId, String fromAccount, String toAccount,
                                         Double amount, String customerName, String motif, String timestamp) {
        return String.format("""
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Reçu de Transaction - Finora Bank</title>
                <style>
                    body { 
                        font-family: 'Arial', sans-serif; 
                        margin: 0; 
                        padding: 20px; 
                        background-color: #f5f5f5;
                        color: #333;
                    }
                    .receipt-container {
                        max-width: 600px;
                        margin: 0 auto;
                        background: white;
                        border-radius: 10px;
                        overflow: hidden;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                    }
                    .header {
                        background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%);
                        color: white;
                        padding: 30px;
                        text-align: center;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: bold;
                    }
                    .header p {
                        margin: 10px 0 0;
                        font-size: 16px;
                        opacity: 0.9;
                    }
                    .content {
                        padding: 40px;
                    }
                    .transaction-info {
                        background: #f8f9ff;
                        border-radius: 8px;
                        padding: 20px;
                        margin: 20px 0;
                        border-left: 4px solid #667eea;
                    }
                    .info-row {
                        display: flex;
                        justify-content: space-between;
                        margin: 15px 0;
                        padding: 10px 0;
                        border-bottom: 1px solid #eee;
                    }
                    .info-row:last-child {
                        border-bottom: none;
                        font-weight: bold;
                        font-size: 18px;
                        color: #667eea;
                    }
                    .label {
                        font-weight: bold;
                        color: #555;
                    }
                    .value {
                        color: #333;
                    }
                    .amount {
                        font-size: 24px;
                        font-weight: bold;
                        color: #27ae60;
                    }
                    .status {
                        background: #d4edda;
                        color: #155724;
                        padding: 10px 20px;
                        border-radius: 6px;
                        text-align: center;
                        margin: 20px 0;
                        border: 1px solid #c3e6cb;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        font-size: 12px;
                        color: #666;
                        border-top: 1px solid #eee;
                    }
                    .qr-section {
                        text-align: center;
                        margin: 20px 0;
                        padding: 20px;
                        background: #f9f9f9;
                        border-radius: 8px;
                    }
                </style>
            </head>
            <body>
                <div class="receipt-container">
                    <div class="header">
                        <h1>🏦 Finora Bank</h1>
                        <p>Reçu de Transaction Bancaire</p>
                    </div>
                    
                    <div class="content">
                        <div class="status">
                            ✅ Transaction effectuée avec succès
                        </div>
                        
                        <div class="transaction-info">
                            <div class="info-row">
                                <span class="label">📋 ID Transaction :</span>
                                <span class="value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👤 Client :</span>
                                <span class="value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="label">📅 Date et Heure :</span>
                                <span class="value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="label">🏧 Compte Source :</span>
                                <span class="value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="label">🎯 Compte Destinataire :</span>
                                <span class="value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="label">📝 Motif :</span>
                                <span class="value">%s</span>
                            </div>
                            <div class="info-row">
                                <span class="label">💰 Montant :</span>
                                <span class="amount">%.2f €</span>
                            </div>
                        </div>
                        
                        <div class="qr-section">
                            <p><strong>📄 Reçu Officiel</strong></p>
                            <p>Ce document constitue un justificatif officiel de votre transaction.</p>
                            <p>Conservez-le pour vos archives.</p>
                        </div>
                        
                        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; border: 1px solid #ffeaa7; margin: 20px 0;">
                            <p style="margin: 0; color: #856404;"><strong>ℹ️ Informations importantes :</strong></p>
                            <ul style="margin: 10px 0; color: #856404; padding-left: 20px;">
                                <li>Cette transaction a été traitée de manière sécurisée</li>
                                <li>En cas de question, contactez notre support</li>
                                <li>Référence à conserver : %s</li>
                            </ul>
                        </div>
                    </div>
                    
                    <div class="footer">
                        <p><strong>Finora Bank - Banque en ligne sécurisée</strong></p>
                        <p>📧 support@finorabank.com | 📞 +212 5 22 00 00 00</p>
                        <p>© 2025 Finora Bank. Tous droits réservés.</p>
                        <p style="margin-top: 10px; font-size: 10px;">
                            Document généré automatiquement le %s
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """,
            transactionId,                    // ID Transaction
            customerName,                     // Client
            LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm:ss")), // Date
            fromAccount,                      // Compte Source
            toAccount,                        // Compte Destinataire
            motif,                           // Motif
            amount,                          // Montant
            transactionId,                   // Référence
            timestamp                        // Timestamp génération
        );
    }
}
