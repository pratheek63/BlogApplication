package com.blog.repo;   // Repository layer package

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.blog.entity.User;


// Marks this interface as a Spring Repository component
@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    /*
     * Finds a user by email.
     * Returns Optional because user may or may not exist.
     */
    Optional<User> findByEmail(String email);
    
    
    /*
     * Finds users whose name starts with given text.
     * Supports pagination.
     */
    Page<User> findByNameStartingWith(String searchText, Pageable pageable);
}
