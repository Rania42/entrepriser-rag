package ma.formations.multiconnector.dao;

import ma.formations.multiconnector.service.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByAuthority(String authority);

    /**
     * Charge le rôle avec ses permissions (EAGER fetch)
     */
    @Query("SELECT r FROM Role r LEFT JOIN FETCH r.authorities WHERE r.authority = :authority")
    Optional<Role> findByAuthorityWithPermissions(@Param("authority") String authority);
}
