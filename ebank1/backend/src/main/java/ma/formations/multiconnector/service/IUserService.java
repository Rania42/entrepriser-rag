package ma.formations.multiconnector.service;


import ma.formations.multiconnector.dtos.user.PermissionVo;
import ma.formations.multiconnector.dtos.user.RoleVo;
import ma.formations.multiconnector.dtos.user.UserVo;

public interface IUserService {
    void save(UserVo user);
    void save(RoleVo role);
    void save(PermissionVo vo);
    RoleVo getRoleByName(String role);
    PermissionVo getPermissionByName(String authority);

    /**
     * UC-1: Changer le mot de passe d'un utilisateur
     */
    void changePassword(String username, String oldPassword, String newPassword);

    /**
     * Crée ou met à jour un utilisateur en forçant l'assignation des rôles.
     * Utilisé pour l'initialisation de la base de données.
     */
    void saveOrUpdateUserWithRoles(UserVo user);

    /**
     * Réinitialise les rôles des utilisateurs par défaut (admin, agent, client).
     * Utile pour réparer un système avec des rôles manquants.
     */
    void reinitializeUsersRoles();

}