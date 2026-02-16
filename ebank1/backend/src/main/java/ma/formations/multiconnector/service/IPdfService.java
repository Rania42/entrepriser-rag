package ma.formations.multiconnector.service;

import ma.formations.multiconnector.dtos.transaction.TransactionDto;

import java.io.File;

public interface IPdfService {

    /**
     * Génère un PDF de reçu de transaction
     * @param transaction Données de la transaction
     * @param customerName Nom du client
     * @return Fichier PDF généré
     */
    File generateTransactionReceipt(TransactionDto transaction, String customerName);

    /**
     * Génère un PDF avec données personnalisées
     * @param transactionId ID de la transaction
     * @param fromAccount Compte source
     * @param toAccount Compte destinataire
     * @param amount Montant
     * @param customerName Nom du client
     * @param motif Motif du virement
     * @return Fichier PDF généré
     */
    File generateTransactionPdf(String transactionId, String fromAccount, String toAccount,
                               Double amount, String customerName, String motif);

    /**
     * Supprime un fichier PDF temporaire
     * @param filename Nom du fichier
     * @return true si supprimé avec succès
     */
    boolean deletePdfFile(String filename);

    /**
     * Récupère le chemin d'un fichier PDF
     * @param filename Nom du fichier
     * @return Chemin complet du fichier
     */
    String getPdfFilePath(String filename);
}
