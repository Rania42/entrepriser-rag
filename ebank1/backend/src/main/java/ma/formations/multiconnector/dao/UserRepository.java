package ma.formations.multiconnector.dao;

import ma.formations.multiconnector.service.model.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    /**
     * Charge l'utilisateur avec ses rôles et permissions en utilisant JOIN FETCH.
     * Fonctionne maintenant car User.authorities et Role.authorities sont des Set (pas des List).
     * Hibernate peut fetcher plusieurs Set simultanément sans MultipleBagFetchException.
     */
    @Query("SELECT DISTINCT u FROM User u " +
           "LEFT JOIN FETCH u.authorities r " +
           "LEFT JOIN FETCH r.authorities " +
           "WHERE u.username = :username")
    Optional<User> findByUsernameWithRolesAndPermissions(@Param("username") String username);

    /**
     * Alternative avec EntityGraph si besoin de plus de contrôle
     */
    @EntityGraph(attributePaths = {"authorities", "authorities.authorities"})
    @Query("SELECT u FROM User u WHERE u.username = :username")
    Optional<User> findByUsernameWithGraph(@Param("username") String username);
}
