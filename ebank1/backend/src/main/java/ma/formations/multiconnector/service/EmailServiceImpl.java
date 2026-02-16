package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@Slf4j
public class EmailServiceImpl implements IEmailService {

    private final JavaMailSender mailSender;

    @Value("${app.email.from:noreply@ebank.com}")
    private String fromEmail;

    @Value("${app.email.support:support@ebank.com}")
    private String supportEmail;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendWelcomeEmail(String email, String username, String password) {
        try {
            // RG_7: Envoi d'email SMTP avec JavaMailSender
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom(fromEmail, "eBank - Banque en ligne");
            helper.setTo(email);
            helper.setSubject("🏦 Bienvenue dans votre banque en ligne eBank");

            String htmlContent = buildWelcomeEmailContent(username, password);
            helper.setText(htmlContent, true);

            // Envoi de l'email
            mailSender.send(mimeMessage);

            log.info("✅ Email de bienvenue envoyé avec succès à : {}", email);

            // Log pour les tests (peut être supprimé en production)
            logEmailContent(email, username, password);

        } catch (MailException e) {
            log.error("❌ Erreur lors de l'envoi de l'email SMTP à {} : {}", email, e.getMessage());
            // Fallback: log des informations pour debug
            logEmailContent(email, username, password);
            throw new RuntimeException("Erreur lors de l'envoi de l'email de bienvenue", e);

        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            log.error("❌ Erreur de configuration du message email : {}", e.getMessage());
            logEmailContent(email, username, password);
            throw new RuntimeException("Erreur de configuration de l'email", e);
        }
    }

    /**
     * Construction du contenu HTML de l'email de bienvenue
     */
    private String buildWelcomeEmailContent(String username, String password) {
        // Utilisation de String.format pour éviter les problèmes avec les % dans le CSS
        String template = """
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Bienvenue chez eBank</title>
            </head>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, rgb(102, 126, 234) 0%%, rgb(118, 75, 162) 100%%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
                    <h1 style="margin: 0; font-size: 28px;">Bienvenue chez eBank</h1>
                    <p style="margin: 10px 0 0; font-size: 16px;">Votre banque en ligne securisee</p>
                </div>
                
                <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #ddd;">
                    <h2 style="color: #667eea; margin-top: 0;">Felicitations ! Votre compte a ete cree</h2>
                    
                    <p>Cher client,</p>
                    
                    <p>Nous sommes ravis de vous accueillir dans la famille eBank. Votre compte bancaire a ete cree avec succes par notre equipe.</p>
                    
                    <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #667eea;">
                        <h3 style="margin-top: 0; color: #667eea;">Vos identifiants de connexion</h3>
                        <p style="margin: 10px 0;"><strong>Login / Email :</strong> <code style="background: #f0f0f0; padding: 2px 6px; border-radius: 4px;">%s</code></p>
                        <p style="margin: 10px 0;"><strong>Mot de passe temporaire :</strong> <code style="background: #f0f0f0; padding: 2px 6px; border-radius: 4px;">%s</code></p>
                    </div>
                    
                    <div style="background: #fff3cd; padding: 15px; margin: 20px 0; border-radius: 8px; border: 1px solid #ffeaa7;">
                        <p style="margin: 0; color: #856404;"><strong>Important :</strong></p>
                        <ul style="margin: 10px 0; color: #856404;">
                            <li>Connectez-vous des que possible avec ces identifiants</li>
                            <li>Changez votre mot de passe temporaire lors de votre premiere connexion</li>
                            <li>Ne partagez jamais vos identifiants avec qui que ce soit</li>
                        </ul>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000/login" 
                           style="background: #667eea; color: white; text-decoration: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; display: inline-block;">
                            Se connecter maintenant
                        </a>
                    </div>
                    
                    <hr style="border: none; height: 1px; background: #ddd; margin: 30px 0;">
                    
                    <p><strong>Besoin d'aide ?</strong></p>
                    <p>Notre equipe support est la pour vous accompagner :</p>
                    <p>Email : <a href="mailto:%s">%s</a></p>
                    
                    <p style="margin-top: 30px;">Cordialement,<br><strong>L'equipe eBank</strong></p>
                </div>
                
                <div style="text-align: center; padding: 20px; font-size: 12px; color: #666;">
                    <p>2025 eBank. Tous droits reserves.</p>
                    <p>Cet email a ete envoye automatiquement. Merci de ne pas y repondre.</p>
                </div>
            </body>
            </html>
            """;

        return String.format(template, username, password, supportEmail, supportEmail);
    }

    @Override
    public void sendPasswordChangeNotification(String email, String username) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("🔒 Changement de mot de passe - eBank");
            message.setText(String.format("""
                Bonjour %s,
                
                Votre mot de passe a été modifié avec succès.
                
                Si vous n'êtes pas à l'origine de cette modification, 
                contactez immédiatement notre support : %s
                
                Cordialement,
                L'équipe eBank
                """, username, supportEmail));

            mailSender.send(message);
            log.info("✅ Email de notification de changement de mot de passe envoyé à : {}", email);

        } catch (MailException e) {
            log.error("❌ Erreur lors de l'envoi de l'email de notification : {}", e.getMessage());
        }
    }

    @Override
    public void sendTransactionConfirmation(String email, String transactionDetails) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("💳 Confirmation de transaction - eBank");
            message.setText(String.format("""
                Transaction effectuée avec succès !
                
                Détails :
                %s
                
                Merci de votre confiance.
                
                L'équipe eBank
                """, transactionDetails));

            mailSender.send(message);
            log.info("✅ Email de confirmation de transaction envoyé à : {}", email);

        } catch (MailException e) {
            log.error("❌ Erreur lors de l'envoi de l'email de confirmation : {}", e.getMessage());
        }
    }

    @Override
    public boolean testEmailConfiguration(String testEmail) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(testEmail);
            message.setSubject("✅ Test de configuration email - eBank");
            message.setText("""
                Ceci est un email de test pour vérifier la configuration SMTP.
                
                Si vous recevez cet email, la configuration est correcte !
                
                Date du test : """ + java.time.LocalDateTime.now());

            mailSender.send(message);
            log.info("✅ Test email envoyé avec succès à : {}", testEmail);
            return true;

        } catch (MailException e) {
            log.error("❌ Échec du test email : {}", e.getMessage());
            return false;
        }
    }

    @Override
    public void sendTransactionConfirmationWithPdf(String email, String transactionDetails, java.io.File pdfFile) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom(fromEmail, "eBank - Banque en ligne");
            helper.setTo(email);
            helper.setSubject("💳 Reçu de Transaction - eBank");

            // Contenu HTML de l'email
            String htmlContent = buildTransactionEmailWithPdf(transactionDetails);
            helper.setText(htmlContent, true);

            // Ajouter le PDF en pièce jointe
            if (pdfFile != null && pdfFile.exists()) {
                helper.addAttachment("recu_transaction_ebank.pdf", pdfFile);
                log.info("📎 PDF joint à l'email : {}", pdfFile.getName());
            }

            // Envoi de l'email
            mailSender.send(mimeMessage);
            log.info("✅ Email de confirmation avec PDF envoyé à : {}", email);

        } catch (MailException | MessagingException | java.io.UnsupportedEncodingException e) {
            log.error("❌ Erreur lors de l'envoi de l'email avec PDF : {}", e.getMessage());
            throw new RuntimeException("Erreur lors de l'envoi de l'email avec PDF", e);
        }
    }

    /**
     * Construction du contenu HTML pour l'email de transaction avec PDF
     */
    private String buildTransactionEmailWithPdf(String transactionDetails) {
        return String.format("""
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Confirmation de Transaction - eBank</title>
            </head>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
                    <h1 style="margin: 0; font-size: 28px;">💳 Transaction Confirmée</h1>
                    <p style="margin: 10px 0 0; font-size: 16px;">eBank - Banque en ligne sécurisée</p>
                </div>
                
                <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #ddd;">
                    <div style="background: #d4edda; color: #155724; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 20px; border: 1px solid #c3e6cb;">
                        <h3 style="margin: 0;">✅ Transaction effectuée avec succès !</h3>
                    </div>
                    
                    <h2 style="color: #667eea; margin-top: 0;">Détails de votre transaction</h2>
                    
                    <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #667eea;">
                        <pre style="white-space: pre-wrap; font-family: Arial, sans-serif; margin: 0;">%s</pre>
                    </div>
                    
                    <div style="background: #e3f2fd; padding: 15px; margin: 20px 0; border-radius: 8px; border: 1px solid #90caf9;">
                        <p style="margin: 0; color: #0d47a1;"><strong>📎 Reçu Joint</strong></p>
                        <p style="margin: 10px 0 0; color: #0d47a1;">
                            Vous trouverez en pièce jointe votre reçu officiel au format PDF.<br>
                            Ce document constitue un justificatif de votre transaction.
                        </p>
                    </div>
                    
                    <div style="background: #fff3cd; padding: 15px; margin: 20px 0; border-radius: 8px; border: 1px solid #ffeaa7;">
                        <p style="margin: 0; color: #856404;"><strong>ℹ️ Information importante :</strong></p>
                        <p style="margin: 10px 0 0; color: #856404;">
                            Conservez ce reçu pour vos archives personnelles et comptables.
                        </p>
                    </div>
                    
                    <hr style="border: none; height: 1px; background: #ddd; margin: 30px 0;">
                    
                    <p><strong>Besoin d'aide ?</strong></p>
                    <p>Notre équipe support est à votre disposition :</p>
                    <p>📧 Email : <a href="mailto:%s">%s</a></p>
                    
                    <p style="margin-top: 30px;">Merci de votre confiance,<br><strong>L'équipe eBank</strong></p>
                </div>
                
                <div style="text-align: center; padding: 20px; font-size: 12px; color: #666;">
                    <p>© 2025 eBank. Tous droits réservés.</p>
                    <p>Cet email et ses pièces jointes sont confidentiels.</p>
                </div>
            </body>
            </html>
            """, transactionDetails, supportEmail, supportEmail);
    }

    /**
     * Log des informations d'email pour debug et tests
     */
    private void logEmailContent(String email, String username, String password) {
        log.info("""
            
            ============ EMAIL DE BIENVENUE ============
            📧 Destinataire : {}
            📋 Sujet : Bienvenue dans votre banque en ligne eBank
            🔑 Login : {}
            🔒 Mot de passe temporaire : {}
            🌐 Lien de connexion : http://localhost:3000/login
            ==========================================
            """, email, username, password);
    }
}
