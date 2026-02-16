package ma.formations.multiconnector.service;

public interface IEmailService {

    /**
     * RG_7: L'application enverra un mail au client en lui communiquant son login et son mot de passe
     * @param email Adresse email du client
     * @param username Login du client
     * @param password Mot de passe temporaire
     */
    void sendWelcomeEmail(String email, String username, String password);

    /**
     * Envoi d'email de notification de changement de mot de passe
     * @param email Adresse email du client
     * @param username Login du client
     */
    void sendPasswordChangeNotification(String email, String username);

    /**
     * Envoi d'email de confirmation de transaction
     * @param email Adresse email du client
     * @param transactionDetails Détails de la transaction
     */
    void sendTransactionConfirmation(String email, String transactionDetails);

    /**
     * Test de la configuration email
     * @param testEmail Email de test
     * @return true si l'envoi réussit, false sinon
     */
    boolean testEmailConfiguration(String testEmail);

    /**
     * Envoi d'email de confirmation de transaction avec PDF en pièce jointe
     * @param email Adresse email du client
     * @param transactionDetails Détails de la transaction
     * @param pdfFile Fichier PDF à joindre
     */
    void sendTransactionConfirmationWithPdf(String email, String transactionDetails, java.io.File pdfFile);
}
