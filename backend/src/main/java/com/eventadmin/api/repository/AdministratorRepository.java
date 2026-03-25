package com.eventadmin.api.repository;

import com.eventadmin.api.entity.Administrator;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdministratorRepository extends JpaRepository<Administrator, Long> {
    Optional<Administrator> findByEmail(String email);
    boolean existsByEmail(String email);
}
