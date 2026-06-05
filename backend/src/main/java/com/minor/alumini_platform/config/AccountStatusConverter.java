package com.minor.alumini_platform.config;

import com.minor.alumini_platform.enums.AccountStatus;

import javax.persistence.AttributeConverter;
import javax.persistence.Converter;

@Converter(autoApply = true)
public class AccountStatusConverter implements AttributeConverter<AccountStatus, String> {

    @Override
    public String convertToDatabaseColumn(AccountStatus attribute) {
        return attribute == null ? AccountStatus.ACTIVE.name() : attribute.name();
    }

    @Override
    public AccountStatus convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.trim().isEmpty()) {
            return AccountStatus.ACTIVE;
        }

        String normalized = dbData.trim().toUpperCase();
        if ("DEACTIVATED".equals(normalized)) {
            return AccountStatus.SUSPENDED;
        }

        try {
            return AccountStatus.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            return AccountStatus.ACTIVE;
        }
    }
}
