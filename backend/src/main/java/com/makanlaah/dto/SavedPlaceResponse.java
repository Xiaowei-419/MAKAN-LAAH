package com.makanlaah.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * A saved place as stored today. Display data (name, address, rating) is not
 * part of the schema yet; the frontend will join it with a provider result.
 */
public record SavedPlaceResponse(UUID id, String placeId, String note, OffsetDateTime createdAt) {
}
