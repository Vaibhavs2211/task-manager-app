package com.assignment.taskmanager.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.assignment.taskmanager.model.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<Task> findByIdAndUserId(Long id, Long userId);
}
