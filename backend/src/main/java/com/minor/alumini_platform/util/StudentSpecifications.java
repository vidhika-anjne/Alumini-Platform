package com.minor.alumini_platform.util;

import com.minor.alumini_platform.model.Student;
import org.springframework.data.jpa.domain.Specification;

import javax.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;

public class StudentSpecifications {

    public static Specification<Student> build(String search, String email, String department, String name) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (email != null && !email.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("email")), like(email)));
            }

            if (department != null && !department.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("department")), like(department)));
            }

            if (name != null && !name.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("name")), like(name)));
            }

            if (search != null && !search.isBlank()) {
                String pattern = like(search);
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern),
                        cb.like(cb.lower(root.get("enrollmentNumber")), pattern),
                        cb.like(cb.lower(root.get("department")), pattern)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static String like(String value) {
        return "%" + value.toLowerCase().trim() + "%";
    }
}
