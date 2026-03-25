package com.eventadmin.api.dto.event;

import java.time.LocalDate;
import javax.validation.constraints.FutureOrPresent;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

public class EventUpdateRequest {

    @NotNull
    @FutureOrPresent
    private LocalDate eventDate;

    @NotBlank
    private String location;

    public LocalDate getEventDate() { return eventDate; }
    public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}
