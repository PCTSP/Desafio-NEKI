package com.eventadmin.api.repository;

import com.eventadmin.api.entity.Administrator;
import com.eventadmin.api.entity.Event;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findAllByAdministratorOrderByEventDateAsc(Administrator administrator);
    Optional<Event> findByIdAndAdministrator(Long id, Administrator administrator);
}
