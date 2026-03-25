package com.eventadmin.api.service;

import com.eventadmin.api.config.FileStorageProperties;
import com.eventadmin.api.dto.event.EventResponse;
import com.eventadmin.api.dto.event.EventUpdateRequest;
import com.eventadmin.api.entity.Administrator;
import com.eventadmin.api.entity.Event;
import com.eventadmin.api.exception.ApiException;
import com.eventadmin.api.repository.EventRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class EventService {

    private static final Set<String> ALLOWED_TYPES = new HashSet<String>(Arrays.asList("image/jpeg", "image/png", "image/webp"));

    private final EventRepository eventRepository;
    private final FileStorageProperties fileStorageProperties;

    public EventService(EventRepository eventRepository, FileStorageProperties fileStorageProperties) {
        this.eventRepository = eventRepository;
        this.fileStorageProperties = fileStorageProperties;
    }

    public List<EventResponse> listEvents(Administrator administrator) {
        return eventRepository.findAllByAdministratorOrderByEventDateAsc(administrator)
                .stream()
                .map(this::toResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    public EventResponse createEvent(Administrator administrator, String title, LocalDate eventDate, String location, MultipartFile image) {
        if (!StringUtils.hasText(title) || eventDate == null || !StringUtils.hasText(location)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Titulo, data e localizacao sao obrigatorios.");
        }
        if (eventDate.isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A data do evento nao pode ser anterior a data atual.");
        }
        validateImage(image);

        Event event = new Event();
        event.setTitle(title.trim());
        event.setEventDate(eventDate);
        event.setLocation(location.trim());
        event.setImagePath(storeImage(image));
        event.setAdministrator(administrator);
        return toResponse(eventRepository.save(event));
    }

    public EventResponse updateEvent(Administrator administrator, Long eventId, EventUpdateRequest request) {
        Event event = findOwnedEvent(administrator, eventId);
        event.setEventDate(request.getEventDate());
        event.setLocation(request.getLocation().trim());
        return toResponse(eventRepository.save(event));
    }

    public void deleteEvent(Administrator administrator, Long eventId) {
        Event event = findOwnedEvent(administrator, eventId);
        deleteImageIfExists(event.getImagePath());
        eventRepository.delete(event);
    }

    private Event findOwnedEvent(Administrator administrator, Long eventId) {
        return eventRepository.findByIdAndAdministrator(eventId, administrator)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Evento nao encontrado."));
    }

    private void validateImage(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A imagem do evento e obrigatoria.");
        }
        if (!ALLOWED_TYPES.contains(image.getContentType())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Formato de imagem invalido. Use JPG, PNG ou WEBP.");
        }
    }

    private String storeImage(MultipartFile image) {
        try {
            Path uploadDir = Paths.get(fileStorageProperties.getDir()).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);
            String safeOriginalFilename = getSafeOriginalFilename(image);
            String originalName = StringUtils.cleanPath(safeOriginalFilename);
            String extension = "";
            int dotIndex = originalName.lastIndexOf('.');
            if (dotIndex >= 0) {
                extension = originalName.substring(dotIndex);
            }
            String filename = UUID.randomUUID() + extension;
            Files.copy(image.getInputStream(), uploadDir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            return fileStorageProperties.getPublicPrefix() + filename;
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Nao foi possivel salvar a imagem do evento.");
        }
    }

    @NonNull
    private String getSafeOriginalFilename(MultipartFile image) {
        String originalFilename = image.getOriginalFilename();
        return originalFilename != null ? originalFilename : "image";
    }

    private void deleteImageIfExists(String imagePath) {
        if (!StringUtils.hasText(imagePath)) {
            return;
        }
        try {
            Path uploadDir = Paths.get(fileStorageProperties.getDir()).toAbsolutePath().normalize();
            String filename = imagePath.replace(fileStorageProperties.getPublicPrefix(), "");
            Files.deleteIfExists(uploadDir.resolve(filename));
        } catch (IOException ignored) {
        }
    }

    private EventResponse toResponse(Event event) {
        EventResponse response = new EventResponse();
        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setEventDate(event.getEventDate());
        response.setLocation(event.getLocation());
        response.setImageUrl(event.getImagePath());
        response.setCreatedAt(event.getCreatedAt());
        response.setUpdatedAt(event.getUpdatedAt());
        return response;
    }
}
