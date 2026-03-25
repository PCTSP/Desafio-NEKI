package com.eventadmin.api.controller;

import com.eventadmin.api.dto.event.EventResponse;
import com.eventadmin.api.dto.event.EventUpdateRequest;
import com.eventadmin.api.entity.Administrator;
import com.eventadmin.api.exception.ApiException;
import com.eventadmin.api.service.EventService;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ResponseEntity<List<EventResponse>> list(@AuthenticationPrincipal Administrator administrator) {
        return ResponseEntity.ok(eventService.listEvents(administrator));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EventResponse> create(
            @AuthenticationPrincipal Administrator administrator,
            @RequestParam("title") String title,
            @RequestParam("eventDate") String eventDate,
            @RequestParam("location") String location,
            @RequestParam("image") MultipartFile image) {
        LocalDate parsedEventDate;
        try {
            parsedEventDate = LocalDate.parse(eventDate);
        } catch (DateTimeException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Data do evento inválida. Use o formato AAAA-MM-DD.");
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventService.createEvent(administrator, title, parsedEventDate, location, image));
    }

    @PutMapping("/{eventId}")
    public ResponseEntity<EventResponse> update(
            @AuthenticationPrincipal Administrator administrator,
            @PathVariable Long eventId,
            @Valid @RequestBody EventUpdateRequest request) {
        return ResponseEntity.ok(eventService.updateEvent(administrator, eventId, request));
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<Map<String, String>> delete(
            @AuthenticationPrincipal Administrator administrator,
            @PathVariable Long eventId) {
        eventService.deleteEvent(administrator, eventId);
        Map<String, String> response = new HashMap<String, String>();
        response.put("message", "Evento excluido com sucesso.");
        return ResponseEntity.ok(response);
    }
}
